{
const $=id=>document.getElementById(id);
const FACES='URFDLB';
const COL={U:'#fafbff',R:'#ff374a',F:'#14cd82',D:'#ffda24',L:'#ff851e',B:'#2975ff'};
const CNAME={U:'ขาว',R:'แดง',F:'เขียว',D:'เหลือง',L:'ส้ม',B:'น้ำเงิน'};
const FNAME={U:'บน',R:'ขวา',F:'หน้า',D:'ล่าง',L:'ซ้าย',B:'หลัง'};
const AX={U:[0,1,0],R:[1,0,0],F:[0,0,1],D:[0,-1,0],L:[-1,0,0],B:[0,0,-1]};
const MN=[];for(const f of FACES)for(const s of['',"2","'"])MN.push(f+s);

// sticker geometry: index -> position and outward normal (x right, y up, z front)
const POS=[];
for(let f=0;f<6;f++)for(let r=0;r<3;r++)for(let c=0;c<3;c++){const F=FACES[f];let p;
 if(F==='U')p=[c-1,1,r-1];else if(F==='R')p=[1,1-r,1-c];else if(F==='F')p=[c-1,1-r,1];
 else if(F==='D')p=[c-1,-1,1-r];else if(F==='L')p=[-1,1-r,c-1];else p=[1-c,1-r,-1];
 POS.push({p,n:AX[F]})}
const key=(p,n)=>p.join()+'|'+n.join();
const IDX=new Map(POS.map((o,i)=>[key(o.p,o.n),i]));
const cross=(a,v)=>[a[1]*v[2]-a[2]*v[1],a[2]*v[0]-a[0]*v[2],a[0]*v[1]-a[1]*v[0]];
const dot=(a,v)=>a[0]*v[0]+a[1]*v[1]+a[2]*v[2];
const rot=(v,a)=>{const x=cross(a,v),d=dot(a,v);return[a[0]*d-x[0]+0,a[1]*d-x[1]+0,a[2]*d-x[2]+0]};
const PERM=[...FACES].map(F=>{const a=AX[F],pm=[...Array(54).keys()];POS.forEach((o,i)=>{if(dot(o.p,a)===1)pm[IDX.get(key(rot(o.p,a),rot(o.n,a)))]=i});return pm});
const applyMove=(s,m)=>{const pm=PERM[(m/3)|0];for(let t=0;t<=m%3;t++)s=pm.map(i=>s[i]);return s};
const inv=m=>((m/3)|0)*3+[2,1,0][m%3];
const SOLVED=[...FACES].flatMap(f=>Array(9).fill(f));
function parseMoves(t){const out=[];for(let w of t.replace(/[’`]/g,"'").replace(/[(),]/g,' ').split(/\s+/)){if(!w)continue;w=w.replace("2'","2");w=w[0].toUpperCase()+w.slice(1);const i=MN.indexOf(w);if(i<0)throw new Error(w);out.push(i)}return out}

// state
let cur=SOLVED.slice(),sol=null,pos=0,start=null,paint='U',playing=false,busy=false,rx=-27,ry=-35;

// 3D cube
const cubeEl=$('cube'),scene=$('scene'),stEls=[],cubies=[];
for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){if(!x&&!y&&!z)continue;
 const el=document.createElement('div');el.className='cb';
 el.innerHTML=[...FACES].map(F=>{const i=IDX.get(key([x,y,z],AX[F]));return `<div class="fc f${F}">${i===undefined?'':`<span class="st" data-i="${i}"></span>`}</div>`}).join('');
 cubeEl.appendChild(el);const c={p:[x,y,z],el};cubies.push(c);place(c,'')}
cubeEl.querySelectorAll('.st').forEach(s=>stEls[+s.dataset.i]=s);
function place(c,pre){const[x,y,z]=c.p;c.el.style.transform=`${pre} translate3d(calc(${x}*var(--s)),calc(${-y}*var(--s)),calc(${z}*var(--s)))`}
function rotM(a,th){const C=Math.cos(th),S=Math.sin(th),t=1-C,[x,y,z]=a;
 const R=[[C+x*x*t,x*y*t-z*S,x*z*t+y*S],[y*x*t+z*S,C+y*y*t,y*z*t-x*S],[z*x*t-y*S,z*y*t+x*S,C+z*z*t]];
 const f=[1,-1,1],M=R.map((r,i)=>r.map((v,j)=>v*f[i]*f[j]));
 return `matrix3d(${M[0][0]},${M[1][0]},${M[2][0]},0,${M[0][1]},${M[1][1]},${M[2][1]},0,${M[0][2]},${M[1][2]},${M[2][2]},0,0,0,0,1)`}
function view(){cubeEl.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`}
function size(){const r=scene.getBoundingClientRect();document.documentElement.style.setProperty('--s',Math.max(26,Math.min(138,r.width/5.85,r.height/6.15))+'px')}
const ro=new ResizeObserver(size);ro.observe(scene);view();

const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const dur=()=>reduce?0:1200/(+$('speed').value)+70;
function animate(m){return new Promise(res=>{
 const a=AX[FACES[(m/3)|0]],q=[1,2,-1][m%3],layer=cubies.filter(c=>dot(c.p,a)===1),ms=dur()*(q===2?1.4:1),t0=performance.now();
 $('now').textContent=MN[m];
 const step=now=>{const t=ms?Math.min(1,(now-t0)/ms):1,e=t<.5?2*t*t:1-((-2*t+2)**2)/2;
  layer.forEach(c=>place(c,t<1?rotM(a,-q*Math.PI/2*e):''));
  if(t<1)requestAnimationFrame(step);else{cur=applyMove(cur,m);res()}};
 requestAnimationFrame(step)})}

// The net and the model share the same URFDLB sticker indices.
const ink=f=>'UDLF'.includes(f)?'#171837':'#fff';
const swatch=f=>'--color:'+COL[f]+';color:'+ink(f);
const editHistory=[];
let wrong=[],computing=false,reqId=0,worker;
const solved=s=>s.every((f,i)=>f===SOLVED[i]);
for (const f of FACES){
 const face=document.createElement('div');
 face.className='face';
 face.style.gridArea=f;
 for(let k=0;k<9;k++){
  const b=document.createElement('button');
  b.dataset.i=FACES.indexOf(f)*9+k;
  if(k===4){b.disabled=true;b.textContent=f}
  face.appendChild(b);
 }
 $('net').appendChild(face);
 const b=document.createElement('button');
 b.dataset.c=f;
 b.style.cssText=swatch(f);
 b.title='สี'+CNAME[f];
 b.setAttribute('aria-label',b.title);
 b.setAttribute('aria-pressed',f===paint);
 b.appendChild(document.createElement('small')).hidden=true;
 $('pal').appendChild(b);
}
const netEls=[...$('net').querySelectorAll('button')];
$('pal').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 paint=b.dataset.c;
 for(const x of $('pal').children)x.setAttribute('aria-pressed',x===b);
};
function counts(){
 const count=Object.fromEntries([...FACES].map(f=>[f,0]));
 for(const f of cur)count[f]++;
 return count;
}
function setStatus(t,c=''){const s=$('status');s.textContent=t;s.className=c}
function countWarning(){
 const total=counts(),bad=[...FACES].filter(f=>total[f]!==9);
 if(bad.length)setStatus(bad.map(f=>CNAME[f]+' '+total[f]).join(' · ')+' — ต้องมีสีละ 9 ช่อง','err');
 return bad.length;
}
function setSticker(i){
 if(i%9===4||busy||sol||cur[i]===paint)return;
 editHistory.push({i,was:cur[i],scr:$('scr').value});
 if(editHistory.length>100)editHistory.shift();
 cur[i]=paint;$('scr').value='';clearSol();render();countWarning();
}
$('undo').onclick=()=>{
 if(!editHistory.length||busy||sol)return;
 const {i,was,scr}=editHistory.pop();
 cur[i]=was;$('scr').value=scr;clearSol();render();countWarning();
};
$('net').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)setSticker(+b.dataset.i)};
function render(){
 const total=counts();
 for(const b of $('pal').children){
  const n=total[b.dataset.c];
  b.firstChild.hidden=n===9;b.firstChild.textContent=n+'/9';
  b.setAttribute('aria-label',b.title+' '+n+' ช่อง');
 }
 cur.forEach((f,i)=>{
  stEls[i].style.backgroundColor=COL[f];
  const b=netEls[i];b.style.cssText=swatch(f);
  b.classList.toggle('wrong',wrong.includes(i));
  b.title=FNAME[FACES[Math.floor(i/9)]]+' ช่อง '+(i%9+1)+' สี'+CNAME[f];
  b.setAttribute('aria-label',b.title);
 });
 $('editor').hidden=$('solve').hidden=!!sol;
 $('solution').hidden=!sol;
 $('undo').hidden=!editHistory.length;
 $('solve').disabled=computing;
 $('solveLabel').textContent=computing?'กำลังคำนวณ…':'หาวิธีแก้';
 for(const id of ['rand','reset','moves','back','timerTab'])$(id).disabled=busy;
 if(!sol){$('now').textContent='';return}
 const done=pos===sol.length;
 const move=done?'':MN[sol[pos]];
 $('now').textContent=move;
 $('turn').textContent=done?'✓':move;
 $('direction').textContent=done?'เรียงสีครบทั้ง 6 ด้านแล้ว':'หมุนด้าน'+FNAME[move[0]]+' '+['ตามเข็ม 90°','ครึ่งรอบ 180°','ทวนเข็ม 90°'][sol[pos]%3];
 $('chips').innerHTML=sol.map((m,i)=>`<button class="chip ${i<pos?'done':''} ${i===pos?'cur':''}" data-k="${i}" aria-label="ท่าที่ ${i+1} ${MN[m]}">${MN[m]}</button>`).join('');
 $('first').disabled=$('prev').disabled=busy||pos===0;
 $('next').disabled=$('last').disabled=busy||done;
 $('play').disabled=(busy&&!playing);
 $('playico').innerHTML=playing?'<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>':'<path d="M7 5v14l11-7z"/>';
 $('play').setAttribute('aria-label',playing?'หยุด':done?'เล่นอีกครั้ง':'เล่น');
 setStatus(done?'สำเร็จทั้งหมด '+pos+' ท่า':'ท่าที่ '+(pos+1)+' จาก '+sol.length,'ok');
}
function clearSol(){
 reqId++;computing=false;wrong=[];sol=null;pos=0;start=null;playing=false;setStatus('');
}
function setCube(s){
 if(busy)return;
 cur=s;editHistory.length=0;clearSol();render();
}
function resetView(){rx=-27;ry=-35;view()}
$('center').onclick=resetView;
function expand(){
 const big=$('stage').classList.toggle('big');
 const b=$('expand');
 b.title=big?'ย่อมุมมอง':'ขยายมุมมอง';b.setAttribute('aria-label',b.title);
 b.querySelector('path').setAttribute('d',big?'M6 6l12 12M6 18 18 6':'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5');
}
$('expand').onclick=expand;
$('back').onclick=()=>{if(!busy){cur=start.slice();clearSol();render()}};
$('speed').oninput=()=>{$('rate').textContent=$('speed').value};

// Discard replies if stickers changed while the worker was searching.
const ERR={
 corner:'สีของชิ้นมุมไม่ตรงกับรูบิคจริง ลองตรวจทั้งสามสีที่มุม',
 edge:'สีของชิ้นขอบไม่ถูกต้อง ลองตรวจคู่สีที่ขอบ',
 twist:'พบมุมบิดผิดทิศ ตรวจสีที่มุมทั้ง 8 ชิ้น',
 flip:'พบขอบพลิกผิดทิศ ตรวจคู่สีของขอบทั้ง 12 ชิ้น',
 parity:'ตำแหน่งชิ้นส่วนสลับกันผิดคู่ ลองตรวจสีและทิศของแต่ละหน้าอีกครั้ง'
};
function workerError(){
 worker?.terminate();worker=null;computing=false;render();
 if(!sol)setStatus('เปิดตัวคำนวณไม่ได้ กรุณาโหลดหน้าเว็บใหม่','err');
}
function initWorker(){
 try{
  worker=new Worker('solver.js');
  worker.onerror=workerError;
  worker.onmessage=({data:d})=>{
   if(d.id!==reqId||!computing)return;
   computing=false;
   if(d.t==='err'){
    wrong=d.indices||[];render();setStatus(ERR[d.code]+(wrong.length?'ที่ทำกรอบไว้':''),'err');return;
   }
   if(!Array.isArray(d.moves)||!solved(d.moves.reduce(applyMove,cur.slice()))){
    render();setStatus('ตรวจคำตอบไม่สำเร็จ ลองกดหาวิธีแก้อีกครั้ง','err');return;
   }
   sol=d.moves;start=cur.slice();pos=0;resetView();render();
   if(!$('solver').hidden&&innerWidth<=810)$('stage').scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});
  };
  worker.postMessage({t:'init'});
 }catch{workerError()}
}
function doSolve(){
 if(busy||computing||sol)return;
 if(countWarning())return;
 if(solved(cur)){setStatus('เรียงสีครบแล้ว ลองสุ่มสีเพื่อเริ่มใหม่','ok');return}
 if(!worker)initWorker();
 if(!worker)return;
 computing=true;render();setStatus('');
 worker.postMessage({t:'solve',f:cur.join(''),id:++reqId,timeout:650});
}
$('solve').onclick=doSolve;
function stop(){playing=false}
async function step(delta){
 if(busy||!sol||pos+delta<0||pos+delta>sol.length)return;
 busy=true;render();
 await animate(delta>0?sol[pos]:inv(sol[pos-1]));
 pos+=delta;busy=false;render();
}
let playback=0;
async function play(){
 if(!sol||busy||playing)return;
 if(pos===sol.length)jump(0);
 const id=++playback;playing=true;
 while(id===playback&&playing&&sol&&pos<sol.length){
  await step(1);
  if(sol&&pos<sol.length)await new Promise(resolve=>setTimeout(resolve,Math.max(130,1100-Number($('speed').value)*100)));
 }
 if(id===playback){stop();render()}
}
$('play').onclick=()=>playing?(stop(),render()):play();
$('next').onclick=()=>{stop();step(1)};
$('prev').onclick=()=>{stop();step(-1)};
function jump(k){
 if(busy||!sol)return;
 stop();cur=sol.slice(0,k).reduce(applyMove,start.slice());pos=k;render();
}
$('first').onclick=()=>jump(0);$('last').onclick=()=>jump(sol.length);
$('chips').onclick=e=>{const b=e.target.closest('.chip');if(b)jump(+b.dataset.k)};
$('reset').onclick=()=>{$('scr').value='';resetView();setCube(SOLVED.slice())};
$('rand').onclick=()=>{
 const mv=[];let last=-1;
 while(mv.length<22){
  const m=Math.floor(Math.random()*18);
  if(((m/3)|0)===last)continue;
  mv.push(m);last=(m/3)|0;
 }
 $('scr').value=mv.map(m=>MN[m]).join(' ');resetView();setCube(mv.reduce(applyMove,SOLVED.slice()));
};
let savedMoves='';
$('moves').onclick=()=>{
 stop();render();savedMoves=$('scr').value;$('moveError').textContent='';$('notation').showModal();$('scr').select();
};
$('notation').onclose=()=>{$('scr').value=savedMoves};
$('mclose').onclick=()=>$('notation').close();
function applyScr(){
 try{
  const mv=parseMoves($('scr').value);
  if(!mv.length){$('moveError').textContent='กรุณาป้อนท่าสลับ';return}
  savedMoves=mv.map(m=>MN[m]).join(' ');$('notation').close();resetView();setCube(mv.reduce(applyMove,SOLVED.slice()));
 }catch(e){$('moveError').textContent='ไม่รู้จักท่า “'+e.message+'”'}
}
$('apply').onclick=applyScr;
$('scr').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();applyScr()}};
function showTimer(on){
 if(busy)return;
 stop();render();
 if(!on&&tst!=='idle'){clearTimeout(holdT);cancelAnimationFrame(raf);tst='idle';cls('');$('tdisp').textContent=times.length?fmt(val(times.at(-1))):'0.00'}
 $('timer').hidden=!on;$('solver').hidden=on;
 $('solverTab').setAttribute('aria-pressed',!on);$('timerTab').setAttribute('aria-pressed',on);
}
$('timerTab').onclick=()=>showTimer(true);
$('solverTab').onclick=()=>showTimer(false);
$('help').onclick=()=>{stop();render();$('manual').showModal()};
$('hclose').onclick=()=>$('manual').close();
function theme(dark){
 document.documentElement.classList.toggle('dark',dark);
 $('theme').setAttribute('aria-label',dark?'โหมดสว่าง':'โหมดมืด');
 document.querySelector('meta[name="theme-color"]').content=dark?'#030406':'#f6f7ff';
}
try{theme(localStorage.getItem('cubeiq-theme')!=='light')}catch{theme(true)}
$('theme').onclick=()=>{
 const dark=!document.documentElement.classList.contains('dark');theme(dark);
 try{localStorage.setItem('cubeiq-theme',dark?'dark':'light')}catch{}
};
// ---- scan from photos
const ORDER=['F','R','B','L','U','D'],TOPF={U:'B',R:'U',F:'U',D:'F',L:'U',B:'U'};
const PRIOR={U:[225,225,220],R:[185,30,40],F:[25,145,75],D:[225,205,35],L:[235,105,30],B:[30,75,180]};
function lab(c){const f=v=>{v/=255;return v>.04045?((v+.055)/1.055)**2.4:v/12.92},[r,g,b]=c.map(f);
 let x=(r*.4124+g*.3576+b*.1805)/.95047,y=r*.2126+g*.7152+b*.0722,z=(r*.0193+g*.1192+b*.9505)/1.08883;
 const h=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;x=h(x);y=h(y);z=h(z);return[116*y-16,500*(x-y),200*(y-z)]}
const dist=(a,b)=>Math.hypot((a[0]-b[0])*.5,a[1]-b[1],a[2]-b[2]);
let sc={k:0,smp:{}},src=null,box=null;
const cv=$('cv'),dlg=$('dlg');
function refs(cur9){const R={};for(const F of FACES){R[F]=lab(sc.smp[F]?sc.smp[F][4]:PRIOR[F])}if(cur9)R[ORDER[sc.k]]=lab(cur9[4]);return R}
function nearest(c,R){let b=null,bd=1e9;const l=lab(c);for(const F of FACES){const d=dist(l,R[F]);if(d<bd){bd=d;b=F}}return b}
function scanStep(){const F=ORDER[sc.k],T=TOPF[F];
 $('steps').innerHTML=ORDER.map((f,i)=>`<i class="${i===sc.k?'on':''}" style="${i<sc.k||i===sc.k?`background:${COL[f]}`:''}"></i>`).join('');
 $('mini').innerHTML=`<b style="background:${COL[T]}"></b><div>${Array.from({length:9},(_,i)=>`<span style="${i===4?`background:${COL[F]}`:''}"></span>`).join('')}</div>`;
 $('ginst').innerHTML=`หน้า ${sc.k+1} จาก 6: หัน<b>หน้าสี${CNAME[F]}</b>เข้ากล้อง ให้ด้าน<b>สี${CNAME[T]}</b>อยู่ด้านบนของภาพ`;
 src=null;$('cv').hidden=true;$('cvp').hidden=false;$('snext').disabled=$('rotate').disabled=$('bsize').disabled=true;
 $('snext').textContent=sc.k===5?'อ่านหน้าสุดท้ายแล้วใช้สี':'อ่านหน้านี้';$('sback').disabled=sc.k===0;$('fcam').value=$('fpick').value=''}
function openScan(){if(busy)return;clearSol();render();sc={k:0,smp:{}};dlg.showModal();scanStep()}
function loadFile(f){if(!f)return;const url=URL.createObjectURL(f),im=new Image();
 im.onload=()=>{const k=Math.min(1,900/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);setSrc(c)};
 im.onerror=()=>{$('cvp').textContent='เปิดรูปนี้ไม่ได้ ลองรูปอื่น';URL.revokeObjectURL(url)};im.src=url}
function setSrc(c){src=c;box={x:c.width/2,y:c.height/2,s:Math.min(c.width,c.height)*.7};$('bsize').value=70;
 $('cv').hidden=false;$('cvp').hidden=true;$('snext').disabled=$('rotate').disabled=$('bsize').disabled=false;drawScan()}
function clampBox(){const m=Math.min(src.width,src.height);box.s=Math.max(m*.12,Math.min(m,box.s));box.x=Math.max(box.s/2,Math.min(src.width-box.s/2,box.x));box.y=Math.max(box.s/2,Math.min(src.height-box.s/2,box.y))}
function sample(){const S=Math.round(box.s),x0=Math.round(box.x-box.s/2),y0=Math.round(box.y-box.s/2),d=src.getContext('2d',{willReadFrequently:true}).getImageData(x0,y0,S,S).data,cs=S/3,out=[];
 for(let r=0;r<3;r++)for(let c=0;c<3;c++){const px=[];const a=Math.round(c*cs+cs*.28),b=Math.round(c*cs+cs*.72),u=Math.round(r*cs+cs*.28),w=Math.round(r*cs+cs*.72);
  for(let y=u;y<w;y+=2)for(let x=a;x<b;x+=2){const i=(y*S+x)*4;px.push([d[i],d[i+1],d[i+2]])}
  px.sort((p,q)=>(p[0]+p[1]+p[2])-(q[0]+q[1]+q[2]));const lo=Math.floor(px.length*.15),hi=Math.ceil(px.length*.85),mid=px.slice(lo,hi);
  out.push([0,1,2].map(k=>mid.reduce((t,p)=>t+p[k],0)/mid.length))}
 return out}
function drawScan(){if(!src)return;const W=$('cvw').clientWidth,H=Math.min(innerHeight*.55,520),k=Math.min(W/src.width,H/src.height),dpr=devicePixelRatio||1;
 cv.style.width=src.width*k+'px';cv.style.height=src.height*k+'px';cv.width=Math.round(src.width*k*dpr);cv.height=Math.round(src.height*k*dpr);
 const g=cv.getContext('2d'),z=k*dpr;g.setTransform(1,0,0,1,0,0);g.drawImage(src,0,0,cv.width,cv.height);g.setTransform(z,0,0,z,0,0);
 const{x,y,s}=box,x0=x-s/2,y0=y-s/2;g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.rect(0,0,src.width,src.height);g.rect(x0+s,y0,-s,s);g.fill('evenodd');
 g.strokeStyle='#fff';g.lineWidth=2/k;for(let i=0;i<=3;i++){g.beginPath();g.moveTo(x0+s*i/3,y0);g.lineTo(x0+s*i/3,y0+s);g.stroke();g.beginPath();g.moveTo(x0,y0+s*i/3);g.lineTo(x0+s,y0+s*i/3);g.stroke()}
 g.fillStyle='#fff';g.fillRect(x0+s-12/k,y0+s-12/k,14/k,14/k);
 const smp=sample(),R=refs(smp);smp.forEach((c,i)=>{const F=i===4?ORDER[sc.k]:nearest(c,R),cx=x0+s/6+(i%3)*s/3,cy=y0+s/6+((i/3)|0)*s/3;
  g.beginPath();g.arc(cx,cy,s/15,0,7);g.fillStyle=COL[F];g.fill();g.lineWidth=3/k;g.strokeStyle='#101114';g.stroke()})}
let sd=null;
const imgPt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*src.width/r.width,(e.clientY-r.top)*src.height/r.height,src.width/r.width]};
cv.onpointerdown=e=>{if(!src)return;const[x,y,u]=imgPt(e),bx=box.x+box.s/2,by=box.y+box.s/2;cv.setPointerCapture(e.pointerId);
 if(Math.abs(x-bx)<28*u&&Math.abs(y-by)<28*u)sd={m:'r'};else{if(Math.abs(x-box.x)>box.s/2||Math.abs(y-box.y)>box.s/2){box.x=x;box.y=y;clampBox();drawScan()}sd={m:'m',x,y,bx:box.x,by:box.y}}};
cv.onpointermove=e=>{if(!sd)return;const[x,y]=imgPt(e);if(sd.m==='m'){box.x=sd.bx+x-sd.x;box.y=sd.by+y-sd.y}else{const x0=box.x-box.s/2,y0=box.y-box.s/2;box.s=Math.max(x-x0,y-y0,20);box.x=x0+box.s/2;box.y=y0+box.s/2}
 clampBox();$('bsize').value=Math.round(box.s/Math.min(src.width,src.height)*100);drawScan()};
cv.onpointerup=cv.onpointercancel=()=>sd=null;
$('bsize').oninput=e=>{if(!src)return;box.s=e.target.value/100*Math.min(src.width,src.height);clampBox();drawScan()};
$('rotate').onclick=()=>{if(!src)return;const c=document.createElement('canvas');c.width=src.height;c.height=src.width;const g=c.getContext('2d',{willReadFrequently:true});g.translate(c.width,0);g.rotate(Math.PI/2);g.drawImage(src,0,0);setSrc(c)};
$('fcam').onchange=e=>loadFile(e.target.files[0]);$('fpick').onchange=e=>loadFile(e.target.files[0]);
$('scan').onclick=openScan;$('dclose').onclick=()=>dlg.close();
$('sback').onclick=()=>{if(sc.k>0){sc.k--;delete sc.smp[ORDER[sc.k]];scanStep()}};
$('snext').onclick=()=>{if(!src)return;sc.smp[ORDER[sc.k]]=sample();if(sc.k<5){sc.k++;scanStep()}else finishScan()};
const sro=new ResizeObserver(()=>drawScan());sro.observe($('cvw'));
function finishScan(){const R={},all=[];for(const F of FACES)R[F]=lab(sc.smp[F][4]);
 const out=SOLVED.slice(),cnt=Object.fromEntries([...FACES].map(F=>[F,1])),pairs=[];
 FACES.split('').forEach((F,f)=>sc.smp[F].forEach((c,i)=>{if(i===4)return;const l=lab(c);for(const G of FACES)pairs.push([dist(l,R[G]),f*9+i,G])}));
 pairs.sort((a,b)=>a[0]-b[0]);const done=new Set();
 for(const[,i,G]of pairs){if(done.has(i)||cnt[G]>=9)continue;out[i]=G;cnt[G]++;done.add(i)}
 dlg.close();$('scr').value='';setCube(out);setStatus('อ่านสีแล้ว กรุณาตรวจเทียบกับรูบิคจริงก่อนหาวิธีแก้')}


// ---- timer
const TK='rubik-times-v1';
let times=[];try{times=JSON.parse(localStorage.getItem(TK)||'[]');if(!Array.isArray(times))times=[]}catch(e){times=[]}
try{$('insp').checked=localStorage.getItem(TK+'-insp')==='1'}catch(e){}
$('insp').onchange=()=>{$('insp').blur();try{localStorage.setItem(TK+'-insp',$('insp').checked?'1':'0')}catch(e){}};
const saveT=()=>{try{localStorage.setItem(TK,JSON.stringify(times))}catch(e){}};
let tst='idle',t0=0,holdT=null,ins0=0,raf=0,tscr='',insPen=0;
const val=x=>x.p==='dnf'?Infinity:x.t+(x.p||0);
const fmt=ms=>{if(ms===Infinity)return'DNF';if(ms==null)return'–';const c=Math.floor(ms/10),sec=Math.floor(c/100),m=Math.floor(sec/60),r=(c%100+'').padStart(2,'0');return m?`${m}:${(sec%60+'').padStart(2,'0')}.${r}`:`${sec}.${r}`};
function aoN(n){if(times.length<n)return null;const v=times.slice(-n).map(val).sort((a,b)=>a-b).slice(1,-1);return v.includes(Infinity)?Infinity:v.reduce((a,b)=>a+b,0)/v.length}
function newScr(){const mv=[];let last=-1,prev=-1;while(mv.length<20){const m=Math.floor(Math.random()*18),f=(m/3)|0;if(f===last||(f%3===last%3&&f===prev))continue;mv.push(m);prev=last;last=f}tscr=mv.map(m=>MN[m]).join(' ');$('tscr').textContent=tscr}
function tRender(){const L=times.length;$('scnt').textContent=L;
 $('sbest').textContent=L?fmt(Math.min(...times.map(val))):'–';$('sao5').textContent=fmt(aoN(5));$('sao12').textContent=fmt(aoN(12));
 $('tempty').hidden=L>0;
 $('tlist').innerHTML=times.map((x,i)=>`<li><span class="n">${i+1}.</span><span class="v">${fmt(val(x))}${x.p===2000?' <small>(+2)</small>':''}</span><button data-a="p2" data-i="${i}" aria-pressed="${x.p===2000}">+2</button><button data-a="dnf" data-i="${i}" aria-pressed="${x.p==='dnf'}">DNF</button><button data-a="del" data-i="${i}" aria-label="ลบเวลาที่ ${i+1}">ลบ</button></li>`).reverse().join('')}
$('tlist').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,x=times[i];if(!x)return;
 if(b.dataset.a==='del')times.splice(i,1);else if(b.dataset.a==='p2')x.p=x.p===2000?0:2000;else x.p=x.p==='dnf'?0:'dnf';saveT();tRender();if(i===times.length-1||b.dataset.a==='del')$('tdisp').textContent=times.length?fmt(val(times[times.length-1])):'0.00'};
let confirmClear=false;
$('tclear').onclick=()=>{if(!times.length)return;if(!confirmClear){confirmClear=true;$('tclear').textContent='กดอีกครั้งเพื่อยืนยัน';setTimeout(()=>{confirmClear=false;$('tclear').textContent='ล้างทั้งหมด'},3000);return}
 confirmClear=false;$('tclear').textContent='ล้างทั้งหมด';times=[];saveT();tRender();$('tdisp').textContent='0.00'};
$('tnew').onclick=()=>{if(tst==='idle')newScr()};
$('tshow').onclick=()=>{if(tst!=='idle')return;showTimer(false);$('scr').value=tscr;applyScr();scene.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})};
const clk=$('clock'),cls=c=>{clk.className='clock '+c};
function tick(){const d=$('tdisp');
 if(tst==='run')d.textContent=fmt(performance.now()-t0);
 else if(tst==='insp'||tst==='ihold'||tst==='iready'){const left=15-Math.floor((performance.now()-ins0)/1000);d.textContent=left>0?left:(left>-2?'+2':'DNF')}
 if(['run','insp','ihold','iready'].includes(tst))raf=requestAnimationFrame(tick)}
function press(){
 if(tst==='run'){const t=performance.now()-t0;cancelAnimationFrame(raf);tst='stopped';cls('');
  times.push({t:Math.round(t),p:insPen,s:tscr,d:Date.now()});saveT();tRender();$('tdisp').textContent=fmt(val(times[times.length-1]));newScr();return}
 if(tst==='idle'||tst==='insp'){const wasI=tst==='insp';tst=wasI?'ihold':'hold';cls('hold');
  holdT=setTimeout(()=>{if(tst==='hold'||tst==='ihold'){tst=wasI?'iready':'ready';cls('go');if(!wasI)$('tdisp').textContent='0.00'}},350)}}
function release(){
 clearTimeout(holdT);
 if(tst==='stopped'){tst='idle';return}
 if((tst==='ready'&&!$('insp').checked)||tst==='iready'){
  if(tst==='iready'){const over=(performance.now()-ins0)/1000-15;insPen=over>2?'dnf':over>0?2000:0}else insPen=0;
  cancelAnimationFrame(raf);tst='run';cls('');t0=performance.now();raf=requestAnimationFrame(tick);return}
 if(tst==='hold'||(tst==='ready'&&$('insp').checked)){if($('insp').checked){tst='insp';ins0=performance.now();cls('insp');raf=requestAnimationFrame(tick)}else{tst='idle';cls('')}return}
 if(tst==='ihold'){tst='insp';cls('insp')}}
clk.onpointerdown=e=>{e.preventDefault();press()};
addEventListener('pointerup',()=>{if(tst!=='idle'&&tst!=='run'&&tst!=='insp')release()});
addEventListener('pointerdown',e=>{if(tst==='run'&&!clk.contains(e.target))press()},true);
clk.onpointercancel=()=>{clearTimeout(holdT);cancelAnimationFrame(raf);tst='idle';cls('')};
addEventListener('keydown',e=>{if($('timer').hidden||document.querySelector('dialog[open]'))return;
 if(tst==='run'){e.preventDefault();press();return}
 if(e.code!=='Space'||e.target.type==='text'||e.target.tagName==='INPUT')return;
 e.preventDefault();if(!e.repeat)press()},true);
addEventListener('keyup',e=>{if($('timer').hidden||document.querySelector('dialog[open]'))return;if(e.code==='Space'&&e.target.type!=='text'){e.preventDefault();release()}else if(tst==='stopped')tst='idle'},true);
newScr();tRender();if(times.length)$('tdisp').textContent=fmt(val(times[times.length-1]));

// drag to orbit, tap to paint
let drag=null;
scene.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,rx,ry,moved:false,t:e.target};scene.setPointerCapture(e.pointerId)};
scene.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5)drag.moved=true;
 if(drag.moved){ry=drag.ry+dx*.45;rx=Math.max(-85,Math.min(85,drag.rx-dy*.45));view()}};
scene.onpointerup=()=>{if(drag&&!drag.moved&&drag.t.classList.contains('st'))setSticker(+drag.t.dataset.i);drag=null};
scene.onpointercancel=()=>drag=null;

addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||$('solver').hidden||e.target.tagName==='INPUT')return;
 if(e.key==='Escape'&&$('stage').classList.contains('big'))expand();
 if(e.code==='Space'&&sol&&e.target.tagName!=='BUTTON'){e.preventDefault();$('play').click()}
 if(e.key==='ArrowRight')$('next').click();else if(e.key==='ArrowLeft')$('prev').click()});

// A legal demo scramble on first load.
$('scr').value="F2 U' R2 B L' D2 R U2 F' L2 D B2 R' U F2 L D' B U' R2";
applyScr();
initWorker();
}

{
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
let ev=null;const b=document.getElementById('install');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;b.hidden=false});
b.onclick=async()=>{if(!ev)return;ev.prompt();await ev.userChoice.catch(()=>{});ev=null;b.hidden=true};
addEventListener('appinstalled',()=>{b.hidden=true});
}
