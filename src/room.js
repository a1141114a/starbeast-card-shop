// A sunlit corner shop. Distances are in metres, up is +Y.
(() => {
  'use strict';
  function randomStream(seed) {
    return () => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  }
  const PI=Math.PI;
  const benches=[[[ -4.04,3.15 ],[3.92,2.71]],[[.15,2.9],[3.74,2.6]]];
  function painted(width,height,paint) {
    const c=document.createElement('canvas');
    c.width=width; c.height=height;
    paint(c.getContext('2d'),width,height);
    const map=new THREE.CanvasTexture(c);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=8;
    return map;
  }
  function blend(g,stops) {
    for(const s of stops)g.addColorStop(s[0],s[1]);
    return g;
  }
  function timberFloor(ctx,w,h) {
    const r=randomStream(7353);
    ctx.fillStyle='#a76942';ctx.fillRect(0,0,w,h);
    const bw=w/56, len=h/7;
    for(let i=0;i<56;i++){
      const start=-len*r(),x=bw*i;
      for(let y=start;y<h;){
        const l=Math.round(len*(.88+r()*.24));
        const shade=66+r()*10;
        ctx.fillStyle='hsl('+(28+r()*6)+',58%,'+shade+'%)';
        ctx.fillRect(x+.5,y+.8,bw-.75,l-1);
        ctx.fillStyle='#fffcea54';ctx.fillRect(x+.6,y+.9,1,l-1.1);ctx.fillRect(x+.6,y+.9,bw-2,.8);
        ctx.fillStyle='#7c452427';ctx.fillRect(x+bw-1.6,y+.8,1.4,l-1);
        const offset=r()*l*.65+l*.15, q=r()>.66;
        for(let j=1;j<20;j++){
          const sx=x+1+(bw-2)*(j+r())/21,sw=(r()-.5)*6,a=j<10?-1:1;
          ctx.strokeStyle=j%4?'rgba(138,61,15,'+(.018+r()*.095)+')':'rgba(255,252,206,'+(.05+r()*.12)+')';
          ctx.lineWidth=.5+r()*1.55;
          ctx.beginPath();ctx.moveTo(sx,y+3);
          ctx.bezierCurveTo(sx+sw*.4,y+offset*.3,sx-sw*.55,y+offset-34,sx,y+offset-18);
          ctx.quadraticCurveTo(sx+(q?Math.min(j,20-j)*.72*a:sw),y+offset,sx,y+offset+19);
          ctx.bezierCurveTo(sx+sw*.6,y+offset+44,sx-sw*.2,y+l-20,sx,y+l-1);
          ctx.stroke();
        }
        if(q){
          ctx.fillStyle='#a4653336';ctx.beginPath();
          ctx.ellipse(x+bw*.49,y+offset,1.5+r(),3+r()*4,0,0,PI*2);ctx.fill();
        }
        y+=l;
      }
    }
  }
  function noise(ctx,w,h,amp,seed) {
    const r=randomStream(seed),image=ctx.getImageData(0,0,w,h), d=image.data;
    for(let i=0;i<d.length;i+=4){
      const n=(r()-.5)*amp;
      d[i]+=n;d[i+1]+=n;d[i+2]+=n;
    }
    ctx.putImageData(image,0,0);
  }
  function mat(g,x,z,w,h,small=false) {
    const rect=(inset,r)=>{
      g.beginPath();
      g.roundRect(-w/2+inset,-h/2+inset,w-inset*2,h-inset*2,r);
    };
    g.save();g.translate(x,z);
    g.save();g.shadowColor='#48240dc4';g.shadowBlur=7;g.shadowOffsetX=3;g.shadowOffsetY=2;
    g.fillStyle=small?'#24504c':'#234c4c';rect(0,.056);g.fill();g.restore();
    g.fillStyle=small?'#396c60':'#36796a';rect(.012,.045);g.fill();
    g.strokeStyle='#eab579';g.lineWidth=.022;rect(.067,.035);g.stroke();
    g.strokeStyle='#ffe8b1';g.lineWidth=.008;rect(.106,.023);g.stroke();
    g.save();
    g.clip();g.fillStyle='#fffbda07';
    for(let i=-w*2;i<w*2;i+=.13){
      g.beginPath();g.moveTo(i,-h);g.lineTo(i+.044,-h);g.lineTo(i+h+.044,h);g.lineTo(i+h,h);g.fill();
    }
    g.restore();
    const star=(cx,cz,r)=>{
      g.beginPath();
      for(let i=0;i<8;i++){
        const a=PI*i/4;
        const d=i%2?r*.28:r;
        g.lineTo(cx+d*Math.cos(a),cz+d*Math.sin(a));
      }
      g.closePath();g.fill();
    };
    if(small){
      g.fillStyle='#ffd99f';
      star(0,0,.17);star(-.26,0,.071);star(.26,0,.071);
      g.strokeStyle='#ffd99f';g.lineWidth=.02;
      g.beginPath();g.moveTo(-w/2+.21,0);g.lineTo(-.41,0);g.moveTo(.41,0);g.lineTo(w/2-.21,0);g.stroke();
    }else{
      g.strokeStyle='#fdd79a';g.fillStyle='#fdd79a';g.lineWidth=.022;
      for(const sx of [-1,1])for(const sz of [-1,1]){
        g.save();g.scale(sx,sz);g.translate(w/2-.25,h/2-.25);
        star(0,0,.093);g.beginPath();g.moveTo(.075,-.14);g.lineTo(-.14,-.14);g.lineTo(-.14,.075);g.stroke();
        g.restore();
      }
      g.fillStyle='#77b598';
      for(let i=0;i<10;i++)for(let j=0;j<8;j++)star((i-4.5)*.294,(j-3.5)*.29,.019);
    }
    g.strokeStyle='#011a1724';g.lineWidth=.005;
    for(let i=-w/2+.02;i<w/2-.02;i+=.018){
      g.beginPath();g.moveTo(i,-h/2+.03);g.lineTo(i,h/2-.03);g.stroke();
    }
    g.restore();
  }
  function floorPaint(g,w,h) {
    timberFloor(g,w,h);
    g.save();g.scale(w/14,h/12);g.translate(7,6);
    mat(g,4.8,3.65,3.7,3.1);
    mat(g,0,5.55,2.12,.82,true);
    g.fillStyle=blend(g.createLinearGradient(-6,5,5,-6),[[0,'#fff4c038'],[.64,'#6140270c'],[1,'#50392225']]);
    g.fillRect(-7,-6,14,12);
    // Soft-edged bands in the same direction as the light coming through the shopfront.
    const sunPatch=(path,lum)=>{
      g.fillStyle=lum;g.shadowBlur=22;g.shadowColor=lum;g.shadowOffsetX=0;g.shadowOffsetY=0;
      g.beginPath();for(const pt of path)g.lineTo(...pt);g.closePath();g.fill();
    };
    for(let i=0;i<6;i++){
      const z=-5.5+i*1.89;
      sunPatch([[-6.32,z-.38],[-2.07,z-2.74],[-2.07,z-1.04],[-6.32,z+1.32]],'#fffbce35');
      sunPatch([[-2,z-2.79],[-1.14,z-3.28],[-1.14,z-1.58],[-2,z-1.09]],'#fffbd130');
    }
    for(let i=0;i<7;i++){
      const x=-6.6+i*1.91;
      sunPatch([[x+.69,5.56],[x+4.28,2.64],[x+5.94,2.64],[x+2.35,5.56]],'#fff6b72e');
    }
    g.shadowColor='transparent';
    for(const [n,m] of [[0,0],[14,0],[0,12],[14,12]]){
      g.save();g.translate(n-7,m-6);g.scale(n?-1:1,m?-1:1);
      g.fillStyle=blend(g.createLinearGradient(0,0,.57,0),[[0,'#47271764'],[.24,'#55311924'],[1,'#65311400']]);
      g.fillRect(0,0,.57,6);
      g.fillStyle=blend(g.createLinearGradient(0,0,0,.57),[[0,'#47271764'],[.24,'#55311924'],[1,'#65311400']]);
      g.fillRect(0,0,7,.57);
      g.restore();
    }
    for(let left=0;left<2;left++)for(const [u,span] of benches[left]){
      g.save();g.translate(left?-6.78:u,left?u:5.78);
      if(left)g.rotate(PI*.5);
      g.shadowColor='#4b1d0cb0';g.shadowBlur=22;
      g.fillStyle='#53321548';g.fillRect(-span*.5,-.19,span,.38);
      g.shadowBlur=8;g.fillStyle='#4920078a';
      for(const sign of [-1,1])g.fillRect(sign*(span*.5-.16)-.06,-.171,.12,.344);
      g.restore();
    }
    g.restore();
    noise(g,w,h,9,18429);
  }
  // Batching preserves per-vertex tint and UV without requiring extra Three.js plugins.
  function modelKit(group) {
    const T=THREE,batches=new Map(),geo=new Map(),matrix=new T.Matrix4(),normal=new T.Matrix3(),pt=new T.Vector3(),q=new T.Quaternion(),axis=new T.Euler(),size=new T.Vector3(),tint=new T.Color();
    const boxGeo=new T.BoxGeometry(1,1,1),flatGeo=new T.PlaneGeometry(1,1),stoneGeo=new T.IcosahedronGeometry(1,0),roundGeo=new T.IcosahedronGeometry(1,1);
    function surface(key,basic=false,opts={}) {
      const config={vertexColors:true,...opts};
      const mat=basic?new T.MeshBasicMaterial(config):new T.MeshLambertMaterial(config);
      batches.set(mat,{v:[],n:[],u:[],c:[],i:[],name:key});
      return mat;
    }
    const wall=surface('oak & trim'),out=surface('street',true),light=surface('lamps',true);
    const add=(shape,x,y,z,w,h,d,color,mat=wall,ax=0,ay=0,az=0)=>{
      const {v,n,u,c,i}=batches.get(mat);
      const base=v.length/3;
      q.setFromEuler(axis.set(ax,ay,az,'YXZ'));
      matrix.compose(pt.set(x,y,z),q,size.set(w,h,d));normal.getNormalMatrix(matrix);
      tint.set(color);
      const {position:a,normal:b,uv:t}=shape.attributes;
      for(let j=0;j<a.count;j++){
        pt.fromBufferAttribute(a,j).applyMatrix4(matrix);v.push(pt.x,pt.y,pt.z);
        pt.fromBufferAttribute(b,j).applyNormalMatrix(normal);n.push(pt.x,pt.y,pt.z);
        const shade=mat===out ? .87+.16*pt.y-.11*pt.x+.07*pt.z : 1;
        u.push(t.getX(j),t.getY(j));c.push(tint.r*shade,tint.g*shade,tint.b*shade);
      }
      const idx=shape.index;
      for(let j=0;j<(idx?idx.count:a.count);j++)i.push(base+(idx?idx.getX(j):j));
    };
    const box=(...a)=>add(boxGeo,...a);
    const sheet=(x,y,z,w,h,color,mat,ax=0,ay=0,az=0)=>add(flatGeo,x,y,z,w,h,1,color,mat,ax,ay,az);
    const orb=(x,y,z,rx,ry,rz,color,mat=wall,ay=0,low=false)=>add(low?stoneGeo:roundGeo,x,y,z,rx,ry,rz,color,mat,0,ay);
    const tube=(x,y,z,top,base,h,color,mat=wall,ax=0,ay=0,az=0,sides=14)=>{
      const id=top/base+'_'+sides;
      if(!geo.has(id))geo.set(id,new T.CylinderGeometry(top/base,1,1,sides,1));
      add(geo.get(id),x,y,z,base,h,base,color,mat,ax,ay,az);
    };
    const done=()=>{
      for(const [mat,{v,n,u,c,i,name}] of batches)if(v.length){
        const meshGeo=new T.BufferGeometry();
        for(const [key,data,stride] of [['position',v,3],['normal',n,3],['uv',u,2],['color',c,3]])meshGeo.setAttribute(key,new T.Float32BufferAttribute(data,stride));
        meshGeo.setIndex(i);meshGeo.computeBoundingSphere();
        const mesh=new T.Mesh(meshGeo,mat);
        mesh.name='room / '+name;mesh.castShadow=false;mesh.receiveShadow=mat!==out&&mat!==light;
        group.add(mesh);
      }
      for(const g of [boxGeo,flatGeo,stoneGeo,roundGeo,...geo.values()])g.dispose();
    };
    return {box,sheet,orb,tube,wall,out,light,surface,done};
  }
  const cream=0xfff3d7,linen=0xf3e3c3,pine=0x245e55,teal=0x307868,shade=0x143d39,
        wood=0xc8884f,lightwood=0xe9af71,bark=0x885431,gold=0xe6b45e,iron=0x23363a,bulb=0xfff7d4;
  function interior(k) {
    const {box,sheet,orb,tube,wall,out,light,surface}=k;
    sheet(0,0,0,14.08,12.08,0xffffff,surface('honey oak flooring',true,{map:painted(1792,1536,floorPaint)}),-PI/2);
    sheet(0,4.2,0,14.2,12.2,0xffffff,surface('ceiling',true,{map:painted(768,640,(g,w,h)=>{
      g.fillStyle=blend(g.createLinearGradient(w,0,0,h),[[0,'#dbc497'],[.6,'#f6e5c7'],[1,'#fff5dd']]);g.fillRect(0,0,w,h);
      for(const y of [.3,3,6,9,11.7]){
        const j=h*y/12;
        g.fillStyle=blend(g.createLinearGradient(0,j-20,0,j+20),[[0,'#65392100'],[.5,'#74442750'],[1,'#65392100']]);
        g.fillRect(0,j-20,w,40);
      }
      noise(g,w,h,4,81397);
    })}),PI/2);
    const plaster=surface('limewash',false,{map:painted(896,272,(g,w,h)=>{
      g.fillStyle=blend(g.createLinearGradient(0,0,0,h),[[0,'#c7b397'],[.11,'#fff2d5'],[.24,'#fff9ec'],[.72,'#fff1da'],[.84,'#dac6ab'],[1,'#d8b991']]);g.fillRect(0,0,w,h);
      for(let x=w*.115;x<w;x+=w*.235){
        const glow=g.createRadialGradient(x,74,5,x,118,98);
        glow.addColorStop(0,'rgba(255,255,249,.8)');glow.addColorStop(1,'rgba(255,253,236,0)');
        g.fillStyle=glow;g.fillRect(x-115,0,230,h);
      }
      noise(g,w,h,9,232);
    })});
    for(const b of [0,1]){
      const length=b?12:14;
      const part=(u,y,offset,w,h,d,col,mat=wall)=>b?box(7-offset,y,u,d,h,w,col,mat):box(u,y,-6+offset,w,h,d,col,mat);
      part(0,2.1,-.092,length+.15,4.2,.16,linen);
      sheet(b?7.005:0,2.1,b?0:-6.005,length+.01,4.2,0xffffff,plaster,0,b?-PI/2:0);
      part(0,.437,0,length,.875,.016,pine);
      part(0,.079,.014,length,.158,.035,shade);
      part(0,.156,.024,length,.014,.038,teal);
      part(0,.846,.014,length,.079,.045,shade);
      part(0,.893,.018,length,.037,.058,wood);
      part(0,.913,.024,length,.012,.055,lightwood);
      for(let j=-length/2+.32;j<length/2;j+=.64)part(j,.48,.021,.035,.66,.02,teal);
      part(0,3.957,.026,length,.294,.08,pine);
      part(0,3.809,.057,length,.076,.112,wood);
      part(0,3.757,.084,length,.029,.089,gold);
      part(0,3.988,.075,length,.048,.07,teal);
    }
    // Cedar crossbeams and dark recessed electrified tracks.
    for(const z of [-5.7,-3,0,3,5.7]){
      box(0,4.087,z,14,.23,.22,wood);
      box(0,3.96,z,14,.033,.245,lightwood);
      box(0,3.936,z,14,.02,.21,bark);
      for(const x of [-6.8,6.8])box(x,3.86,z,.33,.125,.245,bark);
    }
    for(const x of [-5.6,-1.58,1.58,5.6]){
      box(x,3.916,0,.09,.077,11.55,iron);
      box(x,3.867,0,.033,.018,11.55,gold);
      for(const z of [-4.74,-2.22,.05,2.08,4.85]){
        tube(x,3.78,z,.032,.032,.18,iron);
        let angle=x>0?.43:-.43;
        if(z< -4)angle=.02;
        const rx=z< -4?.44:0;
        tube(x,3.658,z,.075,.088,.226,pine,wall,rx,0,angle);
        const xx=x+Math.sin(angle)*.113,zz=z-Math.sin(rx)*.113;
        tube(xx,3.554,zz,.092,.092,.028,gold,wall,rx,0,angle);
        tube(xx,3.54,zz,.078,.078,.02,bulb,light,rx,0,angle);
      }
    }
    for(const [x,z,y] of [[-4.35,3.1,2.93],[0,3.1,2.98],[4.45,3.1,2.93],[-4.35,-2.87,3.05],[0,-2.87,3.1],[3.25,-2.87,2.98]]){
      tube(x,3.932,z,.101,.105,.071,iron);
      tube(x,(y+4.15)/2,z,.012,.012,3.82-y,iron);
      tube(x,y+.238,z,.062,.062,.15,gold);
      tube(x,y+.16,z,.082,.14,.087,shade);
      tube(x,y+.067,z,.14,.295,.16,teal,wall,0,0,0,32);
      tube(x,y-.024,z,.294,.294,.032,pine,wall,0,0,0,32);
      tube(x,y-.049,z,.298,.298,.025,gold,wall,0,0,0,32);
      tube(x,y-.061,z,.28,.28,.014,bulb,light,0,0,0,32);
      orb(x,y-.065,z,.121,.084,.121,0xfffcdd,light);
    }
  }
  function glazing(k){
    const {box,sheet,tube,wall,out,light,surface}=k;
    const glass=surface('window glass',true,{transparent:true,opacity:.08,depthWrite:false,side:THREE.DoubleSide});
    const gleam=surface('window highlights',true,{transparent:true,opacity:.074,depthWrite:false,side:THREE.DoubleSide});
    for(const left of [false,true]){
      const len=left?12:14;
      const part=(u,y,depth,w,h,d,col,mat=wall)=>left?box(-7+depth,y,u,d,h,w,col,mat):box(u,y,6-depth,w,h,d,col,mat);
      const panel=(u,y,depth,w,h,c,mat,az=0)=>left?sheet(-7+depth,y,u,w,h,c,mat,0,PI/2,az):sheet(u,y,6-depth,w,h,c,mat,0,PI,az);
      part(0,3.806,0,len+.08,.797,.21,cream);
      part(0,3.603,.072,len,.338,.084,pine);
      part(0,3.417,.067,len,.069,.14,lightwood);
      part(0,3.934,.079,len,.121,.129,wood);
      const spans=left?[[-5.82,5.82,6]]:[[-6.82,-1.08,3],[1.08,6.82,3]];
      for(const [start,end,count] of spans){
        const length=end-start,mid=(start+end)*.5,unit=length/count;
        part(mid,.307,0,length,.614,.22,pine);
        part(mid,.08,.109,length,.16,.026,shade);
        part(mid,.625,.057,length,.082,.36,wood);
        part(mid,.66,.064,length,.03,.357,lightwood);
        part(mid,.727,0,length,.103,.145,shade);
        part(mid,2.905,0,length,.081,.132,pine);
        part(mid,2.855,.018,length,.023,.107,gold);
        panel(mid,2.08,-.061,length,2.64,0xb9fbff,glass);
        for(let i=0;i<count;i++){
          const x=start+unit*i;
          if(i){
            part(x,2.03,0,.084,2.77,.127,pine);
            part(x+.011,1.805,.068,.017,2.04,.013,teal);
          }
          part(x+unit*.5,3.158,.009,.036,.44,.095,pine);
          panel(x+unit*.46,1.871,-.049,.139,2.02,0xffffff,gleam,-.495);
          panel(x+unit*.58,1.922,-.049,.031,1.99,0xffffff,gleam,-.495);
          for(let j=0;j<5;j++){
            const tint=j%2===0?0x33837b:0xffe5b9;
            const pos=x+unit*(j+.5)/5;
            if(left)box(-7.72,3.293,pos,1.196,.061,unit/5+.002,tint,out,0,0,.25);
            else box(pos,3.293,6.72,unit/5+.002,.061,1.196,tint,out,.25,0,0);
            part(pos,3.051,-1.284,unit/5+.003,.217,.055,tint,out);
          }
        }
      }
      for(const x of [-len/2+.085,len/2-.085]){
        part(x,1.996,.013,.247,4.01,.26,wood);
        part(x,1.995,.155,.068,3.64,.039,lightwood);
        part(x,.22,.049,.292,.44,.279,pine);
        part(x,3.585,.057,.29,.457,.284,pine);
      }
      // Window seats stay inside the perimeter trim.
      for(const [u,w] of benches[+left]) {
        part(u,.24,.24,w,.091,.39,wood);
        part(u,.312,.24,w+.018,.053,.382,lightwood);
        part(u,.386,.24,w-.01,.105,.359,teal);
        part(u,.38,.422,w-.031,.017,.009,0x88ac8e);
        for(const sign of [-1,1]){
          part(u+sign*(w/2-.16),.116,.24,.098,.23,.327,bark);
          part(u+sign*(w/2-.16),.028,.24,.104,.056,.333,iron);
        }
      }
    }
    // Double doors with transom, kick plates, brass handles and threshold.
    for(const x of [-1.045,1.045]){
      box(x,1.75,6,.128,3.5,.221,pine);
      box(x,1.75,5.877,.024,3.41,.034,gold);
    }
    box(0,2.67,6,2.108,.124,.19,pine);
    box(0,2.601,5.969,2.05,.029,.163,lightwood);
    box(0,.015,5.968,2.12,.03,.231,gold);
    sheet(0,1.725,6.018,2,3.36,0x8ecde6,glass,0,PI);
    for(const s of [-1,1]){
      box(s*.041,1.306,6,.076,2.59,.13,pine);
      box(s*.51,.192,6,.966,.36,.13,pine);
      box(s*.51,.215,5.926,.757,.21,.027,teal);
      box(s*.51,.077,5.925,.957,.044,.029,gold);
      box(s*.51,2.542,6,.966,.121,.13,pine);
      box(s*.51,1.154,6,.966,.087,.113,pine);
      tube(s*.163,1.159,5.83,.023,.023,.527,gold);
      for(const y of [.946,1.385])tube(s*.163,y,5.928,.026,.026,.201,gold,wall,PI/2);
    }
    box(0,3.326,6.925,2.293,.122,1.58,pine,out,.18);
    box(0,3.074,7.692,2.293,.222,.062,pine,out);
    box(0,2.974,7.692,2.295,.026,.065,gold,out);
  }
  function avenue(k) {
    const {box,sheet,tube,orb,out,light,surface}=k;
    const r=randomStream(2664);
    const sky=surface('summer sky',true,{map:painted(32,256,(g,w,h)=>{
      g.fillStyle=blend(g.createLinearGradient(0,0,0,h),[[0,'#7ac6f5'],[.58,'#b5e6ff'],[.9,'#edfbff'],[1,'#ffffee']]);
      g.fillRect(0,0,w,h);
    })});
    for(const s of [-1,1]){
      sheet(0,15,39*s,80,38,0xffffff,sky,0,s<0?0:PI);
      sheet(39*s,15,0,80,38,0xffffff,sky,0,s<0?PI/2:-PI/2);
    }
    sheet(0,33,0,80,80,0x83cbfa,light,PI/2);
    box(0,-.374,0,80,.3,80,0x8497a4,out);
    box(7,-.173,-6,33,.19,30,0xeadfce,out);
    for(const side of [0,1]){
      const at=(u,y,d)=>side?[-7-d,y,u]:[u,y,6+d];
      const part=(u,y,d,w,h,dep,c,angle=0)=>side?
        box(-7-d,y,u,dep,h,w,c,out,0,0,-angle):box(u,y,6+d,w,h,dep,c,out,angle);
      const ball=(u,y,d,a,b,c,col,low=true)=>orb(...at(u,y,d),a,b,c,col,out,r()*PI*2,low);
      const pole=(u,y,d,h,rad,c)=>tube(...at(u,y,d),rad,rad,h,c,out,0,0,0,8);
      part(.5,-.21,2.96,side?17:19,.213,.17,0xc5bbb1);
      part(0,-.163,10.37,54,.205,3.87,0xd4d1c2);
      part(0,-.18,8.45,54,.191,.13,0xece0cc);
      for(let i=-8;i<10;i++){
        part(i,-.076,1.574,.016,.004,2.84,0xc7c1b6);
        if((i+9)%3===0)part(i,-.219,5.58,1.64,.008,.109,0xfff6cd);
      }
      for(let i=0;i<5;i++)part(0,-.076,.3+.612*i,side?15:16,.004,.01,0xcec4b8);
      for(let i=-4;i<5;i++)part(-4.9,-.214,5.76+i*.52,1.7,.01,.251,0xf3f4ea);
      const palettes=[[0xf7cf9c,0x5e908e],[0xffe8bb,0xbd6351],[0xf3aa82,0x374c67],[0x9cc3d0,0x417f62],[0xebb78c,0xc55252],[0xdbc7a9,0x427c93],[0xd2e3d8,0x9f6140]];
      for(let i=-3;i<4;i++){
        const u=i*5.4+(side?.18:-1.44),[face,awning]=palettes[(i+3+side*3)%7],floors=1+Math.floor(r()*3);
        const H=3.25+2.62*floors;
        part(u,H/2-.09,14.5,5.37,H,7,face);
        part(u,H,14.5,5.45,.173,7.3,0xffebd1);
        part(u,H-.218,10.975,5.37,.164,.232,0xe4ddcd);
        part(u,.324,10.958,5.31,.725,.167,0xb2a08a);
        part(u,2.782,10.92,5.33,.576,.228,awning);
        part(u,3.219,10.92,5.43,.219,.23,0xfff0d8);
        part(u,1.412,10.844,4.52,2.17,.149,0x37545e);
        for(let j=-2;j<3;j++){
          part(u+j*.894,1.429,10.727,.797,1.977,.121,j===0?0x4f7984:0x77a7b7);
          part(u+j*.894,2.138,10.649,.797,.046,.04,0xbee4e6);
          if(j!==0){
            part(u+j*.894,1.138,10.649,.541,.78,.061,j%2?0x9dcac9:0xf7d79b);
            part(u+j*.894,1.819,10.649,.665,.14,.061,0xcbeaf0);
          }
        }
        for(let j=-4;j<=4;j++){
          const col=j%2?awning:0xffefd1;
          part(u+j*.535,2.518,10.48,.54,.08,1.02,col,-.37);
          part(u+j*.535,2.241,9.997,.54,.247,.068,col);
        }
        for(let f=0;f<floors;f++){
          for(let win=-1;win<=1;win++){
            const wx=u+win*1.576,wy=4.45+2.56*f;
            part(wx,wy,10.948,1.155,1.612,.154,0xfff2d4);
            part(wx,wy,10.854,1.008,1.482,.065,r()<.6?0x74a4b3:0x6292a7);
            part(wx,wy+.35,10.799,.988,.618,.05,0x99cbd7);
            part(wx,wy,10.781,.049,1.484,.067,0xfff4da);
            part(wx,wy-.822,10.79,1.336,.1,.36,0xf8e4c8);
          }
        }
      }
      for(let i=-9;i<10;i++){
        const H=7+r()*12;
        part(3.97*i,H/2,21.55,4,H,5.8,r()<.4?0x9dc3d2:0xc8dce1);
        if(Math.abs(i)>=5){
          for(let a=0;a<Math.floor(H/2.35);a++){
            part(3.97*i,a*2.35+1.45,18.63,3.3,1.38,.066,0x75a6bc);
            part(3.97*i,a*2.35+1.45,18.56,.1,1.38,.066,0xf5f2e5);
          }
        }
      }
      for(const u of [-7.91,-3.31,1.44,6.59,12.76]){
        const d=(u===1.44||u===-7.91)?9.23:2.22;
        const h=2.15+r()*.77;
        const base=side?-1.3:0;
        const x=u+base;
        part(x,.094,d,1.28,.332,.937,0x9b6b48);
        part(x,.251,d,1.325,.138,.989,0xe8b076);
        pole(x,h*.5+.18,d,h,.119,0x815439);
        for(let j=0;j<3;j++)ball(x+(j-1)*.39,.398,d,.52,.24,.41,j%2?0x7cad42:0x4a8e47);
        for(let j=0;j<7;j++)ball(x+(r()-.5)*1.22,.48+r()*.126,d-.29,.079,.082,.083,j%2?0xff9b85:0xffdf65);
        for(let j=0;j<11;j++){
          const angle=j*2.4,y=h+.16+(j/11)*1.61,rad=j>=9?.32:.76;
          ball(x+Math.cos(angle)*rad,y,d+Math.sin(angle)*rad,.9,.62+r()*.38,.84,[0x3b844e,0x59a452,0x66b659,0x76ba4b,0x9ecf50][Math.min(4,Math.floor(j/2.3))],false);
        }
      }
      for(const u of [-5.89,4.58,10.81]){
        const distance=u===4.58?2.56:8.67;
        pole(u,1.641,distance,3.44,.054,iron);
        pole(u,.228,distance,.57,.116,iron);
        pole(u,3.153,distance,.128,.145,gold);
        ball(u,3.424,distance,.213,.251,.212,0xfffbdc,false);
        pole(u,3.67,distance,.09,.228,iron);
        pole(u,3.75,distance,.091,.089,iron);
      }
      // Low rail separates the planted sidewalk and the road.
      for(const center of [-3.06,3.6]){
        for(const h of [.34,.6])part(center,h,2.77,3.85,.047,.047,iron);
        for(let n=-2;n<3;n++)pole(center+n*.94,.302,2.77,.766,.037,iron);
      }
    }
  }
  window.buildRoom=function buildRoom(ctx){
    const room=new THREE.Group();room.name='Shop architecture';
    const k=modelKit(room);
    interior(k);glazing(k);avenue(k);
    k.done();
    return room;
  };
})();
