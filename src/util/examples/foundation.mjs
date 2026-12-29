import {groupBy,pipe,camelCase,addDays,nanoid} from '../index.mjs';
const users=[{name:'Ada',team:'core'},{name:'Grace',team:'core'},{name:'Linus',team:'systems'}];
console.log([...groupBy(users,x=>x.team)]);console.log(pipe(x=>x.trim(),camelCase)('hello cross js'));console.log(addDays(new Date('2026-12-29T00:00:00Z'),1).toISOString());console.log(nanoid());
