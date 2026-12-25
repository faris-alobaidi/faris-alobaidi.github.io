/* The two 3D scenes: flight routes over Saudi Arabia, and the factory line. Needs THREE r128 and `state` from index.html. */
{
const T=window.THREE,ICE=0x9fe3ec,EMBER=0xff8f66;
const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,C=h=>new T.Color(h).convertSRGBToLinear();

/* renderer, resize and a loop that only runs while the stage is on screen */
const mount=(canvas,fov,frame)=>{
 const stage=canvas.parentElement,gl=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 gl.setPixelRatio(Math.min(devicePixelRatio,1.6));gl.outputEncoding=T.sRGBEncoding;gl.toneMapping=T.ACESFilmicToneMapping;
 const m={stage,gl,scene:new T.Scene(),cam:new T.PerspectiveCamera(fov,1,.1,400),w:1,h:1,on:false};
 const fit=()=>{m.w=stage.clientWidth;m.h=stage.clientHeight;gl.setSize(m.w,m.h,false);m.cam.aspect=m.w/m.h;m.cam.updateProjectionMatrix()};
 const sizeWatch=new ResizeObserver(fit);sizeWatch.observe(stage);fit();
 let last=0;
 const loop=t=>{if(!m.on)return;const dt=Math.min(.05,(t-last)/1000);last=t;frame(m,dt,t/1000);gl.render(m.scene,m.cam);requestAnimationFrame(loop)};
 const seeWatch=new IntersectionObserver(e=>{const was=m.on;m.on=e[0].isIntersecting;if(m.on&&!was)requestAnimationFrame(loop)});seeWatch.observe(stage);
 return m};
const pin=(m,el,p)=>{const q=p.clone().project(m.cam);el.style.visibility=q.z>1?'hidden':'visible';el.style.transform=`translate(${(q.x+1)/2*m.w}px,${(1-q.y)/2*m.h}px) translate(-50%,-130%)`};
const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'#ffffffcc');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64);return c})();

const sky=()=>{
 const R=40,rad=Math.PI/180,P0=24*rad,L0=44.6*rad;
 const E=[-Math.sin(L0),Math.cos(L0),0],N=[-Math.sin(P0)*Math.cos(L0),-Math.sin(P0)*Math.sin(L0),Math.cos(P0)],U=[Math.cos(P0)*Math.cos(L0),Math.cos(P0)*Math.sin(L0),Math.sin(P0)];
 const at=(lat,lon,h=0)=>{const a=lat*rad,b=lon*rad,d=[Math.cos(a)*Math.cos(b),Math.cos(a)*Math.sin(b),Math.sin(a)],k=v=>v[0]*d[0]+v[1]*d[1]+v[2]*d[2];return V(k(E)*(R+h),k(U)*(R+h)-R,-k(N)*(R+h))};
 /* Natural Earth 1:110m outline of Saudi Arabia, lon/lat */
 const KSA=[[42.78,16.35],[42.65,16.77],[42.35,17.08],[42.27,17.47],[41.75,17.83],[41.22,18.67],[40.94,19.49],[40.25,20.17],[39.8,20.34],[39.14,21.29],[39.02,21.99],[39.07,22.58],[38.49,23.69],[38.02,24.08],[37.48,24.29],[37.15,24.86],[37.21,25.08],[36.93,25.6],[36.64,25.83],[36.25,26.57],[35.64,27.38],[35.13,28.06],[34.63,28.06],[34.79,28.61],[34.83,28.96],[34.96,29.36],[36.07,29.2],[36.5,29.51],[36.74,29.87],[37.5,30],[37.67,30.34],[38,30.51],[37,31.51],[39,32.01],[39.2,32.16],[40.4,31.89],[41.89,31.19],[44.71,29.18],[46.57,29.1],[47.46,29],[47.71,28.53],[48.42,28.55],[48.81,27.69],[49.3,27.46],[49.47,27.11],[50.15,26.69],[50.21,26.28],[50.11,25.94],[50.24,25.61],[50.53,25.33],[50.66,25],[50.81,24.75],[51.11,24.56],[51.39,24.63],[51.58,24.25],[51.62,24.01],[52,23],[55.01,22.5],[55.21,22.71],[55.67,22],[55,20],[52,19],[49.12,18.62],[48.18,18.17],[47.47,17.12],[47,16.95],[46.75,17.28],[46.37,17.23],[45.4,17.33],[45.22,17.43],[44.06,17.41],[43.79,17.32],[43.38,17.58],[43.12,17.09],[43.22,16.67]];
 const inside=(x,y)=>{let c=false;for(let i=0,j=KSA.length-1;i<KSA.length;j=i++){const[a,b]=KSA[i],[d,e]=KSA[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
 const CITY=[['Jeddah',21.68,39.15],['Madinah',24.55,39.7],['Riyadh',24.96,46.7],['Dammam',26.47,49.8]],ROUTE=[[1,0],[1,2],[1,3],[0,2],[2,3]];
 const tex=new T.CanvasTexture(dot),glow=(c,o=1)=>new T.SpriteMaterial({map:tex,color:C(c),transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,toneMapped:false});
 let q=0,mx=0,my=0,saf=state.saf;const dim=[1,1,1,1,1],look=V(0,0,0),goal=V(0,0,0);
 const m=mount($('sky'),36,(m,dt,t)=>{
  const r=m.stage.parentElement.getBoundingClientRect(),want=clamp((-r.top-m.h*.35)/(m.h*.9),0,1);q+=(want-q)*Math.min(1,dt*5);
  const wide=m.w>820,far=wide?1:clamp(1.25/m.cam.aspect,1,1.9);
  m.cam.position.set(mx*1.2+mix(-2,1.5,q),mix(9.5,14.5,q)*far,mix(17,14.5,q)*far+my*.8);const see=state.view,ease=Math.min(1,dt*3.5);if(see)goal.copy(PATH[see.r][100]).multiplyScalar(.45).setY(0);else goal.set(0,0,0);look.lerp(goal,ease);saf+=((see?see.saf:state.saf)-saf)*Math.min(1,dt*8);dim.forEach((d,i)=>dim[i]+=((see&&see.r!==i?.07:1)-d)*ease);m.cam.position.addScaledVector(look,.8);m.cam.lookAt(look.x,mix(-.4,-.6,q),look.z);
  m.cam.setViewOffset(m.w,m.h,wide?-m.w*mix(.27,.22,q):0,wide?-m.h*.03:-m.h*mix(.25,-.21,q),m.w,m.h);
  heat.copy(hot).lerp(cool,clamp(saf*2.6,0,1));tubes.forEach((x,i)=>x.color.copy(heat).multiplyScalar(dim[i]));
  const n=Math.round(COUNT*(1-saf));specks.geometry.setDrawRange(0,n);
  for(let i=0;i<n;i++){const s=S[i];if(!calm||!s.set){s.a=(s.a+dt*s.v)%1;s.set=1}
   const p=PATH[s.r][s.k],up=s.a*1.15,l=Math.sin(s.a*Math.PI)*.8*dim[s.r];
   pos[i*3]=p.x+s.x*(1+up);pos[i*3+1]=p.y+up;pos[i*3+2]=p.z+s.z*(1+up);col[i*3]=l;col[i*3+1]=l*.3;col[i*3+2]=l*.12}
  specks.geometry.attributes.position.needsUpdate=specks.geometry.attributes.color.needsUpdate=true;
  jets.forEach((j,i)=>{const u=((calm?.3:t*j.v)+i*.37)%1,f=j.back?1-u:u;j.s.visible=dim[j.r]>.5;j.s.position.copy(PATH[j.r][Math.floor(f*199)])});
  names.forEach((e,i)=>pin(m,e,spots[i]))});
 addEventListener('pointermove',e=>{if(!calm){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}});
 const S3=m.scene;S3.background=new T.Color(0x060c10);const add=o=>(S3.add(o),o);
 const vs='varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}';
 const ball=(r,opt)=>{const g=add(new T.Mesh(new T.SphereGeometry(r,128,96),new T.ShaderMaterial({vertexShader:vs,...opt})));g.position.y=-R;return g};
 ball(R,{fragmentShader:'varying vec3 n;varying vec3 v;void main(){float f=pow(1.-max(dot(n,v),0.),3.);gl_FragColor=vec4(vec3(.012,.035,.046)+vec3(.16,.5,.58)*f,1.);}'});
 ball(R*1.04,{side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fragmentShader:'varying vec3 n;varying vec3 v;void main(){float f=clamp(-dot(n,v)/.275,0.,1.);gl_FragColor=vec4(vec3(.22,.62,.72)*f*f*.8,1.);}'});
 const lines=[];
 for(let a=-30;a<=80;a+=5)for(let b=-20;b<110;b+=2)lines.push(at(a,b,.02),at(a,b+2,.02));
 for(let b=-20;b<=110;b+=5)for(let a=-30;a<80;a+=2)lines.push(at(a,b,.02),at(a+2,b,.02));
 add(new T.LineSegments(new T.BufferGeometry().setFromPoints(lines),new T.LineBasicMaterial({color:ICE,transparent:true,opacity:.07})));
 const land=[];for(let a=16.2;a<32.4;a+=.29)for(let b=34;b<56;b+=.29/Math.cos(a*rad))if(inside(b,a))land.push(at(a,b,.05));
 add(new T.Points(new T.BufferGeometry().setFromPoints(land),new T.PointsMaterial({map:tex,color:C(0x7fd0dc),size:.17,toneMapped:false,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending})));
 add(new T.LineLoop(new T.BufferGeometry().setFromPoints(KSA.map(p=>at(p[1],p[0],.05))),new T.LineBasicMaterial({color:ICE,transparent:true,opacity:.45})));
 const spots=CITY.map(c=>at(c[1],c[2],.1)),names=CITY.map((c,i)=>{const e=document.createElement('span');e.className='tag';e.textContent=c[0];m.stage.append(e);
  const s=add(new T.Sprite(glow(0xffffff)));s.position.copy(spots[i]);s.scale.setScalar(.6);return e});
 const heat=new T.Color(),cool=C(ICE),hot=C(EMBER),tubes=[];
 const PATH=ROUTE.map(([a,b])=>{const A=CITY[a],B=CITY[b],len=spots[a].distanceTo(spots[b]);
  const curve=new T.CatmullRomCurve3([...Array(33)].map((_,i)=>at(mix(A[1],B[1],i/32),mix(A[2],B[2],i/32),.1+Math.sin(i/32*Math.PI)*len*.24)));
  const mat=new T.MeshBasicMaterial({toneMapped:false});tubes.push(mat);add(new T.Mesh(new T.TubeGeometry(curve,80,.026,8),mat));return curve.getPoints(199)});
 const jets=ROUTE.flatMap((_,r)=>[0,1].map(back=>{const s=add(new T.Sprite(glow(0xffffff)));s.scale.setScalar(.42);return{s,r,back,v:.7/(PATH[r][0].distanceTo(PATH[r][199])+3)}}));
 const COUNT=1500,pos=new Float32Array(COUNT*3),col=new Float32Array(COUNT*3),rnd=()=>(Math.random()+Math.random()-1);
 const lens=PATH.map(p=>p[0].distanceTo(p[199])),sum=lens.reduce((a,b)=>a+b);
 const S=[...Array(COUNT)].map(()=>{let k=Math.random()*sum,r=0;while((k-=lens[r])>0&&r<4)r++;return{r,k:Math.floor(Math.random()*200),a:Math.random(),v:.1+Math.random()*.16,x:rnd()*.3,z:rnd()*.3}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));
 const specks=add(new T.Points(g,new T.PointsMaterial({map:tex,size:.24,toneMapped:false,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending})));specks.frustumCulled=false;
};

const works=()=>{
 const canvas=$('line'),LEAD=9,PACK=35,Y=1.02;
 /* path: along the back row, round the end, back along the front row */
 const path=d=>d<16?[d-8,-3,0]:d<22?[8,d-19,1]:[30-d,3,2];
 const HOME={t:V(.2,.4,-1.2),az:.12,el:.55,r:29},VIEW=[[12,-.35],[14,-.35],[12,.4],[12,.4],[11,.75],[12,.4],[21,.2],[19,.3]];
 const SPOT=[V(-6.6,1.2,-3),V(2.6,1.4,-6.6),V(4,1.3,3),V(-.5,1.3,3),V(-2.3,.9,5.6),V(-5,1.3,3),V(1.5,1,-4.6),V(-1,1,3)];
 const eye={t:HOME.t.clone(),az:HOME.az+.5,el:.75,r:38},aim={t:HOME.t.clone(),az:HOME.az,el:HOME.el,r:HOME.r};
 const TOP=[3.5,4.9,3.5,3.5,2.1,3.5];let touched=false,zoom=1,machine=0,pair=0;
 const m=mount(canvas,34,(m,dt,t)=>{
  const wide=m.w>820,k=1-Math.exp(-dt*4.5),slim=wide?clamp(1.8/m.cam.aspect,1,1.5):clamp(1.15/m.cam.aspect,1,2.1);
  if(!touched&&!calm&&state.stop<0)aim.az=HOME.az+(wide?0:.5)+Math.sin(t*.22)*.22;
  eye.t.lerp(aim.t,k);eye.az+=(aim.az-eye.az)*k;eye.el+=(aim.el-eye.el)*k;eye.r+=(aim.r*zoom*slim-eye.r)*k;
  m.cam.position.set(eye.t.x+Math.sin(eye.az)*Math.cos(eye.el)*eye.r,eye.t.y+Math.sin(eye.el)*eye.r,eye.t.z+Math.cos(eye.az)*Math.cos(eye.el)*eye.r);m.cam.lookAt(eye.t);
  m.cam.setViewOffset(m.w,m.h,wide?m.w*.07:0,wide?m.h*.015:m.h*.2,m.w,m.h);
  m.scene.fog.near=eye.r*1.05;m.scene.fog.far=eye.r*2.3;
  move(t,dt);tags.forEach((e,i)=>pin(m,e,SPOT[i].clone().setY(TOP[i])))});
 const {scene,gl}=m;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.toneMappingExposure=1.1;scene.background=new T.Color(0x071116);
 scene.fog=new T.Fog(0x071116,20,60);
 {const s=new T.Scene();s.background=new T.Color(0x0a1519);const lamp=(c,k,w,h,x,y,z)=>{const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));p.position.set(x,y,z);p.lookAt(0,0,0);s.add(p)};
  lamp(0xffffff,3.4,7,3,0,9,1);lamp(0xbfeef5,3,1.6,9,-10,3,3);lamp(0xffb08e,2.4,1.6,7,10,2,-4);lamp(0x9fe3ec,2.2,12,1,0,3,-10);
  scene.environment=new T.PMREMGenerator(gl).fromScene(s,.03).texture}
 const sun=new T.DirectionalLight(0xe6f7fa,1.25);sun.position.set(-7,15,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-19,right:19,top:16,bottom:-14,far:50});scene.add(sun);
 const std=(color,metalness,roughness,o={})=>new T.MeshStandardMaterial({color:C(color),metalness,roughness,...o});
 const steel=std(0xb4c0c5,.9,.3),graph=std(0x2a343a,.7,.38),body=std(0x43535c,.7,.28),white=std(0xf0f5f6,0,.5,{envMapIntensity:.7}),foil=std(0xbfeaf0,.1,.2,{transparent:true,opacity:.82}),iceM=std(ICE,.1,.3,{emissive:C(ICE),emissiveIntensity:.6}),lampM=std(EMBER,.1,.3,{emissive:C(EMBER),emissiveIntensity:1.3});
 const glass=new T.MeshPhysicalMaterial({color:0xc8f2f7,metalness:0,roughness:.04,transparent:true,opacity:.17,envMapIntensity:1.8,clearcoat:1,side:T.DoubleSide,depthWrite:false});
 const put=(geo,mat,x,y,z,p=scene)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=mat!==glass&&mat!==foil;o.receiveShadow=mat!==glass;p.add(o);return o};
 const slab=(w,h,d,r=.06)=>{const s=new T.Shape(),a=w/2-2*r,b=d/2-2*r,H=Math.PI/2;s.absarc(a,b,r,0,H);s.absarc(-a,b,r,H,2*H);s.absarc(-a,-b,r,2*H,3*H);s.absarc(a,-b,r,3*H,4*H);const g=new T.ExtrudeGeometry(s,{depth:h-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3,curveSegments:5});g.rotateX(-H);g.translate(0,r,0);return g};
 const box=(w,h,d,mat,x,y,z,p,r)=>put(slab(w,h,d,r),mat,x,y,z,p);
 const can=(r,h,mat,x,y,z,p,ax,r2=r)=>{const g=new T.CylinderGeometry(r2,r,h,40);if(ax==='x')g.rotateZ(Math.PI/2);if(ax==='z')g.rotateX(Math.PI/2);return put(g,mat,x,y,z,p)};

 const ground=new T.Mesh(new T.CircleGeometry(90,64),std(0x1a252a,.25,.55,{envMapIntensity:.35}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 const grid=new T.GridHelper(120,60,ICE,ICE);grid.material.transparent=true;grid.material.opacity=.055;grid.position.y=.01;scene.add(grid);

 /* the hall around both lines: back and side walls only, so the camera always sees in */
 {const X0=-17,X1=17,Z0=-12,Z1=9,H=7.2,g=new T.Group();scene.add(g);
  const wall=new T.MeshBasicMaterial({color:C(0x16323b),transparent:true,opacity:.35,depthWrite:false,side:T.DoubleSide});
  const w=new T.Mesh(new T.PlaneGeometry(X1-X0,H),wall);w.position.set(0,H/2,Z0);g.add(w);
  const post=new T.CylinderGeometry(.13,.13,H,10),pts=[];
  for(let x=X0;x<=X1+.1;x+=6.8)put(post,graph,x,H/2,Z0,g);
  for(let x=X0;x<=X1;x+=1.7)pts.push(V(x,1.2,Z0+.02),V(x,H-.6,Z0+.02));
  [1.2,3.8,H-.6].forEach(y=>pts.push(V(X0,y,Z0+.02),V(X1,y,Z0+.02)));
  g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:ICE,transparent:true,opacity:.16})));
  const lane=new T.MeshBasicMaterial({color:C(ICE),transparent:true,opacity:.22,toneMapped:false});
  [[34,.08,0,Z1],[34,.08,0,Z0+.6]].forEach(([w,d,x,z])=>{const p=new T.Mesh(new T.PlaneGeometry(w,d),lane);p.rotation.x=-Math.PI/2;p.position.set(x,.02,z);g.add(p)});
  [X0,X1].forEach(x=>{const p=new T.Mesh(new T.PlaneGeometry(.08,Z1-Z0-.6),lane);p.rotation.x=-Math.PI/2;p.position.set(x,.02,(Z0+.6+Z1)/2);g.add(p)})}

 /* conveyors */
 const strip=document.createElement('canvas');strip.width=64;strip.height=8;{const g=strip.getContext('2d');g.fillStyle='#16242a';g.fillRect(0,0,64,8);g.fillStyle='#38515b';g.fillRect(0,0,5,8)}
 const belts=[];
 const belt=(len,x,z,turn,to=scene)=>{const p=new T.Group();p.position.set(x,0,z);p.rotation.y=turn;to.add(p);
  box(len,.24,1.75,graph,0,.7,0,p,.05);[-.86,.86].forEach(s=>box(len,.2,.09,steel,0,.86,s,p,.02));
  const tx=new T.CanvasTexture(strip);tx.wrapS=T.RepeatWrapping;tx.repeat.set(len/.7,1);tx.encoding=T.sRGBEncoding;belts.push(tx);
  const top=new T.Mesh(new T.PlaneGeometry(len,1.56),std(0xffffff,.1,.7,{map:tx}));top.rotation.x=-Math.PI/2;top.position.y=.955;top.receiveShadow=true;p.add(top);
  for(let i=-len/2+.5;i<=len/2-.4;i+=2.4)[-.7,.7].forEach(s=>can(.05,.7,steel,i,.35,s,p))};
 belt(17.8,.05,-3,0);belt(4.3,8,0,-Math.PI/2);belt(17.4,.2,3,Math.PI);belt(2.1,-2.2,-4.95,Math.PI/2);belt(3.4,-2.2+.75,-6.4,0);belt(8.4,10.6,-7.1,0);

 /* stations */
 const G=STOPS.slice(0,6).map(()=>{const g=new T.Group();scene.add(g);return g});
 const reel=(p,x,y,z,ax='z',r=.62,w=1.15)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);can(r,w,white,0,0,0,g,ax);can(r*.3,w+.12,iceM,0,0,0,g,ax);return g};
 box(3.4,.75,2.2,graph,-9.2,0,-3,G[0]);const barrel=can(.42,3.6,steel,-8.9,1.35,-3,G[0],'x');[-1.2,-.5,.2,.9].forEach(i=>can(.5,.16,iceM,-8.9+i,1.35,-3,G[0],'x'));
 can(.2,1,glass,-10,2.45,-3,G[0],null,.75);can(.15,.62,white,-10,2.3,-3,G[0],null,.5);box(1.5,1.7,2.3,body,-6.7,.75,-3,G[0]);box(1.3,.9,2.1,glass,-6.7,2.45,-3,G[0]);const winder=reel(G[0],-6.7,2.75,-3,'z',.42,1.6);
 [-1.9,0,1.9].forEach(i=>{box(1.5,.12,1.5,graph,2.6+i,1.15,-7.4,G[1],.03);reel(G[1],2.6+i,1.9,-7.4)});[-2.9,-.95,.95,2.9].forEach(i=>[-.7,.7].forEach(s=>can(.06,3.1,steel,2.6+i,1.55,-7.4+s,G[1])));box(6.1,.14,1.7,body,2.6,3.05,-7.4,G[1],.04);
 /* warehouse shell, its feed belt and the belt out: a third of the rolls take this path */
 {const W=7.4,D=4.4,x=2.6,z=-7.1,eave=3.4,top=4.6,bar=(a,b,mat=steel,r=.045)=>{const d=b.clone().sub(a),o=put(new T.CylinderGeometry(r,r,d.length(),8),mat,0,0,0,G[1]);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o};
  [-1,1].forEach(s=>{const X=x+s*W/2;[-1,1].forEach(k=>{bar(V(X,0,z+k*D/2),V(X,eave,z+k*D/2));bar(V(X,eave,z+k*D/2),V(X,top,z))})});
  [-1,1].forEach(k=>bar(V(x-W/2,eave,z+k*D/2),V(x+W/2,eave,z+k*D/2)));bar(V(x-W/2,top,z),V(x+W/2,top,z),iceM,.03);
  [-1,1].forEach(k=>{const p=new T.Mesh(new T.PlaneGeometry(W,Math.hypot(D/2,top-eave)),glass);p.position.set(x,(top+eave)/2,z+k*D/4);p.rotation.x=-Math.PI/2+k*Math.atan2(top-eave,D/2);G[1].add(p)});
  const back=new T.Mesh(new T.PlaneGeometry(W,eave),glass);back.position.set(x,eave/2,z-D/2);G[1].add(back)}
 const stamp=(x,z,to)=>{const p=new T.Group(),ram=new T.Group();p.position.set(x,0,z);to.add(p);p.add(ram);
  [-1.15,1.15].forEach(i=>[-1.1,1.1].forEach(s=>can(.11,3,steel,i,1.5,s,p)));box(2.9,.55,2.8,body,0,2.75,0,p);box(1.9,.32,1.7,steel,0,0,0,ram);can(.22,1.2,steel,0,.85,0,ram);
  [-1.42,1.42].forEach(s=>{box(2.5,.08,.1,iceM,0,3.02,s,p,.02);box(2.5,1.5,.05,glass,0,1.15,s,p,.012)});return ram};
 /* the second press stands beside the first on its own loop of belt */
 const twin=new T.Group();G[2].add(twin);const rams=[stamp(4,3,G[2]),stamp(4,6.3,twin)];belt(7.9,4.5,6.3,Math.PI,twin);belt(1.5,8,4.65,-Math.PI/2,twin);belt(1.5,1,4.65,Math.PI/2,twin);
 /* orange ring on the floor: the station that limits the line */
 const flat=(geo,o)=>{const p=new T.Mesh(geo,new T.MeshBasicMaterial({color:C(EMBER),transparent:true,opacity:o,toneMapped:false,depthWrite:false}));p.rotation.x=-Math.PI/2;return p};
 const ring=new T.Group(),rim=flat(new T.RingGeometry(2.3,2.44,72),.95),pool=flat(new T.CircleGeometry(2.3,64),.13);ring.add(rim,pool);ring.position.set(-5,.03,3);scene.add(ring);
 [-.85,.85].forEach(i=>[-1.1,1.1].forEach(s=>box(.18,2.1,.18,steel,-.5+i,0,3+s,G[3],.03)));box(2.1,.7,2.6,body,-.5,2.05,3,G[3]);const knife=new T.Group();G[3].add(knife);[-.5,0,.5].forEach(i=>box(.05,.6,1.6,steel,-.5+i,0,3,knife,.012));box(1.4,.12,1.7,iceM,-.5,.6,3,knife,.03);[-1.32,1.32].forEach(s=>box(1.9,1.2,.05,glass,-.5,.95,3+s,G[3],.012));
 [-.75,.75].forEach(s=>{box(.14,1.5,.5,steel,-2.3+s,0,5.6,G[4],.03);can(.05,.3,steel,-2.3+s,1.35,5.6,G[4],'x')});const waste=reel(G[4],-2.3,1.25,5.6,'x',.5,1.2);box(1.9,.1,1.1,graph,-2.3,0,5.6,G[4],.03);
 {const w=new T.Mesh(new T.PlaneGeometry(1,1.75),std(0xf0f5f6,0,.5,{transparent:true,opacity:.75,side:T.DoubleSide}));w.position.set(-2.3,1.28,4.7);w.rotation.x=-Math.PI/2+.28;G[4].add(w)}
 const hand=new T.Group(),robot=new T.Group();G[5].add(hand,robot);
 const arms=[];[[-5.6,4.75,Math.PI],[-4.3,1.25,0]].forEach(([x,z,r])=>{const w=new T.Group();w.position.set(x,0,z);w.rotation.y=r;hand.add(w);
  [-.14,.14].forEach(s=>can(.1,.85,graph,s,.42,0,w));can(.24,.75,body,0,1.2,0,w,null,.28);put(new T.SphereGeometry(.28,24,16),body,0,1.57,0,w);put(new T.SphereGeometry(.2,28,20),white,0,2,0,w);put(new T.SphereGeometry(.225,28,12,0,7,0,1.45),iceM,0,2.03,0,w);
  [-.3,.3].forEach(s=>{const a=new T.Group();a.position.set(s,1.5,0);w.add(a);const l=can(.075,.8,body,0,0,.36,a,'z');l.castShadow=true;arms.push(a)})});
 [-6.1,-3.9].forEach(x=>can(.05,2.7,steel,x,1.35,1.75,hand));box(2.6,.1,.3,lampM,-5,2.7,1.75,hand,.03);
 box(3,.5,2.5,body,-5,2.05,3,robot);box(3,1.1,.06,glass,-5,.98,4.2,robot,.012);box(3,1.1,.06,glass,-5,.98,1.8,robot,.012);const film=reel(robot,-4.3,3.15,3,'z',.5,1.5);const jaw=new T.Group();jaw.position.set(-5.9,1.95,3);robot.add(jaw);[0,1,2].forEach(i=>{const b=box(.12,.42,1.5,steel,0,0,0,jaw,.02);b.rotation.z=i*2.094;b.geometry.translate(0,.12,0)});box(2.6,.08,.1,iceM,-5,2.3,4.27,robot,.02);box(2.6,.08,.1,iceM,-5,2.3,1.73,robot,.02);[-6.3,-3.7].forEach(x=>[1.85,4.15].forEach(z=>box(.16,2.1,.16,steel,x,0,z,robot,.03)));
 const bay=i=>[-10.6-(i%3)*2.1,.22,-.1+Math.floor(i/3)*1.95];
 for(let i=0;i<12;i++){const[x,,z]=bay(i);box(1.8,.16,1.65,graph,x,.03,z,scene,.03)}

 /* one batch: roll, sheets, plates, then packages */
 const batch=()=>{const g=new T.Group(),f=[0,1,2,3].map(()=>{const p=new T.Group();g.add(p);return p});scene.add(g);
  reel(f[0],0,.62,0);
  for(let i=0;i<5;i++)box(1.35,.07,1.25,white,0,i*.09,0,f[1],.015);
  for(let i=0;i<6;i++){const x=(i%3-1)*.46,z=(i>2?.3:-.3);can(.2,.42,white,x,.21,z,f[2])}
  for(let i=0;i<12;i++){const x=(i%3-1)*.47,z=(i%6>2?.33:-.33);box(.42,.36,.58,i%2?foil:white,x,i>5?.38:0,z,f[3],.04)}
  return{g,f}};
 const B=[...Array(16)].map(batch);
 const loop=s=>{const d=(s-22)/7*13.6;return d<3.3?[8,3+d,1]:d<10.3?[8-(d-3.3),6.3,2]:[1,6.3-(d-10.3),1]};
 const side=[...Array(5)].map(()=>{const g=new T.Group();scene.add(g);reel(g,0,.62,0);return g});let sideAt=0;
 const sidePath=d=>d<4?[-7+d*1.2,-3,0]:d<7.4?[-2.2,-3-(d-4),1]:d<10.4?[-2.2+(d-7.4)*.75,-6.4,0]:null;
 const move=(t,dt)=>{
  const d=DAY[state.mode],h=state.h,run=state.play?state.speed:0,clock=h+state.hold;
  let atPack=false;
  B.forEach((b,i)=>{const a=(i+1)*24/d.e,fin=(i+1)*24/d.x,left=a-h;let look=0,x,y=Y-.05,z,r=0;b.g.visible=left<LEAD&&i<d.e+4;if(!b.g.visible)return;
   if(left>0){const s=mix(PACK,2.2,left/LEAD),side2=state.mode>1&&i%2&&s>22&&s<29,p=side2?loop(s):path(s);[x,z]=p;r=p[2]===1?Math.PI/2:0;look=s<26?0:s<30.5?1:2;if(s>16&&s<16.8)r=(s-16)/.8*Math.PI/2;if(s>21.2&&s<22)r=(22-s)/.8*Math.PI/2}
   else if(clock<fin||i>=d.x){x=-5;z=3;look=2;atPack=true}
   else{const u=clamp((clock-fin)/2,0,1),n=bay(i);look=3;if(u<.45){x=mix(-5,-8.6,u/.45);z=3}else{const v=(u-.45)/.55,w=v*v*(3-2*v);x=mix(-8.6,n[0],w);z=mix(3,n[2],w);y=mix(Y,n[1],w)+Math.sin(v*Math.PI)*1.1}}
   b.g.position.set(x,y,z);b.g.rotation.y=-r;b.f.forEach((p,j)=>p.visible=j===look)});
  const want=Math.min(1,state.mode),two=state.mode>1?1:0,ek=calm?1:Math.min(1,dt*6);machine+=(want-machine)*ek;pair+=(two-pair)*ek;
  twin.visible=pair>.02;twin.scale.y=Math.max(.001,pair);twin.position.y=pair>.02?0:-60;
  const lim=SPOT[d.limit];ring.position.x+=(lim.x-ring.position.x)*ek*.6;ring.position.z+=(lim.z-ring.position.z)*ek*.6;rim.material.opacity=.7+Math.sin(t*3)*.25;
  hand.visible=machine<.98;robot.visible=machine>.02;hand.scale.setScalar(Math.max(.001,1-machine));robot.scale.setScalar(Math.max(.001,machine));
  hand.position.set(-5*machine,0,3*machine);robot.position.set(-5*(1-machine),0,3*(1-machine));
  lampM.emissiveIntensity=atPack?1.1+Math.sin(t*5)*.5:.25;
  sideAt=(sideAt+dt*run*(h<24?.9:0))%24;
  side.forEach((g,i)=>{const d=(sideAt+i*4.8)%24;let p=null;if(d>=4.4&&d<10.4)p=sidePath(d);else if(d>=14)p=[6.9+(d-14)*.74,-7.1,0];g.visible=!!p;if(p){g.position.set(p[0],Y-.05,p[1]);g.rotation.y=p[2]?Math.PI/2:0}});
  waste.rotation.x+=dt*run*(h<24?1.6:0);
  belts.forEach(b=>b.offset.x-=dt*run*(h<24?.75:.1));
  const c=h*5+state.hold*5;rams.forEach((r,i)=>r.position.y=1.62+Math.abs(Math.sin(c*.55+i*1.57))*.42);knife.position.y=1.55+Math.abs(Math.sin(c*.9+1))*.34;
  winder.rotation.z-=dt*run*1.4;film.rotation.z-=dt*run*2;jaw.rotation.z-=dt*run*5;
  arms.forEach((a,i)=>a.rotation.x=.45+(atPack&&run?Math.sin(t*5*Math.min(run,1.5)+i*1.7)*.28:0))};

 /* mouse, touch and keys */
 const tags=STOPS.slice(0,6).map((s,i)=>{const e=document.createElement('button');e.className='tag';e.textContent=s.n;e.tabIndex=-1;e.addEventListener('click',()=>goTo(i));m.stage.append(e);return e});
 const flag=()=>tags.forEach((e,i)=>e.classList.toggle('limit',i===DAY[state.mode].limit));addEventListener('mode',flag);flag();
 const ray=new T.Raycaster(),hits=(e)=>{const b=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),m.cam);const h=ray.intersectObjects(G,true)[0];if(!h)return -1;let o=h.object;while(o&&!G.includes(o))o=o.parent;return G.indexOf(o)};
 let grab=null;
 canvas.addEventListener('pointerdown',e=>{grab={x:e.clientX,y:e.clientY,n:0};canvas.setPointerCapture(e.pointerId);canvas.classList.add('drag')});
 canvas.addEventListener('pointermove',e=>{if(!grab){if(e.pointerType==='mouse')canvas.classList.toggle('hit',hits(e)>=0);return}
  const dx=e.clientX-grab.x,dy=e.clientY-grab.y;grab.x=e.clientX;grab.y=e.clientY;grab.n+=Math.abs(dx)+Math.abs(dy);if(grab.n<5)return;touched=true;aim.az-=dx*.006;aim.el=clamp(aim.el+dy*.005,.12,1.35)});
 const drop=e=>{if(grab&&grab.n<5&&e.type==='pointerup'){const k=hits(e);if(k>=0)goTo(k)}grab=null;canvas.classList.remove('drag')};
 canvas.addEventListener('pointerup',drop);canvas.addEventListener('pointercancel',drop);
 canvas.addEventListener('keydown',e=>{const k={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(!k)return;e.preventDefault();touched=true;aim.az+=k[0];aim.el=clamp(aim.el+k[1],.12,1.35)});
 $('near').addEventListener('click',()=>zoom=clamp(zoom*.82,.45,1.6));$('far').addEventListener('click',()=>zoom=clamp(zoom*1.22,.45,1.6));
 addEventListener('stop',()=>{const s=SPOT[state.stop];zoom=1;tags.forEach((e,i)=>e.setAttribute('aria-pressed',i===state.stop));
  if(s){aim.t.copy(s);[aim.r,aim.az]=VIEW[state.stop];aim.el=state.stop>5?.55:.42}else{aim.t.copy(HOME.t);aim.r=HOME.r;aim.el=HOME.el;aim.az=HOME.az;touched=false}});
};

const start=(f,id)=>{try{if(!T)throw Error('3D library did not load');f()}catch(e){console.error(e);$(id).parentElement.classList.add(id==='line'?'flat':'plain')}};
start(sky,'sky');start(works,'line');
}
