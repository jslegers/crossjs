import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const array=require('../../src/es/array-classic.cjs');
const object=require('../../src/es/object-classic.cjs');
const numeric=require('../../src/es/number-math.cjs');
const string=require('../../src/es/string-classic.cjs');
const fn=require('../../src/es/function-bind.cjs');

test('Array classic methods preserve generic receivers and iterable semantics',()=>{
  assert.equal(array.find.call([,2,3],v=>v===undefined),undefined);
  assert.equal(array.findIndex.call([1,4,7],v=>v>4),2);
  assert.equal(array.findIndex.call([],()=>true),-1);
  const sparse=[1,,3]; let visited=[]; array.methods.forEach.call(sparse,(v,i)=>visited.push(i)); assert.deepEqual(visited,[0,2]);
  assert.deepEqual(array.methods.map.call(sparse,v=>v*2),[2,,6]);
  assert.equal(array.methods.some.call([1,2],v=>v===2),true); assert.equal(array.methods.every.call([2,4],v=>v%2===0),true);
  assert.equal(array.methods.indexOf.call([1,2,1],1,1),2); assert.equal(array.methods.lastIndexOf.call([1,2,1],1),2);
  assert.equal(array.methods.reduce.call([1,2,3],(a,b)=>a+b),6); assert.equal(array.methods.reduceRight.call([1,2,3],(a,b)=>a-b),0);
  assert.equal(array.staticMethods.isArray([]),true); assert.equal(array.staticMethods.isArray({length:0}),false);
  assert.deepEqual(array.from.call(Array,new Set([1,2]),v=>v*2),[2,4]);
  assert.deepEqual(array.from.call(Array,{0:'a',2:'c',length:3}),['a',undefined,'c']);
  assert.deepEqual(array.of.call(Array,1,2,3),[1,2,3]);
  let closed=false; const iterable={[Symbol.iterator](){return {next(){return {value:1,done:false};},return(){closed=true;return {done:true};}};}};
  assert.throws(()=>array.from.call(Array,iterable,()=>{throw new Error('mapper failed');}),/mapper failed/); assert.equal(closed,true);
  assert.throws(()=>array.from(null),TypeError);
  assert.throws(()=>array.find.call([],null),TypeError);
});

test('Object classic methods handle primitives, symbols and SameValue',()=>{
  const symbol=Symbol('s'), source={a:1}; source[symbol]=2;
  const target=object.assign({},source);
  assert.equal(target.a,1); assert.equal(target[symbol],2);
  assert.deepEqual(object.keys({a:1,b:2}),['a','b']);
  assert.equal(object.is(NaN,NaN),true); assert.equal(object.is(0,-0),false);
  assert.deepEqual(object.values({a:1,b:2}),[1,2]);
  assert.deepEqual(object.entries({a:1}),[['a',1]]);
  assert.throws(()=>object.entries(null),TypeError);
});

test('Number and Math fallbacks use non-coercing predicates and stable hypot',()=>{
  assert.equal(numeric.number.isNaN(NaN),true); assert.equal(numeric.number.isNaN('x'),false);
  assert.equal(numeric.number.isFinite('1'),false); assert.equal(numeric.number.isInteger(2),true);
  assert.equal(numeric.number.isSafeInteger(9007199254740992),false);
  assert.equal(numeric.math.sign(-0),-0); assert.equal(numeric.math.trunc(-1.9),-1);
  assert.equal(numeric.math.imul(0xffffffff,5),-5); assert.equal(numeric.math.clz32(1),31);
  assert.equal(numeric.math.hypot(3,4),5); assert.equal(numeric.math.hypot(1e308,1e308),Math.SQRT2*1e308); assert.ok(Number.isNaN(numeric.math.hypot(NaN)));
  assert.equal(numeric.math.acosh(1),0); assert.equal(numeric.math.asinh(-0),-0); assert.equal(numeric.math.atanh(1),Infinity);
  assert.equal(numeric.math.tanh(Infinity),1); assert.equal(numeric.math.expm1(0),0); assert.equal(numeric.math.log1p(0),0);
  assert.ok(Number.isFinite(numeric.math.sinh(710))); assert.ok(Number.isFinite(numeric.math.cosh(710)));
});

test('String classic methods preserve surrogate pairs and validate inputs',()=>{
  assert.equal(string.fromCodePoint(0x1f600),'😀');
  assert.equal(string.methods.codePointAt.call('😀',0),0x1f600); assert.equal(string.methods.codePointAt.call('😀',-0.5),0x1f600);
  assert.equal(string.methods.trim.call('\uFEFF hello \u00a0'),'hello');
  assert.equal(string.methods.startsWith.call('foobar','foo'),true);
  assert.equal(string.methods.endsWith.call('foobar','bar'),true);
  assert.equal(string.methods.includes.call('foobar','oba'),true);
  assert.equal(string.methods.repeat.call('ab',3),'ababab'); assert.equal(string.methods.repeat.call('ab',-0.5),'');
  assert.throws(()=>string.fromCodePoint(0x110000),RangeError);
});

test('Function.bind preserves bound arguments and constructor behavior',()=>{
  function Pair(a,b){this.sum=a+b;}
  Pair.prototype.kind='pair';
  const Bound=fn.bind.call(Pair,{ignored:true},2);
  assert.equal(Bound(3),undefined);
  const instance=new Bound(5);
  assert.equal(instance.sum,7); assert.equal(instance.kind,'pair');
  assert.throws(()=>fn.bind.call({},null),TypeError);
});

test('all new shims register with the selective CrossJS installer',async()=>{
  const cross=require('../../src/index.cjs');
  const ids=['es.array.classic','es.object.classic','es.number.math','es.string.classic','es.function.bind'];
  for(const id of ids) assert.ok(cross.polyfills[id]);
  function ArrayShim(){} function ObjectShim(){} function NumberShim(){} function StringShim(){} function FunctionShim(){}
  ArrayShim.prototype={}; ObjectShim.prototype={}; NumberShim.prototype={}; StringShim.prototype={}; FunctionShim.prototype={};
  const realm={Array:ArrayShim,Object:ObjectShim,Number:NumberShim,String:StringShim,Function:FunctionShim,Math:{}};
  cross.install({global:realm,features:ids});
  assert.equal(typeof realm.Array.prototype.find,'function'); assert.equal(typeof realm.Array.from,'function');
  assert.equal(typeof realm.Object.entries,'function'); assert.equal(typeof realm.Number.isSafeInteger,'function');
  assert.equal(typeof realm.Math.hypot,'function'); assert.equal(typeof realm.String.prototype.codePointAt,'function');
  assert.equal(typeof realm.Function.prototype.bind,'function');
  const esm=await import('../../index.mjs'); for(const id of ids) assert.ok(esm.polyfills[id]);
});
