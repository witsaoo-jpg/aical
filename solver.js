// Kociemba two-phase search. Input facelets are ordered URFDLB.

const Z8=[0,0,0,0,0,0,0,0],Z12=[0,0,0,0,0,0,0,0,0,0,0,0];
const BASIC=[
 [[3,0,1,2,4,5,6,7],Z8,[3,0,1,2,4,5,6,7,8,9,10,11],Z12],
 [[4,1,2,0,7,5,6,3],[2,0,0,1,1,0,0,2],[8,1,2,3,11,5,6,7,4,9,10,0],Z12],
 [[1,5,2,3,0,4,6,7],[1,2,0,0,2,1,0,0],[0,9,2,3,4,8,6,7,1,5,10,11],[0,1,0,0,0,1,0,0,1,1,0,0]],
 [[0,1,2,3,5,6,7,4],Z8,[0,1,2,3,5,6,7,4,8,9,10,11],Z12],
 [[0,2,6,3,4,1,5,7],[0,1,2,0,0,2,1,0],[0,1,10,3,4,5,9,7,8,2,6,11],Z12],
 [[0,1,3,7,4,5,2,6],[0,0,1,2,0,0,2,1],[0,1,2,11,4,5,6,10,8,9,3,7],[0,0,0,1,0,0,0,1,0,0,1,1]]];
function mul(a,b){const cp=[],co=[],ep=[],eo=[];for(let i=0;i<8;i++){const j=b[0][i];cp[i]=a[0][j];co[i]=(a[1][j]+b[1][i])%3}for(let i=0;i<12;i++){const j=b[2][i];ep[i]=a[2][j];eo[i]=(a[3][j]+b[3][i])%2}return[cp,co,ep,eo]}
const MV=[];for(let f=0;f<6;f++){let c=BASIC[f];for(let p=0;p<3;p++){MV.push(c);c=mul(c,BASIC[f])}}
const SOLVED=[[0,1,2,3,4,5,6,7],Z8,[0,1,2,3,4,5,6,7,8,9,10,11],Z12];
const P2=[0,1,2,9,10,11,4,13,7,16],P2S=new Set(P2);
function twist(c){let t=0;for(let i=0;i<7;i++)t=t*3+c[1][i];return t}
function flip(c){let t=0;for(let i=0;i<11;i++)t=t*2+c[3][i];return t}
function C(n,k){if(k>n||k<0)return 0;let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return Math.round(r)}
function slc(c){let a=0,x=0;for(let j=11;j>=0;j--)if(c[2][j]>=8){a+=C(11-j,x+1);x++}return a}
function rank(p){let r=0;const n=p.length;for(let i=0;i<n;i++){let k=0;for(let j=i+1;j<n;j++)if(p[j]<p[i])k++;r=r*(n-i)+k}return r}
const cperm=c=>rank(c[0]),udp=c=>rank(c[2].slice(0,8)),sperm=c=>rank(c[2].slice(8).map(x=>x-8));
function buildMT(coord,moves,size){const nm=moves.length,t=new Int32Array(size*nm),reps=new Array(size),c0=coord(SOLVED);reps[c0]=SOLVED;const q=[c0];for(let qi=0;qi<q.length;qi++){const c=q[qi],s=reps[c];for(let k=0;k<nm;k++){const ns=mul(s,moves[k]),nc=coord(ns);t[c*nm+k]=nc;if(reps[nc]===undefined){reps[nc]=ns;q.push(nc)}}}return t}
function buildPrune(m1,n1,m2,n2,nm){const d=new Uint8Array(n1*n2).fill(255);d[0]=0;let fr=[0],depth=0;while(fr.length){const nx=[];for(const i of fr){const a=(i/n2)|0,b=i-a*n2;for(let m=0;m<nm;m++){const j=m1[a*nm+m]*n2+m2[b*nm+m];if(d[j]===255){d[j]=depth+1;nx.push(j)}}}fr=nx;depth++}return d}
let T=null;
function build(prog){const m2=P2.map(i=>MV[i]);T={};const jobs=[
 ()=>T.tw=buildMT(twist,MV,2187),()=>T.fl=buildMT(flip,MV,2048),()=>T.sl=buildMT(slc,MV,495),
 ()=>T.cp=buildMT(cperm,m2,40320),()=>T.ud=buildMT(udp,m2,40320),()=>T.sp=buildMT(sperm,m2,24),
 ()=>T.ts=buildPrune(T.tw,2187,T.sl,495,18),()=>T.fs=buildPrune(T.fl,2048,T.sl,495,18),
 ()=>T.cs=buildPrune(T.cp,40320,T.sp,24,10),()=>T.us=buildPrune(T.ud,40320,T.sp,24,10)];
 jobs.forEach((j,i)=>{j();prog&&prog(i+1,jobs.length)})}
const CF=[[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]];
const EF=[[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],[30,43],[34,52],[23,12],[21,41],[50,39],[48,14]];
const CC=["URF","UFL","ULB","UBR","DFR","DLF","DBL","DRB"],EC=["UR","UF","UL","UB","DR","DF","DL","DB","FR","FL","BL","BR"];
function parity(p){let s=0;for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if(p[j]<p[i])s^=1;return s}
function toCube(s){const cp=[],co=[],ep=[],eo=[];
 for(let i=0;i<8;i++){const fl=CF[i];let o=-1;for(let k=0;k<3;k++)if(s[fl[k]]==='U'||s[fl[k]]==='D'){o=k;break}if(o<0)return{err:'corner',indices:fl};const a=s[fl[(o+1)%3]],b=s[fl[(o+2)%3]];const j=CC.findIndex(c=>c[1]===a&&c[2]===b);if(j<0||CC[j][0]!==s[fl[o]])return{err:'corner',indices:fl};cp[i]=j;co[i]=o}
 for(let i=0;i<12;i++){const a=s[EF[i][0]],b=s[EF[i][1]];let j=EC.indexOf(a+b);if(j>=0){ep[i]=j;eo[i]=0}else{j=EC.indexOf(b+a);if(j<0)return{err:'edge',indices:EF[i]};ep[i]=j;eo[i]=1}}
 if(new Set(cp).size<8)return{err:'corner'};if(new Set(ep).size<12)return{err:'edge'};
 if(co.reduce((x,y)=>x+y)%3)return{err:'twist'};if(eo.reduce((x,y)=>x+y)%2)return{err:'flip'};if(parity(cp)!==parity(ep))return{err:'parity'};
 return{cube:[cp,co,ep,eo]}}
function solve(cube,timeout){const deadline=Date.now()+timeout,path=[],path2=[],STOP={};let best=null, nodes=0;
 function checkTime(){if((++nodes & 8191)===0 && Date.now()>deadline+(best?0:10000))throw STOP}
 function p2(c,u,s,togo,last){checkTime();if(togo===0)return c===0&&u===0&&s===0;for(let k=0;k<10;k++){const m=P2[k],f=(m/3)|0;if(f===last||f===last-3)continue;const nc=T.cp[c*10+k],nu=T.ud[u*10+k],ns=T.sp[s*10+k];let h=T.cs[nc*24+ns];const h2=T.us[nu*24+ns];if(h2>h)h=h2;if(h>=togo)continue;path2.push(m);if(p2(nc,nu,ns,togo-1,f))return true;path2.pop()}return false}
 function start2(){if(best&&Date.now()>deadline)throw STOP;const n1=path.length,limit=(best?best.length-1:30)-n1;if(limit<0)return;let c=cube;for(const m of path)c=mul(c,MV[m]);const cc=cperm(c),u=udp(c),s=sperm(c),h=Math.max(T.cs[cc*24+s],T.us[u*24+s]);if(h>limit)return;const last=n1?(path[n1-1]/3|0):-1;for(let d=h;d<=limit;d++){path2.length=0;if(p2(cc,u,s,d,last)){best=path.concat(path2);return}}}
 function p1(tw,fl,sl,togo,last){checkTime();if(togo===0){if(tw===0&&fl===0&&sl===0&&(last===-1||!P2S.has(path[path.length-1])))start2();return}for(let f=0;f<6;f++){if(f===last||f===last-3)continue;for(let k=0;k<3;k++){const m=f*3+k,a=T.tw[tw*18+m],b=T.fl[fl*18+m],s=T.sl[sl*18+m];let h=T.ts[a*495+s];const h2=T.fs[b*495+s];if(h2>h)h=h2;if(h>=togo)continue;path.push(m);p1(a,b,s,togo-1,f);path.pop()}}}
 const tw=twist(cube),fl=flip(cube),sl=slc(cube);
 try{for(let d=0;d<=30;d++){if(best&&d>=best.length)break;p1(tw,fl,sl,d,-1)}}catch(e){if(e!==STOP)throw e}
 return best}
if(typeof self!=='undefined'&&typeof self.postMessage==='function'&&typeof window==='undefined'){
 self.onmessage=e=>{const d=e.data;
  if(d.t==='init'){if(!T)build((i,n)=>self.postMessage({t:'prog',i,n}));self.postMessage({t:'ready'});return}
  if(d.t==='solve'){if(!T)build();const r=toCube(d.f);if(r.err){self.postMessage({t:'err',code:r.err,indices:r.indices,id:d.id});return}
   const t0=Date.now(),moves=solve(r.cube,d.timeout||1500);self.postMessage({t:'sol',moves,ms:Date.now()-t0,id:d.id})}}}
if(typeof module!=='undefined')module.exports={build,toCube,solve,mul,MV,SOLVED};
