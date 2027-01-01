// GENERATED from src/util/date.cjs by scripts/generate-esm.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/**
 * Standalone date utilities.
 * @publicApi
 * @module util.date
 */
function toDate(v){const d=v instanceof Date?new Date(v.getTime()):new Date(v);if(!Number.isFinite(d.getTime()))throw new RangeError('Invalid time value');return d;}
function compareAsc(a,b){const x=toDate(a)-toDate(b);return x<0?-1:x>0?1:0;} function isValid(v){return (v instanceof Date||typeof v==='string'||typeof v==='number')&&Number.isFinite(new Date(v).getTime());}
function isBefore(a,b){return compareAsc(a,b)<0;} function isAfter(a,b){return compareAsc(a,b)>0;}
function isSameDay(a,b){a=toDate(a);b=toDate(b);return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();}
function startOfDay(v){const d=toDate(v);d.setHours(0,0,0,0);return d;} function endOfDay(v){const d=toDate(v);d.setHours(23,59,59,999);return d;}
function startOfWeek(v,w=0){if(!Number.isInteger(w)||w<0||w>6)throw new RangeError('weekStartsOn must be 0..6');const d=startOfDay(v);d.setDate(d.getDate()-(d.getDay()-w+7)%7);return d;} function endOfWeek(v,w=0){const d=startOfWeek(v,w);d.setDate(d.getDate()+6);return endOfDay(d);}
function startOfMonth(v){const d=toDate(v);d.setDate(1);d.setHours(0,0,0,0);return d;} function endOfMonth(v){const d=toDate(v);d.setMonth(d.getMonth()+1,0);return endOfDay(d);}
function startOfYear(v){const d=toDate(v);d.setMonth(0,1);d.setHours(0,0,0,0);return d;} function endOfYear(v){const d=toDate(v);d.setMonth(11,31);return endOfDay(d);}
function addDays(v,n){if(!Number.isFinite(n))throw new RangeError('invalid amount');const d=toDate(v);d.setDate(d.getDate()+n);return d;}
function addMonths(v,n){if(!Number.isInteger(n))throw new RangeError('amount must be integer');const d=toDate(v),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return d;}
function addYears(v,n){if(!Number.isInteger(n))throw new RangeError('amount must be integer');return addMonths(v,n*12);}
function differenceInMilliseconds(a,b){return toDate(a)-toDate(b);} function differenceInSeconds(a,b){return Math.trunc(differenceInMilliseconds(a,b)/1000);} function differenceInMinutes(a,b){return Math.trunc(differenceInMilliseconds(a,b)/60000);} function differenceInHours(a,b){return Math.trunc(differenceInMilliseconds(a,b)/3600000);}
function differenceInCalendarDays(a,b){const x=startOfDay(a),y=startOfDay(b);return Math.round((Date.UTC(x.getFullYear(),x.getMonth(),x.getDate())-Date.UTC(y.getFullYear(),y.getMonth(),y.getDate()))/86400000);} function differenceInDays(a,b){return differenceInCalendarDays(a,b);}
function differenceInMonths(a,b){a=toDate(a);b=toDate(b);let n=(a.getFullYear()-b.getFullYear())*12+a.getMonth()-b.getMonth();const anchor=addMonths(b,n);if(n>0&&anchor>a)n--;else if(n<0&&anchor<a)n++;return n;}
function eachDayOfInterval({start,end}){let d=startOfDay(start);end=startOfDay(end);if(d>end)throw new RangeError('Invalid interval');const a=[];for(;d<=end;d=addDays(d,1))a.push(new Date(d));return a;}
function formatISO(v){return toDate(v).toISOString();} function parseISO(v){if(typeof v!=='string')throw new TypeError('Expected string');
  // Date rolls impossible calendar days (2027-02-30) into the next month, so check them first.
  const m=/^([+-]\d{6}|\d{4})-(\d{2})-(\d{2})/.exec(v);if(m){const y=+m[1],mo=+m[2],day=+m[3],leap=y%4===0&&(y%100!==0||y%400===0);if(day>[31,leap?29:28,31,30,31,30,31,31,30,31,30,31][mo-1])throw new RangeError('Invalid time value');}
  return toDate(v);}
function min(xs){let r;for(const x of xs){const d=toDate(x);if(!r||d<r)r=d;}return r;} function max(xs){let r;for(const x of xs){const d=toDate(x);if(!r||d>r)r=d;}return r;}
module.exports={toDate,compareAsc,isValid,isBefore,isAfter,isSameDay,startOfDay,endOfDay,startOfWeek,endOfWeek,startOfMonth,endOfMonth,startOfYear,endOfYear,addDays,addMonths,addYears,differenceInMilliseconds,differenceInSeconds,differenceInMinutes,differenceInHours,differenceInDays,differenceInCalendarDays,differenceInMonths,eachDayOfInterval,formatISO,parseISO,min,max};
})(module, module.exports);

export default module.exports;
export const { toDate, compareAsc, isValid, isBefore, isAfter, isSameDay, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, addDays, addMonths, addYears, differenceInMilliseconds, differenceInSeconds, differenceInMinutes, differenceInHours, differenceInDays, differenceInCalendarDays, differenceInMonths, eachDayOfInterval, formatISO, parseISO, min, max } = module.exports;
