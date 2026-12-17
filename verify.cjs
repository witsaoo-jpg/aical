const assert=require('node:assert/strict');
const fs=require('node:fs');
const solver=require('./solver.js');
const src=fs.readFileSync('app.js','utf8');
const html=fs.readFileSync('index.html','utf8');
const ids=new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
for(const [,id] of src.matchAll(/\$\('([^']+)'\)/g))assert(ids.has(id),id);
const {applyMove,SOLVED,parseMoves,inv}=new Function(src.slice(src.indexOf('const FACES'),src.indexOf('// state'))+'return {applyMove,SOLVED,parseMoves,inv}')();
const swap=(i,j,a=SOLVED.slice())=>{[a[i],a[j]]=[a[j],a[i]];return a};
assert.equal(solver.toCube(swap(8,29)).err,'corner');
assert.equal(solver.toCube(swap(5,10)).err,'flip');
assert.equal(solver.toCube(swap(10,19)).err,'parity');
assert.equal(solver.toCube(swap(8,20,swap(8,9))).err,'twist');
assert.throws(()=>parseMoves('Q'));
solver.build();
const demo=parseMoves(src.match(/\$\('scr'\).value="([^"]+)"/)[1]);
let seed=13;
for(let i=0;i<60;i++){
 const moves=i===0?demo:i<=18?[i-1]:Array.from({length:24},()=>((seed=seed*16807%2147483647)%18));
 const state=moves.reduce(applyMove,SOLVED);
 if(!i)console.log('demo',state.join('').match(/.{9}/g));
 assert.deepEqual(moves.slice().reverse().map(inv).reduce(applyMove,state),SOLVED);
 const {cube,err}=solver.toCube(state);assert(!err);
 const result=solver.solve(cube,25);
 assert.deepEqual(result.reduce(applyMove,state),SOLVED);
}
console.log('60 legal positions solved, 4 impossible states rejected, invalid notation rejected, all DOM references present');
