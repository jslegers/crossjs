// GENERATED from src/util/ml/metrics.cjs. Do not edit.
const module = { exports: {} };
(function (module, exports) {
/** Lightweight vector distances and regression metrics for util.ml. */
function pair(a,b){const x=Array.from(a),y=Array.from(b);if(x.length!==y.length)throw new RangeError('vectors must have equal length');for(const v of x.concat(y))if(typeof v!=='number'||!Number.isFinite(v))throw new TypeError('vectors must contain finite numbers');return[x,y];}
function euclideanDistance(a,b){const[x,y]=pair(a,b);let sum=0;for(let i=0;i<x.length;i++){const d=x[i]-y[i];sum+=d*d;}return Math.sqrt(sum);}
function manhattanDistance(a,b){const[x,y]=pair(a,b);let sum=0;for(let i=0;i<x.length;i++)sum+=Math.abs(x[i]-y[i]);return sum;}
function chebyshevDistance(a,b){const[x,y]=pair(a,b);let max=0;for(let i=0;i<x.length;i++)max=Math.max(max,Math.abs(x[i]-y[i]));return max;}
function minkowskiDistance(a,b,p=2){if(!(p>0)||!Number.isFinite(p))throw new RangeError('p must be positive and finite');const[x,y]=pair(a,b);let sum=0;for(let i=0;i<x.length;i++)sum+=Math.pow(Math.abs(x[i]-y[i]),p);return Math.pow(sum,1/p);}
function hammingDistance(a,b){const x=Array.from(a),y=Array.from(b);if(x.length!==y.length)throw new RangeError('vectors must have equal length');let count=0;for(let i=0;i<x.length;i++)if(!Object.is(x[i],y[i]))count++;return count;}
function cosineSimilarity(a,b){const[x,y]=pair(a,b);let dot=0,xx=0,yy=0;for(let i=0;i<x.length;i++){dot+=x[i]*y[i];xx+=x[i]*x[i];yy+=y[i]*y[i];}return xx===0||yy===0?0:dot/Math.sqrt(xx*yy);}
function pearsonCorrelation(a,b){const[x,y]=pair(a,b);if(x.length<2)return null;const mx=x.reduce((s,v)=>s+v,0)/x.length,my=y.reduce((s,v)=>s+v,0)/y.length;let covariance=0,vx=0,vy=0;for(let i=0;i<x.length;i++){const dx=x[i]-mx,dy=y[i]-my;covariance+=dx*dy;vx+=dx*dx;vy+=dy*dy;}return vx===0||vy===0?null:covariance/Math.sqrt(vx*vy);}
function meanAbsoluteError(actual,predicted){const[a,p]=pair(actual,predicted);if(!a.length)return null;let sum=0;for(let i=0;i<a.length;i++)sum+=Math.abs(a[i]-p[i]);return sum/a.length;}
function meanSquaredError(actual,predicted){const[a,p]=pair(actual,predicted);if(!a.length)return null;let sum=0;for(let i=0;i<a.length;i++){const d=a[i]-p[i];sum+=d*d;}return sum/a.length;}
function rootMeanSquaredError(actual,predicted){const value=meanSquaredError(actual,predicted);return value===null?null:Math.sqrt(value);}
function rSquared(actual,predicted){const[a,p]=pair(actual,predicted);if(!a.length)return null;const mean=a.reduce((s,v)=>s+v,0)/a.length;let residual=0,total=0;for(let i=0;i<a.length;i++){const d=a[i]-p[i],t=a[i]-mean;residual+=d*d;total+=t*t;}return total===0?null:1-residual/total;}
function distanceMatrix(vectors,distance=euclideanDistance){if(typeof distance!=='function')throw new TypeError('distance must be a function');const rows=Array.from(vectors);const matrix=rows.map(()=>new Array(rows.length).fill(0));for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){const value=distance(rows[i],rows[j]);if(!Number.isFinite(value)||value<0)throw new RangeError('distance must return a finite non-negative number');matrix[i][j]=matrix[j][i]=value;}return matrix;}
module.exports={euclideanDistance,manhattanDistance,chebyshevDistance,minkowskiDistance,hammingDistance,cosineSimilarity,pearsonCorrelation,meanAbsoluteError,meanSquaredError,rootMeanSquaredError,rSquared,distanceMatrix};
})(module, module.exports);
export default module.exports;
export const { euclideanDistance, manhattanDistance, chebyshevDistance, minkowskiDistance, hammingDistance, cosineSimilarity, pearsonCorrelation, meanAbsoluteError, meanSquaredError, rootMeanSquaredError, rSquared, distanceMatrix } = module.exports;
