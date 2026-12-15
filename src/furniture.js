/* Hand-built shop furnishings. Dimensions are in metres; the sales side faces +Z. */
(() => {
  'use strict';
  const PI = Math.PI, half = PI/2, cache = new WeakMap();
  const pine = '#16483e', jade = '#256458', shade = '#0c302c', gilt = '#d49b4f',
    gold = '#f1c576', ivory = '#fff0cb', charcoal = '#202d34', ink = '#0c1820',
    brass = '#976132', oak = '#b57a44', edge = '#673d24', white = '#f6f3e8';
  // One representative subject from each series, then alternate prints for the other stands.
  const artIds = [10,36,74,92,124,144,157,197,220,242,260,288,24,49,97,149,174,199,224,249,274,299,22,67,122];
  const circle = (c,x,y,r,col) => {
    c.fillStyle=col; c.beginPath(); c.arc(x,y,r,0,2*PI); c.fill();
  };
  function rect(c,x,y,w,h,col,r=0) {
    c.fillStyle=col; c.beginPath(); c.roundRect(x,y,w,h,r); c.fill();
  }
  function rim(c,x,y,w,h,r,color,size=2) {
    c.strokeStyle=color; c.lineWidth=size; c.beginPath(); c.roundRect(x,y,w,h,r); c.stroke();
  }
  function line(c,x1,y1,x2,y2,col,n=2) {
    c.strokeStyle=col; c.lineWidth=n; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke();
  }
  function text(c,msg,x,y,size,color=ivory,align='center',weight=700) {
    c.font=weight+' '+size+'px "Microsoft YaHei","PingFang SC",sans-serif';
    c.textBaseline='middle'; c.textAlign=align; c.fillStyle=color; c.fillText(msg,x,y);
  }
  function star(c,x,y,r,col,points=4,ratio=.38) {
    c.beginPath();
    for(let i=0;i<points*2;i++){
      const a=i*PI/points-half, l=r*(i%2?ratio:1);
      c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);
    }
    c.closePath(); c.fillStyle=col; c.fill();
  }
  function emblem(c,x,y,r) {
    c.save(); c.translate(x,y); c.scale(r/50,r/50);
    c.rotate(-.22); rect(c,-43,-46,66,90,gold,8);
    c.rotate(.4); rect(c,-28,-42,68,92,pine,7); rim(c,-28,-42,68,92,7,ivory,4);
    star(c,6,4,28,gold); star(c,-11,-23,7,ivory); star(c,23,30,6,ivory);
    c.restore();
  }
  // Small printed versions of the cards, drawn once into the shared 5 × 5 atlas.
  // Keep type and print ornaments in the caption or corners, away from the creature.
  const defaultPrint = {paper:'#f4e6c7',ink:'#152d3b',accent:'#48675d',stamp:'#e46038'};
  function printFace(c,img,card) {
    const {id,set,name,rank,skill,atk,hp}=card;
    const {paper,ink:dark,accent,stamp}=window.PrintStyles?.[set] || defaultPrint;
    const i=id%25,sw=img.naturalWidth/5,sh=img.naturalHeight/5;
    const number=n=>String(n).padStart(2,'0');
    const polygon=(pts,col)=>{
      c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);
      c.closePath();c.fillStyle=col;c.fill();
    };
    const arch=[5,9].includes(set),cut=[4,8,11].includes(set);
    c.beginPath();c.rect(0,0,192,264);c.clip();
    c.fillStyle=paper;c.fillRect(0,0,192,264);
    c.beginPath();
    if(arch){
      c.moveTo(8,184);c.lineTo(8,46);
      if(set===5){
        c.bezierCurveTo(10,25,60,24,96,8);
        c.bezierCurveTo(132,24,182,25,184,46);
      }else c.bezierCurveTo(8,-3,184,-3,184,46);
      c.lineTo(184,184);c.closePath();
    }else if(cut){
      c.moveTo(21,8);c.lineTo(184,8);c.lineTo(184,171);
      c.lineTo(171,184);c.lineTo(8,184);c.lineTo(8,21);c.closePath();
    }else c.roundRect(8,8,176,176,set===1?12:0);
    c.save();c.clip();
    const uv=window.printCrop(card);
    c.drawImage(img,(uv.x+uv.size*.035)*5*sw,(uv.y+uv.size*.035)*5*sh,.93*uv.size*5*sw,.93*uv.size*5*sh,8,8,176,176);
    c.restore();
    if(![0,6,10].includes(set)){
      c.lineWidth=[1,3].includes(set)?3:1.5;
      c.strokeStyle=[1,3,5].includes(set)?dark:accent;c.stroke();
    }
    const script='"KaiTi","STKaiti","Kaiti SC",serif';
    const roman='"Songti SC","SimSun","Noto Serif CJK SC",serif';
    const gothic='"Microsoft YaHei","PingFang SC",sans-serif';
    const family=[0,10].includes(set)?script:[1,3,8].includes(set)?gothic:roman;
    c.textAlign='left';c.textBaseline='middle';c.font='900 22px '+family;
    if(set===1||set===3){
      c.fillStyle=accent;c.globalAlpha=.5;c.fillText(name,13,204.5,108);c.globalAlpha=1;
    }
    c.fillStyle=dark;c.fillText(name,12,203,108);
    line(c,12,218,180,218,accent,1.3);
    // The collection number, rules text and stats sit in a narrow printer's colophon.
    text(c,skill,12,230,14,dark,'left');
    text(c,'攻 '+atk+'   HP '+hp,179,230,12,dark,'right');
    text(c,window.G.sets[set]+' · 进化态',12,248,11,dark,'left',500);
    text(c,'SB'+number(set+1)+' · '+number(i+1)+'B',180,248,10,dark,'right',600);
    const rarity=window.G.ranks[rank];
    rim(c,145,193,35,19,set===1?10:2,stamp,1.6);
    text(c,rarity,162.5,203,13,dark);
    if(typeof cardMarks!=='undefined' && typeof Path2D!=='undefined'){
      c.save();c.translate(122,193);c.scale(.8,.8);
      c.strokeStyle=accent;c.lineWidth=2;c.lineJoin=c.lineCap='round';
      c.stroke(new Path2D(cardMarks[set]));c.restore();
    }
    c.save();
    switch(set){
      case 0: // Washi tape holding a field sketch.
        for(const [x,y] of [[16,16],[176,176]]){
          c.save();c.translate(x,y);c.rotate(-.62);
          rect(c,-22,-5,44,10,'#f3deb4bd');c.restore();
        }
        for(let x=17;x<180;x+=9)line(c,x,218,x+3,218,paper,2);
        break;
      case 1: // Checkered leader and rubber-hose ink contour.
        for(let x=12;x<180;x+=8)rect(c,x,216,4,4,dark);
        break;
      case 2: // Small overlapping seigaiha wave crests.
        for(let x=18;x<180;x+=13)for(let r=3;r<=6;r+=3){
          c.beginPath();c.arc(x,184,r,PI,2*PI);
          c.lineWidth=1.25;c.strokeStyle=paper;c.stroke();
        }
        line(c,12,215,180,215,accent,.8);
        break;
      case 3:
        for(let row=0;row<5;row++)for(let col=row;col<6;col++)
          circle(c,10+col*5,166+row*4,1.35,dark);
        line(c,11,218,181,218,dark,3);break;
      case 4:
        for(const side of [-1,1]){
          c.save();c.translate(96,96);c.scale(side,side);
          polygon([[67,88],[88,67],[88,74],[74,88]],accent);
          polygon([[53,88],[74,78],[67,88]],paper);
          c.restore();
        }
        break;
      case 5:
        for(const x of [18,174]){
          star(c,x,17,11,dark);star(c,x,17,5,paper);
        }
        for(let x=18;x<180;x+=4)line(c,x,217,x+2,219,dark,1);
        break;
      case 6:
        for(let j=0;j<3;j++){
          c.beginPath();c.moveTo(12,217+j);
          c.bezierCurveTo(65,212+j,112,223-j,180,216+j);
          c.strokeStyle=j===2?stamp:accent;c.lineWidth=1.05;c.stroke();
        }
        break;
      case 7:
        for(const x of [9,183])for(const y of [9,183]){
          const dx=x<96?1:-1,dy=y<96?1:-1;
          for(const r of [8,14,20])line(c,x+r*dx,y,x,y+r*dy,accent,2);
        }
        line(c,12,215,180,215,accent,1);break;
      case 8:
        for(let x=14;x<60;x+=7)
          polygon([[x,182],[x+4,182],[x+10,175],[x+6,175]],accent);
        rect(c,95,217,48,3,stamp);rect(c,148,217,10,3,accent);break;
      case 9:
        for(const x of [19,173]){
          for(let j=0;j<5;j++){
            const a=2*PI*j/5;
            circle(c,x+Math.cos(a)*5,18+Math.sin(a)*5,3,accent);
          }
          circle(c,x,18,3,stamp);
        }
        break;
      case 10:
        rect(c,158,153,19,25,stamp,1.5);rim(c,160,155,15,21,1,paper,1);
        text(c,'雲',167.5,166,14,paper);
        polygon([[12,216],[94,218],[170,217],[112,219],[12,220]],dark);
        break;
      case 11:
        for(let x=12;x<179;x+=12){
          polygon([[x,220],[x+6,215],[x+12,220]],x%24?accent:dark);
        }
        break;
    }
    c.restore();
    // Faint dry flecks, deterministic so this doesn't consume gameplay randomness.
    for(let j=0;j<165;j++){
      c.fillStyle=j%2?'#26190d14':'#fff9ec21';
      c.fillRect((j*43+id*7)%192,(j*j*11+j*7)%263,1+(j%3),.75);
    }
  }
  function printBack(c) {
    const {paper,ink:blue,stamp}=defaultPrint;
    rect(c,0,0,192,264,blue);
    rim(c,8,8,176,248,5,paper,2);
    rim(c,12,12,168,240,3,paper,1);
    c.save();c.translate(96,132);
    // Guilloché on the back mirrors the ink plate in print.js.
    c.strokeStyle=paper;
    for(let i=0;i<36;i++){
      c.lineWidth=.65;c.beginPath();c.ellipse(0,0,69,32,i*PI/36,0,PI*2);c.stroke();
    }
    for(const radius of [74,70]){
      c.lineWidth=radius===74?2:1;c.beginPath();c.arc(0,0,radius,0,PI*2);c.stroke();
    }
    circle(c,0,0,44,blue);c.stroke();circle(c,0,0,40,stamp);c.stroke();
    c.beginPath();c.moveTo(0,-50);
    c.quadraticCurveTo(5,-8,38,0);c.quadraticCurveTo(5,8,0,50);
    c.quadraticCurveTo(-5,8,-38,0);c.quadraticCurveTo(-5,-8,0,-50);
    c.fillStyle=paper;c.fill();
    c.beginPath();c.moveTo(0,-17);c.lineTo(5,0);c.lineTo(0,17);c.lineTo(-5,0);
    c.fillStyle=blue;c.fill();c.restore();
    for(const edge of [0,1]){
      c.save();if(edge){c.translate(192,264);c.rotate(PI);}
      for(const x of [30,162]){
        const side=x===30?1:-1;
        star(c,x,30,9,paper);
        line(c,x-12*side,53,x+23*side,18,paper,1.7);
      }
      line(c,45,46,147,46,paper,1.6);line(c,37,51,155,51,paper,1.5);
      c.restore();
    }
    text(c,'星 兽 卡 铺',96,31,15,paper);text(c,'S T A R B E A S T',96,234,10,paper);
  }
  function init(ctx,T) {
    const standard = opts => new T.MeshStandardMaterial({vertexColors:true,roughness:.61,...opts});
    const materials={
      plain:standard({}), metal:standard({metalness:.45,roughness:.32}),
      polymer:standard({roughness:.33}),
      glass:standard({transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide,roughness:.13}),
      glow:new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
    };
    let seed=83051;
    const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    function paint(name,w,h,fn,kind='matte') {
      if(materials[name])return name;
      const canvas=document.createElement('canvas'); canvas.width=w; canvas.height=h;
      fn(canvas.getContext('2d'),w,h);
      const map=new T.CanvasTexture(canvas); map.colorSpace=T.SRGBColorSpace;
      map.anisotropy=4; map.name='furniture/'+name;
      materials[name]=kind==='matte' ? standard({map}) :
        new T.MeshBasicMaterial({vertexColors:true,map,toneMapped:false,
          ...(kind==='shade'?{transparent:true,depthWrite:false}:{})});
      return name;
    }
    paint('wood',1024,256,(c,w,h)=>{
      rect(c,0,0,w,h,'#ce955c');
      for(let j=0;j<640;j++){
        const y=rnd()*h; c.beginPath();
        for(let i=0;i<=32;i++){
          const x=w*i/32;
          c.lineTo(x,y+4*Math.sin(x*.011+y*.06)+2*Math.cos(x*.021+y*.025)+
            10*Math.exp(-((x-688)**2/34000+(y-160)**2/1000)));
        }
        c.lineWidth=.25+rnd()*2; c.strokeStyle=rnd()>.5?'#7545211d':'#ffdfaa23'; c.stroke();
      }
    });
    paint('stone',512,256,(c,w,h)=>{
      rect(c,0,0,w,h,'#f2dfbb');
      for(let i=0;i<2800;i++){
        const x=w*rnd(),y=h*rnd();
        c.fillStyle=['#be9b7944','#fffdf177','#a590771e','#807d681d'][i%4];
        c.beginPath(); c.moveTo(x,y); c.lineTo(x+rnd()*4,y+rnd()*1.8);
        c.lineTo(x+rnd()*3,y-rnd()*3); c.closePath(); c.fill();
      }
    });
    paint('ambient',128,128,c=>{
      const g=c.createRadialGradient(64,64,6,64,64,64);
      g.addColorStop(0,'#1b100ea8');g.addColorStop(.5,'#1b100e69');g.addColorStop(.8,'#1b100e27');g.addColorStop(1,'#1b100e00');
      rect(c,0,0,128,128,g);
    },'shade');
    paint('brand',1024,256,c=>{
      rect(c,0,0,1024,256,pine); rim(c,8,8,1008,240,23,gold,5);
      emblem(c,169,132,87); text(c,'星 兽 卡 铺',606,101,107,ivory);
      text(c,'S T A R B E A S T    •    C A R D   S H O P',605,194,30,gold);
    });
    paint('cards',960,1320,c=>{
      artIds.forEach((id,k)=>{
        const card=window.G.cards[id];
        c.save();c.translate(k%5*192,Math.floor(k/5)*264);
        printFace(c,ctx.imgs['set'+card.set],card);
        c.restore();
      });
    });
    paint('backs',192,264,printBack);
    return {materials,paint,rnd};
  }
  window.makeFurniture=function makeFurniture(ctx,type){
    const T=window.THREE;
    if(!cache.has(ctx))cache.set(ctx,init(ctx,T));
    const {materials,paint,rnd}=cache.get(ctx);
    const root=new T.Group(); root.name='furniture/'+type;
    const bins=new Map(),cube=new T.BoxGeometry(1,1,1),plane=new T.PlaneGeometry(1,1);
    const ballGeo=new T.SphereGeometry(1,18,12),midGeo=new T.SphereGeometry(1,12,8),dotGeo=new T.SphereGeometry(1,8,5);
    const ringCache=new Map(), softCache=new Map();
    const tones=new Map();
    function group(p,x=0,y=0,z=0,rx=0,ry=0,rz=0) {
      const g=new T.Group();g.position.set(x,y,z);g.rotation.set(rx,ry,rz);p.add(g);return g;
    }
    function shape(p,geo,x,y,z,w,h,d,color,m='plain') {
      if(!bins.has(m))bins.set(m,[]);
      if(!tones.has(color))tones.set(color,new T.Color(color));
      const n=group(p,x,y,z);n.scale.set(w,h,d);
      bins.get(m).push({n,geo,color:tones.get(color)});return n;
    }
    function box(p,x,y,z,w,h,d,color,m='plain',r=0) {
      if(!r)return shape(p,cube,x,y,z,w,h,d,color,m);
      r=Math.min(r,w*.48,h*.48,d*.48);
      const key=[w,h,d,r].join('/');
      if(!softCache.has(key)){
        const seg=r<.014?3:5;
        const geo=new T.BoxGeometry(1,1,1,seg,seg,seg);
        const at=geo.attributes.position,norm=geo.attributes.normal;
        for(let i=0;i<at.count;i++){
          const a=[at.getX(i),at.getY(i),at.getZ(i)];
          const v=a.map(t=>Math.sign(t)*Math.max(0,Math.abs(t)-(.5/seg+.0001)));
          const len=Math.hypot(...v);
          const pos=[w,h,d].map((size,j)=>Math.sign(a[j])*(size/2-r)+r*v[j]/len);
          at.setXYZ(i,...pos);norm.setXYZ(i,v[0]/len,v[1]/len,v[2]/len);
        }
        // Project the largest faces in local coordinates to avoid stretched edge grain.
        const uv=geo.attributes.uv;
        for(let i=0;i<at.count;i++){
          const f=Math.floor(i/((seg+1)*(seg+1)));
          if(f<=1)uv.setXY(i,at.getZ(i)/d+.5,at.getY(i)/h+.5);
          else if(f<=3)uv.setXY(i,at.getX(i)/w+.5,.5-at.getZ(i)/d);
          else uv.setXY(i,at.getX(i)/w+.5,at.getY(i)/h+.5);
        }
        softCache.set(key,geo);
      }
      return shape(p,softCache.get(key),x,y,z,1,1,1,color,m);
    }
    function wood(p,x,y,z,w,h,d,r=.015,tint='#ffffff') {
      return box(p,x,y,z,w,h,d,tint,'wood',r);
    }
    function disc(p,x,y,z,r,h,col,m='plain',rt=r,sides=24) {
      const key=[rt/r,sides].join('/');
      if(!ringCache.has(key))ringCache.set(key,new T.CylinderGeometry(rt/r,1,1,sides));
      return shape(p,ringCache.get(key),x,y,z,r,h,r,col,m);
    }
    function ball(p,x,y,z,rx,ry,rz,col,m='plain'){
      const length=Math.max(rx,ry,rz);
      return shape(p,length<.022?dotGeo:length<.095?midGeo:ballGeo,x,y,z,rx,ry,rz,col,m);
    }
    const panel=(p,x,y,z,w,h,m,c='#ffffff')=>shape(p,plane,x,y,z,w,h,1,c,m);
    function top(p,x,y,z,w,d,m,c='#ffffff') {
      const n=panel(p,x,y,z,w,d,m,c);n.rotation.x=-half;return n;
    }
    function shadow(p,x,y,z,w,d){
      return top(p,x,y+.0013,z,w,d,'ambient');
    }
    const brassBox=(p,x,y,z,w,h,d)=>box(p,x,y,z,w,h,d,gilt,'metal');
    function card(p,k,x,y,z,w,rx=-half,yaw=0,back=false){
      const g=group(p,x,y,z,0,yaw);g.rotation.order='YXZ';g.rotation.x=rx;
      const h=w*1.375;
      box(g,0,0,-.003,w,.999*h,.005,defaultPrint.paper);
      if(back)panel(g,0,0,0,w,h,'backs');
      else {
        const geo=plane.clone(), uv=geo.attributes.uv;
        for(let i=0;i<uv.count;i++)uv.setXY(i,(k%5+.015+.97*uv.getX(i))/5,
          1-(Math.floor(k/5)+.985-.97*uv.getY(i))/5);
        shape(g,geo,0,0,0,w,h,1,'#ffffff','cards');
      }
      return g;
    }
    function label(key,txt,sub) {
      return paint(key,512,128,c=>{
        rect(c,0,0,512,128,shade);rim(c,5,5,502,118,12,gold,4);
        star(c,49,64,24,gold);star(c,463,64,24,gold);
        text(c,txt,256,48,51,ivory);text(c,sub,256,98,21,gold);
      });
    }
    function screen(key,role) {
      return paint(key,1024,576,c=>{
        rect(c,0,0,1024,576,'#eaf3ec');
        rect(c,0,0,1024,102,pine);
        emblem(c,66,51,32);text(c,'星兽卡铺',125,52,38,ivory,'left');
        line(c,315,28,315,76,'#558378',2);
        text(c,role==='order'?'卡包进货':role==='sale'?'收银系统':'欢迎光临',350,52,39,'white','left');
        circle(c,861,52,10,'#9eecb7');text(c,'营业中',941,52,31,'#dafbe2');
        if(role==='order'){
          text(c,'补充包进货',44,156,43,pine,'left');text(c,'普通包    /    首发系列',974,155,28,'#467268','right');
          for(let i=0;i<3;i++){
            const p=window.G.packs[i],x=39+321*i,img=ctx.imgs.wraps;
            rect(c,x,202,303,339,'#ffffff',18);rim(c,x,202,303,339,18,'#d2e4da',2);
            const sw=img.naturalWidth/4,sh=img.naturalHeight/3;
            c.drawImage(img,i*sw,0,sw,sh,x+91,219,121,166);
            text(c,p.name,x+151,415,34,ink);
            rect(c,x+18,459,267,62,i===0?pine:'#e6f3ec',10);
            text(c,'进货   '+p.cost+' 金币',x+151,490,26,i===0?'white':pine);
          }
        } else if(role==='sale'){
          text(c,'待收款',58,169,40,pine,'left');
          text(c,'0.00',950,229,114,pine,'right');
          line(c,54,319,966,319,'#adcaba',4);
          text(c,'请放入商品',52,384,37,'#52716a','left');
          rect(c,47,446,320,90,'#cce0d5',12);text(c,'查询库存',207,491,34,pine);
          rect(c,392,446,583,90,pine,12);text(c,'结  账',682,492,38,'#ffffff');
        } else {
          rect(c,0,100,1024,476,'#16483e');
          for(let i=0;i<35;i++)star(c,20+rnd()*980,120+rnd()*420,4+rnd()*10,'#347165');
          emblem(c,194,326,119);
          text(c,'星 兽 卡 铺',650,290,100,ivory);
          text(c,'S T A R B E A S T   •   C A R D S',655,397,30,gold);
        }
      },'light');
    }
    function keyboard(p,x,y,z,w) {
      const g=group(p,x,y,z);
      const m=paint('keys',768,248,c=>{
        rect(c,0,0,768,248,charcoal,16);
        for(let i=0;i<5;i++)for(let j=0;j<16;j++){
          if(i===4&&j>3&&j<10)continue;
          const x=8+47*j,y=9+i*46;
          rect(c,x,y,i===4&&j===3?319:40,38,(i===0&&j===0||i===2&&j===15)?'#db8e47':'#537078',5);
          if(i<4)line(c,x+13,y+18,x+25,y+18,'#bfd0cc',4);
        }
      });
      box(g,0,.014,0,w,.028,w*.34,charcoal,'polymer',.011);
      top(g,0,.0288,0,w*.98,w*.315,m);
    }
    function counter(){
      const p=root;
      shadow(p,0,0,0,3.66,1.21);
      box(p,0,.055,0,3.24,.11,.83,shade);
      brassBox(p,0,.11,0,3.31,.027,.88);
      box(p,0,.515,0,3.38,.795,.928,pine,'plain',.045);
      for(const side of [-1,1]){
        for(let i=0;i<8;i++){
          const x=side*(.996+i*.086);
          wood(p,x,.519,.475,.057,.741,.055,.009,i%2?'#fff4de':'#eedac0');
        }
        brassBox(p,side*.912,.521,.473,.018,.736,.032);
        wood(p,side*1.679,.517,0,.042,.757,.77,.012);
      }
      box(p,0,.521,.48,1.62,.433,.047,shade,'plain',.02);
      panel(p,0,.521,.506,1.58,.394,'brand');
      for(const x of [-1.205,-.405,.405,1.205]){
        for(const y of [.332,.715]){
          box(p,x,y,-.472,.772,.345,.026,jade,'plain',.009);
          brassBox(p,x,y+.085,-.512,.227,.026,.07);
        }
      }
      box(p,0,.896,0,3.42,.052,.984,gilt,'metal',.015);
      box(p,0,.954,0,3.50,.088,1.05,'#ffffff','stone',.031);
      // This part of the counter is deliberately empty for the interactive merchandise.
      const mat=paint('cash-mat',768,512,c=>{
        rect(c,0,0,768,512,pine);rim(c,13,13,742,486,18,gold,4);
        for(const x of [45,723])for(const y of [45,467])star(c,x,y,16,gold);
        emblem(c,384,211,84);text(c,'收 银 区',384,360,45,ivory);
      });
      box(p,.32,1.0035,0,.955,.011,.72,shade,'plain',.004);
      top(p,.32,1.0095,0,.936,.704,mat);
      // Two independent displays, one for the shopkeeper and one for the visitor.
      const till=group(p,-.579,.999,-.062);
      shadow(till,0,0,0,.99,.67);
      box(till,0,.06,.035,.848,.12,.474,charcoal,'polymer',.022);
      box(till,0,.054,-.203,.78,.079,.015,ink);
      brassBox(till,0,.065,-.221,.33,.019,.026);
      box(till,0,.153,.028,.157,.077,.065,ink);
      const head=group(till,0,.42,.028,.09);
      box(head,0,0,0,.846,.509,.093,charcoal,'polymer',.032);
      panel(head,0,0,.0475,.791,.445,screen('front','guest'));
      const operator=group(head,0,0,-.0475,0,PI);
      panel(operator,0,0,0,.791,.445,screen('till','sale'));
      keyboard(p,-.586,.999,-.391,.596);
      // Two print samples facing the queue. Keep the payment mat clear.
      const samples=group(p,-.58,.998,.348);
      box(samples,0,.016,0,.407,.032,.136,shade,'plain',.007);
      for(const side of [-1,1]){
        const x=side*.093;
        box(samples,x,.105,-.022,.137,.16,.012,jade).rotation.x=-.231;
        card(samples,side<0?0:2,x,.134,-.016,.17,-.231);
      }
      box(samples,0,.035,.014,.388,.014,.019,pine);
      const print=group(p,-1.305,1,-.065,0,.145);
      box(print,0,.106,0,.331,.212,.302,white,'polymer',.036);
      box(print,0,.207,0,.326,.067,.294,charcoal,'polymer',.027);
      box(print,0,.241,-.026,.235,.008,.042,ink);
      ball(print,-.092,.194,.151,.012,.012,.007,'#85ffc5','glow');
      const slip=paint('receipt',192,238,c=>{
        rect(c,0,0,192,238,'#fffced');text(c,'星兽卡铺',96,26,22,ink);
        for(let i=0;i<6;i++){line(c,18,61+19*i,103,61+19*i,'#635e50',4);line(c,135,61+19*i,169,61+19*i,'#635e50',4);}
        for(let i=0;i<40;i++)rect(c,19+4*i,188,1+rnd()*3,27,ink);
      });
      const receipt=group(print,0,.326,-.052,-.30);
      box(receipt,0,0,0,.171,.206,.004,white);
      panel(receipt,0,0,.0026,.171,.206,slip);
      const bell=group(p,1.025,1,.23);
      shadow(bell,0,0,0,.411,.411);
      disc(bell,0,.023,0,.157,.046,ink,'polymer',.152);
      disc(bell,0,.049,0,.142,.015,gilt,'metal');
      ball(bell,0,.069,0,.122,.121,.122,gold,'metal');
      disc(bell,0,.194,0,.014,.063,charcoal,'metal');
      disc(bell,0,.222,0,.044,.018,gold,'metal',.042);
      // Tea-sprout mascot on a little brass plinth.
      const pet=group(p,1.407,1,-.078,0,-.16);
      shadow(pet,0,0,0,.51,.53);
      disc(pet,0,.022,0,.212,.044,gilt,'metal');
      disc(pet,0,.047,0,.206,.016,pine);
      ball(pet,0,.232,0,.18,.191,.164,'#99cb65','polymer');
      ball(pet,0,.216,.058,.148,.146,.123,'#fff2cb');
      for(const s of [-1,1]){
        ball(pet,.077*s,.085,.092,.065,.05,.077,'#77ac53');
        ball(pet,.174*s,.179,.015,.049,.068,.042,'#86bb5f').rotation.z=s*.68;
        ball(pet,.06*s,.238,.174,.016,.024,.012,ink,'polymer');
        ball(pet,.063*s,.246,.184,.004,.005,.005,white,'glow');
        ball(pet,.09*s,.209,.156,.026,.012,.009,'#ed9773');
        ball(pet,.073*s,.466,0,.106,.043,.061,s>0?'#477d45':'#6aa645').rotation.z=s*.52;
      }
      ball(pet,0,.201,.182,.02,.009,.006,'#944731');
      disc(pet,0,.417,0,.011,.087,'#42713c');
      const sign=group(p,-1.31,1,.307,-.125,.09);
      box(sign,0,.124,0,.415,.243,.03,gilt,'metal',.012);
      panel(sign,0,.126,.016,.392,.219,paint('open-note',448,246,c=>{
        rect(c,0,0,448,246,'#f9e3bb');text(c,'OPEN',224,85,90,pine);
        line(c,45,152,403,152,gilt,3);text(c,'欢 迎 光 临',224,196,43,'#834819');
      }));
      wood(p,-1.31,1.022,.299,.46,.044,.128,.008);
      // Handheld scanner resting beside the payment pad.
      const scan=group(p,.997,1,-.159,-.18,-.24);
      box(scan,0,.054,0,.215,.109,.303,charcoal,'polymer',.028);
      box(scan,0,.111,-.075,.174,.01,.105,'#b1e6c4','glow');
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)
        box(scan,(i-1)*.049,.115,.009+j*.041,.036,.015,.026,j===2&&i===2?'#72bf84':white);
    }
    function album(){
      const p=root;
      shadow(p,0,0,0,2.69,1.22);
      box(p,0,.053,0,2.29,.106,.936,shade);
      brassBox(p,0,.109,0,2.379,.032,.997);
      wood(p,0,.296,0,2.449,.36,1.039,.028);
      for(const s of [-1,1])for(let j=-1;j<=1;j++){
        box(p,j*.788,.295,s*.523,.76,.292,.022,pine,'plain',.01);
        brassBox(p,j*.788,.367,.54*s,.202,.021,.034);
      }
      box(p,0,.479,0,2.482,.045,1.073,gilt,'metal',.012);
      box(p,0,.519,0,2.441,.048,1.035,shade);
      for(const x of [-1.207,1.207])for(const z of [-.515,.515])
        brassBox(p,x,.718,z,.056,.395,.045);
      for(const z of [-.515,.515])box(p,0,.717,z,2.363,.379,.008,'#bdd9dd','glass');
      for(const x of [-1.205,1.205])box(p,x,.717,0,.008,.379,.976,'#c2deda','glass');
      for(const s of [-1,1]){
        const bank=group(p,0,.543,s*.247,0,s===1?0:PI);
        for(let j=0;j<9;j++){
          const x=(j-4)*.255;
          box(bank,x,.021,.03,.21,.04,.144,j%2?pine:jade);
          box(bank,x,.107,-.082,.08,.191,.026,brass,'metal').rotation.x=-.29;
          card(bank,(j+(s===1?13:22))%25,x,.18,0,.212,-.302);
          brassBox(bank,x,.045,.049,.212,.029,.023);
        }
      }
      for(const z of [-.515,.515]){
        box(p,0,.908,z,2.50,.065,.07,gilt,'metal',.011);
        box(p,0,.877,.925*z,2.341,.017,.023,'#fff1bd','glow');
      }
      for(const x of [-1.218,1.218])brassBox(p,x,.908,0,.063,.066,1.006);
      box(p,0,.927,0,2.39,.022,.981,'#d1ede8','glass');
      for(const side of [-1,1]){
        const badge=group(p,0,.274,side*.548,0,side===1?0:PI);
        panel(badge,0,0,0,.57,.139,label('collection','珍 藏 卡 册','C O L L E C T I O N'));
      }
      // Raised leather album, hinged pages, clear binder sleeves and brass rings.
      for(const s of [-1,1]){
        const x=s*.534;
        box(p,x,1.058,-.318,.102,.256,.12,pine,'plain',.013);
        box(p,x,.981,.314,.101,.081,.12,pine);
      }
      const book=group(p,0,1.10,.008,.255);
      for(const side of [-1,1]){
        const leaf=group(book,side*.322,.009,0,0,0,side*.038);
        box(leaf,0,0,0,.663,.055,.895,pine,'plain',.02);
        box(leaf,0,.049,0,.631,.046,.86,'#dfc490','plain',.013);
        box(leaf,0,.073,0,.619,.01,.853,ivory);
        box(leaf,0,.082,0,.596,.012,.839,shade);
        for(const z of [-.439,.439])brassBox(leaf,side*.278,.028,z,.089,.008,.022);
        for(let i=0;i<3;i++)for(let j=0;j<3;j++){
          const x=(i-1)*.192,z=(j-1)*.269;
          box(leaf,x,.09,z,.186,.005,.257,'#4b7564');
          card(leaf,(i+j*3+(side===1?9:0))%25,x,.098,z,.173);
        }
      }
      box(book,0,.054,0,.055,.084,.863,brass,'metal',.017);
      for(let i=-2;i<=2;i++){
        const hoop=new T.TorusGeometry(.043,.007,6,22);
        shape(book,hoop,0,.091,i*.157,1,1,1,gold,'metal');
      }
      for(const side of [-1,1]){
        const slab=group(p,side*.962,.946,-.042,0,-side*.157);
        wood(slab,0,.03,0,.393,.058,.225);
        brassBox(slab,0,.074,.047,.354,.046,.032);
        const stand=group(slab,0,.293,-.037,-.257);
        box(stand,0,0,-.021,.339,.461,.035,pine,'plain',.013);
        box(stand,0,0,.004,.322,.447,.019,'#efe9d9');
        card(stand,side>0?4:21,0,0,.021,.298,0);
      }
    }
    function arena(){
      const p=root;
      shadow(p,0,0,0,2.99,1.842);
      for(const s of [-1,1]){
        const frame=group(p,s*1.149,0,0);
        for(const z of [-.496,.496]){
          box(frame,0,.373,z,.122,.689,.123,pine,'plain',.018);
          box(frame,0,.051,z,.126,.102,.127,gilt,'metal',.009);
          shadow(frame,0,0,z,.371,.37);
        }
        box(frame,0,.211,0,.091,.115,.96,pine);
        brassBox(frame,0,.213,0,.094,.028,.98);
      }
      box(p,0,.595,0,2.571,.274,1.167,pine,'plain',.029);
      for(const s of [-1,1]){
        const apron=group(p,0,.56,.586*s,0,s===1?0:PI);
        panel(apron,0,0,0,.68,.17,label('duel','星 兽 对 战','B A T T L E   T A B L E'));
      }
      box(p,0,.725,0,2.737,.042,1.34,gilt,'metal',.012);
      wood(p,0,.769,0,2.875,.099,1.391,.04);
      const mat=paint('arena-mat',1536,740,(c,w,h)=>{
        const g=c.createRadialGradient(w/2,h/2,40,w/2,h/2,850);
        g.addColorStop(0,'#2e765c');g.addColorStop(1,'#12463b');
        rect(c,0,0,w,h,g);
        for(let i=0;i<15000;i++)rect(c,rnd()*w,rnd()*h,1.4,1.4,rnd()>.5?'#102a2220':'#ceeac324');
        rim(c,9,9,w-18,h-18,26,gold,3);rim(c,21,21,w-42,h-42,21,'#a3d1ad',1.5);
        line(c,38,370,w-38,370,'#cccc9b',2);
        circle(c,768,370,104,'#0f4e43');
        for(const r of [96,101]){c.beginPath();c.arc(768,370,r,0,PI*2);c.strokeStyle=gold;c.lineWidth=3;c.stroke()}
        star(c,768,370,83,'#c99f4c',8);star(c,768,370,64,ivory,4);star(c,768,370,38,pine,4);
        for(const x of [70,w-70])for(const y of [75,h-75])star(c,x,y,28,gold);
        for(let j=0;j<2;j++){
          c.save();
          if(j){c.translate(w,h);c.rotate(PI)}
          for(let i=0;i<5;i++){
            const x=768+(i-2)*166;
            rim(c,x-65,466,130,185,11,'#a3cc9e',3);
            star(c,x,558,35,'#599279');
          }
          rim(c,124,452,139,193,12,gold,4);
          text(c,'S T A R B E A S T',768,686,21,gold);
          text(c,'P L A Y E R    0 '+(j+1),1278,682,22,ivory);
          c.restore();
        }
      });
      box(p,0,.825,0,2.708,.014,1.292,pine);
      top(p,0,.833,0,2.697,1.289,mat);
      for(const side of [-1,1]){
        const team=group(p,0,.834,0,0,side>0?0:PI);
        for(let j=0;j<4;j++)card(team,(j+(side>0?1:10))%25,(j-1.95)*.291,.008,.336,.192,-half,j===1?.078:-.025);
        const deck=group(team,-1.009,0,.309,0,.034);
        for(let i=0;i<7;i++)box(deck,0,.006+.011*i,0,.201,.011,.282,i%2?ivory:shade);
        card(deck,0,0,.081,0,.201,-half,0,true);
        for(let i=0;i<3;i++){
          const coin=group(team,.591+i*.107,0,.294);
          disc(coin,0,.012,0,.041,.024,gilt,'metal');
          disc(coin,0,.025,0,.031,.008,side>0?'#cf533e':'#4481bc','polymer');
        }
        for(let d=0;d<2;d++){
          const die=group(team,.98+d*.134,.055,.394-.071*d,0,d?.4:-.21);
          box(die,0,0,0,.103,.103,.103,d?ivory:'#b44737','polymer',.013);
          const dot=d?ink:ivory;
          for(const s of [-1,1]){
            ball(die,.026*s,.052,.025*s,.01,.003,.01,dot);
            ball(die,.026*s,-.026*s,.052,.01,.01,.003,dot);
          }
          ball(die,0,0,.052,.01,.01,.003,dot);
          if(d)ball(die,0,.052,0,.01,.003,.01,dot);
        }
        const stool=group(p,0,0,side*1.005);
        shadow(stool,0,0,0,.596,.559);
        disc(stool,0,.032,0,.207,.064,shade,'metal',.18,32);
        disc(stool,0,.079,0,.078,.066,gilt,'metal',.068);
        disc(stool,0,.236,0,.05,.31,charcoal,'metal');
        disc(stool,0,.401,0,.215,.056,gilt,'metal',.227,32);
        disc(stool,0,.455,0,.231,.066,side>0?'#297461':'#ac5236','plain',.232,32);
        ball(stool,0,.486,0,.23,.031,.23,side>0?'#337962':'#bb6142');
        shape(stool,new T.TorusGeometry(.153,.013,6,32),0,.19,0,1,1,1,gilt,'metal').rotation.x=half;
        for(const t of [-1,1])brassBox(stool,.087*t,.19,0,.123,.012,.023);
      }
      const score=group(p,1.053,.836,0);
      box(score,0,.023,0,.45,.044,.176,ink,'plain',.019);
      for(const side of [-1,1]){
        const plate=group(score,0,.141,0,0,side===1?0:PI);
        plate.rotation.order='YXZ';plate.rotation.x=-.21;
        box(plate,0,0,.038,.41,.209,.027,charcoal,'plain',.01);
        const sign=paint('score'+side,384,188,c=>{
          rect(c,0,0,384,188,charcoal);
          for(let i=0;i<2;i++){
            const red=side===1?i===0:i!==0;
            rect(c,5+i*191,5,182,178,red?'#af3f30':'#2d6982',6);
            text(c,red?'02':'01',97+i*191,98,117,'#fffcdf');
            line(c,5,95,377,95,'#362c2940',4);
          }
        });
        panel(plate,0,0,.053,.401,.198,sign);
      }
      for(const x of [-.146,-.057,.057,.146]){
        shape(score,new T.TorusGeometry(.034,.006,5,15),x,.235,0,1,1,1,gold,'metal').rotation.y=half;
      }
    }
    function carton(p,x,y,z,w,h,d,ry=0){
      const g=group(p,x,y,z,0,ry);
      if(!y)shadow(g,0,0,0,w*1.3,d*1.36);
      box(g,0,h/2,0,w,h,d,'#c38b53','plain',.013);
      box(g,0,h+.001,0,w*.143,.004,d,'#d4b077');
      box(g,0,h+.0032,0,.003,.002,d,edge);
      const m=paint('package',384,208,c=>{
        rect(c,0,0,384,208,'#fff3d6');
        rect(c,0,0,384,54,pine); text(c,'星兽卡铺    /    到 货',192,27,25,'white');
        for(let i=0;i<34;i++)rect(c,20+6*i,74,1+rnd()*4,76,ink);
        text(c,'SB-001   24 PCS',119,178,20,ink);
        text(c,'↑↑',299,107,64,ink);
        text(c,'轻 放',302,176,22,ink);
      });
      for(const s of [-1,1]){
        const f=group(g,0,0,d*s/2,0,s===1?0:PI);
        box(f,0,h*.827,.001,w*.144,h*.341,.004,'#d4b077');
        panel(f,-w*.129,h*.409,.004,w*.54,w*.293,m);
      }
      const side=group(g,w/2+.001,h/2,0,0,half);
      panel(side,0,0,0,d*.63,d*.337,m);
    }
    function desk(){
      const p=root,desk=group(p,-.367,0,-.038);
      shadow(desk,0,0,0,1.98,1.067);
      for(const z of [-.284,.297]){
        box(desk,-.777,.363,z,.074,.726,.073,pine,'metal');
        brassBox(desk,-.777,.039,z,.078,.078,.077);
      }
      box(desk,-.778,.135,0,.072,.044,.635,pine);
      box(desk,0,.507,-.335,1.614,.369,.044,pine,'plain',.018);
      box(desk,.54,.05,-.031,.488,.10,.662,shade);
      wood(desk,.54,.402,-.031,.516,.644,.699);
      for(let i=0;i<3;i++){
        const y=.196+.204*i;
        box(desk,.54,y,.327,.486,.188,.026,pine,'plain',.009);
        brassBox(desk,.54,y+.042,.367,.173,.024,.057);
      }
      wood(desk,0,.754,0,1.761,.084,.887,.025);
      brassBox(desk,0,.724,.446,1.706,.011,.007);
      const tower=group(desk,-.599,.008,-.035);
      box(tower,0,.222,0,.216,.46,.449,charcoal,'polymer',.025);
      box(tower,0,.451,0,.184,.048,.412,ink,'polymer',.013);
      for(let i=0;i<9;i++)box(tower,0,.056+i*.024,.228,.138,.009,.005,ink);
      ball(tower,0,.328,.228,.019,.019,.005,'#86ffd4','glow');
      shadow(desk,-.593,0,-.035,.416,.623);
      const pc=group(desk,-.091,.796,-.151);
      shadow(pc,0,0,0,.716,.39);
      box(pc,0,.018,0,.436,.036,.246,'#303e44','metal',.013);
      box(pc,0,.139,-.04,.094,.24,.075,charcoal,'metal',.012);
      const monitor=group(pc,0,.439,0,-.092);
      box(monitor,0,0,0,.991,.59,.066,ink,'polymer',.027);
      box(monitor,0,0,-.044,.806,.441,.048,charcoal,'polymer',.019);
      panel(monitor,0,.01,.034,.944,.531,screen('buy','order'));
      ball(monitor,.436,-.277,.034,.006,.006,.002,'#7beeb9','glow');
      box(desk,-.012,.801,.226,1.045,.009,.328,pine,'plain',.004);
      keyboard(desk,-.117,.808,.223,.668);
      ball(desk,.37,.834,.236,.051,.037,.076,white,'polymer');
      ball(desk,.37,.868,.218,.006,.005,.016,charcoal);
      const pot=group(desk,-.716,.796,-.196);
      disc(pot,0,.098,0,.086,.196,ivory,'plain',.121);
      disc(pot,0,.172,0,.125,.038,jade,'plain',.128);
      disc(pot,0,.198,0,.11,.006,edge);
      for(let i=0;i<11;i++){
        const twig=group(pot,0,.203,0,0,i*2.4);
        const len=.105+rnd()*.122;
        ball(twig,len*.41,len*.58,0,len*.393,len,.027,['#7cb163','#418750','#246141'][i%3]).rotation.z=-.15-rnd()*.85;
      }
      const notes=group(desk,.648,.796,.158,0,-.132);
      box(notes,0,.014,0,.249,.028,.318,'#ca6638','plain',.007);
      box(notes,0,.034,0,.235,.017,.303,white);
      box(notes,0,.047,0,.249,.009,.318,pine);
      brassBox(notes,-.081,.052,0,.009,.004,.308);
      for(let i=0;i<3;i++)brassBox(notes,.025,.052,(i-1)*.023,.112,.002,.006);
      const cup=group(desk,.658,.796,-.196);
      disc(cup,0,.079,0,.073,.158,jade,'plain',.078);
      disc(cup,0,.157,0,.081,.013,gold,'metal');
      disc(cup,0,.165,0,.068,.004,ink);
      for(let i=-2;i<=2;i++){
        disc(cup,.023*i,.219,.024*(i%2),.009,.149+rnd()*.073,[gold,pine,white,'#d5734b',pine][i+2],'plain',.009,8).rotation.z=-.113*i;
      }
      carton(p,.887,0,-.154,.619,.409,.582,-.054);
      carton(p,.882,.414,-.15,.57,.335,.465,.126);
      carton(p,.906,0,.358,.54,.286,.323,.058);
    }

    ({counter,album,arena,desk})[type]();
    // Bake world-space transforms into one indexed mesh per material. Decorative
    // hardware shares vertex colours so a row of knobs never adds draw calls.
    root.updateMatrixWorld(true);
    const result=new T.Group();result.name=root.name;
    const tmp=new T.Vector3(), nmat=new T.Matrix3();
    for(const [key,instances] of bins){
      const material=materials[key];
      const count=instances.reduce((n,item)=>n+item.geo.attributes.position.count,0);
      const triangles=instances.reduce((n,item)=>n+item.geo.index.count,0);
      const positions=new Float32Array(count*3),normals=new Float32Array(count*3);
      const colors=new Float32Array(count*3),uv=new Float32Array(count*2);
      const indices=count<65536?new Uint16Array(triangles):new Uint32Array(triangles);
      let vo=0,io=0;
      for(const {n,geo,color} of instances){
        nmat.getNormalMatrix(n.matrixWorld);
        const a=geo.attributes;
        for(let j=0;j<a.position.count;j++){
          const v=vo+j;
          tmp.fromBufferAttribute(a.position,j).applyMatrix4(n.matrixWorld).toArray(positions,3*v);
          tmp.fromBufferAttribute(a.normal,j).applyNormalMatrix(nmat).toArray(normals,3*v);
          color.toArray(colors,3*v);
          uv[2*v]=a.uv.getX(j);uv[2*v+1]=a.uv.getY(j);
        }
        for(let j=0;j<geo.index.count;j++)indices[io++]=geo.index.getX(j)+vo;
        vo+=a.position.count;
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(positions,3));
      geo.setAttribute('normal',new T.BufferAttribute(normals,3));
      geo.setAttribute('color',new T.BufferAttribute(colors,3));
      geo.setAttribute('uv',new T.BufferAttribute(uv,2));
      geo.setIndex(new T.BufferAttribute(indices,1));
      geo.computeBoundingBox();geo.computeBoundingSphere();
      const mesh=new T.Mesh(geo,material);mesh.name=root.name+'/'+key;
      mesh.castShadow=!material.transparent;
      mesh.receiveShadow=true;
      result.add(mesh);
    }
    return result;
  };
})();

