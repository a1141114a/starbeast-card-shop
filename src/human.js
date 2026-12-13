/* Articulated shop visitors. Dimensions in metres, facing local +Z.
   Geometry is built once per wardrobe, then shared between instances. */
(() => {
  'use strict';
  const cast = [
    /* height, complexion, hair, sweater, trousers, shoes, undershirt */
    [1.77,0xeab08d,0x292220,0xbb542c,0x364760,0xf5f0e9,0xf6e5ca],
    [1.67,0xf3b997,0x372322,0xdf909e,0xe4d6bc,0x9f7866,0xfff4e8],
    [1.79,0xe6ac88,0x241f22,0xc8a179,0x374051,0x754633,0x9db6ce],
    [1.68,0xefbaa1,0x25232b,0x466584,0x363743,0x212637,0x26252b],
    [1.70,0xeba887,0x302320,0x90ceb1,0x293747,0xf4f8f7,0xe2fff2],
    [1.81,0xd6926a,0x352a27,0x283454,0x424d5a,0x6a3e2e,0xf4ecdf],
    [1.71,0xf0b997,0x312321,0x403d4e,0x373748,0x312836,0xfef7ec],
    [1.66,0xedb093,0x71442e,0xe7ae31,0x7895b0,0xf0e1ca,0xfff8f1],
    [1.68,0xf0b194,0x39251f,0xfff2da,0x2a373c,0x544439,0x214d42]
  ];
  const tau=Math.PI*2, {sin,cos,sqrt,exp,abs,pow}=Math;
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const bell=(x,y)=>exp(-x*x-y*y);
  const geometries=new Map();
  let material;
  function build(id){
    const T=window.THREE,V=T.Vector3;
    const [height,skin,hair,cloth,pants,shoe,lining]=cast[id];
    const male=id===0||id===2||id===5, staff=id===8;
    const sport=id===4, shortSleeve=sport||staff, knit=id===1||id===7;
    const jacket=[2,3,5,6].includes(id), tieBack=staff||sport||id===6;
    const metal=0xd6a255, pearl=0xfff7df, black=0x191a21, denim=id===3;
    const shades=new Map();
    function color(hex){
      if(typeof hex==='object')return hex;
      if(!shades.has(hex))shades.set(hex,new T.Color(hex));
      return shades.get(hex);
    }
    const tint=(hex,k)=>color(hex).clone().multiplyScalar(k);
    const blend=(hex,other,t)=>color(hex).clone().lerp(color(other),t);
    const shadedSkin=tint(skin,.75);
    const V3=p=>new V(...p);
    let seed=id*876+137;
    const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
    const pieces=[];
    let pos,clr,idx,offset;
    function begin(name,parent,x=0,y=0,z=0){
      pos=[];clr=[];idx=[];offset=[x,y,z];
      pieces.push({name,parent,offset});
    }
    function end(){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(clr,3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      geo.computeBoundingSphere();
      pieces[pieces.length-1].geo=geo;
    }
    /* Two weighted deltas rotate a garment around the waist or ankle, keeping the joint seamless. */
    function flexAt(y,z,weight){
      const geo=pieces[pieces.length-1].geo;
      const p=geo.getAttribute('position'),n=geo.getAttribute('normal');
      const make=(src,dy,dz)=>{
        const a=[],b=[];
        for(let i=0;i<src.count;i++){
          const h=weight(p.getY(i)+offset[1]),u=(src.getY(i)-dy)*h,v=(src.getZ(i)-dz)*h;
          a.push(0,u,v);b.push(0,-v,u);
        }
        return [new T.Float32BufferAttribute(a,3),new T.Float32BufferAttribute(b,3)];
      };
      geo.morphTargetsRelative=true;
      geo.morphAttributes.position=make(p,y-offset[1],z-offset[2]);
      geo.morphAttributes.normal=make(n,0,0);
    }
    function patch(nx,ny,c,fn,wrap=false,flip=false){
      const start=pos.length/3,step=nx+(wrap?0:1);
      for(let j=0;j<=ny;j++)for(let i=0;i<step;i++){
        const p=fn(i/nx,j/ny,j,i),v=color(p[3]??c),a=p[4]??1;
        pos.push(p[0]-offset[0],p[1]-offset[1],p[2]-offset[2]);
        clr.push(v.r*a,v.g*a,v.b*a);
        if(j<ny&&i<nx){
          const k=start+j*step+i,l=start+j*step+(i+1)%step;
          if(flip)idx.push(k,k+step,l,l,k+step,l+step);
          else idx.push(k,l,k+step,l,l+step,k+step);
        }
      }
    }
    function oval(c,x,y,z,rx,ry,rz,n=10){
      patch(n,Math.max(5,n>>1),c,(u,v)=>{
        const a=u*tau,b=(v-.5)*3.1414;
        return [x+rx*sin(a)*cos(b),y+ry*sin(b),z+rz*cos(a)*cos(b)];
      },true);
    }
    /* x-centre and z-centre can vary along the garment. */
    function loft(c,rows,n=16,square=1){
      patch(n,rows.length-1,c,(u,v,i)=>{
        const [y,rx,rz,x=0,z=0,k=1]=rows[i];
        const sc=a=>Math.sign(a)*pow(abs(a),square);
        return [x+rx*sc(sin(tau*u)),y,z+rz*sc(cos(tau*u)),c,k];
      },true);
    }
    /* Variable cross-section swept along smooth, parallel-transported frames. */
    function sweep(c,points,width,n=6,depth=1,divs=0){
      const curve=divs?new T.CatmullRomCurve3(points.map(V3)):null;
      const pts=curve?curve.getPoints(divs):points.map(V3),last=pts.length-1;
      const w=Array.isArray(width)?width:[width,width];
      let r;
      const rings=pts.map((p,i)=>{
        const t=pts[Math.min(last,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize();
        if(!i)r=new V().crossVectors(t,abs(t.z)<.92?new V(0,0,1):new V(0,1,0)).normalize();
        else r=r.clone().addScaledVector(t,-r.dot(t)).normalize();
        const k=i/last*(w.length-1),m=Math.floor(k);
        const size=mix(w[m],w[Math.min(m+1,w.length-1)],k-m);
        return [p,r.clone().multiplyScalar(size),new V().crossVectors(r,t).multiplyScalar(depth*size)];
      });
      patch(n,last,c,(u,v,j)=>{
        const [p,a,b]=rings[j],s=sin(u*tau),f=cos(u*tau);
        return [p.x+a.x*s+b.x*f,p.y+a.y*s+b.y*f,p.z+a.z*s+b.z*f];
      },true);
    }
    /* Garment profiles and the face share a piecewise smooth radius sampler. */
    function sample(rows,y){
      let i=1;while(i<rows.length-1&&rows[i][0]<y)i++;
      const a=rows[i-1],b=rows[i],t=clamp((y-a[0])/(b[0]-a[0]));
      return a.map((x,j)=>mix(x,b[j],t));
    }
    const sides=[-1,1];
    const cheeks=male?.082:.078;
    const face=[
      [1.493,.004,.071,.008],[1.496,.023,.082,.004],[1.507,.043,.087,.036],
      [1.523,.055,.088,.060],[1.546,.066,.091,.082],[1.570,cheeks*.94,.092,.099],
      [1.589,cheeks,.094,.103],[1.614,cheeks,.093,.106],[1.636,cheeks,.095,.106],
      [1.66,cheeks*1.01,.094,.099],[1.688,cheeks*.94,.082,.087],
      [1.711,cheeks*.67,.056,.066],[1.723,cheeks*.36,.032,.041],[1.728,.001,.001,.005]
    ];
    const eyeY=1.608+(id%3-1)*.001,eyeX=male?.033:.032;
    function relief(x,y){
      const ax=abs(x),w=ax-eyeX;
      return .010*bell(x/.011,(y-1.593)/.030)
        +.016*bell(x/.0115,(y-1.574)/.009)
        +.007*bell((ax-.010)/.006,(y-1.569)/.006)
        -.007*bell(w/.023,(y-eyeY)/.011)
        +.004*bell(w/.026,(y-eyeY-.019)/.009)
        +.005*bell((ax-.043)/.026,(y-1.582)/.020)
        +.003*bell(x/.031,(y-1.547)/.019)
        -.0015*bell(x/.003,(y-1.558)/.006);
    }
    function faceZ(x,y,row=sample(face,y)){
      const ratio=clamp(abs(x)/row[1]);
      return row[2]*pow(Math.max(0,1-ratio*ratio),.39)+relief(x,y);
    }
    const fp=(x,y,d=0)=>[x,y,faceZ(x,y)+d];
    begin('head','body',0,1.496,0);
    patch(64,59,skin,(u,v)=>{
      const y=1.493+.235*v,row=sample(face,y),a=u*tau-.55*sin(u*tau);
      const x=row[1]*sin(a),f=cos(a);
      if(f<0)return [x,y,row[3]*f,skin,.86];
      const blush=.23*bell((abs(x)-.045)/.025,(y-1.575)/.014);
      const tone=blend(skin,0xde6868,blush);
      const shadow=1-.13*bell((abs(x)-eyeX)/.022,(y-eyeY-.003)/.014)
        -.20*bell(x/.017,(y-1.565)/.005)-.1*bell(x/.023,(y-1.528)/.008)
        -.14*clamp((y-1.645)/.024)-.1*clamp((1.514-y)/.018);
      const whiskers=id===5?clamp((1.539-y+.16*abs(x))/.018)*clamp((.055-abs(x))/.015)*.57:0;
      return [x,y,faceZ(x,y,row),whiskers?blend(tone,hair,whiskers):tone,shadow];
    },true);
    const brow=tint(hair,.80);
    for(const s of sides){
      oval(skin,s*cheeks,1.582,.001,.012,.025,.015,13);
      oval(blend(skin,0xac5b56,.52),s*(cheeks+.006),1.585,.008,.006,.014,.007,10);
      oval(skin,s*(cheeks+.003),1.572,.013,.005,.008,.004,8);
      if(!male&&id!==3)oval(id===6?metal:pearl,s*(cheeks+.005),1.562,.010,.0034,.0038,.0034,8);
      const bx=s*.009,by=1.5675;
      oval(0x874f42,...fp(bx,by,.0008),.0032,.00165,.0017,8);
      const arch=Array.from({length:7},(_,i)=>{
        const f=i/6;
        return fp(s*(.013+.044*f),eyeY+.0185+.005*sin(f*Math.PI)-.0012*f,.0018);
      });
      sweep(brow,arch,[.0007,male?.0033:.0021,.0027,.002,.00015],6,.75);
    }
    const smile=[.97,.6,.5,.4,.7,.5,.51,.8,1][id];
    const mouthY=1.544,widthM=.021+.005*smile;
    const lip=blend(skin,male?0x9a5547:0xb44748,male?.72:.85);
    const seam=u=>mouthY+.004*smile*u*u-.0005*smile;
    const gap=smile>.9?.0065:.00055;
    function lipPatch(low,high,c,base){
      patch(22,3,c,(u,v)=>{
        const q=2*u-1,w=Math.max(0,1-q*q),y=seam(q)+mix(low(q),high(q),v)*w;
        return fp(q*widthM,y,base+.0018*w*sin(v*Math.PI));
      });
    }
    lipPatch(()=>-.002-gap,()=>.001,0x713836,.0015);
    if(gap>.002)lipPatch(()=>-gap+.0007,()=>.0003,pearl,.0022);
    lipPatch(()=>0,q=>.0038+.0017*bell((abs(q)-.25)/.21,0),tint(lip,.84),.0027);
    lipPatch(()=>-.0054-gap,()=>-.001-gap,lip,.0027);
    if(id===5){
      for(const s of sides){
        sweep(tint(hair,1.32),[fp(.001*s,1.558,.002),fp(.012*s,1.557,.003),fp(.024*s,1.554,.003),fp(.030*s,1.546,.001)],[.002,.004,.003,.0001],6,.62,7);
      }
      for(let i=0;i<80;i++){
        const x=(rand()-.5)*.063,y=1.504+.016*rand()+abs(x)*.17;
        sweep(blend(skin,hair,.86),[fp(x,y,.00055),fp(x*.96,y-.0024,.00068)],[.00032,.00006],3);
      }
    }
    if(id===2||id===6){
      const frame=id===2?0x282528:0xc09a71,w=id===2?.0025:.00115;
      for(const s of sides){
        const rim=[];
        for(let i=0;i<=23;i++){
          const a=tau*i/23,rx=cos(a),ry=sin(a),shape=t=>Math.sign(t)*pow(abs(t),id===2?.78:.92);
          rim.push([s*(.034+.027*shape(rx)),eyeY+.0198*shape(ry)+.0016*rx,.111-.009*rx]);
        }
        sweep(frame,rim,w,6);
        sweep(frame,[[s*.059,eyeY+.007,.104],[s*.072,eyeY+.008,.083],[s*.086,eyeY+.002,.008],[s*.086,eyeY-.011,-.009]],w,6);
      }
      sweep(frame,[[-.008,eyeY+.005,.120],[0,eyeY+.007,.122],[.008,eyeY+.005,.120]],w,6);
    }
    // Hair is a sculpted cap plus tapered locks with a second layer of highlights.
    function hairline(a,t,extra=0){
      const front=clamp((cos(a)+.23)/1.23);
      const limit=2-.81*front+(id===0?.075:0)+.057*sin(a*3);
      const b=t*limit,k=(.0017*sin(a*13+1.8*t)+.001*cos(23*a-2*t))*sin(b);
      return [(cheeks+.015+extra+k)*sin(a)*sin(b),
        1.621+(.122+extra+k)*cos(b),-.006+(.12+extra+k)*cos(a)*sin(b)];
    }
    patch(50,14,hair,(u,v)=>hairline(tau*u,1-v*.999),true);
    function lock(points,size,light=1,depth=.6){
      sweep(tint(hair,light),points,[size*.3,size*.85,size,size*.70,.00035],7,depth,11);
    }
    for(let j=0;j<28;j++){
      const a=(j+.1)*tau/28;
      const points=[.08,.36,.7,.90,1.03+rand()*.05].map(t=>hairline(a+.30*(t-.72),t,.0015));
      lock(points,.008+rand()*.005,.78+.55*rand(),.38);
    }
    for(const s of sides){
      if(id===1||id===3||id===7||id===5){
        const edge=[0,1.335,0,1.493,0,1.558,0,1.532][id];
        for(let i=0;i<13;i++){
          const a=1.04+i*.18,ca=cos(a),sa=sin(a);
          const sideX=sa*(id===7?.097:.091);
          const zz=.117*ca-.014;
          const bottom=edge+rand()*(id===7?.052:.031);
          const p1=hairline(s*a,.64,.004),p2=hairline(s*a,.87,.004);
          const curl=id===7?.006+.012*rand():id===5?.007*rand():.004;
          const zEnd=id===1?zz-.073:zz;
          lock([p1,p2,[s*(sideX+curl),1.599,zz],[s*sideX,(1.60+bottom)*.5,zz+curl],
            [s*(sideX+curl),bottom+.018,zEnd],[s*(sideX*.86+curl*rand()),bottom,zEnd+.009]],id===7?.023:.017,.68+rand()*.85,.76);
        }
      }
      if(!tieBack){
        const total=id===0?10:id===2?4:7;
        for(let j=0;j<total;j++){
          const u=(j+.5)/total;
          const x=(.004+.069*u)*s,fall=(id===0||id===1||id===7)?.020*(1-u):0;
          const finish=1.66-fall-.025*u-.017*rand();
          const z=.112-.047*pow(u,2);
          const bend=(id===2||id===5||id===3?.026:.01)*s;
          const flick=(rand()-.5)*.025;
          lock([[s*.011-bend,1.738,.017],[x*.46-bend,1.711+.010*rand(),.088],[x-bend*.45,1.676,z+.009],
            [x+bend*.52,finish+.016,z+.002],[x+flick+bend*.15,finish,z-.006]],id===1?.0055:.011,.76+rand()*.7,.49);
        }
      }else {
        lock([[0,1.735,.015],[s*.048,1.697,.082],[s*.072,1.647,.062],[s*.078,1.58,.038],[s*.075,1.55,.045]],.007,1.36,.55);
      }
    }
    if(id===0||id===5||id===7){
      for(let i=0;i<31;i++){
        const a=tau*(i+rand())/31;
        const twist=(rand()-.5)*.75;
        lock([hairline(a,.27,.002),hairline(a+twist*.6,.43,.006),hairline(a+twist,.61,.011),
          hairline(a+twist*.5,.77,.013+rand()*.006),hairline(a+twist,.9+rand()*.13,.00)],
          .009+rand()*.008,.78+rand()*.88,.59);
      }
    }
    if(staff||id===6){
      for(const s of sides)for(let j=0;j<4;j++){
        const a=j*.012;
        lock([[-.016,1.734,.038],[s*(a+.004),1.69,.099],[s*(a+.017),1.657,.105-a*.41],
          [s*(a+.028),1.629-rand()*.011,.093-.43*a]],.0045+j*.0015,.92+rand()*.64,.58);
      }
    }
    if(tieBack){
      if(id===6)oval(hair,0,1.643,-.121,.060,.057,.051,16);
      else{
        const high=sport?1.714:1.628;
        oval(hair,0,high,-.095,.044,.039,.049,14);
        for(let j=0;j<12;j++){
          const a=tau*j/12,x=.036*sin(a),z=.034*cos(a);
          lock([[x*.32,high,-.109],[x,high-.013,-.146+z],[x*1.26,high-.118,-.160+z],
            [x,high-.205,-.155+z],[x*.68,high-.268+rand()*.03,-.17+z]],.024,.74+.68*rand(),.73);
        }
        oval(staff?0x134336:0xe4ebec,0,high-.004,-.118,.039,.016,.028);
      }
    }
    if(sport){
      patch(36,4,0xf4f3ef,(u,v)=>[.096*sin(tau*u),1.646+.033*v+.006*cos(tau*u),.022+.095*cos(tau*u)],true);
      patch(22,5,0xf7f7f3,(u,v)=>{
        const a=(u-.5)*2.5;
        return [.095*sin(a)*(1+.12*v),1.646+.01*cos(a)-.019*v,.02+(.087+.083*v)*cos(a)];
      },false,true);
    }
    if(denim){
      const arc=Array.from({length:23},(_,i)=>[.104*cos(Math.PI*i/22),1.593+.161*sin(Math.PI*i/22),-.01]);
      sweep(black,arc,.012,8,1.5);
      for(const s of sides){
        oval(black,s*.096,1.587,0,.025,.055,.042,14);
        oval(0x42495a,s*.113,1.587,0,.014,.047,.037,14);
        oval(0x24283c,s*.123,1.587,0,.006,.032,.025,14);
        oval(0xb3bbcf,s*.129,1.587,0,.001,.009,.009,10);
      }
    }
    end();
    begin('eyes','head',0,eyeY,0);
    for(const s of sides){
      const r=male?.0165:.0179,openness=male?.0061:.0071;
      const eyeH=q=>eyeY+.0016*q;
      const eyePoint=(q,f,d=0)=>{
        const x=s*(eyeX+r*q),w=pow(Math.max(0,1-q*q),.70);
        const y=eyeH(q)+openness*w*f;
        return fp(x,y,.0017+.004*w*(1-f*f*.6)+d);
      };
      patch(14,5,0xfff3e2,(u,v)=>eyePoint(u*2-1,v*1.7-.73),false,s<0);
      const iris=male?.0065:.0073;
      const fz=faceZ(s*eyeX,eyeY)+.006;
      oval(0x2e1b18,s*(eyeX-.0007),eyeY+.0003,fz,iris,iris,.0039,12);
      oval(id===7?0x90603a:0x63402b,s*(eyeX-.0007),eyeY-.00045,fz+.0012,iris*.8,iris*.81,.0031,12);
      oval(0x1e1719,s*(eyeX-.0007),eyeY+.0007,fz+.003,.0036,.0041,.0022,10);
      oval(0xfffaf4,s*(eyeX-.0007)-.0018,eyeY+.0023,fz+.0052,.0013,.00125,.0008,7);
      const arc=(f,d)=>Array.from({length:13},(_,i)=>eyePoint(i/6-1,f,d));
      sweep(0x342022,arc(.93,.001),[.00025,.001,.0014,male?.001:.0016,.00025],5);
      sweep(0x92564a,arc(-.76,.0008),[.0002,.00052,.00062,.00024],4);
      sweep(tint(shadedSkin,.70),arc(1.44,.0028),[.0001,.00064,.00055,.0001],5);
    }
    end();

    begin('body','root',0,.925,0);
    const broad=male?1.02:.97,bulk=id===5?1.08:id===0?1.065:1;
    loft(shadedSkin,[[1.366,.081,.065,0,-.013],[1.429,.056,.053,0,-.01],
      [1.485,male?.052:.044,.049,0,-.01],[1.549,.052,.052,0,-.01]],18);
    const torso=[
      [.927,.14,.091,0],[.963,.16,.10,0],[1.005,.157,.103,.003],
      [1.043,.149,.096,.005],[1.082,.143,.092,.002],[1.135,.135,.088,.002],
      [1.196,.139,.091,.003],[1.245,.149,.10,.007],
      [1.289,.158,.109,.012],[1.325,.164,.105,.008],[1.368,.172,.095,.001],
      [1.397,.181,.082,-.006],[1.425,.153,.073,-.009],
      [1.441,.137,.067,-.008],[1.456,.075,.063,-.009],[1.461,.051,.048,-.009]
    ].map(([y,w,d,z])=>[y,w*broad*bulk*(male&&y<1.25?1.03:1),d*bulk*(male&&y<1.3?1.055:1),z]);
    const lower=staff?1.022:id===6?.973:knit?1.007:sport?.963:.955;
    function torsoZ(x,y,gap=0){
      const [,w,d,z]=sample(torso,y);
      return z+d*sqrt(clamp(1-(x/w)**2))+gap;
    }
    const tp=(x,y,d=.002)=>[x,y,torsoZ(x,y,d)];
    const opening=y=>(id===5?.061:id===6?.009:.032)+.035*clamp((y-1.13)/.27);
    const base=staff?cloth:knit?cloth:id===0?cloth:shortSleeve?cloth:lining;
    patch(34,25,base,(u,v)=>{
      const y=mix(lower,1.461,v),a=tau*u,[,w,d,z]=sample(torso,y);
      const fade=clamp((1.32-y)/.19),c=cos(a),x=sin(a)*w;
      const fold=.0032*fade*sin(7*a+5*v)*sin(29*v)+.002*fade*cos(13*a+12*v);
      const rim=clamp((v-.88)/.105);
      return [x*(1+fold),y,z+(d+fold)*c,base,.93+17*fold-.07*rim+.04*c];
    },true);
    if(jacket){
      patch(30,21,cloth,(u,v)=>{
        const y=mix(lower-.019,1.454,v),[,w,d,z]=sample(torso,y);
        const cut=Math.asin(clamp(opening(y)/w));
        const a=mix(cut,tau-cut,u);
        return [(w+.009)*sin(a),y,z+(d+.010)*cos(a),cloth,.89+.09*cos(a)+.035*sin(22*a+7*v)];
      });
      for(const s of sides){
        const edge=Array.from({length:16},(_,i)=>{
          const y=mix(lower-.018,1.435,i/15);return tp(s*opening(y),y,.013);
        });
        sweep(tint(cloth,1.23),edge,id===5?.01:.0042,5);
        if(id!==5){
          patch(3,5,tint(cloth,1.15),(u,v)=>{
            const y=mix(1.235,1.436,v);
            const x=s*(opening(y)+.006+u*(.004+.05*Math.sin(v*2.45)));
            return tp(x,y,.015+.007*u);
          },false,s<0);
          for(let j=0;j<4;j++){
            const y=1.035+j*.08,x=s*(opening(y)+.013);
            if(s>0)oval(id===6?black:metal,...tp(x,y,.016),.005,.005,.003,8);
          }
        }
        if(id===3||id===2){
          const pocket=(x,y)=>tp(x*s,y,.017);
          sweep(tint(cloth,.65),[pocket(.060,1.29),pocket(.09,1.286),pocket(.122,1.29)],.0017,5);
          oval(metal,...pocket(.09,1.278),.004,.004,.002,7);
        }
      }
    }
    if(staff||id===2||id===6||denim){
      patch(5,6,skin,(u,v)=>tp((2*u-1)*(.001+.053*v),1.373+.088*v,.005));
      for(const s of sides){
        const collar=staff?cloth:denim?cloth:lining;
        patch(6,7,tint(collar,1.05),(u,v)=>{
          const x=s*mix(.034+.044*u,.043+.053*u,v);
          const y=mix(1.412-.034*u,1.47-.018*u,v);
          return tp(x,y,.018+.012*(1-v)+.005*sin(u*Math.PI));
        },false,s<0);
      }
      if(!denim)for(let i=0;i<5;i++){
        const y=1.37-i*.061;
        oval(pearl,...tp(0,y,.005),.004,.004,.002,6);
      }
    }else{
      const rim=Array.from({length:27},(_,i)=>{
        const a=tau*i/26,x=.072*sin(a),y=1.453-.028*Math.max(0,cos(a));
        return cos(a)>=0?tp(x,y,.004):[x,y,-.009+.060*cos(a)];
      });
      sweep(tint(base,.89),rim,.009,6);
      sweep(tint(base,1.16),rim.map(([x,y,z])=>[x,y-.006,z+.004]),.003,5);
    }
    if(knit||id===0){
      loft(tint(cloth,.9),[[lower-.009,.149*broad,.098,0,.003],[lower,.161*broad*bulk,.107*bulk,0,.003],
        [lower+.028,.163*broad*bulk,.108*bulk,0,.003],[lower+.034,.157*broad,.096,0,.003]],24);
      if(knit)for(let k=0;k<38;k++){
        const x=.141*(k/18.5-1);
        sweep(tint(cloth,1.12),[[x,lower,.003+.107*sqrt(1-(x/.161)**2)],[x,lower+.028,.003+.108*sqrt(1-(x/.163)**2)]],.0014,4);
      }
    }
    if(id===0){
      oval(tint(cloth,.73),0,1.356,-.108,.174,.116,.076,17);
      const hood=Array.from({length:37},(_,i)=>{
        const a=tau*i/36,c=cos(a);
        return [.129*sin(a),1.443-.041*c-.046*Math.max(0,c)**3,-.025+.125*c];
      });
      sweep(tint(cloth,.88),hood,.032,9);
      for(const s of sides){
        oval(tint(cloth,.6),s*.06,1.382,.103,.008,.009,.006,8);
        const knot=[s*.056,1.21-.021*s,.12];
        sweep(0xe5b68b,[[s*.06,1.382,.106],[s*.057,1.325,.135],[s*.054,1.277,.139],knot],.0028,5,1,8);
        oval(metal,...knot,.0038,.008,.0036,7);
        sweep(tint(cloth,.74),[tp(s*.124,1.042,.01),tp(s*.109,1.092,.01),tp(s*.087,1.135,.009)],.004,6);
      }
      patch(12,5,tint(cloth,.92),(u,v)=>tp((2*u-1)*(.126-.038*v),1.016+.119*v,.006));
    }
    if(staff){
      const apron=lining;
      patch(24,29,apron,(u,v)=>{
        const y=mix(.776,1.346,v),x=(2*u-1)*mix(.179,.112,v);
        const dist=torsoZ(x,Math.max(.985,y),.017)+.009*clamp((1.07-y)/.13);
        return [x,y,dist,apron,.965+.066*sin(u*33+v*6)];
      });
      for(const s of sides){
        const strap=(v,t)=>[s*(.094+.006*v+.012*t),1.344+.101*v,torsoZ(.097,1.344+.101*v,.02)+.013*v];
        patch(3,7,apron,(u,v)=>strap(v,2*u-1),false,s<0);
        sweep(metal,[strap(.26,-1.15),strap(.26,1.15)],.0025,6);
      }
      loft(tint(apron,.84),[[1.039,.165,.127,0,.004],[1.066,.163,.125,0,.004]],24);
      patch(12,5,tint(apron,1.21),(u,v)=>tp((2*u-1)*.1,.991+.044*v,.026));
      sweep(tint(apron,1.34),[tp(-.1,1.035,.027),tp(0,1.035,.027),tp(.1,1.035,.027)],.003,5,1,10);
      patch(6,2,metal,(u,v)=>tp(.036+u*.061,1.301+v*.024,.022));
      const star=Array.from({length:11},(_,i)=>{
        const a=tau*i/10,r=i%2?.011:.024;
        return tp(-.013+r*sin(a),1.268+r*cos(a),.022);
      });
      sweep(metal,star,.0025,5);
    }
    if(id===1){
      const strap=v=>tp(.148-.253*v,1.006+.438*v,.017);
      patch(3,20,0x80513b,(u,v)=>{
        const [x,y]=strap(v);return tp(x+.023*(u-.5),y,.017);
      });
      loft(0x936047,[[.88,.087,.027,.145,.073],[.896,.103,.041,.145,.073],
        [1.005,.102,.040,.145,.073],[1.024,.077,.025,.145,.073]],16,.47);
      oval(metal,.146,.971,.114,.012,.011,.004,9);
    }
    end();

    begin('pelvis','root',0,.922,0);
    loft(pants,[[.865,.022,.036,0,-.011],[.915,.108,.077,0,-.009],[.966,.135,.083,0,-.008],
      [1.027,.128,.073],[1.035,.124,.076]],18);
    if(knit)loft(tint(pants,.72),[[.982,.161,.109],[1.003,.157,.109]],22);
    end();

    for(const s of sides){
      const shoulder=s*(male?.190:.177),elbow=s*(male?.224:.207),wrist=s*(male?.213:.195);
      const sleeveR=(male?.061:.053)*(id===0?1.11:1);
      const armZ=.006;
      begin('arm'+s,'body',shoulder,1.393,armZ);
      const upper=shortSleeve?tint(skin,.95):cloth;
      loft(upper,[[1.076,.021,.023,elbow,-.012],[1.087,.041,.045,elbow,-.012],[1.117,.045,.046,elbow,-.01],
        [1.186,.045,.046,mix(elbow,shoulder,.27),-.004],[1.255,.043,.045,mix(elbow,shoulder,.53),0],
        [1.322,.05,.05,mix(elbow,shoulder,.72),.003]],13);
      const len=shortSleeve?1.243:1.126;
      const armX=mix(elbow,shoulder,(len-1.106)/.287);
      loft(cloth,[[len-.021,sleeveR*.98,sleeveR*.99,armX,-.005,.78],
        [len-.003,sleeveR*1.04,sleeveR*1.04,armX,-.005],[len+.008,sleeveR*.97,sleeveR,armX,-.005,.83],
        [1.292,sleeveR,sleeveR*1.09,mix(shoulder,elbow,.29),0],
        [1.357,sleeveR*1.10,sleeveR*1.15,shoulder,.001],[1.395,sleeveR*1.04,sleeveR*1.12,shoulder,0],
        [1.423,sleeveR*.77,sleeveR*.86,shoulder*.94,-.002],[1.437,sleeveR*.4,sleeveR*.58,shoulder*.89,-.005],
        [1.44,.001,.001,shoulder*.85,-.006]],15);
      end();
      begin('fore'+s,'arm'+s,elbow,1.107,-.011);
      loft(upper,[[.842,.024,.029,wrist,.022],[.881,.031,.033,wrist,.019],
        [.937,.034,.036,mix(wrist,elbow,.3),.009],[1.021,.043,.045,elbow,0],
        [1.069,.045,.046,elbow,-.006],[1.113,.045,.046,elbow,-.011],[1.133,.025,.024,elbow,-.011]],13);
      if(!shortSleeve){
        loft(cloth,[[.851,.031,.034,wrist,.023,.7],[.855,.036,.041,wrist,.021,.85],
          [.895,.038,.043,wrist,.017],[.908,.045,.048,wrist,.015,1.06],
          [.917,.044,.044,wrist,.014,.86],[.979,.048,.050,elbow,.006],
          [1.065,sleeveR*.92,sleeveR*.96,elbow,-.006],[1.116,sleeveR*.83,sleeveR*.87,elbow,-.011]],14);
        if(jacket)oval(metal,wrist+.035*s,.877,.025,.003,.004,.004,6);
      }
      if(s<0&&(sport||id===2||id===6||id===5)){
        loft(black,[[.84,.03,.035,wrist,.022],[.862,.031,.035,wrist,.021]],14);
        oval(metal,wrist+s*.028,.851,.022,.007,.02,.02,10);
        oval(0x25445a,wrist+s*.033,.851,.022,.004,.017,.017,10);
      }
      // The fingers curl gradually into a loose resting pose.
      loft(skin,[[.763,.013,.028,wrist,.035],[.776,.020,.039,wrist,.034],
        [.812,.023,.037,wrist,.032],[.839,.024,.031,wrist,.027],[.869,.024,.028,wrist,.021]],13);
      for(let i=0;i<4;i++){
        const z=.008+.016*i,len=[.055,.069,.076,.067][i];
        const joint=wrist-s*(.004+.001*i);
        sweep(skin,[[wrist,.785,z],[wrist,.756,z+.003],[joint,.774-len*.62,z+.006],
          [joint-s*.012,.776-len,z+.007],[joint-s*.016,.775-len,z+.007]],
          [.0091,.0087,.0079,.0064,.001],7);
      }
      sweep(skin,[[wrist,.82,.051],[wrist-s*.009,.801,.070],[wrist-s*.014,.783,.079],
        [wrist-s*.022,.762,.082],[wrist-s*.023,.757,.082]],[.017,.015,.012,.009,.001],8);
      end();

      const hip=s*.084,knee=s*.091,ankle=s*.106;
      const taper=sport?.85:1;
      begin('leg'+s,'pelvis',hip,.909,0);
      const legProfile=[[.442,.031,.036,knee,.015],[.46,.057*taper,.062*taper,knee,.015],
        [.505,.061*taper,.067*taper,knee,.012],[.538,.064*taper,.072*taper,knee,.005],
        [.61,.067,.077,knee,0],[.7,.079,.087,hip,-.003],[.79,.085,.095,hip,-.009],
        [.828,.085,.097,hip,-.01],[.845,.085,.098,hip,-.01],[.873,.085,.103,hip,-.009],
        [.912,.085,.104,hip,-.008],[.955,.081,.104,hip,-.006],[.991,.075,.101,hip,-.003],[1.023,.071,.093,hip,0]];
      patch(20,legProfile.length-1,pants,(u,v,j)=>{
        const [y,r,d,cx,z]=legProfile[j],a=tau*(u-.25),q=sin(a),k=clamp((y-.817)/.097);
        const tx=(1+q)*.5;
        const x=mix(cx+s*r*q,s*(tx*(2*r-.002)-.0004),k);
        const targetZ=Math.sign(cos(a))*d*sqrt(clamp(1-tx*tx));
        return [x,y,z+mix(d*cos(a),targetZ,k),pants,1+.025*sin(8*a+v*21)-.055*k];
      },false,s<0);
      if(sport)sweep(0x7bbcb4,[[hip+.084*s,.921,0],[hip+.085*s,.78,0],[knee+.069*s,.62,0],[knee+.054*s,.5,.001]],.004,5);
      end();
      flexAt(.909,0,y=>clamp((y-.721)/.146));
      begin('shin'+s,'leg'+s,knee,.482,.013);
      loft(pants,[[.094,.041*taper,.043*taper,ankle,-.005,.68],
        [.108,.05*taper,.053*taper,ankle,-.004],[.127,.049*taper,.053*taper,ankle,-.003,.9],
        [.139,.051*taper,.055*taper,ankle,-.002],[.155,.047*taper,.051*taper,ankle,-.004,.83],
        [.181,.047*taper,.051*taper,ankle,-.006],[.27,.052*taper,.058*taper,mix(ankle,knee,.43),-.013],
        [.355,.06*taper,.064*taper,mix(ankle,knee,.66),-.017],[.403,.058*taper,.061*taper,knee,-.005],
        [.45,.056*taper,.064*taper,knee,.01],[.49,.059*taper,.063*taper,knee,.015],[.514,.041,.043,knee,.014]],16);
      const formal=id===2||id===6||id===5;
      const sole=formal?0x322d2a:0xe9e7df;
      const toe=ankle+s*.012;
      loft(sole,[[.001,.049,.127,toe,.05,.65],[.007,.054,.133,toe,.05],
        [.022,.054,.133,toe,.05],[.025,.053,.132,toe,.05]],16,.68);
      loft(shoe,[[.023,.052,.13,toe,.05,.85],[.043,.054,.133,toe,.05],
        [.059,.053,.125,toe,.044],[.072,.050,.111,ankle+s*.008,.036],
        [.088,.047,.084,ankle+s*.004,.015],[.113,.047,.064,ankle,-.008],
        [.122,.042,.057,ankle,-.008,.76],[.118,.032,.038,ankle,-.006,.56]],16,.73);
      for(let j=0;j<4;j++){
        const y=.075+j*.009,z=.144-j*.024;
        sweep(formal?tint(shoe,.56):pearl,[[toe-.027,y,z-.01],[toe,y+.004,z],[toe+.027,y,z-.01]],formal?.0019:.0026,5);
      }
      if(!formal){
        sweep(sport?0xa6dcd2:tint(shoe,.68),[[ankle+s*.049,.078,.002],[ankle+s*.057,.043,.04],[ankle+s*.058,.066,.089]],.005,5);
      }
      end();
      flexAt(.106,0,y=>clamp((.19-y)/.067));
    }
    return {pieces,scale:height/(sport?1.77:1.745)};
  }
  window.makeHuman=function(index=0){
    const T=window.THREE;
    const id=Number.isInteger(index)&&index>=0&&index<cast.length?index:0;
    if(!material)material=new T.MeshStandardMaterial({vertexColors:true,roughness:.77,metalness:.02,side:T.DoubleSide});
    if(!geometries.has(id))geometries.set(id,build(id));
    const {pieces,scale}=geometries.get(id);
    const root=new T.Group();root.name='visitor-'+id;root.scale.setScalar(scale);
    const parts={root};
    for(const p of pieces){
      const obj=parts[p.name]=new T.Mesh(p.geo,material);
      obj.userData.anchor=p.offset;
      obj.name=p.name;obj.castShadow=true;obj.receiveShadow=true;
    }
    for(const p of pieces){
      const obj=parts[p.name],origin=parts[p.parent].userData.anchor||[0,0,0];
      obj.position.set(...p.offset.map((v,i)=>v-origin[i]));
      parts[p.parent].add(obj);
    }
    let gait=0,previous=0;
    root.userData.animate=(time,walking=false)=>{
      const dt=Math.min(.15,Math.max(0,time-previous));
      previous=time;
      gait+=((walking?1:0)-gait)*(1-Math.exp(-13*dt));
      const t=time+id*1.67,phase=t*7.9,step=Math.sin(phase),breathe=Math.sin(t*2.07);
      let bob=-1;
      parts.body.rotation.set(.018*gait+.008*breathe,-step*gait*.085+.025*Math.sin(t*.94),gait*.021*step+.008*Math.sin(t*.8));
      parts.head.rotation.set(.027*Math.sin(t*1.5)+.011,.078*Math.sin(t*.77)-.032*Math.sin(t*1.37),.019*Math.cos(t*1.29));
      const blink=Math.abs((t+2.17)%3.89-.13);
      parts.eyes.scale.y=.035+.965*clamp(blink/.084);
      for(const s of [-1,1]){
        const wave=s*step*gait;
        const leg=parts['leg'+s],shin=parts['shin'+s],arm=parts['arm'+s],fore=parts['fore'+s];
        const recover=Math.max(0,s*Math.cos(phase))*gait;
        const thigh=leg.rotation.x=-.357*wave-.050*gait;
        const bend=shin.rotation.x=.047*gait+.62*recover;
        const shinAngle=thigh+bend,foot=-.184*wave+.19*recover;
        leg.morphTargetInfluences[0]=cos(thigh)-1;
        leg.morphTargetInfluences[1]=-sin(thigh);
        shin.morphTargetInfluences[0]=cos(foot-shinAngle)-1;
        shin.morphTargetInfluences[1]=sin(foot-shinAngle);
        const drop=.427*cos(thigh)+.013*sin(thigh)+.376*cos(shinAngle)-.013*sin(shinAngle)
          +.105*cos(foot)+Math.max(-.078*sin(foot),.179*sin(foot));
        bob=Math.max(bob,drop-.909);
        arm.rotation.x=.39*wave+.025*breathe+.037*s;
        arm.rotation.z=s*(.018+.012*breathe);
        fore.rotation.x=-.16-.076*gait-.04*wave-.016*Math.sin(1.3*t);
        fore.rotation.z=-s*.052;
        if(id===8){
          fore.rotation.x-=.48*(1-gait);
          fore.rotation.z-=s*.35*(1-gait);
        }
      }
      parts.body.position.y=.925+bob+.0027*breathe;
      parts.pelvis.position.y=.922+bob;
    };
    root.userData.animate(0,false);
    return root;
  };
})();
