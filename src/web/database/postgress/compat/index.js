/*
 * Node 18/20 compatibility implementation for the pgoutput subset used by
 * LinkedQL. API and wire handling follow pg-logical-replication (MIT), with
 * the post-2.6 LSN acknowledgement correction: received LSNs are acknowledged
 * unchanged because PostgreSQL supplies exclusive WAL end positions.
 */
import EventEmitter2 from 'eventemitter2';
import pg from 'pg';

const POSTGRES_EPOCH_OFFSET_MS = 946684800000;
const POSTGRES_EPOCH_OFFSET_US = 946684800000000n;

class BinaryReader {
    #buffer;
    #offset = 0;
    #decoder = new TextDecoder();

    constructor(buffer) { this.#buffer = buffer; }
    #check(size) {
        if (this.#offset + size > this.#buffer.length) throw new Error('Unexpected end of PostgreSQL logical replication message.');
    }
    readUint8() { this.#check(1); return this.#buffer[this.#offset++]; }
    readInt16() { this.#check(2); return (this.#buffer[this.#offset++] << 8) | this.#buffer[this.#offset++]; }
    readInt32() {
        this.#check(4);
        return (this.#buffer[this.#offset++] << 24) | (this.#buffer[this.#offset++] << 16) |
            (this.#buffer[this.#offset++] << 8) | this.#buffer[this.#offset++];
    }
    readUint32() { return this.readInt32() >>> 0; }
    readUint64() { return (BigInt(this.readUint32()) << 32n) | BigInt(this.readUint32()); }
    read(size) { this.#check(size); const value = this.#buffer.subarray(this.#offset, this.#offset + size); this.#offset += size; return value; }
    readString() {
        const end = this.#buffer.indexOf(0, this.#offset);
        if (end < 0) throw new Error('Unexpected end of PostgreSQL logical replication string.');
        const value = this.#decoder.decode(this.#buffer.subarray(this.#offset, end));
        this.#offset = end + 1;
        return value;
    }
    readLsn() {
        const high = this.readUint32(), low = this.readUint32();
        return high === 0 && low === 0 ? null : `${high.toString(16).padStart(8, '0')}/${low.toString(16).padStart(8, '0')}`.toUpperCase();
    }
    readTime() { return this.readUint64() + POSTGRES_EPOCH_OFFSET_US; }
    array(length, callback) { return Array.from({ length }, callback); }
}

class PgoutputParser {
    #types = new Map();
    #relations = new Map();

    parse(buffer) {
        const reader = new BinaryReader(buffer);
        switch (reader.readUint8()) {
            case 0x42: return { tag: 'begin', commitLsn: reader.readLsn(), commitTime: reader.readTime(), xid: reader.readInt32() };
            case 0x4f: return { tag: 'origin', originLsn: reader.readLsn(), originName: reader.readString() };
            case 0x59: {
                const typeOid = reader.readInt32(), typeSchema = reader.readString(), typeName = reader.readString();
                this.#types.set(typeOid, { typeSchema, typeName });
                return { tag: 'type', typeOid, typeSchema, typeName };
            }
            case 0x52: return this.#relation(reader);
            case 0x49: return this.#insert(reader);
            case 0x55: return this.#update(reader);
            case 0x44: return this.#delete(reader);
            case 0x54: return this.#truncate(reader);
            case 0x4d: {
                const flags = reader.readUint8();
                return { tag: 'message', flags, transactional: !!(flags & 1), messageLsn: reader.readLsn(), prefix: reader.readString(), content: reader.read(reader.readInt32()) };
            }
            case 0x43: return { tag: 'commit', flags: reader.readUint8(), commitLsn: reader.readLsn(), commitEndLsn: reader.readLsn(), commitTime: reader.readTime() };
            default: throw new Error('Unknown pgoutput message tag.');
        }
    }

    #relation(reader) {
        const relationOid = reader.readInt32(), schema = reader.readString(), name = reader.readString();
        const identity = reader.readUint8();
        const replicaIdentity = ({ 0x64: 'default', 0x6e: 'nothing', 0x66: 'full', 0x69: 'index' })[identity];
        if (!replicaIdentity) throw new Error(`Unknown PostgreSQL replica identity ${String.fromCharCode(identity)}.`);
        const columns = reader.array(reader.readInt16(), () => {
            const flags = reader.readUint8(), columnName = reader.readString(), typeOid = reader.readInt32(), typeMod = reader.readInt32();
            return { flags, name: columnName, typeOid, typeMod, typeSchema: null, typeName: null, ...this.#types.get(typeOid), parser: pg.types.getTypeParser(typeOid) };
        });
        const relation = { tag: 'relation', relationOid, schema, name, replicaIdentity, columns, keyColumns: columns.filter((column) => column.flags & 1).map((column) => column.name) };
        this.#relations.set(relationOid, relation);
        return relation;
    }

    #getRelation(reader) {
        const relation = this.#relations.get(reader.readInt32());
        if (!relation) throw new Error('PostgreSQL pgoutput message references an unknown relation.');
        return relation;
    }
    #tuple(reader, relation, fallback = null) {
        const tuple = Object.create(null), count = reader.readInt16();
        for (let i = 0; i < count; i++) {
            const column = relation.columns[i], kind = reader.readUint8();
            if (kind === 0x62) tuple[column.name] = reader.read(reader.readInt32());
            else if (kind === 0x74) tuple[column.name] = column.parser(new TextDecoder().decode(reader.read(reader.readInt32())));
            else if (kind === 0x6e) tuple[column.name] = null;
            else if (kind === 0x75) tuple[column.name] = fallback?.[column.name];
            else throw new Error(`Unknown PostgreSQL tuple value kind ${String.fromCharCode(kind)}.`);
        }
        return tuple;
    }
    #key(reader, relation) {
        const tuple = this.#tuple(reader, relation), key = Object.create(null);
        for (const column of relation.keyColumns) key[column] = tuple[column] === null ? undefined : tuple[column];
        return key;
    }
    #insert(reader) {
        const relation = this.#getRelation(reader); reader.readUint8();
        return { tag: 'insert', relation, new: this.#tuple(reader, relation) };
    }
    #update(reader) {
        const relation = this.#getRelation(reader), kind = reader.readUint8();
        let key = null, old = null, next = null;
        if (kind === 0x4b) { key = this.#key(reader, relation); reader.readUint8(); next = this.#tuple(reader, relation); }
        else if (kind === 0x4f) { old = this.#tuple(reader, relation); reader.readUint8(); next = this.#tuple(reader, relation, old); }
        else if (kind === 0x4e) next = this.#tuple(reader, relation);
        else throw new Error(`Unknown PostgreSQL update tuple kind ${String.fromCharCode(kind)}.`);
        return { tag: 'update', relation, key, old, new: next };
    }
    #delete(reader) {
        const relation = this.#getRelation(reader), kind = reader.readUint8();
        if (kind === 0x4b) return { tag: 'delete', relation, key: this.#key(reader, relation), old: null };
        if (kind === 0x4f) return { tag: 'delete', relation, key: null, old: this.#tuple(reader, relation) };
        throw new Error(`Unknown PostgreSQL delete tuple kind ${String.fromCharCode(kind)}.`);
    }
    #truncate(reader) {
        const count = reader.readInt32(), flags = reader.readUint8();
        return { tag: 'truncate', cascade: !!(flags & 1), restartIdentity: !!(flags & 2), relations: reader.array(count, () => this.#getRelation(reader)) };
    }
}

export class PgoutputPlugin {
    constructor(options) { this.options = options; this.parser = new PgoutputParser(); }
    get name() { return 'pgoutput'; }
    parse(buffer) { return this.parser.parse(buffer); }
    start(client, slotName, lastLsn) {
        const options = [
            `proto_version '${this.options.protoVersion}'`,
            `publication_names '${this.options.publicationNames.join(',')}'`,
            `messages '${this.options.messages ?? false}'`,
        ];
        return client.query(`START_REPLICATION SLOT "${slotName}" LOGICAL ${lastLsn} (${options.join(', ')})`);
    }
}

export class LogicalReplicationService extends EventEmitter2 {
    constructor(clientConfig, config = {}) {
        super();
        this.clientConfig = clientConfig;
        this.config = { acknowledge: { auto: true, timeoutSeconds: 10, ...(config.acknowledge || {}) } };
        this._lastLsn = null;
        this._client = null;
        this._connection = null;
        this._stop = true;
        this._statusTimer = null;
        this._lastStatusAt = 0;
    }
    lastLsn() { return this._lastLsn || '0/00000000'; }
    isStop() { return this._stop; }
    async client() {
        const client = new pg.Client({ ...this.clientConfig, replication: 'database' });
        this._client = client;
        await client.connect();
        this._connection = client.connection;
        return [client, client.connection];
    }
    async subscribe(plugin, slotName, uptoLsn) {
        let client = this._client, connection = this._connection;
        if (!client || !connection) [client, connection] = await this.client();
        this._stop = true;
        client.on('error', (error) => this.emit('error', error));
        connection.once('replicationStart', () => {
            this._stop = false;
            this.#checkStatus(true);
            this.emit('start');
        });
        connection.on('copyData', ({ chunk }) => {
            if (this._stop || !chunk || chunk.length < 18) return;
            const tag = chunk[0];
            const lsn = `${chunk.readUInt32BE(1).toString(16).toUpperCase()}/${chunk.readUInt32BE(5).toString(16).toUpperCase()}`;
            if (tag === 0x77) {
                this._lastLsn = lsn;
                try {
                    this.emit('data', lsn, plugin.parse(chunk.subarray(25)));
                    this._acknowledge(lsn).catch((error) => this.emit('error', error));
                } catch (error) { this.emit('error', error); }
            } else if (tag === 0x6b) {
                const timestamp = Math.floor(chunk.readUInt32BE(9) * 4294967.296 + chunk.readUInt32BE(13) / 1000 + POSTGRES_EPOCH_OFFSET_MS);
                this.emit('heartbeat', lsn, timestamp, !!chunk.readInt8(17));
            }
        });
        try { await plugin.start(client, slotName, uptoLsn || this.lastLsn()); }
        catch (error) { this.emit('error', error); throw error; }
        return this;
    }
    async #acknowledge(lsn) {
        if (!this.config.acknowledge.auto || this._stop) return;
        this.emit('acknowledge', lsn);
        await this.acknowledge(lsn);
    }
    async acknowledge(lsn, ping = false) {
        if (this._stop) return false;
        this._lastStatusAt = Date.now();
        const [upper, lower] = lsn.split('/').map((part) => Number.parseInt(part, 16));
        const now = Date.now() - POSTGRES_EPOCH_OFFSET_MS;
        const upperTimestamp = Math.floor(now / 4294967.296);
        const lowerTimestamp = Math.floor(now - upperTimestamp * 4294967.296);
        const response = Buffer.alloc(34, 0x72);
        // PostgreSQL sends exclusive WAL end positions: do not increment the LSN.
        response.writeUInt32BE(upper, 1); response.writeUInt32BE(lower, 5);
        response.writeUInt32BE(upper, 9); response.writeUInt32BE(lower, 13);
        response.writeUInt32BE(upper, 17); response.writeUInt32BE(lower, 21);
        response.writeUInt32BE(upperTimestamp, 25); response.writeUInt32BE(lowerTimestamp, 29);
        response.writeInt8(ping ? 1 : 0, 33);
        this._connection?.sendCopyFromChunk(response);
        return true;
    }
    #checkStatus(enabled) {
        if (this._statusTimer) clearInterval(this._statusTimer);
        this._statusTimer = null;
        if (enabled && this.config.acknowledge.timeoutSeconds > 0) {
            this._statusTimer = setInterval(() => {
                if (!this._stop && this._lastLsn && Date.now() - this._lastStatusAt > this.config.acknowledge.timeoutSeconds * 1000)
                    this.acknowledge(this._lastLsn).catch((error) => this.emit('error', error));
            }, 1000);
            this._statusTimer.unref?.();
        }
    }
    async stop() {
        this._stop = true;
        this.#checkStatus(false);
        const client = this._client, connection = this._connection;
        this._client = this._connection = null;
        if (client) {
            try { await client.end(); } finally { connection?.removeAllListeners(); client.removeAllListeners(); }
        }
        return this;
    }
    async destroy() { await this.stop(); this.removeAllListeners(); return this; }
}
