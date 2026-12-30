/**
 * Render-phase scheduler used by RealDOM.
 *
 * CrossJS keeps the upstream read/write API but schedules frames only while
 * work is pending. The upstream implementation ran requestAnimationFrame
 * continuously even when both queues were empty.
 */
export default class Scheduler {
    constructor(window, synthesis = false) {
        Object.defineProperty(this, 'window', { value: window });
        Object.defineProperty(this, 'readCallbacks', { value: new Set() });
        Object.defineProperty(this, 'writeCallbacks', { value: new Set() });
        Object.defineProperty(this, '_synthesis', { value: 0, writable: true });
        Object.defineProperty(this, '_frameId', { value: null, writable: true });
        Object.defineProperty(this, '_inFrame', { value: false, writable: true });
        Object.defineProperty(this, '_destroyed', { value: false, writable: true });
        if (!synthesis && typeof window.requestAnimationFrame !== 'function') {
            this._synthesis++;
        }
    }

    get synthesis() { return this._synthesis; }

    _scheduleFrame() {
        if (this._destroyed || this._synthesis || this._inFrame ||
            this._frameId !== null || typeof this.window.requestAnimationFrame !== 'function') return;
        this._frameId = this.window.requestAnimationFrame(() => {
            this._frameId = null;
            this._inFrame = true;
            try {
                this._fulfill();
            } finally {
                this._inFrame = false;
                if (this.readCallbacks.size || this.writeCallbacks.size) this._scheduleFrame();
            }
        });
    }

    _fulfill() {
        if (this._destroyed) return;
        const reads = Array.from(this.readCallbacks);
        this.readCallbacks.clear();
        for (const callback of reads) callback();

        // Writes scheduled by read callbacks are deliberately included in
        // this frame. Reads scheduled by write callbacks wait for the next.
        const writes = Array.from(this.writeCallbacks);
        this.writeCallbacks.clear();
        for (const callback of writes) callback();
    }

    async synthesizeWhile(callback) {
        if (this._destroyed) throw new Error('RealDOM scheduler has been destroyed');
        this._synthesis++;
        this._fulfill();
        try {
            return await callback();
        } finally {
            this._synthesis--;
            if (this.readCallbacks.size || this.writeCallbacks.size) this._scheduleFrame();
        }
    }

    onread(callback, withPromise = false) {
        if (this._destroyed) throw new Error('RealDOM scheduler has been destroyed');
        if (withPromise && this._synthesis) {
            try { return Promise.resolve(callback()); }
            catch (error) { return Promise.reject(error); }
        }
        if (withPromise) {
            return new Promise((resolve, reject) => {
                this.readCallbacks.add(() => {
                    try { resolve(callback()); } catch (error) { reject(error); }
                });
                this._scheduleFrame();
            });
        }
        if (this._synthesis) {
            Promise.resolve().then(callback);
            return;
        }
        this.readCallbacks.add(callback);
        this._scheduleFrame();
    }

    onwrite(callback, withPromise = false) {
        if (this._destroyed) throw new Error('RealDOM scheduler has been destroyed');
        if (withPromise && this._synthesis) {
            try { return Promise.resolve(callback()); }
            catch (error) { return Promise.reject(error); }
        }
        if (withPromise) {
            return new Promise((resolve, reject) => {
                this.writeCallbacks.add(() => {
                    try { resolve(callback()); } catch (error) { reject(error); }
                });
                this._scheduleFrame();
            });
        }
        if (this._synthesis) {
            Promise.resolve().then(callback);
            return;
        }
        this.writeCallbacks.add(callback);
        this._scheduleFrame();
    }

    cycle(onread, onwrite, prevTransaction) {
        this.onread(() => {
            const readReturn = onread(prevTransaction);
            const callWrite = (value) => {
                if (value === undefined) return;
                this.onwrite(() => {
                    const writeReturn = onwrite(value, prevTransaction);
                    const repeat = (next) => {
                        if (next !== undefined) this.cycle(onread, onwrite, next);
                    };
                    if (writeReturn instanceof Promise) writeReturn.then(repeat);
                    else repeat(writeReturn);
                });
            };
            if (readReturn instanceof Promise) readReturn.then(callWrite);
            else callWrite(readReturn);
        });
    }

    destroy() {
        if (this._destroyed) return false;
        this._destroyed = true;
        if (this._frameId !== null && typeof this.window.cancelAnimationFrame === 'function') {
            this.window.cancelAnimationFrame(this._frameId);
        }
        this._frameId = null;
        this.readCallbacks.clear();
        this.writeCallbacks.clear();
        return true;
    }
}
