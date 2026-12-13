'use strict';
const $=sel=>document.querySelector(sel), sum=a=>a.reduce((n,x)=>n+x,0), money=n=>n.toLocaleString('zh-CN'), num=n=>String(n).padStart(2,'0');
const shapes={
shop:'M3 10V7l2-4h14l2 4v3a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0ZM3 7h18M5 13v8h14v-8M10 21v-5h4v5',
box:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10m-4-17 9 5v4',
open:'m2 7 4-4 6 3 6-3 4 4-4 4-6-3-6 3-4-4m2 4v6l8 4 8-4v-6m-8-2v12',
truck:'M2 5h12v12H8m-4 0H2V5m12 4h5l3 5v3h-2m-4 0h-2M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0z',
album:'M12 6C9 4 5 4 2 5v14q5-2 10 0 5-2 10 0V5q-5-2-10 1v13M6 9h2m8 0h2',
cards:'M8 5h11v16H8zM5 18 2 4l11-2M13.5 9l2 4-2 4-2-4z',
sword:'M3 2l4 1 12 13-3 3L3 7zM14 21l7-7m-3 4 4 4m-9-14 4-5 4-1-1 5-4 4M8 13l-3 3 3 3 3-3m-8-2 7 7m-4-3-4 4',
trophy:'M6 3h12v5c0 5-3 7-6 7s-6-2-6-7zM6 5H2q0 6 5 6m11-6h4q0 6-5 6m-5 4v5m-5 1h10',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
star:'M12 2l3.1 6.6 7.3 1-5.2 5.1 1.2 7.2-6.4-3.5-6.4 3.5 1.2-7.2-5.2-5.1 7.3-1Z',
spark:'M10 3l2.5 7.5L20 13l-7.5 2.5L10 23l-2.5-7.5L0 13l7.5-2.5ZM19 1v6m-3-3h6',
bolt:'M14 1 3 14h8l-1 9 11-13h-8z',
sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
mute:'M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5',
settings:'M9 4l1-2h4l1 2 2 1 2.4-.4 2 3.4L20 10v4l1.4 2-2 3.4L17 19l-2 1-1 2h-4l-1-2-2-1-2.4.4-2-3.4L4 14v-4L2.6 8l2-3.4L7 5zM15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0',
flag:'M5 22V3c5-4 10 4 15 0v11c-5 4-10-4-15 0',
arrow:'M4 12h16m-7-7 7 7-7 7',up:'M5 18l7-7 7 7m-14-7 7-7 7 7',
right:'m9 5 7 7-7 7',check:'M4 12l5 5L20 6',close:'M5 5l14 14M5 19 19 5',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
shield:'M12 2c2 2 6 3 9 3 0 8-2 13-9 17C5 18 3 13 3 5c3 0 7-1 9-3Z',heart:'M12 21C-7 8 7-2 12 6c5-8 19 2 0 15z',
hot:'M12 2c3 5-1 7 3 10 2-1 3-4 3-5 8 10-1 15-6 15S-1 16 7 8q0 4 2 4c-1-4 2-8 3-10z',
people:'M15 21v-3a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v3M12.5 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 3.5a4 4 0 0 1 0 7M18 14a5 5 0 0 1 4 5v2',
lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
unlock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0m-4 7v3',
info:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M12 11v6m0-10v.5',
trend:'m2 18 7-7 4 4 9-10m-7 0h7v7',
moon:'M21 14A9 9 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z',
leaf:'M4 20 15 9M5 19C-2 4 17 7 20 3q2 20-15 16Z',water:'M12 2c-3 5-8 9-8 13a8 8 0 0 0 16 0c0-4-5-8-8-13ZM8 15q0 3 3 3',
target:'M21 10a9.5 9.5 0 1 1-7-7M16 12a4 4 0 1 1-4-4m0 4L22 2m-5 1v4h4',
save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-8h10v8',
chart:'M4 20v-8h3v8zm7 0V4h3v16zm7 0V8h3v12z',
};
function icon(name,size=20){
const body=name==='coin'?'<circle cx="12" cy="12" r="10.7" fill="#f5ad38" stroke="#ffdc84" stroke-width="1.2"/><circle cx="12" cy="12" r="8" stroke="#b2721d" fill="#ffcd56" stroke-width="1.1"/><path d="M12 5.5 16.7 12 12 18.5 7.3 12Z" fill="#ba711b" stroke="none"/><path d="M12 5.5 16.7 12 12 11.5 7.3 12Z" fill="#fff2af" stroke="none"/>':`<path d="${shapes[name]||shapes.spark}"/>`;
return `<svg class="ico i-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
}
const I=icon,coin=(n,size=17)=>`<span class="cash">${I('coin',size)}${money(n)}</span>`;
function portrait(i){return `<span class="person" style="background-position:${i%4*100/3}% ${i>=4?100:0}%"></span>`}
const logo=`<svg class="logo" width="48" height="48" viewBox="0 0 56 56" fill="none" aria-hidden="true"><path d="M12 45 3 15Q2 11 6 10L25 4Q29 3 30 7L39 36Z" fill="#ae773c"/><path d="M11 45 8 11Q8 7 12 7L33 5Q37 5 37 9L41 40Z" fill="#ffe5a2" stroke="#171c27" stroke-width="2"/><g transform="rotate(14 32 29)"><rect x="17" y="8" width="31" height="42" rx="5" fill="#171d2a" stroke="#161b24" stroke-width="4"/><rect x="17" y="8" width="31" height="42" rx="4" stroke="#ffda8c" stroke-width="3"/><path d="m32 14 3.6 10.7L45 29l-9.4 3.4L32 44l-3.7-11.6L20 29l8.3-4.3Z" fill="#ffce77"/><path d="M32 14v15h13l-9.4-4.3Z" fill="#fff7da"/></g></svg>`;
const pageNames=['店铺','进货','卡册','对战','成就'],pageIcons=['shop','truck','album','sword','trophy'],levels=['','街角卡店','人气卡店','星级卡店','旗舰卡店','传奇卡店'];
let page=0,tier=0,supTier=0,vol=true,ac,tid,fxid,albumMode=0,setFilter=-1,rankFilter=-1,kindFilter=-1,sortMode=0,counts=Array(36).fill(1),shelfPage=0,albumPage=0,query='',modalState='',flipState=null,importData='',lastFocus;
try{vol=localStorage.getItem('sb-sound')!=='0'}catch{}
function sfx(type){
if(!vol)return;
try{
ac=ac||new (window.AudioContext||window.webkitAudioContext)(); if(ac.state==='suspended')ac.resume();
const pitches=({coin:[780,1180,1550],open:[277,415,554,830],win:[523,659,784,1046,1318],hit:[155,84],tap:[530],flip:[640,880],rare:[493,740,990,1480]})[type]||[520];
pitches.forEach((f,i)=>{const t=ac.currentTime+i*(type==='win'?.095:.055),o=ac.createOscillator(),g=ac.createGain();o.type=type==='hit'?'triangle':'sine';o.frequency.value=f;o.connect(g).connect(ac.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(type==='tap'?.018:.06,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+(type==='tap'?.07:.33));o.start(t);o.stop(t+.34)})
}catch{}
}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(tid);tid=setTimeout(()=>t.classList.remove('on'),2600)}
function sparkle(target){if(!target)return;for(let n=0;n<18;n++){const el=document.createElement('em'),a=Math.random()*Math.PI*2,d=30+Math.random()*130;el.className='particle';el.style.cssText=`--x:${Math.sin(a)*d}px;--y:${Math.cos(a)*d}px;animation-delay:${Math.random()*.18}s`;target.append(el);setTimeout(()=>el.remove(),1000)}}
const button=(a,label,cls='btn',disabled=false,extra='')=>`<button type="button" class="${cls}" data-do="${a}" ${disabled?'disabled':''} ${extra}>${label}</button>`;
const icobtn=(action,i,title)=>button(action,I(i),'icobtn',false,`aria-label="${title}" title="${title}"`);
const bar=(a,b)=>`<div class="meter"><i style="width:${100*Math.min(1,a/b)}%"></i></div>`;
function header(){
const s=G.s;
return `<div class="wrap head">${window.Shop3D?.ready?button("world",I("shop",18)+"回到店内","btn toworld"):""}${button('go:0',logo+'<b>星兽卡铺</b>','brand')}<nav>${pageNames.map((n,i)=>button('go:'+i,I(pageIcons[i],19)+n+(i===3&&Battle.active()?'<i class="dot"></i>':''),i===page?'selected':'')).join('')}</nav>
<div class="tools"><div class="date">${I('sun',20)}第 ${s.day} 天</div><button data-do="summary" title="余额 ${money(s.money)} · 今日收支" class="balance">${s.money<10000?coin(s.money,23):`<span class="cash">${I("coin",23)}<span class="exact">${money(s.money)}</span><span class="compact">${+(s.money/10000).toFixed(1)}万</span></span>`}</button>${icobtn('audio',vol?'sound':'mute',vol?'关闭音效':'开启音效')}${icobtn('options','settings','设置和存档')}</div></div>`
}
function pack(id,cls=''){
const {tier:t,set}=G.packs[id];
return `<span class="foilbag type${t} set${set} ${cls}" style="--pos:${set%4*100/3}% ${Math.floor(set/4)*50}%"><span><strong>${G.sets[set]}</strong><small>SB · ${num(set+1)}</small></span>${t?`<b>${t===2?'◆ 典藏 ◆':'✦ 辉光 ✦'}</b>`:''}</span>`
}
const cardLabel=id=>(G.cards[id].foil?'闪·':'')+(G.cards[id].baby?'幼·':'')+G.cards[id].name;
function monArt(id){const c=G.cards[id],i=id%25,r=Math.floor(i/5),h=[250,250,220,248,250][r],cy=[125,376,614,851,1115][r],t=c.baby&&c.set===11;return `<div class="altScene" style="background-image:var(--${c.baby?'baby':'set'}${c.set});background-size:500% ${t?125400/h:500}%;background-position:${i%5*25}% ${t?(cy-h/2)*100/(1254-h):r*25}%"></div>`}
function cardHTML(id){
const c=G.cards[id],rs=G.ranks[c.rank],el=['leaf','hot','water'][c.element],i=id%25;
return `<div class="tcg rank${c.rank} set${c.set} pat${c.set} ${c.foil?'holo':''}"><div class="tcg-in">${c.foil?foilFx(c):""}
<div class="tcg-head"><b>${c.name}</b><small>HP <strong>${c.hp}</strong></small><i>${I(el)}</i></div>
<div class="tcg-art">${monArt(id)}</div>
<div class="tcg-line"><span>${G.sets[c.set]} · ${c.baby?'小形态':'进化态'}</span><b>${c.foil?'✦ 全息闪卡':G.ranks[c.rank]+' 级'}</b></div>
<div class="tcg-attack"><i>${I(el)}</i><b>${c.skill}</b><strong>${c.atk}</strong></div>
<div class="tcg-desc">${c.desc}</div><div class="tcg-affinity">弱点 ${I(['hot','water','leaf'][c.element])}　×1.4 <span>${['木','火','水'][c.element]}系</span></div><div class="tcg-foot"><span>SB${num(c.set+1)}　${num(i+1)}${c.baby?'A':'B'}${c.foil?'F':''}</span><b>${c.foil?'✧ ':''}${rs}</b></div>
</div></div>`
}
function tabs(t,action){
return `<div class="tabs">${G.tiers.map((n,i)=>button(action+':'+i,n+`<small>${sum(G.s.stock.slice(i*12,i*12+12))}</small>`,i===t?'active':'')).join('')}</div>`
}
function shelfItem(p){
const s=G.s,k=p.id,q=s.stock[k],hot=p.set===s.hot;
if(!G.unlocked(p.set))return `<article class="product set${p.set}"><div class="packspace">${button('detail:'+k,pack(k),'packview')}</div><div class="productinfo"><h3>${p.name}</h3>${button('upgrade',I('lock',14)+'Lv.'+G.requiredLevel(p.set)+' 解锁','btn dim wide')}</div></article>`;
return `<article class="product set${p.set}"><div class="packspace">
${hot?`<span class="hot">${I('hot',13)} 热卖</span>`:''}<span class="qty">× ${q}</span>
${button('detail:'+k,pack(k),'packview',false,`aria-label="${p.name}卡包详情"`)}
</div><div class="productinfo"><h3>${p.name}</h3><div class="sellpair">
${button(q?'open:'+k:'supply:'+k,q?'开包':'补货','btn gold')}
${button('sellpack:'+k,`出售 ${coin(G.packPrice(k),15)}`,'btn ghost',!q||!G.quota(),'title="按今日售价直接卖出一包"')}</div></div></article>`
}
function orderRow(o){
const s=G.s,isPack=o.type==='pack',p=isPack?G.packs[o.item]:G.cards[o.item];
const locked=!isPack&&s.locked[o.item],have=(isPack?s.stock:s.owned)[o.item],available=have>=o.qty&&!locked;
const act=available?'deal:'+o.id:isPack?'supply:'+o.item+':'+(o.qty-have):'card:'+o.item;
return `<div class="customer ${o.done?'served':''}"><div class="face">${portrait(G.customers.indexOf(o.name))}</div>
<div class="request"><div><b>${o.name}</b>${coin(o.price,16)}</div>
<span>${isPack?p.name+' · '+G.tiers[p.tier]:cardLabel(o.item)+' · '+(p.baby?'小形态':'进化态')} ×${o.qty}</span></div>
${o.done?`<span class="success">${I('check',16)} 已成交</span>`:button(act,available?'成交':locked?'已锁定':isPack?'补货':'找卡','btn '+(available?'green':'dim'))}</div>`
}
function home(){
const s=G.s,m=s.mission,done=s.orders.filter(o=>o.done).length;
return `<div class="home">
<section class="cover panel"><div class="opening"><i></i>营业中</div><div class="storetext"><div class="shopname"><h1>${levels[s.level]}</h1><b>Lv.${s.level}</b></div>
<div class="trend">${I('trend',19)}今日热卖 <strong>${G.sets[s.hot]}</strong><em>+20%</em></div></div>
${button('upgrade',I('up',17)+(s.level===5?'满级店铺':'店铺升级'),'upgrade')}</section>
<section class="panel shelf"><div class="sec-head"><h2>${I('box',21)}卡包货架</h2>${tabs(tier,'tier') }
${button('supply:'+(tier*12+shelfPage*3),I('plus',16)+'进货','addstock')}</div>
<div class="products">${G.packs.slice(tier*12+shelfPage*3,tier*12+shelfPage*3+3).map(shelfItem).join('')}</div>
<div class="shelf-foot"><span>直售剩余 <strong>${G.quota()}</strong> 次</span>${pager(shelfPage,4,'sgroup')}${button('rates',I('info',15)+'开包概率','link')}</div></section>
<aside class="rail">
<section class="panel orders"><div class="sec-head"><h2>${I('people',22)}顾客订单</h2><small>已成交 <b>${done}</b> / ${s.orders.length}</small></div><div class="queue">${s.orders.map(orderRow).join('')}</div>
<div class="mission"><div><b>${I('target',17)}每日任务</b><span>${m.progress===m.target?'日结领取':'奖励'} ${coin(m.reward,15)}</span></div><div class="taskdesc">${m.desc} <span>${m.progress} / ${m.target}</span></div>${bar(m.progress,m.target)}</div></section>
<section class="panel daily"><div class="finance"><div><span>今日收入</span><b class="mint">${s.income?'+':''}${money(s.income)}</b></div><div><span>今日支出</span><b class="coral">${s.expense?'−':''}${money(s.expense)}</b></div><div><span>今日净收入</span><b>${money(s.income-s.expense)}</b></div></div>
${button('summary',I('moon',18)+'结束营业'+I('arrow',19),'btn gold wide')}</section></aside></div>`
}

function pager(n,max,action){
return `<div class="pages">${button(action+':'+(n-1),I('right',16),'',!n,'aria-label="上一页"')}${n+1} / ${max}${button(action+':'+(n+1),I('right',16),'',n>=max-1,'aria-label="下一页"')}</div>`
}
function title(i,name,note,action=''){return `<div class="pageheader"><div><h2>${I(pageIcons[i],25)}${name}</h2><p>${note}</p></div>${action}</div>`}
function supply(){
return title(1,'卡包进货','每包 5 张，库存可带到次日。点击封面查看本系列的精灵。',button('rates',I('info',17)+'开包概率','btn ghost'))+`<div class="apart supbar">${tabs(supTier,'suptier')}<span>${I('trend',18)} ${G.sets[G.s.hot]} 今日售价 +20%</span></div>
<div class="supplygrid">${G.packs.filter(p=>p.tier===supTier).map(p=>{
const id=p.id,q=counts[id],ok=G.unlocked(p.set);
return `<div class="supplyitem set${p.set}" id="item${id}"><div class="packspace">${p.set===G.s.hot?`<span class="hot">${I('hot',13)}热卖</span>`:''}<span class="qty">库存 ${G.s.stock[id]}</span>
${button('detail:'+id,pack(id),'packview',false,`aria-label="预览${p.name}"`)}</div>
<div class="buyinfo"><h3>${p.name}<small>SB · ${num(p.set+1)}</small></h3><p>末张 ${G.ranks[p.guarantee]} 以上　·　闪卡率 ${Math.round(p.foil*100)}%</p>
<div class="apart"><span>进价 ${coin(p.cost)}</span><span>售价 ${coin(G.packPrice(id))}</span></div>
${ok?`<div class="buycontrols"><div class="counter">${button('less:'+id,I('minus',16),'',q<=1,'aria-label="减少"')}${q}${button('more:'+id,I('plus',16),'',q>=99,'aria-label="增加"')}</div>${button('buy:'+id,'进货 '+coin(q*p.cost,16),'btn gold',q*p.cost>G.s.money)}</div>
<div class="quick">${button('open:'+id,'开一包','link',!G.s.stock[id])}${button('show:'+id,'前往货架 '+I('right',13),'link')}</div>`:button('upgrade',I('lock',15)+'店铺 Lv.'+G.requiredLevel(p.set)+' 解锁','btn dim wide')}</div></div>`
}).join('')}</div>`
}
const choices=(label,names,selected,key,start=-1)=>`<select aria-label="${label}" data-filter="${key}">${names.map((n,i)=>`<option value="${i+start}" ${i+start===selected?'selected':''}>${n}</option>`).join('')}</select>`;
let foilFilter=-1;
const pair=(id)=>id<600?id+600:id-600;
function album(){
const s=G.s,seen=s.seen.filter(Boolean).length,d=G.dup(setFilter<0?undefined:setFilter);
const species=G.cards.slice(0,300).filter(c=>[0,300,600,900].some(n=>s.seen[c.id+n])).length;
return title(2,'星兽卡册',`精灵 ${species} / 300　·　点亮 ${seen} / 1,200　·　持有 ${sum(s.owned)} 张`,button('duplicate',I('cards',16)+'卖重复卡 ('+d.qty+')','btn',!d.qty))+
`<div class="modes"><div class="tabs">${['我的卡牌','全部图鉴','已锁定'].map((name,i)=>button('mode:'+i,name,i===albumMode?'active':'')).join('')}</div>
<input id="search" placeholder="搜索精灵名称" aria-label="搜索精灵" maxlength="16" autocomplete="off"></div>
<div class="filters">${choices('系列',['全部系列',...G.sets],setFilter,'set')}${choices('稀有度',['全部稀有度',...G.ranks],rankFilter,'rank')}${choices('形态',['全部形态','小形态','进化态'],kindFilter,'kind')}${choices('版本',['全部版本','普通版','闪卡'],foilFilter,'foil')}${choices('排序',['图鉴顺序','售价从高到低','数量从多到少','稀有度优先'],sortMode,'sort',0)}${button('nofilters','清空筛选','link')}</div>
<div id="list">${cardlist()}</div>`
}
function cardlist(){
const s=G.s;
const list=G.cards.filter(c=>(albumMode===1||s.owned[c.id])&&(albumMode!==2||s.locked[c.id])&&(setFilter<0||setFilter===c.set)&&(kindFilter<0||Number(!c.baby)===kindFilter)&&(rankFilter<0||c.rank===rankFilter)&&(foilFilter<0||c.foil===!!foilFilter)&&c.name.includes(query.trim()));
const order=c=>c.id%300*4+Number(c.foil)*2+Number(!c.baby);
const score=c=>[0,G.cardPrice(c.id),s.owned[c.id],c.rank][sortMode];
list.sort((a,b)=>score(b)-score(a)||order(a)-order(b));
const per=18,max=Math.max(1,Math.ceil(list.length/per));albumPage=Math.min(max-1,albumPage);
const pg=pager(albumPage,max,'apage');
return `<div class="apart totals">共 ${list.length} 种版本 ${pg}</div>`+(list.length?`<div class="deckgrid">${list.slice(per*albumPage,per*(albumPage+1)).map(c=>{
const id=c.id;
return button('card:'+id,`<div class="visual">${cardHTML(id)}${s.locked[id]?`<i class="padlock">${I('lock',15)}</i>`:''}</div><div class="apart"><span>${s.seen[id]?'× '+s.owned[id]:'未收集'}</span>${coin(G.cardPrice(id),14)}</div>`,'deckcard '+(!s.seen[id]?'missing':''),false,`aria-label="${cardLabel(id)}详情"`)
}).join('')}</div><div class="center">${pg}</div>`:`<div class="panel empty">${I('album',40)}<h3>这里还没有卡牌</h3>${button('mode:1','查看全部图鉴','btn')}</div>`)
}
function trophies(){
const s=G.s,a=G.achievements(),completed=a.filter(x=>x.done).length;
return title(4,'经营成就',`已完成 ${completed} / ${a.length} 项挑战`,button('upgrade',I('up',17)+'店铺 Lv.'+s.level,'btn'))+`<div class="panel stats">${['累计收入','拆包数量','已售整包','已售单卡','顾客订单','对战胜场'].map((n,i)=>`<div>${n}<b>${money(s.stats[['income','opened','packs','cards','orders','wins'][i]])}</b></div>`).join('')}</div><div class="achievements">${a.map((t,i)=>`<div class="panel trophy ${t.done?'earned':''}"><i>${I(['truck','shop','spark','sword','star','people','box','trophy','chart','album','cards'][i%11],26)}</i><div><h3>${t.name}</h3><p>${t.desc}</p></div>${I(t.done?'check':'lock',17)}</div>`).join('')}</div>`
}
function render(){
window.Shop3D?.sync();
$('#top').innerHTML=header();
const offset=$('.queue')?.scrollTop||0;
$('#page').innerHTML=[home,supply,album,Battle.render,trophies][page]();
if($('#search'))$('#search').value=query;
if($('.queue'))$('.queue').scrollTop=offset;
}
function go(p){
if(window.Shop3D?.active)window.Shop3D.menu();
closeModal();page=p;render();window.scrollTo(0,0)
}
const modal=$('#modal');
function dialog(title,body,style=''){
if(!modal.open)lastFocus=document.activeElement;
modal.className=style;
modal.innerHTML=`<div class="dialoghead"><h2>${title}</h2>${icobtn('close','close','关闭')}</div><div class="inner">${body}</div>`;
modal.setAttribute('aria-label',title);
if(!modal.open)modal.showModal();
modal.scrollTop=0
}
function closeModal(){if(modal.open){modal.close();if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})}}
const row=(k,v)=>`<div class="receipt"><span>${k}</span><b>${v}</b></div>`;
const foot=(...btns)=>`<div class="actions">${btns.join('')}</div>`;
function confirmBox(title,msg,action,label='确定',back='close'){
dialog(title,`<p>${msg}</p>`+foot(button(back,'取消'),button(action,label,'btn gold')))
}
function details(id){
const p=G.packs[id],s=G.s,allowed=G.unlocked(p.set);
const cards=G.cards.slice(p.set*25,p.set*25+25);
dialog(p.name+' · '+G.tiers[p.tier],`<div class="packdetail">${pack(id)}<div><p>每包 5 张 · 末张至少 ${G.ranks[p.guarantee]} · 闪卡率 ${100*p.foil}%</p>
${row('库存',s.stock[id]+' 包')+row('进货价格',coin(p.cost))+row('今日售价',coin(G.packPrice(id)))}
${foot(button('rates','概率'),allowed?button('supply:'+id,'进货'):button('upgrade','Lv.'+G.requiredLevel(p.set)+' 解锁'),button('open:'+id,'开包','btn gold',!s.stock[id]))}</div></div>
<div class="apart detailtitle"><h3>本系列精灵</h3>${button('setalbum:'+p.set,'全部形态 '+I('right',14),'link')}</div>
<div class="monlist">${cards.map(c=>button('card:'+c.id,`<div>${monArt(c.id)}<i class="rar r${c.rank}">${G.ranks[c.rank]}</i></div>${c.name}`,'preview')).join('')}</div>`,'detail')
}
function rates(){
dialog('开包概率',`<p>每包 5 张，前 4 张独立抽取，第 5 张保底。每张卡另按本档闪卡率判定是否为闪卡。</p>
${[0,12,24].map(id=>{const p=G.packs[id],prob=(1-(1-p.odds[4])**4*(1-p.lastOdds[4]))*100;
return `<div class="rate"><div class="apart"><h3>${G.tiers[p.tier]}</h3><span>单张闪卡率 ${100*p.foil}%</span></div>
<table><thead><tr><th>卡位</th>${G.ranks.map(r=>`<th>${r}</th>`).join('')}</tr></thead><tbody>${[p.odds,p.lastOdds].map((r,i)=>`<tr><td>${i?'末张':'前四张'}</td>${r.map(v=>`<td>${v?+(v*100).toFixed(3)+'%':'—'}</td>`).join('')}</tr>`).join('')}</tbody></table>
<small>整包至少抽到一张 UR 的概率约为 ${prob.toFixed(4)}%</small></div>`}).join('')}
<p>每个系列有 25 种精灵。小形态和进化态均为独立抽取的卡牌，抽到对应稀有度后，在本系列该级别的卡牌中等概率抽取。</p>`,'chartbox')
}
function showCard(id){
const c=G.cards[id],s=G.s,qty=s.owned[id],std=id%300,foil=c.foil?300:0,price=G.cardPrice(id);
dialog(c.name+' · '+(c.foil?'闪卡':'普通版'),`<div class="carddetail"><div class="inspect"><div class="bigcard">${cardHTML(id)}${back(id)}</div>${button("back","查看背面","link")}</div><div>
<div class="apart"><h3><i class="rar r${c.rank}">${G.ranks[c.rank]}</i>${c.baby?'小形态':'进化态'}</h3><span>${s.seen[id]?'已点亮':'未收集'}</span></div><p>${c.desc}</p>
${row('来源',G.sets[c.set]+' · '+['木','火','水'][c.element]+'属性')+row('今日售价',coin(price))+row('库存',qty+' 张')}
<div class="lineage">${[std+600+foil,std+foil].map((v,i)=>button('card:'+v,`<div>${monArt(v)}</div><span>${i?'进化态':'小形态'}<small>${s.seen[v]?'持有 '+s.owned[v]:'未收集'}</small></span>`,v===id?'current':'')).join('')}</div>
<div class="apart variant">${button('card:'+(id+(c.foil?-300:300)),I('spark',15)+'查看'+(c.foil?'普通版':'闪卡'),'link') }${button('detail:'+(tier*12+c.set),'查看卡包 '+I('right',14),'link')}</div>
${qty?foot(button('lock:'+id,I(s.locked[id]?'lock':'unlock',16)+(s.locked[id]?'解锁':'锁定')),button('sellcard:'+id,'出售 1 张','btn gold',s.locked[id])):button('supply:'+c.set,'前往进货','btn gold wide')}</div></div>`,'cardbox')
}
function summary(){
const s=G.s,m=s.mission,bonus=m.progress>=m.target?m.reward:0,n=s.orders.filter(x=>!x.done).length;
dialog('第 '+s.day+' 天 · 营业结算',row('今日收入',coin(s.income))+row('今日支出','−'+money(s.expense))+row('任务奖励','+'+money(bonus))+row('当日净收入',money(s.income-s.expense+bonus))+row('结算后余额',coin(s.money+bonus))+
`<p class="expl">${n?'还有 '+n+' 笔订单未成交。':''}明天会刷新顾客、任务和热门系列，卡牌和库存保留。${Battle.active()?'当前对战将结束，不发放奖励。':''}${s.money+bonus<130?'余额不足时将获得周转补助。':''}</p>`+
foot(button('close','继续营业'),button('next','开启第 '+(s.day+1)+' 天 '+I('arrow',17),'btn gold')))
}
function upgrade(){
const s=G.s,price=G.upgradeCost(),up=G.sets.filter((_,i)=>G.requiredLevel(i)===s.level+1);
dialog('店铺升级',`<div class="levelcard">${I('shop',38)}<h2>Lv.${s.level}　${levels[s.level]}</h2></div>`+(price?
row('下一级',levels[s.level+1])+row('解锁系列',up.join('、'))+row('次日起每日顾客','+1 位')+row('每日直售 / 对战','+2 次 / +1 次')+row('升级费用',coin(price))+foot(button('go:1','查看货源'),button('level',price>s.money?'资金不足':'立即升级','btn gold',price>s.money)):'<p>已升到最高等级，全部 12 个系列均已解锁。</p>'))
}
function options(){
dialog('设置与存档',`<div class="optlist">${row('游戏音效',button('audio',I(vol?'sound':'mute',17)+(vol?'开启':'关闭'),'btn'))}
${row('本地存档',G.persisted?'已自动保存':'自动保存不可用，请导出备份')}
<p>经营进度保存在当前浏览器中，对战中途进度除外。更换设备或移动游戏文件前，建议导出存档。</p>
${foot(button('export','导出存档','btn gold'),button('import','导入存档'))}
<details open><summary>店长指南</summary><p>顾客的报价通常更高，成交不占用直售次数。热卖系列当天的整包和单卡售价提高 20%。升级店铺能解锁新主题。</p><p>在货架上点击卡包封面预览系列，开包后 5 张卡自动入册。小形态、进化态各自独立抽取，普通版和闪卡分别收藏。</p><p>卡册里可以出售或锁定单卡。用 3 张不同的卡组队，按属性克制挑战对手，胜败都能获得金币。</p></details>
${foot(button('rates','开包概率'),button('reset','重新开店','btn danger'))}</div>`)
}

function back(id=0){
return `<div class="cardback set${G.cards[id].set}"><div class="orbit"><div class="orbcore">${I('spark',52)}</div></div><b>星兽卡铺</b><small>S T A R B E A S T</small></div>`
}
function openPack(id){
const r=G.open(id);if(!r.ok)return toast(r.msg);
render();sfx('open');tearNoise();
const p=G.packs[id];
flipState={...r,pack:id,turned:new Set()};
dialog(p.name+' · '+G.tiers[p.tier],`<div class="unseal">${button("skip","跳过动画 "+I("right",15),"skipintro")}<div class="rip">${pack(id)}${pack(id)}<i></i></div></div><div class="spread">${r.ids.map((v,i)=>{
const c=G.cards[v];
return button('flip:'+i,`<div class="flipbody"><div class="reverse">${back(v)}</div><div class="obverse">${cardHTML(v)}</div></div><div class="flipcaption"><i class="rar r${c.rank}">${G.ranks[c.rank]}</i>${coin(G.cardPrice(v),15)}${r.fresh[i]?'<strong>新</strong>':''}</div>`,'turnable rank'+c.rank+(c.foil?' foil':''),false,`style="--ix:${i}" aria-label="翻开第 ${i+1} 张"`)
}).join('')}</div><div id="lot"><p>点击卡背翻牌，5 张卡已自动收入卡册。</p>${button('reveal',I('spark',17)+'全部翻开','btn gold')}</div>`,'revealbox')
}
function flip(n,delay=0){
const f=flipState;if(!f||f.turned.has(n))return;
f.turned.add(n);const c=G.cards[f.ids[n]],node=modal.querySelectorAll('.turnable')[n];if(!node)return;
node.style.setProperty('--delay',delay+'ms');node.classList.add('turned');node.setAttribute('aria-label','查看'+cardLabel(c.id));
setTimeout(()=>{if(f!==flipState||!node.isConnected)return;sfx(c.rank>=3||c.foil?'rare':'flip');if(c.rank>=2||c.foil)sparkle(node);if(c.rank>=3)spotlight(c,f);},delay+160)
if(f.turned.size===5){
$('#lot').innerHTML=`<div class="loot">新收集 <b>${f.fresh.filter(Boolean).length}</b> 张　·　总市值 ${coin(sum(f.ids.map(v=>G.cardPrice(v))))}</div>
${foot(button('go:2','查看卡册'),button('close','收好'),G.s.stock[f.pack]?button('open:'+f.pack,'再开一包 ('+G.s.stock[f.pack]+')','btn gold'):button('supply:'+f.pack,'前往补货','btn gold'))}`;
}
}
function perform(r,type='coin',stay=false){
if(!r.ok){if(modal.open){let el=$('#err');if(!el){el=document.createElement('p');el.id='err';$('.inner').append(el)}el.textContent=r.msg}else toast(r.msg);return false}
if(!stay)closeModal();render();sfx(type);if(!stay)toast(r.msg);return true
}
function sellCardAsk(id,oid){
const c=G.cards[id],n=G.s.owned[id],deal=oid!=null;
if(n===1||c.rank>=3||c.foil){
const name=cardLabel(id);
confirmBox('确认出售单卡',`以 <b class="amber">${money(deal?G.s.orders[oid].price:G.cardPrice(id))}</b> 金币出售「${name}」？${n===1?'这是你持有的最后一张，售出后图鉴仍然点亮。':''}`,deal?'okdeal:'+oid:'oksell:'+id,'确认出售',deal?'close':'card:'+id)
}else perform(deal?G.fulfill(oid):G.sellCard(id))
}
function visitSupply(id,qty=1){
supTier=G.packs[id].tier;counts[id]=qty;go(1);const el=$('#item'+id);el?.scrollIntoView({block:'nearest'});el?.classList.add('spot')
}
function filterReset(){rankFilter=setFilter=kindFilter=foilFilter=-1;query='';sortMode=0;albumPage=0}
function start(){
filterReset();tier=supTier=shelfPage=albumMode=0;counts.fill(1);Battle.reset();go(0);if(window.Shop3D?.ready)window.Shop3D.enter()
}
document.addEventListener('click',e=>{
const b=e.target.closest('button[data-do]');if(!b||b.disabled)return;
const [action,raw,v]=b.dataset.do.split(':'),id=+raw;
const s=G.s,k=setFilter<0?undefined:setFilter;
if(!['audio','reveal','open','flip','buy','deal','sellpack'].includes(action))sfx('tap')
switch(action){
case 'world':window.Shop3D?.enter();break;
case 'go':go(id);break;
case 'audio':vol=!vol;try{localStorage.setItem('sb-sound',vol?'1':'0')}catch{}sfx('tap');$('#top').innerHTML=header();if(modal.open)options();window.Shop3D?.sync();break;
case 'close':closeModal();break;
case 'dismiss':b.remove();break;
case 'options':options();break;
case 'rates':rates();break;
case 'summary':summary();break;
case 'next':{
const r=G.nextDay();Battle.reset();tier=0;shelfPage=Math.floor(G.s.hot/3);go(0);if(window.Shop3D?.ready)window.Shop3D.enter();toast(r.msg);sfx('win');break}
case 'upgrade':upgrade();break;
case 'level':if(perform(G.upgrade(),'win'))sparkle($('.cover'));break;
case 'detail':details(id);break;
case 'tier':tier=id;render();break;
case 'sgroup':shelfPage=id;render();break;
case 'suptier':supTier=id;render();break;
case 'supply':visitSupply(id,+v||1);break;
case 'show':tier=G.packs[id].tier;shelfPage=Math.floor(G.packs[id].set/3);go(0);break;
case 'more':counts[id]++;render();break;
case 'less':counts[id]--;render();break;
case 'buy':if(perform(G.buy(id,counts[id]),'coin'))sparkle($('#item'+id+' .packspace'));break;
case 'deal':if(s.orders[id].type==='card')sellCardAsk(s.orders[id].item,id);else if(perform(G.fulfill(id)))sparkle(document.querySelectorAll('.customer')[id]);break;
case 'okdeal':perform(G.fulfill(id));break;
case 'open':openPack(id);break;
case 'sellpack':perform(G.sellPack(id));break;
case 'skip':modal.classList.add('skip');break;
case 'flip':if(flipState.turned.has(id)){if(flipState.turned.size===5)showCard(flipState.ids[id])}else flip(id);break;
case 'reveal':modal.classList.add("skip");for(let j=0;j<5;j++)flip(j,j*95);break;
case 'card':showCard(id);break;
case 'back':{
const card=modal.querySelector('.bigcard');if(card){card.classList.toggle('showback');b.textContent=card.classList.contains('showback')?'查看正面':'查看背面'}break}
case 'lock':if(perform(G.lock(id),'tap',true))showCard(id);break;
case 'sellcard':sellCardAsk(id);break;
case 'oksell':perform(G.sellCard(id));break;
case 'duplicate':{
const d=G.dup(k),rare=G.cards.filter(c=>(k==null||c.set===k)&&!s.locked[c.id]&&s.owned[c.id]>1&&c.rank>=3);
confirmBox('批量出售重复卡',`出售${G.sets[k]||'全部系列'}的 ${d.qty} 张重复卡，获得 ${money(d.price)} 金币。每个形态的普卡、闪卡各保留 1 张，跳过锁定卡。此操作仅按系列筛选。${rare.length?'<br><strong class="amber">含 SSR 或 UR 重复卡，请确认。</strong>':''}`,'dodup','确认出售');break}
case 'dodup':perform(G.sellDup(k));break;
case 'mode':albumMode=id;albumPage=0;render();break;
case 'apage':albumPage=id;render();window.scrollTo(0,0);break;
case 'nofilters':filterReset();render();break;
case 'setalbum':filterReset();setFilter=id;albumMode=1;go(2);break;
case 'reset':confirmBox('重新开店','清空当前进度并回到第 1 天？此操作不可撤销，建议先导出存档。','newshop','清空并重开','options');break;
case 'newshop':G.reset();start();toast('新店已开张');break;
case 'export':{
const a=document.createElement('a');a.download='星兽卡铺-第'+s.day+'天.json';a.href=URL.createObjectURL(new Blob([G.exportSave()],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);break}
case 'import':$('#loadFile').click();break;
case 'restore':{const result=G.importSave(importData);if(result.ok)start();else closeModal();toast(result.msg);importData='';break}
}
});
$('#loadFile').onchange=async e=>{const input=e.target,file=input.files[0];input.value='';if(!file)return;
try{if(file.size>65536)throw Error();importData=await file.text();confirmBox('导入存档','导入成功后会覆盖当前经营进度，是否继续？','restore','确认导入','options')}catch{closeModal();toast('无法读取存档文件')}}
document.addEventListener('change',e=>{
const k=e.target.dataset.filter,n=+e.target.value;if(!k)return;
if(k==='set')setFilter=n;if(k==='rank')rankFilter=n;if(k==='kind')kindFilter=n;if(k==='foil')foilFilter=n;if(k==='sort')sortMode=n;
albumPage=0;render()
});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;albumPage=0;$('#list').innerHTML=cardlist()}});
modal.addEventListener('click',e=>{if(e.target!==modal)return;const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()});
render();if(!G.persisted)toast('浏览器无法自动保存，请在设置中导出存档')


function foilFx(c){
const n=[0,4,8,14,19][c.rank];
return `<div class="foilfx"><div class="glitter"></div>${Array.from({length:n},(_,i)=>`<i style="left:${(i*37+c.id*3)%98}%;top:${(53*i+c.id*7)%93+3}%;animation-delay:-${(i*1.31)%4}s;width:${(i%4)*1.8+2}%"></i>`).join('')}</div>`
}
function tearNoise(){
if(!ac||!vol)return;
try{
const size=Math.round(ac.sampleRate*.31),buf=ac.createBuffer(1,size,ac.sampleRate),data=buf.getChannelData(0);
for(let i=0;i<size;i++)data[i]=(Math.random()*2-1)*(.3+Math.cos(i/105)**4)*Math.sin(Math.PI*i/size);
const src=ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter();
filter.type='bandpass';filter.frequency.setValueAtTime(1500,ac.currentTime+.16);filter.frequency.linearRampToValueAtTime(8500,ac.currentTime+.51);src.buffer=buf;g.gain.value=.14;src.connect(filter).connect(g).connect(ac.destination);src.start(ac.currentTime+.16)
}catch{}
}
function spotlight(c,f){
if(!modal.open||!$('.spread')||f!==flipState)return;
const previous=$('.jackpot');if(previous&&Number(previous.dataset.rank)>c.rank)return;
previous?.remove();const j=document.createElement('button');
j.className='jackpot rank'+c.rank;j.dataset.do='dismiss';j.dataset.rank=c.rank;
j.innerHTML=`<i class="rays"></i><h2>${c.foil?'全息闪卡 · ':''}${G.ranks[c.rank]} ${c.rank===4?'传说降临':'超稀有'}</h2><div class="spotcard">${cardHTML(c.id)}</div><b>${c.name}　${coin(G.cardPrice(c.id),21)}</b><small>点击继续</small>`;
modal.append(j);sparkle(j);sfx('win');setTimeout(()=>j.remove(),c.rank===4?4800:3400)
}
document.addEventListener('pointermove',e=>{
const c=e.target.closest('.bigcard,.deckcard,.turnable.turned,.spotcard');
if(!c||e.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const t=c.querySelector('.tcg'),r=c.getBoundingClientRect();if(!t)return;
const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
t.style.setProperty('--rx',(-y*13)+'deg');t.style.setProperty('--ry',(x*15)+'deg');t.style.setProperty('--mx',((x+.5)*100)+'%');t.style.setProperty('--my',((y+.5)*100)+'%')
})
document.addEventListener('pointerout',e=>{const t=e.target.closest('.bigcard,.deckcard,.turnable,.spotcard');if(t&&!t.contains(e.relatedTarget))t.querySelector('.tcg')?.removeAttribute('style')})

