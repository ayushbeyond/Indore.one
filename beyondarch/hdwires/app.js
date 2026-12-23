{
const $=i=>document.getElementById(i),V3=THREE.Vector3,ft=i=>{let n=Math.round(i);return Math.floor(n/12)+"'-"+n%12+'"'};
const view=$('view'),R3=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:false});view.append(R3.domElement);
R3.outputEncoding=THREE.sRGBEncoding;R3.toneMapping=THREE.ACESFilmicToneMapping;R3.toneMappingExposure=1.02;R3.shadowMap.enabled=true;R3.shadowMap.type=THREE.PCFSoftShadowMap;R3.shadowMap.autoUpdate=false;R3.localClippingEnabled=true;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,20,9000);
const cut=new THREE.Plane(new V3(0,-1,0),54);

/* textures drawn in code */
const tex=(w,h,f,r=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r,r);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t};
let sd=3;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
const grain=(base,dk,planks)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);const n=planks||1,pw=w/n;for(let p=0;p<n;p++){if(planks){g.fillStyle=`rgba(${dk},${rn()*.16})`;g.fillRect(p*pw,0,pw,h)}for(let i=0;i<70/n+14;i++){g.strokeStyle=`rgba(${dk},${.05+rn()*.12})`;g.lineWidth=.6+rn()*1.6;const x=p*pw+rn()*pw;g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}if(planks){g.fillStyle=`rgba(${dk},.5)`;g.fillRect(p*pw,0,1.5,h);g.fillRect(p*pw,rn()*h,pw,1.5)}}};
const speck=(base,a,n)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=`rgba(${rn()>.5?'255,255,255':'0,0,0'},${rn()*a})`;g.fillRect(rn()*w,rn()*h,2,2)}};
const tiles=(base,line,n)=>(g,w,h)=>{speck(base,.05,3000)(g,w,h);for(let i=0;i<9;i++){g.strokeStyle='rgba(120,110,100,.10)';g.lineWidth=1+rn()*3;g.beginPath();let x=rn()*w,y=0;g.moveTo(x,y);while(y<h){x+=(rn()-.5)*70;y+=40;g.lineTo(x,y)}g.stroke()}g.fillStyle=line;for(let i=0;i<n;i++){g.fillRect(i*w/n,0,1.5,h);g.fillRect(0,i*h/n,w,1.5)}};
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:0,envMapIntensity:.55,...o});
const lin=m=>{m.color.convertSRGBToLinear();m.emissive&&m.emissive.convertSRGBToLinear();return m}; // r128 treats hex colours as linear
const mats={skirt:M('#5b5550'),wall:M('#ebe7e1'),col:M('#d5d0c8',{map:tex(256,256,speck('#fff',.12,5000))}),part:M('#e2dbd0'),oak:M('#fff',{map:tex(512,512,grain('#d0ab7d','110,70,35')),roughness:.6}),walnut:M('#fff',{map:tex(512,512,grain('#8a5c3b','40,20,8')),roughness:.55}),
fluted:M('#a5512a',{roughness:.45,metalness:.25}),metal:M('#35322f',{roughness:.4,metalness:.5}),steel:M('#c3c6c8',{roughness:.3,metalness:.8,envMapIntensity:1}),copper:M('#c4703c',{roughness:.3,metalness:.8,envMapIntensity:1}),brass:M('#cf9d4c',{roughness:.3,metalness:.75,envMapIntensity:1}),
white:M('#f7f5f1',{roughness:.5}),dark:M('#33302e',{roughness:.6}),screen:M('#17232b',{roughness:.2,emissive:'#28424f',emissiveIntensity:.5}),fabric:M('#35606b',{roughness:.95}),screenp:M('#8aa3a5',{roughness:.95}),sofa:M('#41616a',{roughness:.95}),leather:M('#b06c3f',{roughness:.6}),
marble:M('#fff',{map:tex(512,512,tiles('#f3f0eb','rgba(0,0,0,0)',1)),roughness:.3}),stone:M('#c9c4bc'),slab:M('#a9a39b'),ceramic:M('#fdfdfd',{roughness:.2}),shade:M('#c9cfd2',{roughness:.2}),mirror:M('#dfe8ea',{roughness:.05,metalness:.9,envMapIntensity:1.3}),
leaf:M('#4b7d3f',{side:2}),leaf2:M('#7a9f45',{side:2}),pot:M('#e6e1d9'),soil:M('#4a3a2e'),pebble:M('#b9b3aa'),rug:M('#d9d2c6',{roughness:1}),book1:M('#a34f1f'),book2:M('#35606b'),jali:M('#e9d3ae',{emissive:'#7a4a18',emissiveIntensity:.35}),glow:M('#ffe2a8',{emissive:'#ffc766',emissiveIntensity:.9}),lamp:M('#f2e2c6',{emissive:'#ffcf87',emissiveIntensity:.5}),
fcarpet:M('#fff',{map:tex(512,512,(g,w,h)=>{speck('#8e9294',.16,26000)(g,w,h);g.fillStyle='rgba(0,0,0,.07)';for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)g.fillRect(i*w/4,j*h/4,w/4,h/4)}),roughness:1}),fstone:M('#fff',{map:tex(1024,1024,tiles('#e4dfd7','rgba(120,110,100,.5)',4)),roughness:.35}),foak:M('#fff',{map:tex(1024,1024,grain('#cfae84','110,72,38',12)),roughness:.55}),ftile:M('#fff',{map:tex(512,512,tiles('#cfd3d2','rgba(90,95,95,.5)',8)),roughness:.4}),
ceil:M('#e4e1dc',{emissive:'#e4e1dc',emissiveIntensity:.22}),light:new THREE.MeshBasicMaterial({color:'#fff8ea'}),
glass:M('#bfdfe6',{transparent:true,opacity:.2,roughness:.05,metalness:.1,envMapIntensity:1.2,depthWrite:false,side:2})};
Object.values(mats).forEach(m=>{lin(m);m.clippingPlanes=[];m.clipShadows=true});
const capCol={wall:'#4a4440',col:'#8d857b',part:'#6d5a48',oak:'#a07b50',walnut:'#59381f',dark:'#33302e'};
const NOSH=new Set(['glass','ceil','light','fcarpet','fstone','foak','ftile','slab','rug','glow']);
const toGeo=g=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));b.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));return b};
for(const k in geo){const m=mats[k];if(!m){console.error('no material',k);continue}if(!k.startsWith('f')||k=='fabric'||k=='fluted')m.clippingPlanes=k=='slab'||k=='ceil'||k=='light'?[]:[cut];
  const me=new THREE.Mesh(toGeo(geo[k]),m);me.name=k;me.castShadow=!NOSH.has(k);me.receiveShadow=k!='glass'&&k!='ceil';if(k=='glass')me.renderOrder=3;scene.add(me);
  if(capCol[k]){const c=new THREE.Mesh(me.geometry,lin(new THREE.MeshBasicMaterial({color:capCol[k],side:THREE.BackSide,clippingPlanes:[cut],toneMapped:false})));c.name='cap';scene.add(c)}}

/* chairs: built once, instanced */
const take=f=>{const keep={};for(const k in geo){keep[k]=geo[k];delete geo[k]}const s=solids.length;f();const o={...geo};for(const k in geo)delete geo[k];Object.assign(geo,keep);solids.length=s;return o};
const inst=(parts,list)=>{const o=new THREE.Object3D();for(const k in parts){const m=mats[k].clone();m.clippingPlanes=[];const im=new THREE.InstancedMesh(toGeo(parts[k]),m,list.length);list.forEach(([x,z,a],i)=>{o.position.set(x,0,z);o.rotation.set(0,a*Math.PI/180,0);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;scene.add(im)}};
inst(take(()=>{for(let i=0;i<5;i++){const t=i/5*6.283+.3;beam('metal',[0,3.4,0],[11*Math.cos(t),2.2,11*Math.sin(t)],1.5);cyl('dark',11*Math.cos(t),11*Math.sin(t),1.3,0,2.4,NS)}
  cyl('metal',0,0,1.2,3,15,NS);rbox('fabric',-9.6,-9.5,9.6,8.5,4,15.5,19,{bev:1.4});
  for(let i=0;i<9;i++){const y=22+i*2.1;prism('fabric',round(-8.8+i*.13,8.6+i*.24,8.8-i*.13,10.8+i*.24,1),y,y+2.15,NS)}beam('metal',[0,15.5,7],[0,17,11.6],1.4);beam('metal',[0,16.5,11.4],[0,28,12],1.4);
  [-1,1].forEach(s=>{beam('dark',[s*10.4,16,2],[s*10.8,25,2],1.2);rbox('dark',s*10.8-1.4,-6,s*10.8+1.4,6,1.2,25,26.2,NS)})}),swivel);
inst(take(()=>{rbox('leather',-8.8,-10,8.8,8,[2,2,7,7],14,18,{bev:1.2});const o=[],n=[];for(let j=0;j<=16;j++){const t=j/16*Math.PI;o.push([11*Math.cos(t),1+10.5*Math.sin(t)]);n.unshift([9*Math.cos(t),1+8.5*Math.sin(t)])}
  prism('leather',[[11,-8],...o,[-11,-8],[-9,-8],...n,[9,-8]],14,28.5,NS);[[-8,-8],[8,-8],[-7,8],[7,8]].forEach(([x,z])=>beam('dark',[x*.8,14,z*.8],[x,0,z],1.1))}),tub);
[...swivel,...tub].forEach(([x,z])=>solids.push([x-6,z-6,x+6,z+6]));

/* light */
let side;const hemi=new THREE.HemisphereLight('#ffffff','#cdbfb0',.72),sun=new THREE.DirectionalLight('#fff1dc',1.55),fill=new THREE.DirectionalLight('#dfe9ff',.25);
sun.position.set(60,1250,1260);sun.target.position.set(560,0,400);side=new THREE.DirectionalLight('#fff4e4',0);side.position.set(-900,260,300);scene.add(side);fill.position.set(1400,700,-600);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);if(R3.capabilities.maxTextureSize<8192)sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-800,right:800,top:560,bottom:-560,near:200,far:2800});sun.shadow.bias=-.0006;sun.shadow.normalBias=1.2;sun.shadow.radius=3;scene.add(hemi,sun,sun.target,fill);
{const p=new THREE.PMREMGenerator(R3),e=new THREE.Scene(),b=(c,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);e.add(m)};
e.add(new THREE.Mesh(new THREE.SphereGeometry(50,16,8),new THREE.MeshBasicMaterial({color:'#b9b4ad',side:THREE.BackSide})));b('#fff',0,30,0,40,1,40);b('#fff',-35,8,0,1,20,30);b('#7f7770',0,-20,0,90,1,90);scene.environment=p.fromScene(e,.04).texture}

/* controls */
const ctl=new THREE.OrbitControls(cam,R3.domElement);Object.assign(ctl,{enableDamping:true,dampingFactor:.12,screenSpacePanning:false,minDistance:160,maxDistance:7000,maxPolarAngle:1.45,zoomSpeed:.9});
let mode='orbit',dirty=1,fly=null,labels=true,measuring=false,pts=[],sel=-1,yaw=0,pitch=0,W=1,HH=1;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const poke=()=>dirty=Math.max(dirty,2);ctl.addEventListener('change',poke);
function size(){W=innerWidth;HH=innerHeight;R3.setPixelRatio(Math.min(devicePixelRatio||1,2));R3.setSize(W,HH);cam.aspect=W/HH;cam.updateProjectionMatrix();poke()}
const FULL=[-46,0,1214,826];
function pose(r,az,pol,top=.1,bot=.1){ // frame a plan rectangle inside the free part of the screen
  const t=new V3((r[0]+r[2])/2,20,(r[1]+r[3])/2),d=new V3(Math.sin(pol)*Math.sin(az),Math.cos(pol),Math.sin(pol)*Math.cos(az)),c=cam.clone();c.fov=32;c.updateProjectionMatrix();let D=1500;const f=Math.tan(16*Math.PI/180),hi=1-top*2,lo=-1+bot*2;
  for(let n=0;n<14;n++){c.position.copy(t).addScaledVector(d,D);c.lookAt(t);c.updateMatrixWorld();const b=new THREE.Box2();for(const x of[r[0],r[2]])for(const z of[r[1],r[3]])for(const y of[0,50]){const p=new V3(x,y,z).project(c);b.expandByPoint(new THREE.Vector2(p.x,p.y))}
    const ex=new V3().setFromMatrixColumn(c.matrixWorld,0),up=new V3().setFromMatrixColumn(c.matrixWorld,1),s=Math.max((b.max.x-b.min.x)/1.88,(b.max.y-b.min.y)/(hi-lo));
    t.addScaledVector(ex,(b.max.x+b.min.x)/2*f*c.aspect*D).addScaledVector(up,((b.max.y+b.min.y)/2-(hi+lo)/2)*f*D);t.addScaledVector(d,-(t.y-20)/d.y);D=Math.max(260,D*(.3+.7*s))}
  return{p:t.clone().addScaledVector(d,D),t}}
const tall=()=>W<HH*.85;
const home=()=>mode=='plan'?pose(FULL,tall()?Math.PI/2:0,.001,tall()?.15:.09,tall()?.17:.09):pose(FULL,tall()?1.22:.42,tall()?.5:.72,tall()?.15:.09,tall()?.17:.09);
function go(q,now){if(now||still){cam.position.copy(q.p);ctl.target.copy(q.t);ctl.update();fly=null;poke();return}fly={a:cam.position.clone(),b:q.p,c:ctl.target.clone(),d:q.t,s:performance.now()};ctl.enabled=false;poke()}
function setCut(v){cut.constant=v>=120?1e4:v;$('cutv').textContent=ft(v);R3.shadowMap.needsUpdate=true;poke()}
function setMode(m,at){const was=mode;mode=m;['orbit','plan','walk'].forEach(k=>$('v-'+k).setAttribute('aria-pressed',k==m));const w=m=='walk';$('stick').hidden=!w||!matchMedia('(pointer:coarse)').matches;$('cutbox').hidden=w;$('tools').hidden=w;if(w&&measuring)measure(false);
  cam.fov=w?(tall()?78:66):32;cam.near=w?3:20;cam.updateProjectionMatrix();ctl.enabled=!w;ctl.enableRotate=m!='plan';ctl.mouseButtons.LEFT=m=='plan'?THREE.MOUSE.PAN:THREE.MOUSE.ROTATE;ctl.touches.ONE=m=='plan'?THREE.TOUCH.PAN:THREE.TOUCH.ROTATE;
  sun.intensity=w?.5:1.55;hemi.intensity=w?.42:.72;side.intensity=w?.34:0;fill.intensity=w?.12:.25;R3.toneMappingExposure=w?.95:1.02;scene.traverse(o=>{if(o.material)o.material.envMapIntensity=(o.material.metalness>.4||o.material.transparent?1:.55)*(w?.8:1)});document.body.classList.toggle('walk',w);if(w)$('card').hidden=true;scene.traverse(o=>{if(o.name=='cap')o.visible=!w});setCut(w?120:+$('cut').value);
  if(w){fly=null;sel=at??(sel<0?0:sel);stand(ROOMS[sel]);[...$('rooms').children].forEach((b,j)=>b.setAttribute('aria-pressed',j-1==sel));hint(matchMedia('(pointer:coarse)').matches?'Drag to look around. Use the round pad to move.':'Drag to look around. Move with W A S D or the arrow keys.')}
  else{hint();if(sel>=0)pick(sel);else go(home(),was=='walk')}}
function stand(r){const e=r[3];cam.position.set(e[0],63,e[1]);yaw=Math.atan2(-(e[2]-e[0]),-(e[3]-e[1]));pitch=-.13;poke()}
let ht;function hint(t){clearTimeout(ht);$('hint').hidden=!t;$('hint').textContent=t||'';if(t)ht=setTimeout(()=>$('hint').hidden=true,5500)}
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function pick(i){sel=i;[...$('rooms').children].forEach((b,j)=>b.setAttribute('aria-pressed',j-1==i||(i<0&&j==0)));const c=$('card');
  if(i<0){c.hidden=true;return mode=='walk'?setMode('orbit'):go(home())}
  const r=ROOMS[i];if(mode=='walk'){c.hidden=true;stand(r)}else{c.hidden=false;c.innerHTML=`<button class="x" id="cx" aria-label="Close">×</button><h2>${esc(r[0])}</h2><b>${esc(r[1])}</b><p>${esc(r[4])}</p><p><button id="cw" style="background:var(--ink);color:var(--bg2);font-weight:600">Walk inside</button></p>`;$('cx').onclick=()=>pick(-1);$('cw').onclick=()=>setMode('walk',i);
    const q=r[2],m=25;go(mode=='plan'?pose([q[0]-m,q[1]-m,q[2]+m,q[3]+m],tall()?Math.PI/2:0,.001,tall()?.17:.1,tall()?.48:.12):pose([q[0]-m,q[1]-m,q[2]+m,q[3]+m],.42,.62,tall()?.17:.1,tall()?.48:.12))}
  const b=$('rooms').children[i+1];$('rooms').scrollTo({left:b.offsetLeft-W/2+b.offsetWidth/2,behavior:still?'auto':'smooth'})}
$('rooms').innerHTML=['Whole floor',...ROOMS.map(r=>r[0])].map(n=>`<button aria-pressed="false">${esc(n)}</button>`).join('');[...$('rooms').children].forEach((b,i)=>{b.onclick=()=>pick(i-1);b.setAttribute('aria-pressed',i==0)});
$('tbl').tBodies[0].innerHTML=ROOMS.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${ft(r[2][2]-r[2][0])} × ${r[0]=='Work stations'?'open side':ft(r[2][3]-r[2][1])}</td></tr>`).join('');
['orbit','plan','walk'].forEach(m=>$('v-'+m).onclick=()=>setMode(m));$('cut').oninput=e=>setCut(+e.target.value);
$('b-lab').onclick=()=>{labels=!labels;$('b-lab').setAttribute('aria-pressed',labels);poke()};
$('b-inf').onclick=()=>$('info').hidden=false;$('infx').onclick=()=>$('info').hidden=true;
function measure(on){measuring=on;$('b-mea').setAttribute('aria-pressed',on);pts=[];draw();hint(on?'Tap two points on the floor to get the distance.':'')}
$('b-mea').onclick=()=>measure(!measuring);

/* measuring line */
const mg=new THREE.Group();scene.add(mg);const mm=new THREE.MeshBasicMaterial({color:'#c4521a',depthTest:false,transparent:true});
function draw(){mg.clear();const w=cam.position.distanceTo(ctl.target)/420;pts.forEach(p=>{const s=new THREE.Mesh(new THREE.SphereGeometry(w*1.6,14,10),mm);s.position.copy(p);s.renderOrder=9;mg.add(s)});
  if(pts.length==2){const L=pts[0].distanceTo(pts[1]),b=new THREE.Mesh(new THREE.BoxGeometry(w,w,L),mm);b.position.copy(pts[0]).lerp(pts[1],.5);b.lookAt(pts[1]);b.renderOrder=9;mg.add(b)}poke()}
const ray=new THREE.Raycaster(),ground=new THREE.Plane(new V3(0,1,0),0);
function hit(x,y){ray.setFromCamera(new THREE.Vector2(x/W*2-1,1-y/HH*2),cam);return ray.ray.intersectPlane(ground,new V3())}
let dn=null;const el=R3.domElement;
el.addEventListener('pointerdown',e=>{dn={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,id:e.pointerId,n:dn?2:1};if(mode=='walk')el.setPointerCapture(e.pointerId);if(fly&&mode!='walk'){fly=null;ctl.enabled=true}});
el.addEventListener('pointermove',e=>{if(mode=='walk'&&dn&&dn.id==e.pointerId){yaw+=(e.clientX-dn.lx)*.0042;pitch=Math.max(-1.1,Math.min(.9,pitch+(e.clientY-dn.ly)*.0036));dn.lx=e.clientX;dn.ly=e.clientY;poke()}});
el.addEventListener('pointercancel',()=>dn=null);
el.addEventListener('pointerup',e=>{const d=dn;dn=null;if(!d||d.n>1||mode=='walk'||Math.hypot(e.clientX-d.x,e.clientY-d.y)>7)return;const p=hit(e.clientX,e.clientY);if(!p)return;
  if(measuring){if(pts.length==2)pts=[];pts.push(p);return draw()}
  let b=-1,A=1e9;ROOMS.forEach((r,i)=>{const q=r[2],a=(q[2]-q[0])*(q[3]-q[1]);if(p.x>q[0]&&p.x<q[2]&&p.z>q[1]&&p.z<q[3]&&a<A){A=a;b=i}});if(b>=0)pick(b)});
const keys={};addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;keys[e.key.toLowerCase()]=1;if(mode=='walk'&&e.key.startsWith('Arrow'))e.preventDefault();poke()});addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
let sx=0,sy=0;const st=$('stick'),kn=st.firstElementChild,ms=e=>{const r=st.getBoundingClientRect();let x=(e.clientX-r.left-56)/40,y=(e.clientY-r.top-56)/40;const l=Math.max(1,Math.hypot(x,y));sx=x/l;sy=y/l;kn.style.transform=`translate(${sx*32}px,${sy*32}px)`;poke()};
st.addEventListener('pointerdown',e=>{st.setPointerCapture(e.pointerId);ms(e)});st.addEventListener('pointermove',e=>{if(st.hasPointerCapture(e.pointerId))ms(e)});['pointerup','pointercancel'].forEach(t=>st.addEventListener(t,()=>{sx=sy=0;kn.style.transform=''}));
const free=(x,z)=>x>-40&&x<1200&&z>10&&z<800&&!solids.some(s=>x>s[0]-7&&x<s[2]+7&&z>s[1]-7&&z<s[3]+7);

/* labels */
const tg=$('tags'),lab=ROOMS.map(r=>{const d=document.createElement('div');d.innerHTML=esc(r[0].split(',')[0])+`<span>${esc(r[1])}</span>`;tg.append(d);return d}),ml=document.createElement('div');ml.className='m';tg.append(ml);
const ord=ROOMS.map((r,i)=>i).sort((a,b)=>{const f=i=>{const q=ROOMS[i][2];return(q[2]-q[0])*(q[3]-q[1])};return f(b)-f(a)}),sz=[];
function tags(){const on=labels&&mode!='walk',used=[];ord.forEach(i=>{const d=lab[i],q=ROOMS[i][2],p=new V3((q[0]+q[2])/2,40,(q[1]+q[3])/2).project(cam),x=(p.x+1)*W/2,y=(1-p.y)*HH/2;if(!sz[i]&&on){d.style.display='';sz[i]=[d.offsetWidth,d.offsetHeight]}const s=sz[i]||[0,0],b=[x-s[0]/2,y-s[1]/2,x+s[0]/2,y+s[1]/2];
    const ok=on&&p.z<1&&b[0]>2&&b[2]<W-2&&b[1]>(W<=620?118:62)&&b[3]<HH-(W<=620?124:64)&&!(W>620&&b[2]>W-160&&b[1]<296)&&i!=sel&&!used.some(u=>b[0]<u[2]+3&&b[2]>u[0]-3&&b[1]<u[3]+3&&b[3]>u[1]-3);d.style.display=ok?'':'none';if(ok){used.push(b);d.style.transform=`translate(${b[0]}px,${b[1]}px)`}});
  const m=pts.length==2&&mode!='walk';ml.style.display=m?'':'none';if(m){ml.textContent=ft(pts[0].distanceTo(pts[1]));const p=pts[0].clone().lerp(pts[1],.5).project(cam);ml.style.transform=`translate(${(p.x+1)*W/2-ml.offsetWidth/2}px,${(1-p.y)*HH/2-34}px)`}}
let last=0;function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;
  if(fly){const k=Math.min(1,(performance.now()-fly.s)/900),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;cam.position.lerpVectors(fly.a,fly.b,e);ctl.target.lerpVectors(fly.c,fly.d,e);cam.lookAt(ctl.target);if(k>=1){fly=null;ctl.enabled=mode!='walk'}dirty=2}
  else if(mode=='walk'){let f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-sy,r=(keys.d?1:0)-(keys.a?1:0)+sx,ro=(keys.arrowleft?1:0)-(keys.arrowright?1:0);if(ro){yaw+=ro*1.6*dt;dirty=2}
    if(f||r){const v=95*dt,dx=(-Math.sin(yaw)*f+Math.cos(yaw)*r)*v,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*r)*v,p=cam.position,stuck=!free(p.x,p.z);if(stuck||free(p.x+dx,p.z))p.x+=dx;if(stuck||free(p.x,p.z+dz))p.z+=dz;dirty=2}cam.rotation.set(pitch,yaw,0,'YXZ')}
  else ctl.update();
  if(dirty>0){dirty--;R3.render(scene,cam);tags()}}
size();addEventListener('resize',()=>{const f=sel<0&&mode!='walk';size();if(f)go(home(),true)});document.fonts?.ready.then(()=>{sz.length=0;poke()});
setCut(54);go(home(),true);$('load').hidden=true;requestAnimationFrame(loop);
window.office={THREE,scene,cam,ctl,R3,setMode,setCut,pick,free,rooms:ROOMS};
}
