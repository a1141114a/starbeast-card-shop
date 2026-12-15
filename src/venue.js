/* 星兽卡铺 · 3D 体验 */
(()=>{
'use strict'
const root=document.querySelector('#world'),T=window.THREE
const shop=window.Shop3D={ready:false,active:false,enter,menu,sync}
let renderer,camera,scene,hudCam,hudScene,canvas,ray,lookDir,ctx,pickup,hand,deskBill
const imgs={},stockMeshes=[],areas=[],targets=[],solids=[],npcs=[],packs=new Map(),texCache=new Map(),key={},touchPad={x:0,y:0}
let t=0,last=0,animID=0,yaw=0,pitch=-.075,walk=0,velocity=0,loc={x:-.5,z:4.92},over=null,heldId=-1,handAt=0,trip=null,aim=null,client=null,moving=false,oldMoney=0,saleAt=-10,timer=0,nextCheck=0,dirty=true,drawer=false,handledDay=0,focusPos=false,lastHint='',dpr=1,step=0,blend=0
const rd=()=>T.MathUtils.degToRad, clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),mix=(a,b,t)=>a+(b-a)*t,dist=(x1,z1,x2,z2)=>Math.hypot(x1-x2,z1-z2)
const hues=['#167262','#96392b','#183e7b','#b77517','#5b9dc3','#674180','#152d64','#ab5036','#434955','#b45b6c','#55836a','#855539']
const mark=['✥','✹','◇','ϟ','❄','☽','✦','☼','✧','❀','☁','✷']
const levelnames=['普通','辉光','典藏']
const $w=s=>root.querySelector(s)
function failure(reason){
 console.error('3D 卡店无法启动',reason);shop.active=false;shop.ready=false;document.body.classList.remove('inshop');root.style.display='none';render()
 toast('此浏览器无法启用 3D。已打开店务界面，可开启硬件加速后重新加载。')
}
function sheet(id){
 const img=new Image()
 img.src=window.shopImageURL(id)
 imgs[id]=img;return img.decode()
}
function tex(w,h,draw,keyname=''){
 if(keyname&&texCache.has(keyname))return texCache.get(keyname)
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d');draw(g,w,h)
 const result=new T.CanvasTexture(c);result.colorSpace=T.SRGBColorSpace;result.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());if(keyname)texCache.set(keyname,result)
 return result
}
function text2(g,label,x,y,size,col,weight='bold',font='"Microsoft YaHei",sans-serif',maxWidth=2048){
 g.fillStyle=col;g.font=weight+' '+size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillText(label,x,y,maxWidth)
}
function packTex(set,tier=0){
 return tex(300,450,(g,w,h)=>{
 const src=imgs.wraps,W=src.width/4,H=src.height/3;
 g.drawImage(src,W*(set%4)+1,H*Math.floor(set/4)+1,W-2,H-2,0,0,w,h)
 g.shadowColor='#121b26';g.shadowBlur=6;text2(g,G.sets[set],150,362,58,'#fff6e2','900','KaiTi,serif');text2(g,'S B   ·   '+num(set+1),150,403,19,'#fff4df');g.shadowBlur=0;
 if(tier){g.fillStyle=tier===2?'#ffda85':'#dac2ff';g.fillRect(193,25,107,42);text2(g,levelnames[tier],246,47,28,'#392738')}
 },'pack'+set+'/'+tier)
}
const cube=()=>new T.BoxGeometry(1,1,1)
const basic=(m,more={})=>new T.MeshBasicMaterial({map:m,...more})
const matCache=new Map()
function matte(color){if(typeof color==='object')return color;if(!matCache.has(color))matCache.set(color,new T.MeshLambertMaterial({color}));return matCache.get(color)}
function mesh(parent,geo,material,x,y,z,shadows=true){
 const m=new T.Mesh(geo,matte(material));parent.add(m);m.position.set(x,y,z);m.receiveShadow=shadows;m.castShadow=shadows;return m
}
let block;
function box(parent,x,y,z,w,h,d,color,shadows=true){
 const m=mesh(parent,block,color,x,y,z,shadows);m.scale.set(w,h,d);return m
}
const plane=(parent,x,y,z,w,h,material,rot=0)=>{const m=mesh(parent,new T.PlaneGeometry(w,h),material,x,y,z,false);m.rotation.y=rot;return m}
function group(x,y,z,a=0,parent=scene){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=a;parent.add(g);return g}
function at(g,x,y,z){g.updateWorldMatrix(true,false);return g.localToWorld(new T.Vector3(x,y,z))}
function solid(group,w,d,pad=.23){
 const {x,z}=group.position,a=group.rotation.y;
 solids.push({x,z,c:Math.cos(a),s:Math.sin(a),w:w/2+pad,d:d/2+pad})
}
function shadow(g,x,z,w,d,intensity=.57,y=.009){
 const map=tex(128,128,(c)=>{const grad=c.createRadialGradient(64,64,0,64,64,63);grad.addColorStop(0,'#261404e8');grad.addColorStop(.55,'#3819059c');grad.addColorStop(1,'#24120000');c.fillStyle=grad;c.fillRect(0,0,128,128)},'shadow')
 const m=plane(g,x,y,z,w,d,basic(map,{transparent:true,opacity:intensity,depthWrite:false}));m.rotation.x=-Math.PI/2;return m
}
function hit(g,entry,x,y,z,w,h,d){
 const m=box(g,x,y,z,w,h,d,invis,false);m.userData.hit=entry;targets.push(m)
 return m
}
let invis;
function area(g,type,label,iconName,height,front,offset=0){
 const b={g,type,label,iconName,point:at(g,0,height,0),dest:at(g,offset,0,front)}
 b.tag=document.createElement('button');b.tag.dataset.zone=areas.length;b.tag.className='zonetag';b.tag.innerHTML=I(iconName,16)+'<span>'+label+'</span>';b.tag.onclick=()=>seek(b)
 $w('.labels').append(b.tag);areas.push(b);return b
}
function poster(sel,n,label=true){
 return tex(540,800,(c,w,h)=>{
 const im=imgs['set'+sel],dx=im.width/5,dy=im.height/5;
 c.fillStyle=hues[sel];c.fillRect(0,0,w,h)
 c.drawImage(im,(n%5)*dx+3,Math.floor(n/5)*dy+3,dx-6,dy-6,-88,0,716,716)
 const grad=c.createLinearGradient(0,365,0,760);grad.addColorStop(0,'#08181e00');grad.addColorStop(.94,'#051820e9');grad.addColorStop(1,'#091b22');c.fillStyle=grad;c.fillRect(0,365,w,435)
 c.strokeStyle='#ffe89a';c.lineWidth=3;c.strokeRect(17,17,506,766)
 text2(c,'✦   S T A R B E A S T    /    '+num(sel+1)+'   ✦',270,575,24,'#ffe6b8')
 text2(c,G.sets[sel],270,661,106,'#fff3d0','bold','KaiTi,serif')
 text2(c,label?'限 定 卡 包　·　全 25 种 精 灵':'星 兽 集 换 式 卡 牌',270,748,25,'#f8cf80')
 },'poster'+sel+'#'+n)
}
function nameplate(label,bg='#193b36',front='#ffe9b3',size=76,ratio=4){
 return tex(640,Math.ceil(640/ratio),(c,w,h)=>{
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=front;c.lineWidth=3;c.strokeRect(7,7,w-14,h-14)
 text2(c,label,w/2,h/2+3,size,front,'bold','"Microsoft YaHei",sans-serif',580)
 },'label'+label+bg+front+ratio)
}
function brandWall(){
 const sign=tex(1500,430,(c,w,h)=>{
 c.fillStyle='#113736';c.fillRect(0,0,w,h);c.strokeStyle='#a28145';c.lineWidth=9;c.strokeRect(10,10,w-20,h-20)
 c.shadowColor='#ffd192a3';c.shadowBlur=18;text2(c,'✦  星 兽 卡 铺  ✦',750,170,184,'#ffe5a4','bold','"Microsoft YaHei",sans-serif',1360)
 text2(c,'S  T  A  R  B  E  A  S  T     •     C  A  R  D  S',750,337,52,'#ffebbf')
 })
 box(scene,3.49,3.06,-5.83,4.87,1.43,.16,'#6b4024')
 plane(scene,3.49,3.06,-5.74,4.78,1.36,basic(sign))
 for(let k=0;k<6;k++){
 const s=[2,9,1,10,4,6][k],z=4.88-1.94*k;
 const g=group(6.9,2.73,z,-Math.PI/2);box(g,0,0,0,1.34,1.88,.1,'#4a2d20');plane(g,0,0,.055,1.26,1.8,basic(poster(s,k===1?23:24,false)))
 }
 const back=group(3.3,0,-5.74)
 box(back,0,.48,0,4.5,.96,.45,'#875334')
 for(let l=0;l<3;l++){
 box(back,0,.98+l*.43,0,4.55,.065,.45,'#96623d')
 for(let n=0;n<13;n++){
 const set=(l*3+n)%12;box(back,-2.06+n*.34,1.18+l*.43,0,.31,.32,.31,hues[set],false)
 plane(back,-2.06+n*.34,1.18+l*.43,.158,.25,.32,basic(packTex(set,(l+n)%3)))
 }}
 solid(back,4.55,.45)
}
function makeShelf(x,z,a,index){
 const g=group(x,0,z,a),small=index===0,w=3.36,baseH=small?1.68:2.15;
 solid(g,w,.76);shadow(g,0,0,4.95,1.78,.67)
 const b=area(g,'shelf','卡包货架 '+(index+1),'box',baseH+.29,1.86)
 b.index=index
 box(g,0,.17,0,w,.34,.72,'#543426')
 box(g,0,baseH*.5,-.28,w-.03,baseH,.12,'#75462d')
 for(const side of [-1,1]){
 box(g,side*(w/2-.052),baseH/2,0,.105,baseH,.72,'#96603b')
 box(g,side*(w/2-.052),baseH/2,.364,.083,baseH,.012,'#c58d55')
 }
 box(g,0,baseH-.034,0,w+.05,.086,.78,'#b47946')
 const step=(baseH-.41)/3
 for(let j=0;j<3;j++){
 const y=.32+j*step;box(g,0,y,0,w,.07,.76,'#ba8053')
 box(g,0,y-.006,.383,w-.067,.105,.025,'#5e392a')
 box(g,0,y+.05,.4,w-.066,.017,.018,'#d8ac68')
 }
 for(let k=0;k<3;k++){
 const set=index*3+k,px=(k-1)*1.04;
 if(!small){
 const map=poster(set,24);box(g,px,2.91,-.2,1,1.435,.076,'#67432a')
 plane(g,px,2.91,-.153,.95,1.39,basic(map))
 }
 const board=tex(580,120,(c,ww,hh)=>{c.fillStyle=hues[set];c.fillRect(0,0,ww,hh);c.strokeStyle='#f8dfa3';c.lineWidth=3;c.strokeRect(5,5,ww-10,hh-10);text2(c,'SB '+num(set+1)+'  /  '+G.sets[set],290,63,56,'#fff9df')})
 box(g,px,baseH+.088,.35,1.04,.216,.08,'#422d21');plane(g,px,baseH+.088,.397,1.003,.197,basic(board))
 for(let j=0;j<3;j++){
 const id=(2-j)*12+set,p=G.packs[id],y=.32+j*step,height=step*.855,ww=height*.6667;
 const item={area:b,type:'package',id,label:p.name+' · '+G.tiers[p.tier],iconName:'box',point:at(g,px,y+step*.5,.36),dest:at(g,px*.83,0,1.67),g}
 const items=[]
 for(let l=-1;l<=1;l++){
 const holder=group(px+l*.305,y+.04+height/2,.232+Math.abs(l)*.021,0,g)
 holder.rotation.x=-.12
 const wrap=mesh(holder,new T.PlaneGeometry(ww,height),basic(packTex(set,p.tier)),0,0,.041,false)
 const body=box(holder,0,0,0,ww*.977,height*.99,.075,hues[set],false)
 items.push({wrap,body,l})
 }
 const plate=plane(g,px,y-.005,.405,.82,.101,basic(null))
 const end=plane(g,px,y+step*.465,.09,.99,step*.81,basic(null))
 hit(g,item,px,y+step/2,.02,1.03,step,.78)
 stockMeshes.push({id,items,plate,end,lastKey:''})
 }
 }
 if(small){
 const s=tex(1200,420,(c,w,h)=>{
 c.fillStyle='#113734';c.fillRect(0,0,w,h)
 for(let n=0;n<3;n++){const img=imgs['set'+n],f=img.width/5;c.drawImage(img,f*4+3,f*4+3,f-6,f-6,400*n,0,400,420)}
 c.fillStyle='#12172944';c.fillRect(0,0,w,h);c.shadowBlur=14;c.shadowColor='#151823';text2(c,'星 兽 集 换 式 卡 牌',600,232,90,'#fff6de')
 })
 plane(g,0,1.03,-.345,3.16,1.1,basic(s),Math.PI);hit(g,b,0,.87,-.38,3.32,1.68,.1)
 }
 hit(g,b,0,baseH+.06,.2,3.36,.22,.38);hit(g,b,0,.135,0,3.36,.27,.75)
}
function updateStock(){
 for(const v of stockMeshes){
 const {id,plate,items,end}=v,p=G.packs[id],q=G.s.stock[id],ok=G.unlocked(p.set),hot=G.s.hot===p.set
 const shelfQty=q-(heldId===id?1:0);const key=[q,ok,hot,shelfQty].join(',');if(key===v.lastKey)continue;v.lastKey=key
 plate.material.map?.dispose()
 plate.material.map=tex(640,84,(c,w,h)=>{
 c.fillStyle=ok?hot?'#ffdf8a':'#fff3cd':'#434251';c.fillRect(0,0,w,h)
 text2(c,ok?levelnames[p.tier]+'   '+G.packPrice(id)+' 金币    × '+q:levelnames[p.tier]+'  ·  敬请期待',320,45,52,ok?'#2c2520':'#fff8ec')
 });plate.material.needsUpdate=true
 items.forEach(({wrap,body,l})=>{wrap.visible=body.visible=ok&&(l===0?shelfQty>0:l===-1?shelfQty>1:shelfQty>2)})
 end.material.map=ok?(q===0?nameplate('暂缺  ·  可补货','#543625','#e2c393',68,2.2):nameplate('✦','#50301e','#b88854',63,2.2)):shutDisplay(p)
 end.material.needsUpdate=true
 }
}


function furnish(){
 const list=[
 ['counter','收银台','people',3.25,-3.8,0,3.5,1.05,2.24,2.12,-.86],
 ['album','收藏卡册','album',2.33,.62,-.13,2.5,1.1,1.47,1.65,0],
 ['arena','对战桌','sword',4.64,3.59,0,3.02,2.55,1.52,1.96,0],
 ['desk','进货电脑','truck',-6.32,-2.59,Math.PI/2,2.5,1.03,1.82,1.6,0],
 ]
 for(const [id,label,iconName,x,z,a,w,d,height,front,off] of list){
 const g=group(x,0,z,a)
 g.add(window.makeFurniture(ctx,id));solid(g,w,d);shadow(g,0,0,w*1.33,d*1.65,.58)
 const tag=area(g,id,label,iconName,height,front,off);
 hit(g,tag,0,(height-.18)/2,0,w,height-.18,d)
 if(id==='counter'){
 deskBill=group(.32,1.033,0,-.23,g);const face=plane(deskBill,0,0,0,.209,.314,basic(packTex(0)))
 face.rotation.x=-Math.PI/2;deskBill.userData.face=face;
 }
 }
}
function greenery(x,z,y=0,size=1){
 const g=group(x,y,z);g.scale.setScalar(size)
 mesh(g,new T.CylinderGeometry(.28,.21,.46,14),'#d7b284',0,.23,0)
 mesh(g,new T.CylinderGeometry(.294,.288,.06,14),'#efe0c5',0,.45,0)
 mesh(g,new T.CylinderGeometry(.241,.24,.015,14),'#4d3e2e',0,.484,0)
 for(let i=0;i<10;i++){
 const h=.55+i%4*.107,phi=2.4*i;
 const a=group(0,.483,0,phi,g);a.rotation.order='YXZ';a.rotation.x=.23+(i%4)*.28;
 const leaf=mesh(a,new T.SphereGeometry(1,8,8),['#427549','#518146','#325940','#356642'][i%4],0,h*.56,0,false)
 leaf.scale.set(.114,h*.55,.028)
 }
 shadow(g,0,0,1,.9,.75)
 if(!y)solid(g,size*.4,size*.4,.19)
}
function lighting(){
 scene.background=new T.Color('#afe1f8');scene.fog=new T.FogExp2(0xffecd1,.012)
 const hemi=new T.HemisphereLight(0xfff8ec,0xffe7cf,1.88);scene.add(hemi)
 const sun=new T.DirectionalLight(0xfff1dc,1.76);sun.position.set(-6,8,5);sun.target.position.set(.6,0,-1);scene.add(sun,sun.target)
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:.2,far:36})
 sun.shadow.normalBias=.018;sun.shadow.bias=-.00015
 const fill=new T.DirectionalLight(0xc7dfff,.58);fill.position.set(4,4,-4);scene.add(fill)
 const lamp=new T.PointLight(0xffd791,3.8,6);lamp.position.set(3.2,3.25,-3.75);scene.add(lamp)
}
function refreshPeople(){
 if(handledDay!==G.s.day||shopRef!==G.s){
 shopRef=G.s;
 for(const p of npcs){if(p.bounds)targets.splice(targets.indexOf(p.bounds),1);scene.remove(p.g)}
 npcs.length=0;handledDay=G.s.day
 const spawn=(index,x,z,a,oid)=>{
 const g=group(x,0,z,a);let model=peopleCache[index]
 if(!model){model=window.makeHuman(index);peopleCache[index]=model}
 g.add(model);model.visible=true;shadow(g,0,0,.92,.65,.58)
 const p={g,model,index,order:oid,route:[],tx:x,tz:z,a,idle:2+Math.random()*5}
 if(index!==8){
  const visitor={type:'visitor',label:G.customers[index]+'的订单',visitor:oid,point:new T.Vector3(x,1.34,z),dest:new T.Vector3(x,0,z+.92),person:p}
  p.bounds=hit(g,visitor,0,.93,0,.49,1.5,.35)
 }else p.bounds=hit(g,areas.find(o=>o.type==='counter'),0,1.3,0,.55,.83,.4)
 npcs.push(p);return p
 }
 spawn(8,3.82,-4.56,-.16,-1)
 const spots=[[4.56,-2.53,-2.22],[-4.88,.29,1.8],[5.58,-.89,Math.PI/2],[-1.41,-4.19,Math.PI],[3.1,-1.3,2.8],[1.02,3.48,0],[-4.88,3.9,-2.7],[-3.68,-2.76,1]]
 for(const o of G.s.orders){
 const pos=spots[o.id];spawn(G.customers.indexOf(o.name),...pos,o.id)
 }
 }
 const pending=G.s.orders.filter(o=>!o.done);
 client=pending[0]
 for(const p of npcs.slice(1)){
 const o=G.s.orders[p.order]
 if(!o)continue;
 if(o.done&&!p.leaving){
 p.leaving=true
 if(saleAt<0||!shop.active){p.g.visible=false;continue}
 routePerson(p,.3,5.65,0)
 }else if(!p.leaving&&client===o&&!p.serving){
 p.serving=true;routePerson(p,4.56,-2.53,-2.25)
 }
 }
 if(deskBill){
 deskBill.visible=!!client&&client.type==='pack'&&!!G.s.stock[client.item]
 if(deskBill.visible){const p=G.packs[client.item];deskBill.userData.face.material.map=packTex(p.set,p.tier)}
 }
}
const peopleCache=[];let shopRef=null
function routePerson(p,x,z,a){
 p.route=findRoute(p.g.position,{x,z});p.a=a;p.tx=x;p.tz=z
}
function peopleTick(dt){
 for(const p of npcs){
 const g=p.g;if(!g.visible)continue
 p.model.visible=dist(g.position.x,g.position.z,loc.x,loc.z)>.61
 if(p.bounds&&p.index!==8){
 const u=p.bounds.userData.hit
 u.point.set(g.position.x,1.33,g.position.z)
 const dx=loc.x-g.position.x,dz=loc.z-g.position.z,d=Math.max(.01,Math.hypot(dx,dz))
 u.dest.set(g.position.x+1.39*dx/d,0,g.position.z+1.39*dz/d)
 }
 let walk=false,rot=p.a;
 if(p.route.length){
 const to=p.route[0],x=to.x-g.position.x,z=to.z-g.position.z,d=Math.hypot(x,z),step=dt*1.15
 if(d<=step+.025)p.route.shift()
 else {walk=true;g.position.x+=x/d*step;g.position.z+=z/d*step;rot=Math.atan2(x,z)}
 }else if(p.leaving){g.visible=false;continue}
 else if((p.index===8||p.serving)&&dist(loc.x,loc.z,g.position.x,g.position.z)<3.6){
 rot=Math.atan2(loc.x-g.position.x,loc.z-g.position.z)
 }else if(!p.serving&&p.index!==8){
 p.idle-=dt
 if(p.idle<0){
 p.idle=8+Math.random()*10;
 let i=(Math.floor(t*.37)+p.index)%5
 const stop=[[-3.25,1.53,Math.PI],[-4.22,-3.94,Math.PI],[4.25,-.35,1.6],[-.82,-3.71,-2.8],[2.18,2.1,Math.PI]][i]
 if(npcs.every(q=>q===p||!q.g.visible||dist(q.tx,q.tz,stop[0],stop[1])>.87))routePerson(p,...stop)
 }
 }
 g.rotation.y+=Math.atan2(Math.sin(rot-g.rotation.y),Math.cos(rot-g.rotation.y))*Math.min(1,dt*5.4)
 p.model.userData.animate?.(t+p.index*.37,walk)
 }
}
/* Navigation mesh on the shop floor; all collision tests use local coordinates. */
function free(x,z){
 if(Math.abs(x)>6.51||Math.abs(z)>5.73)return false
 for(const b of solids){
 const dx=x-b.x,dz=z-b.z;
 if(Math.abs(dx*b.c-dz*b.s)<b.w&&Math.abs(dz*b.c+dx*b.s)<b.d)return false
 }
 return true
}
function lineOK(a,b){
 const n=Math.ceil(dist(a.x,a.z,b.x,b.z)/.087)
 for(let i=1;i<=n;i++)if(!free(mix(a.x,b.x,i/n),mix(a.z,b.z,i/n)))return false
 return true
}
function findRoute(from,dest){
 if(lineOK(from,dest))return [dest]
 const cell=.25,q=[{x:from.x,z:from.z,i:0,j:0,prev:null}],seen=new Set([0]);let best=q[0],bd=100
 for(let it=0;it<q.length;it++){
 const n=q[it],d=dist(n.x,n.z,dest.x,dest.z)
 if(d<bd){bd=d;best=n}
 if(d<.32&&lineOK(n,dest)){best={x:dest.x,z:dest.z,prev:n};break}
 for(const [u,v] of [[0,1],[1,0],[-1,0],[0,-1]]){
 const i=n.i+u,j=n.j+v,k=i+j*512;if(seen.has(k))continue;seen.add(k)
 const x=from.x+i*cell,z=from.z+j*cell
 if(free(x,z))q.push({x,z,i,j,prev:n})
 }
 }
 const arr=[];while(best.prev){arr.unshift({x:best.x,z:best.z});best=best.prev}
 const reduced=[];let prev=from;
 while(arr.length){let last=arr.length-1;while(last>0&&!lineOK(prev,arr[last]))last--;prev=arr[last];arr.splice(0,last+1);reduced.push(prev)}
 return reduced
}
function seek(o){
 if(!shop.active||modal.open)return
 if(!o)return
 aim=null;
 if(heldId>=0){if(o.type==='counter'){checkout();return}putBack()}
 drawer=false;showDrawer()
 if(dist(loc.x,loc.z,o.point.x,o.point.z)<(o.type==='package'?2.7:2.9))return act(o)
 const route=findRoute(loc,o.dest);trip={route,object:o};sfx('tap')
 if(o.person&&!o.person.leaving){o.person.route=[];o.person.idle=5}
}
function act(o){
 trip=null;if(!o)return;
 const id=o.id;
 if(o.type==='visitor'){o.person.idle=5;return nearVisitor(o)}
 if(o.type==='package'){
 if(!G.unlocked(id%12)){upgrade();return}
 if(!G.s.stock[id])return restock(id)
 pickPack(id);return
 }
 if(o.type==='shelf')return showShelf(o.index)
 if(o.type==='counter')return checkout()
 if(o.type==='album'){filterReset();albumMode=0;return go(2)}
 if(o.type==='desk')return go(1)
 if(o.type==='arena')return go(3)
}
function showShelf(index){
 const k=index*3;
 dialog('货架 '+(index+1)+' · 选择卡包',`<div class="rackpicker">${[k,k+1,k+2].map(set=>`<div><div class="minipack">${pack(set)}</div><h3>${G.sets[set]}</h3>${G.unlocked(set)?[0,1,2].map(tier=>{
 const id=tier*12+set;return button('take3d:'+id,G.tiers[tier]+'　'+(G.s.stock[id]?'× '+G.s.stock[id]:'补货'),'btn '+(G.s.stock[id]?'gold':'dim'))
 }).join(''):button('upgrade',I('lock',15)+' Lv.'+G.requiredLevel(set),'btn dim')}</div>`).join('')}</div>`,'detail')
}
function restock(id){const p=G.packs[id];dialog('卡包已售罄',`<div class="restockview">${pack(id)}<div><h3>${p.name} · ${G.tiers[p.tier]}</h3>${row('进货单价',coin(p.cost))+row('今日售价',coin(G.packPrice(id)))}<p>补货后会立即上架。</p></div></div>`+foot(button('supply:'+id,'批量进货'),button('restock3d:'+id,'补货一包','btn gold',G.s.money<p.cost)))}
function checkout(){
 if(heldId>=0)putBack()
 drawer=!drawer;showDrawer()
}
function showDrawer(){
 const el=$w('.cashdrawer');if(!el)return;el.hidden=!drawer;if(!drawer)return
 const s=G.s;el.innerHTML=`<div class="apart"><h2>${I('people')}柜台订单</h2>${icobtn('xorder3d','close','离开柜台')}</div><div class="queue">${s.orders.map(orderRow).join('')}</div>${button('summary',I('moon',17)+'结束营业','btn gold wide')}`
}
function pickPack(id){
 const p=G.packs[id];if(!G.s.stock[id])return restock(id)
 closeModal();heldId=id;handAt=t;sfx('tap');hand.visible=true
 hand.userData.front.material.map=packTex(p.set,p.tier);hand.userData.front.material.needsUpdate=true
 hand.userData.body.material.color.set(hues[p.set]);hand.userData.front.material.color.set(0xffffff)
 sync()
}
function putBack(){heldId=-1;if(hand)hand.visible=false;sync()}
function openHeld(){
 if(heldId<0)return;const id=heldId;putBack();openPack(id)
}
function sellHeld(){
 if(heldId<0)return;const r=G.sellPack(heldId)
 if(r.ok)putBack();perform(r)
}
function makeHand(){
 hudScene=new T.Scene();hudCam=new T.PerspectiveCamera(48,1,.01,8)
 hand=group(0,0,0,0,hudScene)
 const m=new T.MeshBasicMaterial({color:'#836440'})
 const body=box(hand,0,0,0,.245,.372,.018,m,false)
 const front=plane(hand,0,0,.0099,.249,.375,basic(packTex(0)))
 hand.userData={body,front};hand.visible=false
 hands()
}
function hands(){
 const cream=new T.HemisphereLight(0xfff4e4,0xffc4ab,2.1),key=new T.DirectionalLight(0xfff4e1,1.44)
 key.position.set(-2,3,4);hudScene.add(cream,key)
 function round(parent,shade,x,y,z,rx,ry,rz){
 const o=mesh(parent,new T.SphereGeometry(1,18,14),shade,x,y,z,false);o.scale.set(rx,ry,rz);return o
 }
 for(const side of [-1,1]){
 const base=group(0,0,0,0,hand),skin='#e6aa87'
 const arm=group(.2*side,-.305,-.031,0,base);arm.rotation.z=side*.45
 mesh(arm,new T.CylinderGeometry(.049,.064,.188,16),skin,0,.076,0,false)
 mesh(arm,new T.CylinderGeometry(.068,.093,.23,18),'#17443d',0,-.055,0,false)
 mesh(arm,new T.CylinderGeometry(.065,.07,.061,18),'#123935',0,.073,0,false)
 for(let i=0;i<2;i++)mesh(arm,new T.CylinderGeometry(.068,.069,.0025,20),'#c79247',0,.087+i*.008,0,false)
 round(base,skin,.141*side,-.133,-.038,.041,.076,.045).rotation.z=side*.24
 for(let n=0;n<4;n++){
 const h=-.067-.023*n
 round(base,skin,(.132-.002*n)*side,h,-.046,.025,.016,.02)
 const digit=mesh(base,new T.CapsuleGeometry(.0125,.045,5,10),skin,side*.1,h+.005,-.032,false)
 digit.rotation.z=side*1.41
 }
 const palm=round(base,skin,.143*side,-.154,-.002,.036,.054,.026);palm.rotation.z=.16*side
 const thumb=mesh(base,new T.CapsuleGeometry(.0178,.048,8,14),skin,side*.117,-.111,.022,false)
 thumb.rotation.z=.58*side
 const nail=round(base,'#f4c5b5',side*.104,-.09,.038,.0118,.014,.0038);nail.rotation.z=.57*side
 }
}
function shutDisplay(p){
 return tex(620,252,(g,w,h)=>{
 const s=p.set,tier=p.tier;
 g.fillStyle=hues[s];g.fillRect(0,0,w,h)
 const img=imgs.wraps,l=img.width/4,k=img.height/3;
 for(let n=0;n<3;n++)g.drawImage(img,(s%4)*l+1,Math.floor(s/4)*k+1,l-2,k-2,45+187*n,4,159,244)
 g.fillStyle='#07172566';g.fillRect(0,0,w,h)
 const gloss=g.createLinearGradient(0,0,w,h);gloss.addColorStop(0,'#f6ebde37');gloss.addColorStop(.39,'#ffffff0f');gloss.addColorStop(.4,'#ffffff22');gloss.addColorStop(.45,'#ffffff11');gloss.addColorStop(1,'#d8ebfa2e');g.fillStyle=gloss;g.fillRect(0,0,w,h)
 if(tier===1){g.fillStyle='#1a2d35ee';g.fillRect(87,71,446,108);text2(g,'Lv.'+G.requiredLevel(s)+'  解锁',310,125,61,'#fff2c9')}
 },'locked'+p.id)
}
function nearVisitor(o){
 const item=G.s.orders[o.visitor]
 if(!item||item.done){toast('谢谢惠顾，欢迎下次再来！');return}
 dialog('顾客委托',`<div class="visitorDeal">${orderRow(item)}</div><p>在店内可以直接和顾客成交。顾客的报价不占用今天的直售次数。</p>`)
}
function footstep(){
 if(!vol||!ac)return
 try{
 const osc=ac.createOscillator(),gain=ac.createGain(),s=ac.currentTime;
 osc.type='sine';osc.frequency.setValueAtTime(130,s);osc.frequency.exponentialRampToValueAtTime(42,s+.1)
 gain.gain.setValueAtTime(.0001,s);gain.gain.exponentialRampToValueAtTime(.021,s+.008);gain.gain.exponentialRampToValueAtTime(.0001,s+.11);osc.connect(gain).connect(ac.destination);osc.start();osc.stop(s+.12)
 }catch{}
}
function htmlUI(){
 root.insertAdjacentHTML('beforeend',`<div class="labels"></div><div class="cross"></div>
 <div class="simbar"><div class="simtitle glass">${logo}<div><strong>星兽卡铺</strong><span id="simlevel"></span></div></div>
 <div class="simfunds glass"><span class="simday"></span><button class="simcash" data-do="summary"></button></div>
 <div class="simtools glass">${button('go:0',I('shop',18)+'店务','office')}${icobtn('summary','moon','结束营业') }${icobtn('options','settings','设置')}</div></div>
 <div class="quest glass"></div>
 <div class="cashdrawer glass" hidden></div>
 <div class="tray glass" hidden></div>
 <div class="guidebtns glass">
 ${button('guide3d',I('info',17)+'操作帮助','howto')}
 <span><kbd>WASD</kbd> 移动</span><span>拖动视角</span><span><kbd>E</kbd> 互动</span><span><kbd>Tab</kbd> 店务</span>
 </div>
 <div class="wheel"><span></span></div><div class="quickbar glass">
 ${button('to3d:desk',I('truck')+'<span>进货</span>','shortcut')}
 ${button('to3d:counter',I('people')+'<span>收银</span>','shortcut')}
 ${button('to3d:album',I('album')+'<span>卡册</span>','shortcut')}
 ${button('to3d:arena',I('sword')+'<span>对战</span>','shortcut')}
 </div><button class="aimbtn" data-do="interact3d" hidden></button>`)
}
function sync(){
 if(!shop.ready)return
 const s=G.s,m=s.mission;
 if(oldMoney!==s.money&&s.money>oldMoney&&handledDay===s.day){saleAt=t;const toast=document.createElement('div');toast.className='profit';toast.innerHTML='+'+coin(s.money-oldMoney,19);$w('.simfunds').append(toast);setTimeout(()=>toast.remove(),1450)}
 oldMoney=s.money;
 $w('#simlevel').textContent=levels[s.level]+' · Lv.'+s.level
 $w('.simday').innerHTML=I('sun',18)+' 第 '+s.day+' 天'
 $w('.simcash').innerHTML=coin(s.money,21)
 $w('.quest').innerHTML=`<div>${I('target',17)}<b>${m.desc}</b><em>${m.progress} / ${m.target}</em></div>${bar(m.progress,m.target)}<div>${I('trend',16)}今日热卖　${G.sets[s.hot]} <span>+20%</span></div>`
 updateStock();refreshPeople();showDrawer();dirty=true
 if(heldId!==-1&&!s.stock[heldId]){heldId=-1;hand.visible=false}
 const el=$w('.tray');el.hidden=heldId<0
 if(heldId>=0){
 const p=G.packs[heldId];
 el.innerHTML=`<div class="apart"><b>${p.name} · ${G.tiers[p.tier]}</b><small>库存 ${s.stock[heldId]} 包</small></div><div class="apart">${button('unpack3d','开包 <kbd>E</kbd>','btn gold')}${button('sales3d','出售 '+coin(G.packPrice(heldId),14)+'<kbd>F</kbd>','btn green',!G.quota())}${button('back3d','放回 <kbd>Q</kbd>','btn ghost')}</div>`
 }
 root.classList.toggle('haspack',heldId>=0)
}
function enter(){
 if(!shop.ready)return;closeModal();shop.active=true;drawer=false;trip=null;aim=null;over=null;
 document.body.classList.add('inshop');window.scrollTo(0,0);sync();resize();last=0;cancelAnimationFrame(animID);animID=requestAnimationFrame(loop)
}
function menu(){
 if(!shop.ready)return;shop.active=false;drawer=false;trip=null;aim=null;heldId=-1;hand.visible=false;cancelAnimationFrame(animID);document.body.classList.remove('inshop');stop()
}
function guide(){
 dialog('在店内走动',`<div class="rules3d"><p>在店里点击地面就能走过去。拖动画面转身或抬头，点物件或右下角的地点图标可自动走近互动。</p>
 ${row('走动','W A S D 或屏幕摇杆')+row('转动视角','按住鼠标拖动或方向键')+row('加速','按住 Shift')+row('互动 / 拆包','E 或点击物件')+row('整包出售 / 放回','F / Q')+row('店务 / 回店','Tab')+row('关闭面板 / 取消行走','Esc')}
 <p>在货架选中一包拿在手里，可以拆开或整包卖出。在收银台可按顾客出价卖货。电脑能批量进货，玻璃柜能查看藏卡，游戏桌可挑战训练师。</p>
 ${foot(button('home3d','回到门口'),button('close','知道了','btn gold'))}</div>`)
}
function stop(){for(const k in key)key[k]=false;touchPad.x=touchPad.y=0;drag=null;stickID=null;if($w('.wheel span'))$w('.wheel span').style.transform='none'}
function resize(){
 if(!renderer||!shop.active)return;const w=window.innerWidth,h=window.innerHeight
 dpr=Math.min(1.55,devicePixelRatio,Math.sqrt(2100000/(w*h)))
 renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);camera.fov=w/h<1?76:64;camera.aspect=hudCam.aspect=w/h;camera.updateProjectionMatrix();hudCam.updateProjectionMatrix()
 canvas.style.width='100%';canvas.style.height='100%';dirty=true
}
let drag=null,stickID=null
function controls(){
 const st=$w('.wheel')
 const joy=e=>{const b=st.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2,d=Math.max(32,Math.hypot(x,y));touchPad.x=x/d;touchPad.y=y/d;st.firstElementChild.style.transform='translate('+touchPad.x*29+'px,'+touchPad.y*29+'px)';trip=null}
 st.onpointerdown=e=>{stickID=e.pointerId;st.setPointerCapture(stickID);joy(e)}
 st.onpointermove=e=>{if(stickID===e.pointerId)joy(e)}
 st.onlostpointercapture=()=>{stickID=null;touchPad.x=touchPad.y=0;st.firstElementChild.style.transform='none'}
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
 if(!shop.active||modal.open)return;
 if(drawer){drawer=false;showDrawer();return}
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,moved:false};canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
 if(!shop.active)return;
 if(!drag){if(e.pointerType==='mouse')aim=pick(e.clientX,e.clientY);return}
 if(drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(drag.moved||Math.hypot(dx,dy)>5){
 drag.moved=true;trip=null;aim=null;
 const scale=e.pointerType==='touch'?.0061:.0043
 yaw=drag.yaw-dx*scale;pitch=clamp(drag.pitch-dy*scale,-1.31,1.17)
 }
 }
 canvas.onpointerup=e=>{if(!drag||e.pointerId!==drag.id)return
 const was=drag.moved;drag=null;if(was)return
 const h=pick(e.clientX,e.clientY);if(heldId>=0){if(Math.abs(e.clientX-innerWidth/2)<innerHeight*.2&&Math.abs(e.clientY-innerHeight*.46)<innerHeight*.27)openHeld();return}if(h){seek(h);return}
 const face=new T.Plane(new T.Vector3(0,1,0),0),dst=new T.Vector3()
 if(ray.ray.intersectPlane(face,dst)&&dst.length()<38){
 const x=clamp(dst.x,-6.49,6.49),z=clamp(dst.z,-5.69,5.69)
 trip={route:findRoute(loc,{x,z}),object:null};sfx('tap')
 const p=trip.route.at(-1);if(p){pickup.position.set(p.x,.018,p.z);pickup.visible=true}
 }
 }
 canvas.onpointercancel=()=>drag=null;canvas.onpointerleave=()=>aim=null;
 addEventListener('blur',stop);addEventListener('resize',resize)
 addEventListener('keydown',e=>{
 if(!shop.ready||e.metaKey||e.altKey||e.ctrlKey||modal.open||e.target.matches('input,select,textarea'))return
 if(e.code==='Tab'){e.preventDefault();if(!e.repeat){if(shop.active)go(0);else enter()}return}
 if(!shop.active){if(e.code==='Escape')enter();return}
 key[e.code]=true
 if(/^(Arrow|Key[WASD])/.test(e.code)){e.preventDefault();trip=null;aim=null;drawer=false;showDrawer()}
 if(e.repeat)return
 if(e.code==='Escape'||e.code==='KeyQ'){putBack();drawer=false;showDrawer();trip=null;return}
 if(e.code==='KeyE'){if(heldId>=0)openHeld();else if(drawer)checkout();else seek(aim||over)}
 if(e.code==='KeyF'&&heldId>=0)sellHeld()
 if(e.code==='KeyB')go(2)
 if(e.code==='KeyH')guide()
 })
 addEventListener('keyup',e=>key[e.code]=false)
 document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-do]');if(!btn||!shop.active)return
 const [action,p]=btn.dataset.do.split(':')
 switch(action){
 case 'guide3d':guide();break
 case 'home3d':loc={x:-.5,z:4.92};yaw=0;pitch=-.075;trip=null;stop();closeModal();break
 case 'back3d':putBack();break
 case 'sales3d':sellHeld();break
 case 'unpack3d':openHeld();break
 case 'interact3d':if(trip){trip=null}else seek(aim||over);break
 case 'to3d':seek(areas.find(a=>a.type===p));break
 case 'xorder3d':checkout();break
 case 'take3d':if(G.s.stock[+p])pickPack(+p);else restock(+p);break
 case 'restock3d':if(perform(G.buy(+p,1)))pickPack(+p);break
 }
 })
 modal.addEventListener('close',()=>{stop();aim=null;dirty=true})
}
function pick(x,y){
 ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera);
 const h=ray.intersectObjects(targets,false).find(m=>m.object.parent.visible&&(!m.object.userData.hit.person||m.object.userData.hit.person.model.visible))
 return h?h.object.userData.hit:null
}
function approach(a,b,f){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*f}
function move(dt){
 const val=k=>key[k]?1:0
 yaw+=(val('ArrowLeft')-val('ArrowRight'))*dt*1.9;pitch=clamp(pitch+(val('ArrowUp')-val('ArrowDown'))*dt*1.32,-1.31,1.17)
 let dx=val('KeyD')-val('KeyA')+touchPad.x,dy=val('KeyW')-val('KeyS')-touchPad.y;
 const l=Math.max(1,Math.hypot(dx,dy)),speed=(key.ShiftLeft||key.ShiftRight?4.1:2.48)*dt
 let sx=(dx*Math.cos(yaw)-dy*Math.sin(yaw))/l,sz=(-dx*Math.sin(yaw)-dy*Math.cos(yaw))/l
 if(trip){
 const p=trip.route[0],o=trip.object
 if(p){
 const x=p.x-loc.x,z=p.z-loc.z,n=Math.hypot(x,z)
 if(n<speed+.024){loc.x=p.x;loc.z=p.z;trip.route.shift()}
 else {sx=x/n;sz=z/n;const focus=o&&n<1.45&&trip.route.length===1?o.point:p;
 yaw=approach(yaw,Math.atan2(loc.x-focus.x,loc.z-focus.z),1-Math.exp(-dt*6));pitch=mix(pitch,-.115,dt*4)}
 }else{
 if(o){const v=o.type==='counter'?new T.Vector3(4.25,1.29,-3.8):o.type==='shelf'?o.point.clone().setY(1.08):o.type==='desk'?o.point.clone().setY(1.17):o.point,d=dist(loc.x,loc.z,v.x,v.z),dir=Math.atan2(loc.x-v.x,loc.z-v.z),tilt=Math.atan2(v.y-1.65,d)
 yaw=approach(yaw,dir,1-Math.exp(-dt*13));pitch=mix(pitch,tilt,Math.min(1,dt*12))
 if(Math.abs(Math.sin(yaw-dir))<.09&&Math.cos(yaw-dir)>.8&&Math.abs(pitch-tilt)<.08)act(o)
 }else trip=null
 }
 }
 moving=Math.hypot(sx,sz)>.01
 if(moving){
 if(step<=walk){footstep();step=walk+4.1}
 if(free(loc.x+sx*speed,loc.z))loc.x+=sx*speed
 if(free(loc.x,loc.z+sz*speed))loc.z+=sz*speed
 walk+=speed*3.5;aim=null
 }
 velocity=mix(velocity,moving?1:0,dt*7)
 camera.position.set(loc.x,1.64+velocity*.023*Math.sin(walk),loc.z)
 camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld()
 pickup.visible=!!trip&&!trip.object;pickup.rotation.z+=dt
 if(hand.visible){
 const u=clamp((t-handAt)*4.3,0,1)
 hand.position.set(.035*Math.sin(walk*.5)*velocity,.025+Math.sin(t*2)*.006-(1-u)**3*.5,-.755)
 hand.rotation.set(-.12,Math.sin(t*1.7)*.12,-.1+Math.sin(t*1.3)*.045)
 }
}
function uiTick(){
 const h=$w('.aimbtn'),tooClose=heldId!==-1||drawer,center=pick(innerWidth/2,innerHeight/2);
 let fallback=null,min=2.33;
 for(const o of areas){
 const d=dist(loc.x,loc.z,o.point.x,o.point.z),pos=o.point.clone().project(camera)
 const view=pos.z>0&&pos.z<1&&Math.abs(pos.x)<.9&&pos.y>-.57&&pos.y<.7
 // The overhead markers are for full furniture stations. Individual packs are picked by ray.
 const main=o.type!=='shelf'||o.index===0||d<4.25;
 const canSee=main&&view&&!tooClose&&d>1.36&&!trip&&d<(innerWidth<700?5.5:10.9)
 o.tag.hidden=!canSee
 if(canSee){o.tag.style.left=(50+pos.x*50)+'%';o.tag.style.top=(50-pos.y*50)+'%'}
 if(d<min&&pos.z<1&&Math.abs(pos.x)<1.4){min=d;fallback=o}
 }
 over=(center&&dist(loc.x,loc.z,center.point.x,center.point.z)<3.15?center:null)||fallback;
 const obj=aim||over;
 let next=''
 if(!tooClose&&trip)next=`${I('arrow',16)}正在前往${trip.object?.label||'所选位置'}　<kbd>Esc</kbd> 取消`
 else if(!tooClose&&obj){
 const on=obj.type==='package',id=obj.id
 const near=dist(loc.x,loc.z,obj.point.x,obj.point.z)<2.8
 const msg=on?(G.unlocked(id%12)?G.s.stock[id]?'拿取':'补货':'查看'):'互动'
 next=`<kbd>E</kbd>${near?msg:'前往'}　${obj.label}${on?'　× '+G.s.stock[id]:''}`
 }
 if(next!==lastHint){lastHint=next;h.hidden=!next;h.innerHTML=next}
 canvas.style.cursor=drag?.moved?'grabbing':aim?'pointer':'grab'
}
function loop(now){
 if(!shop.active)return;animID=requestAnimationFrame(loop)
 if(document.hidden||modal.open){last=now;return}
 if(last&&now-last<14)return
 const dt=clamp((now-last)/1000,.0001,.085);t+=dt;last=now
 move(dt);peopleTick(dt)
 if(nextCheck<t||dirty||moving||drag){uiTick();nextCheck=t+.095;dirty=false}
 renderer.clear();renderer.render(scene,camera)
 if(hand.visible){renderer.clearDepth();renderer.render(hudScene,hudCam)}
}
async function boot(){
 if(!T)throw new Error('No renderer')
 renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false})
 renderer.autoClear=false;renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 canvas=renderer.domElement;canvas.id='shopcanvas';canvas.tabIndex=0;canvas.setAttribute('aria-label','3D 卡店，WASD 移动，鼠标拖动转向，E 互动');root.prepend(canvas);
 scene=new T.Scene();camera=new T.PerspectiveCamera(64,1,.04,95);ray=new T.Raycaster()
 block=cube();invis=new T.MeshBasicMaterial({visible:false})
 await Promise.all(['wraps',...Array.from({length:12},(_,i)=>'set'+i)].map(sheet))
 htmlUI()
 ctx={scene,imgs,packTex}
 lighting();scene.add(window.buildRoom(ctx))
 brandWall()
 makeShelf(-2.59,.1,.19,0)
 makeShelf(-4.48,-5.52,0,1)
 makeShelf(-.76,-5.52,0,2)
 makeShelf(6.51,-1,-Math.PI/2,3)
 furnish();greenery(-6.07,4.85,0,1.39);greenery(-6.23,-4.63,0,.85);greenery(5.74,-5.1,0,1.23);greenery(6.11,5.29,0,.9)
 makeHand()
 pickup=mesh(scene,new T.RingGeometry(.16,.22,32),new T.MeshBasicMaterial({color:0xffef9d,side:T.DoubleSide}),0,.01,0,false)
 pickup.rotation.x=-Math.PI/2;pickup.visible=false
 scene.updateMatrixWorld(true);controls()
 shop.ready=true;enter();render();$w('#loading').remove()
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(shop.active){go(0);toast('3D 渲染暂停，可继续用店务模式游玩')}})
}
function openPrintCollection(){
 if(location.hash==='#art'&&!modal.open&&!Battle.active()){go(2);printTour()}
}
boot().catch(failure).then(()=>{
 openPrintCollection()
 window.addEventListener('hashchange',openPrintCollection)
})
})()

