'use strict';
// One palette per printing process. Source indices match the save's set IDs.
window.PrintStyles = [
 ['林野水彩','#f8f1de','#223d33','#3b704f','#bb5333'],
 ['橡皮管动画','#ffe6b5','#251c1b','#ab2b1b','#ee5628'],
 ['浮世绘','#faf0d3','#153354','#194870','#be3d27'],
 ['波普漫画','#ffdb39','#161728','#192485','#e22e37'],
 ['纸雕剪影','#deeff4','#173558','#1e5775','#db5c43'],
 ['哥特木刻','#211f2b','#ffedcb','#e1b8fb','#d85243'],
 ['后印象派油画','#162d52','#fff1c3','#ffd156','#e77c3c'],
 ['装饰艺术','#16444b','#fff1ca','#ffcb76','#d76b39'],
 ['赛博霓虹','#101529','#e6f6ff','#68fcef','#fe4b99'],
 ['新艺术花绘','#f7e8d0','#472c31','#914432','#aa4a56'],
 ['写意水墨','#f9f5e7','#212828','#39534a','#b73721'],
 ['矿彩壁画','#ecd19f','#352725','#803521','#146859']
].map(([name,paper,ink,accent,stamp])=>({name,paper,ink,accent,stamp}));
const foilNames=['银丝','星砂','碎冰','鎏金','幻彩'];
const cardMarks=[
'M12 22C13 13 19 11 21 3C12 4 7 6 7 12C7 16 10 17 12 17M12 21Q11 14 17 8M10 19Q3 18 3 11Q9 12 10 19',
'M13 2C15 9 5 9 8 16C4 15 5 11 5 11C-1 23 20 26 21 15C22 9 18 7 18 5C18 9 16 12 15 12Q17 5 13 2M11 21Q8 18 13 15Q17 19 13 21',
'M1 17Q7 17 9 10C11 3 19 3 20 9C17 6 13 9 14 13Q15 18 23 15M1 21Q9 21 12 15Q15 21 23 19',
'M13 1L3 13H11L9 23L21 9H13Z',
'M12 1V23M3 6L21 18M3 18L21 6M8 4L12 7L16 4M8 20L12 17L16 20M2 10L7 9L6 4M22 10L17 9L18 4M2 14L7 15L6 20M22 14L17 15L18 20',
'M16 3A10 10 0 1 0 21 16A10 10 0 0 1 16 3M16 7L17 10L20 11L17 12L16 15L15 12L12 11L15 10Z',
'M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1ZM3 3L6 6M18 18L21 21M21 3L18 6M6 18L3 21',
'M2 20L8 11L11 16L16 7L23 20ZM3 9A6 6 0 0 1 13 5',
'M2 9L8 3H21V15L15 21H2ZM7 11L11 7H16V13L12 17H7ZM9 3L9 0M16 3V0M6 24V21M13 24V21',
'M12 12Q3 -4 12 2Q21 -4 12 12Q28 3 22 12Q28 21 12 12Q21 28 12 22Q3 28 12 12Q-4 21 2 12Q-4 3 12 12',
'M5 18Q0 18 2 13Q3 10 7 11C7 2 19 2 18 10Q26 10 22 16Q20 19 14 18H8Q5 15 9 14H16',
'M18 21Q1 25 2 11Q3 0 15 2Q25 5 21 15Q17 21 10 17Q4 12 10 7Q17 5 17 12Q16 15 12 13'
];
function printMark(i){return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${cardMarks[i]}" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
// The hand-painted panels in three sheets have unequal row heights. Use the same
// UVs on the table, pack openings, art gallery, binder and battle board.
const rowEdges={set2:[0,251,501,751,977,1254],set11:[0,251,501,727,965,1254],baby11:[0,251,502,753,979,1254]};
function printCrop(c){
 const page=(c.baby?'baby':'set')+c.set,r=Math.floor(c.id%25/5),edges=rowEdges[page];
 const top=edges?edges[r]/1254:r/5,h=edges?(edges[r+1]-edges[r])/1254:1/5;
 const size=Math.min(.2,h);
 return {page,size,x:((c.id%5)+.5)/5-size/2,y:top+(h-size)/2}
}
function monArt(id){
 const {page,size,x,y}=printCrop(G.cards[id]);
 return `<div class="altScene" style="background-image:var(--${page});background-size:${100/size}% ${100/size}%;background-position:${x*100/(1-size)}% ${y*100/(1-size)}%"></div>`
}
function cardHTML(id){
 const c=G.cards[id],s=c.set,p=PrintStyles[s],rs=G.ranks[c.rank],el=['leaf','hot','water'][c.element];
 const code=`SB${num(s+1)} · ${num(id%25+1)}${c.baby?'A':'B'}${c.foil?'F':''}`;
 return `<div class="tcg rank${c.rank} set${s} ${c.foil?'holo':''}" data-print="${id}" style="--paper:${p.paper};--type:${p.ink};--accent:${p.accent};--stamp:${p.stamp};--phase:-${(id*31%71)/10}s">
  <div class="tcg-in">
   <div class="tcg-art">${monArt(id)}${c.foil?foilFx(c):''}</div>
   <div class="tcg-line"><b>${rs}</b><i>${printMark(s)}</i></div>
   <div class="tcg-head"><b>${c.name}</b><small>HP <strong>${c.hp}</strong></small></div>
   <div class="tcg-attack"><i>${I(el)}</i><b>${c.skill}</b><strong>${c.atk}</strong><span class="tcg-affinity">弱点 ${I(['hot','water','leaf'][c.element])} ×1.4</span></div>
   <div class="tcg-foot"><span>${G.sets[s]} · ${c.baby?'小形态':'进化态'}</span><b>${c.foil?I('spark',12):''}${code}</b></div>
   ${c.foil?'<span class="foil-rim"></span>':''}
  </div></div>`
}
function back(){
 return `<div class="cardback"><svg viewBox="0 0 200 280" fill="none" stroke="currentColor" aria-hidden="true">
 <rect x="10" y="10" width="180" height="260" rx="6" stroke-width="2"/><rect x="14" y="14" width="172" height="252" rx="3"/>
 <g transform="translate(100 140)">
 ${Array.from({length:36},(_,i)=>`<ellipse rx="74" ry="35" transform="rotate(${i*5})" stroke-width=".62"/>`).join('')}
 <circle r="79" stroke-width="2"/><circle r="75"/><circle r="47" fill="#152d3b"/><circle r="43" fill="#d85234"/>
 <path d="M0 -54 Q5 -8 40 0 Q5 8 0 54Q-5 8 -40 0 Q-5 -8 0 -54" fill="#f4e6c7"/>
 <path d="M0 -19 5 0 0 19 -5 0Z" fill="#152d3b"/>
 </g>
 ${[0,180].map(a=>`<g transform="rotate(${a} 100 140)"><path d="M19 47V19H47M19 59L59 19M181 47V19H153M181 59L141 19" stroke-width="2"/><path d="M32 23L34 30L41 32L34 34L32 41L30 34L23 32L30 30ZM168 23L170 30L177 32L170 34L168 41L166 34L159 32L166 30Z" fill="currentColor"/><path d="M47 49H153M38 54H162"/></g>`).join('')}
 </svg><b>星兽卡铺</b><small>STARBEAST</small></div>`
}

// Masks are printed once. Only the reflection moves, so stamped detail stays registered.
const printMask=new Set();
function prepareInk(rank){
 if(printMask.has(rank))return;
 const can=document.createElement('canvas'),N=rank<0?138:640;
 can.width=can.height=N;
 const g=can.getContext('2d');
 if(!g)return;
 printMask.add(rank);
 let seed=417+rank;
 const random=()=>((seed=Math.imul(48271,seed)>>>0)/4294967296);
 const TAU=Math.PI*2;
 const circle=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,TAU)};
 const star=(x,y,r,n=4)=>{
  g.beginPath();
  for(let i=0;i<2*n;i++){
   const a=i*Math.PI/n,rr=i%2?r*.26:r;
   g.lineTo(x+Math.sin(a)*rr,y-Math.cos(a)*rr)
  }
  g.closePath();g.fill()
 };
 g.strokeStyle=g.fillStyle='#fff';
 if(rank===-1){
  const data=g.createImageData(N,N);
  for(let i=0;i<data.data.length;i+=4){
   const v=28+random()*183;
   data.data.set([v,v,v,140],i)
  }
  g.putImageData(data,0,0)
 }else if(rank===0){
  g.translate(320,320);g.rotate(-.48);
  for(let y=-455;y<455;y+=1.7){g.globalAlpha=.08+random()*.5;g.fillRect(-460,y,920,1+random())}
 }else if(rank===1){
  for(let i=0;i<350;i++){
   const x=random()*N,y=random()*N,r=1.8+random()**3*13;g.globalAlpha=.25+.75*random();
   if(i%4===0)star(x,y,1.55*r);
   else{circle(x,y,r);if(i%5===0){g.lineWidth=r*.21;g.stroke()}else{g.fill()}}
  }
 }else if(rank===2){
  const points=Array.from({length:10},(_,y)=>Array.from({length:10},(_,x)=>[(x-.5+random()*.95-.45)*80,(y-.5+random()*.95-.45)*80]));
  for(let j=1;j<10;j++)for(let i=1;i<10;i++){
   const a=points[j-1][i-1],b=points[j-1][i],c=points[j][i],d=points[j][i-1];
   for(const tri of random()>.5?[[a,b,c],[a,c,d]]:[[a,b,d],[b,c,d]]){
    g.beginPath();tri.forEach(([x,y])=>g.lineTo(x,y));g.closePath();
    g.globalAlpha=.045+random()**2*.70;g.fill();g.globalAlpha=.18+random()*.68;g.lineWidth=random()*3;g.stroke()
   }
  }
 }else if(rank===3){
  g.translate(320,320);
  for(let i=0;i<132;i++){
   const r=215+(i%2?0:22)+22*Math.cos(i*TAU/11);
   g.rotate(TAU/132);g.beginPath();g.moveTo(0,r);g.lineTo(i%3===0?4:1.7,464);g.lineTo(-2.3,464);g.closePath();g.fill();
   if(i%6===0)star(0,r-15,13,4)
  }
  for(const r of [174,180,260,263,270,300,308,312,356,364,397]){circle(0,0,r);g.lineWidth=r%4===0?3:1.5;g.stroke()}
  for(let i=0;i<36;i++){
   g.rotate(TAU/36);circle(0,284,4);g.fill();
   if(i%3===0){star(0,335,15,6);star(0,154,11)}
  }
 }else{
  g.translate(320,320);
  for(let ring=0;ring<23;ring++){
   const radius=128+ring*10;
   g.beginPath();
   for(let i=0;i<=850;i++){
    const a=i/850*TAU,r=radius+32*Math.cos(a*12+ring*.25)+17*Math.sin(a*6-ring*.27);
    g.lineTo(r*Math.cos(a),r*Math.sin(a))
   }
   g.closePath();g.lineWidth=ring%4===0?4.9:2.4;g.stroke()
  }
  for(let i=0;i<24;i++){
   g.rotate(TAU/24);star(0,110+17*(i%2),i%2?5:11);star(0,339,22,4);
   star(0,408,34,8)
  }
  for(let i=0;i<300;i++)star(random()*640-320,random()*640-320,1.5+random()**3*8)
 }
 document.documentElement.style.setProperty(rank<0?'--papergrain':'--plate'+rank,'url("'+can.toDataURL()+'")')
}
prepareInk(-1);
function foilFx(c){
 prepareInk(c.rank);
 const spots=[0,4,6,9,13][c.rank];
 return `<div class="foilfx" aria-hidden="true" style="--plate:var(--plate${c.rank})"><div class="foil-tint"></div><div class="foil-print"></div><div class="foil-gloss"></div>${Array.from({length:spots},(_,i)=>{
   const a=2*Math.PI*(i/spots+c.id*.023),r=32+13*Math.sin(i*11.5);
   return `<i style="left:${50+Math.cos(a)*r}%;top:${50+Math.sin(a)*r}%;--sz:${3+(i*5%6)}cqw;--rise:-${(i*1.25+c.id)%5}s"></i>`
 }).join('')}</div>`
}
;(()=>{
 let active=null;
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 function rest(){
  if(!active)return;
  active.classList.remove('light-tracking');
  for(const name of ['rx','ry','mx','my','angle','across','along'])active.style.removeProperty('--'+name);
  active=null
 }
 function move(e){
  if(reduce.matches)return;
  const frame=e.target.closest('.bigcard,.deckcard,.turnable.turned,.spotcard,.proof-light,.bt-proof .bt-cardwrap');
  if(!frame||frame.classList.contains('showback'))return rest();
  if(e.pointerType==='touch'&&!frame.matches('.bigcard,.proof-light,.bt-proof .bt-cardwrap,.spotcard'))return;
  const card=frame.querySelector('.tcg');
  if(active!==card){rest();active=card}
  if(!card)return;
  const box=frame.getBoundingClientRect();
  const pos=(s,w)=>Math.min(1,Math.max(0,s/w)),x=pos(e.clientX-box.left,box.width),y=pos(e.clientY-box.top,box.height);
  card.classList.add('light-tracking');
  for(const [k,v] of Object.entries({rx:(.5-y)*22+'deg',ry:(x-.5)*25+'deg',mx:x*100+'%',my:y*100+'%',angle:((x-y)*54)+'deg',across:(1-x)*100+'%',along:(1-y)*100+'%'}))card.style.setProperty('--'+k,v)
 }
 document.addEventListener('pointermove',move);
 document.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse')return;
  const panel=e.target.closest('.bigcard,.proof-light,.bt-proof .bt-cardwrap');
  if(panel){panel.setPointerCapture?.(e.pointerId);move(e)}
 });
 document.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')rest()});
 document.addEventListener('pointercancel',rest);
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)rest()});
 window.addEventListener('blur',rest)
})();

// The exhibition is intentionally read-only. Viewing never alters the save.
const printSelection=[10,11,24,17,24,19,12,22,20,17,10,23];
const printExamples=[0,38,67,223,99];
function printTour(){
 dialog('艺术图鉴',`<div class="tour-head"><h3>十二个系列</h3><span>选一张放大，试试不同闪膜</span></div>
  <div class="print-grid">${printSelection.map((i,s)=>{
   const id=s*25+i;
   return button('viewPrint:'+id,`<div>${monArt(id)}</div><span><b>${PrintStyles[s].name}</b><small>${G.sets[s]}</small></span>`,'print-choice')
  }).join('')}</div><div class="tour-head"><h3>闪卡工艺</h3><span>仅供欣赏，不计入收集进度</span></div>
  <div class="plate-chips">${printExamples.map((id,k)=>button('viewPrint:'+(id+300),`<b>${G.ranks[k]}</b><span>${foilNames[k]}</span>`,'print-sample r'+k)).join('')}</div>`,'print-tour-box')
}
function viewPrint(id,fromCard=false){
 const c=G.cards[id],s=c.set,st=PrintStyles[s];
 const choose=(n,label,cls='link',extra='')=>button('plate:'+n+':'+Number(fromCard),label,cls,false,extra);
 const next=d=>id-id%25+(id%25+25+d)%25;
 const series=d=>(fromCard?(s+12+d)%12*25+id%25:((s+12+d)%12*25+printSelection[(s+12+d)%12]))+(c.foil?300:0)+(c.baby?600:0);
 dialog(G.sets[s]+' · '+st.name,`<div class="study" style="--tone:${st.accent};--mat:${st.paper}"><div class="study-nav">
  ${choose(series(-1),'‹ 上一系列')}
  <span>SB ${num(s+1)}　 /　12</span>${choose(series(1),'下一系列 ›')}</div><div class="study-card">
  ${choose(next(-1),'‹','study-arr','aria-label="上一张"')}<div class="proof-light">${cardHTML(id)}</div>${choose(next(1),'›','study-arr','aria-label="下一张"')}</div>
  <div class="study-caption"><b>${c.foil?foilNames[c.rank]+'闪卡':'普通版'}</b><span>${c.foil?'在卡面上滑动，观察反光变化':'切换闪卡，查看闪膜效果'}</span></div>
  <div class="study-actions">${button(fromCard?'card:'+id:'printTour',fromCard?'返回详情':'全部系列','btn ghost')}${choose(c.baby?id-600:id+600,c.baby?'看进化态':'看小形态','btn')}${choose(id+(c.foil?-300:300),c.foil?'看普通版':I('spark',15)+'看闪卡','btn gold')}</div></div>`,'print-focus')
}

