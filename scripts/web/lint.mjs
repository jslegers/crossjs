import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
async function walk(d){let out=[];for(const e of await readdir(d,{withFileTypes:true})){const p=join(d,e.name);if(e.isDirectory())out.push(...await walk(p));else if(p.endsWith('.js'))out.push(p)}return out}
const files=await walk('modules/web/src');for(const f of files){const s=await readFile(f,'utf8');if(s.includes('\t'))throw Error('Tab character: '+f)}console.log('Basic source checks passed.');
