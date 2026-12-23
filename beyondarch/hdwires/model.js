// Geometry in real inches. x runs right on the sheet, z runs down the sheet, y is up. Origin = outer top-left corner of the building.
const H=120, DOOR=84;
const geo={}, solids=[], swivel=[], tub=[];
const G=k=>geo[k]||(geo[k]={p:[],n:[],u:[]});
function tri(k,a,b,c,ua,ub,uc,n){const g=G(k);
  if(!n){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(t=>t/l);n=[n,n,n]}
  g.p.push(...a,...b,...c);g.n.push(...n[0],...n[1],...n[2]);g.u.push(...ua,...ub,...uc)}
// prism from a plan polygon; bevel softens the top edge
function prism(k,pts,y0,y1,{bev=0,solid=y0<50&&y1>12}={}){
  let A=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];A+=p[0]*q[1]-q[0]*p[1]});if(A<0)pts=pts.slice().reverse();
  const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),bx=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
  if(solid)solids.push(bx);
  const cx=(bx[0]+bx[2])/2,cz=(bx[1]+bx[3])/2,w=bx[2]-bx[0],d=bx[3]-bx[1];
  const inn=pts.map(p=>[cx+(p[0]-cx)*(1-2*bev/w),cz+(p[1]-cz)*(1-2*bev/d)]);
  const ring=(P,ya,Q,yb)=>{let s=0;P.forEach((p,i)=>{const j=(i+1)%P.length,q=P[j],L=Math.hypot(q[0]-p[0],q[1]-p[1]);
    const a=[p[0],ya,p[1]],b=[q[0],ya,q[1]],c=[Q[j][0],yb,Q[j][1]],e=[Q[i][0],yb,Q[i][1]],U=t=>t/96;
    tri(k,a,e,c,[U(ya),U(s)],[U(yb),U(s)],[U(yb),U(s+L)]);tri(k,a,c,b,[U(ya),U(s)],[U(yb),U(s+L)],[U(ya),U(s+L)]);s+=L})};
  ring(pts,y0,bev?pts:pts,bev?y1-bev:y1);if(bev)ring(pts,y1-bev,inn,y1);
  const T=THREE.ShapeUtils.triangulateShape(pts.map(p=>new THREE.Vector2(p[0],p[1])),[]);
  const cap=(P,y,up)=>T.forEach(t=>{const v=t.map(i=>[P[i][0],y,P[i][1]]),u=v.map(q=>w>d?[q[2]/96,q[0]/96]:[q[0]/96,q[2]/96]);
    const nn=(v[1][2]-v[0][2])*(v[2][0]-v[0][0])-(v[1][0]-v[0][0])*(v[2][2]-v[0][2]);
    (nn>0)===up?tri(k,v[0],v[1],v[2],...u):tri(k,v[0],v[2],v[1],u[0],u[2],u[1])});
  cap(bev?inn:pts,y1,true);cap(pts,y0,false)}
const R=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
const LIFT={wall:1,col:1,part:1,oak:1,walnut:1};
const box=(k,x0,z0,x1,z1,y0=0,y1=H,o)=>{prism(k,R(x0,z0,x1,z1),y0||!LIFT[k]?y0:.6,y1,o);if(y0==0&&y1==H&&(k=='wall'||k=='part'||k=='col'))prism('skirt',R(x0-.35,z0-.35,x1+.35,z1+.35),0,3.5,{solid:false})};
function round(x0,z0,x1,z1,r,s=6){const o=[],rr=Array.isArray(r)?r:[r,r,r,r];[[x0,z0,180,1,1],[x1,z0,270,-1,1],[x1,z1,0,-1,-1],[x0,z1,90,1,-1]].forEach(([x,z,a,sx,sz],i)=>{const q=rr[i];if(!q)return o.push([x,z]);for(let j=0;j<=s;j++){const t=(a+90*j/s)*Math.PI/180;o.push([x+sx*q+q*Math.cos(t),z+sz*q+q*Math.sin(t)])}});return o}
const rbox=(k,x0,z0,x1,z1,r,y0,y1,o)=>prism(k,round(x0,z0,x1,z1,r),y0,y1,o);
const disc=(x,z,rx,rz=rx,s=28)=>Array.from({length:s},(_,i)=>{const t=i/s*Math.PI*2;return[x+rx*Math.cos(t),z+rz*Math.sin(t)]});
const cyl=(k,x,z,r,y0,y1,o)=>prism(k,disc(x,z,r,r,r>5?28:10),y0,y1,o);
const turn=(pts,x,z,a)=>{const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);return pts.map(([u,v])=>[x+u*c-v*s,z+u*s+v*c])};
const NS={solid:false};
function beam(k,a,b,t){ // straight bar between two 3D points
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A).normalize(),u=Math.abs(d.y)>.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0),s=u.clone().cross(d).normalize().multiplyScalar(t/2),v=d.clone().cross(s).normalize().multiplyScalar(t/2);
  const c=[[1,1],[-1,1],[-1,-1],[1,-1]],P=(O,i)=>O.clone().addScaledVector(s,c[i][0]).addScaledVector(v,c[i][1]).toArray(),z=[0,0];
  for(let i=0;i<4;i++){const j=(i+1)%4;tri(k,P(A,i),P(A,j),P(B,j),z,z,z);tri(k,P(A,i),P(B,j),P(B,i),z,z,z)}}

/* ---------- structure: masonry walls (layer A-Wall) ---------- */
[[0,0,99.2,8],[88,8,99.2,16],[195,0,243,8],[195,8,205,16],[243,0,335,8],[243,8,247,28],[247,24,323,28],[319,8,335,16],[319,16,323,24],
[431,0,459,16],[459,0,658.6,8],[459,8,463,28],[463,24,650.7,28],[650.7,8,658.6,28],[715,0,727,311.9],[727,0,782.9,8],[774.9,8,782.9,16],
[878.8,0,890.8,16],[890.8,0,970.9,8],[890.8,8,894.8,28],[894.8,24,966.8,28],[966.8,8,970.9,28],[970.9,0,1018.8,8],[1010.8,8,1018.8,16],
[1115,0,1125.7,16],[1125.7,0,1213.8,8],[1177.7,8,1181.8,28],[1125.7,16,1129.7,44],[1205.8,8,1213.8,100],[1149.7,100,1213.8,104],
[1189.8,287.9,1205.8,311.9],[1149.7,303.9,1189.8,311.9],[1205.8,299.9,1213.8,564.1],[1024.8,307.9,1125.7,311.9],[1024.8,311.9,1032.8,347],
[1101.8,311.9,1109.8,382.9],[1024.8,382.9,1133.3,386.9],[1162.9,382.9,1205.8,386.9],[1171.8,359.9,1205.8,363.9],[1189.8,528,1205.8,575.8],
[0,8,8,108],[0,108,16,120],[0,287.9,16,303.9],[8,303.9,64,311.9],[0,303.9,8,567.8],[-46.8,567.8,8,575.8],[8,536,24,575.8],
[32,8,36,28],[8,94,64,100],[16,180,181.1,184],[229.1,180,295,184],[147.5,16,151.5,133],[147.5,169,151.5,180],[151.5,129,235,133],[271,129,291,133],
[291,28,295,80],[291,104,295,180],[487.2,28,499.2,311.9],[499.2,140,670.9,148],[707,140,715,148],[616.6,184,620.6,200],[499.2,200,658.6,208],
[570.5,208,578.6,311.9],[650.7,208,658.6,311.9],[459,408,538.9,436],[890.8,408,970.9,436],
[64,751.9,72,783.9],[271,751.9,279,783.9],[487.2,751.9,495,783.9],[703,751.9,711,783.9],[918.8,751.9,926.8,783.9]].forEach(w=>box('wall',...w));
/* 24" columns (layer A-Column) */
const COL=[[1125.7,80],[64,287.9],[1125.7,287.9],[918.8,80],[918.8,287.9],[64,129],[271,80],[271,287.9],[702.9,727.9],[64,727.9],[918.8,727.9],[1125.7,727.9],[487.2,727.9],[271,727.9]];
COL.forEach(([x,z])=>box('col',x,z,x+24,z+24));

/* ---------- 3" and 4" partitions ---------- */
[[88,308.9,167.2,311.9],[8,431.9,167.2,434.9],[24,554.8,167.2,557.8],[292,223,295,433],[243,220,295,223],[243,433,295,436],
[727,287.9,880.1,290.9],[939.8,28,942.8,80.1],[939.8,104.1,942.8,287.9],[942.8,308.9,979.8,311.9],[1015.8,308.9,1024.8,311.9],
[715,363,718,484],[535.9,484,970.9,487],[890.8,436,893.8,484],[967.8,466.4,970.9,783.9],[631.8,487,634.8,607],[535.9,604,631.8,607],
[8,28,64,31],[61.1,60,64.1,94],[61.1,129,64.1,180],[197.4,16,199.4,43.1],[197.4,70,199.4,72.2],[197.4,99,199.4,129],[151.5,70,197.4,72],
[702.7,663.9,705.8,727.9],[733,663.9,736.2,783.9],[902.7,663.9,905.8,783.9],[905.8,663.9,931.9,666.9],[510.8,727.9,536.4,730.9],[533.5,730.9,536.4,783.9],
[1018.8,528.5,1024.8,531.7]].forEach(w=>box('part',...w));
function arcWall(cx,cz,r0,r1,a0,a1){const o=[],i=[];for(let j=0;j<=18;j++){const t=(a0+(a1-a0)*j/18)*Math.PI/180;o.push([cx+r1*Math.cos(t),cz+r1*Math.sin(t)]);i.unshift([cx+r0*Math.cos(t),cz+r0*Math.sin(t)])}
  prism('part',o.concat(i),0,H,NS);for(let j=0;j<9;j++){const t=(a0+(a1-a0)*(j+.5)/9)*Math.PI/180,r=(r0+r1)/2;solids.push([cx+r*Math.cos(t)-4,cz+r*Math.sin(t)-4,cx+r*Math.cos(t)+4,cz+r*Math.sin(t)+4])}}
arcWall(667,436,48,51,0,90);arcWall(685,537,50,53,180,270);
/* movable partition between the two meeting rooms (dashed on the drawing) */
for(let i=0;i<8;i++)box('oak',295+i*24+.4,220.4,295+(i+1)*24-.4,222.6,1,H-1);box('metal',295,220,487.2,223,H-1,H,NS);

/* ---------- glass ---------- */
function glass(x0,z0,x1,z1,y0=0,y1=H,step=44){ // line of glass with slim dark frame
  const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/step)),ux=(x1-x0)/L,uz=(z1-z0)/L,q=t=>[x0+ux*t,z0+uz*t];
  const bar=(a,b,w,ya,yb,k)=>{const[p,r]=[q(a),q(b)],nx=-uz*w/2,nz=ux*w/2;prism(k,[[p[0]+nx,p[1]+nz],[r[0]+nx,r[1]+nz],[r[0]-nx,r[1]-nz],[p[0]-nx,p[1]-nz]],ya,yb,NS)};
  bar(0,L,.5,y0,y1,'glass');bar(0,L,1.8,y0,y0+2,'metal');bar(0,L,1.8,y1-2,y1,'metal');
  for(let i=0;i<=n;i++){const t=Math.min(Math.max(L*i/n,.7),L-.7);bar(t-.7,t+.7,1.8,y0,y1,'metal')}
  const m=Math.ceil(L/10);for(let i=0;i<=m;i++){const p=q(L*i/m);if(y0<50)solids.push([p[0]-2,p[1]-2,p[0]+2,p[1]+2])}}
[[167,184,167,273],[167,312,167,396],[167,471,167,555],[499,312,499,372],[331,434.5,459,434.5],[718,366.3,855,366.3],[1025.2,424,1025.2,528],[1024.8,529.6,1189.8,529.6]].forEach(g=>glass(...g));
/* windows with 3'-0" sill */
const win=(x0,z0,x1,z1,h)=>{box('wall',x0,z0,x1,z1,0,36);box('wall',x0,z0,x1,z1,96,H);h?glass(x0,z1-2.5,x1,z1-2.5,36,96,48):0};
win(99.2,0,195,16,1);win(335,0,431,16,1);win(782.9,0,878.8,16,1);win(1018.8,0,1115,16,1);win(658.6,8,715,16,1);
box('wall',8,120,16,287.9,0,30);box('wall',8,120,16,287.9,102,H);glass(13,120,13,287.9,30,102,42);box('stone',0,108,8,299.9,-6,1,NS);
box('wall',1189.8,104,1197.8,287.9,0,24);box('wall',1189.8,104,1197.8,287.9,102,H);glass(1192,104,1192,287.9,24,102,46);box('stone',1197.8,104,1213.8,299.9,-6,1,NS);
/* saw-tooth street facade (layer A-Glass), 20 teeth at 4'-5 7/8" */
const FAC=[[-45,575.8],[-45,797.8],[54.5,797.8]];for(let k=0;k<20;k++){FAC.push([69.6+53.87*k,825.6]);if(k<19)FAC.push([111.2+53.87*k,802.8])}FAC.push([1143.6,797.8],[1196.1,797.8],[1196.1,575.8]);
FAC.slice(0,-1).forEach((p,i)=>glass(...p,...FAC[i+1],0,H,54));

/* ---------- doors, shown open as drawn: hinge, leaf end, opening ---------- */
function door(hx,hz,ex,ez,op,g){const L=Math.hypot(ex-hx,ez-hz),nx=-(ez-hz)/L,nz=(ex-hx)/L,t=g?.3:.85;
  prism(g?'glass':'walnut',[[hx+nx*t,hz+nz*t],[ex+nx*t,ez+nz*t],[ex-nx*t,ez-nz*t],[hx-nx*t,hz-nz*t]],.5,DOOR-.5,NS);
  const px=ex-(ex-hx)/L*4,pz=ez-(ez-hz)/L*4;[-1,1].forEach(s=>beam('copper',[px+nx*2*s,g?30:36,pz+nz*2*s],[px+nx*2*s,g?54:44,pz+nz*2*s],.9));
  if(op){if(g){glass(...op,DOOR,H)}else box('wall',...op,DOOR,H)}}
[[167,307,131.5,307,[167,273,167,309]],[167,430,131.5,430,[167,396,167,432]],[167,437,131.5,437,[167,435,167,471]],[243.5,219,279,219,[243.5,184,243.5,220]],[297,433,297,398,[295,434.5,331,434.5]],[499,407,463.5,407,[499,372,499,408]],
[538.5,437.5,515,437.5,[538.5,436,538.5,484]],[538.5,482.7,515,482.7],[715.8,316.5,739,316.5,[715.8,312,715.8,363]],[715.8,362,739,362],[888.8,367,888.8,402,[855,366.3,890.8,366.3]],[1025.5,388.5,1061,388.5,[1025.2,387,1025.2,424]],[972.3,530,972.3,553,[970.9,529.6,1018.8,529.6]],[1017.6,530,1017.6,553]].forEach(d=>door(d[0],d[1],d[2],d[3],d[4],1));
[[149,168,114.5,167.5,[147.5,133,151.5,169]],[270,130,269.5,96,[235,129,271,133]],[62.5,32,34.3,32,[61.1,31,64.1,60]],[62.5,101,34.3,101,[61.1,100,64.1,129]],[198,69,171.7,69,[197.4,43.1,199.4,70]],[198,73,171.7,73,[197.4,72.2,199.4,99]],
[705.5,143,705.5,111,[670.9,140,707,148]],[618,149.5,583.6,149.5,[616.6,148,620.6,184]],[1128,78.6,1162.7,78.6,[1125.7,44,1129.7,80]],[915,289,915,254,[880.1,287.9,918.8,290.9]],[981,309.5,981,275,[979.8,308.9,1015.8,311.9]],
[1027,381.5,1061.9,381.5,[1024.8,347,1028.8,382.9]],[1161.6,384,1161.6,355.6,[1133.3,382.9,1162.9,386.9]],[969,437.5,939.6,437.5,[967.8,436,970.9,466.4]],[966.3,665,966.3,700.9,[931.9,663.9,967.8,666.9]]].forEach(d=>door(...d));

/* ---------- core: stair and lifts ---------- */
for(let i=0;i<9;i++){const a=(i+1)*6;box('stone',646.6-i*12,88,658.6-i*12,140,0,a);box('stone',551+i*12,28,563+i*12,80,0,60+a)}
box('stone',499.2,28,551,140,0,60);
[[499.2,570.5],[578.6,650.7]].forEach(([a,b])=>{const c=(a+b)/2;box('steel',a,303.5,c-.3,305,0,DOOR);box('steel',c+.3,303.5,b,305,0,DOOR);box('wall',a,302,b,306,DOOR,H)});

/* ---------- furniture helpers ---------- */
const TOP=30;
function desk(x0,z0,x1,z1,r=0,k='oak',h=TOP){prism(k,r?round(x0,z0,x1,z1,r):R(x0,z0,x1,z1),h-1.4,h);const w=x1-x0>z1-z0,i=5;
  if(w){box('dark',x0+i,z0+4,x0+i+1.6,z1-4,0,h-1.4,NS);box('dark',x1-i-1.6,z0+4,x1-i,z1-4,0,h-1.4,NS)}else{box('dark',x0+4,z0+i,x1-4,z0+i+1.6,0,h-1.4,NS);box('dark',x0+4,z1-i-1.6,x1-4,z1-i,0,h-1.4,NS)}}
function cab(x0,z0,x1,z1,h=30,k='oak',top='white'){ // cabinet with shutter grooves
  box(k,x0,z0,x1,z1,3,h-1,{solid:true});box('dark',x0+1.5,z0+1.5,x1-1.5,z1-1.5,0,2.8,NS);box(top,x0-.3,z0-.3,x1+.3,z1+.3,h-1,h,NS);
  const w=x1-x0>z1-z0,L=w?x1-x0:z1-z0,n=Math.max(1,Math.round(L/20));for(let i=1;i<n;i++){const t=(w?x0:z0)+L*i/n;w?box('dark',t-.15,z0-.12,t+.15,z1+.12,4,h-2,NS):box('dark',x0-.12,t-.15,x1+.12,t+.15,4,h-2,NS)}}
const lap=(x,z,a)=>{prism('dark',turn(R(-6.5,-4.5,6.5,4.5),x,z,a),TOP,TOP+.7,NS);const p=turn([[-6.5,-4.5],[6.5,-4.5],[6.5,-6.5],[-6.5,-6.5]],x,z,a);
  const lo=y=>y;tri('screen',[p[0][0],TOP+.7,p[0][1]],[p[1][0],TOP+.7,p[1][1]],[p[2][0],TOP+9,p[2][1]],[0,0],[0,0],[0,0]);tri('screen',[p[0][0],TOP+.7,p[0][1]],[p[2][0],TOP+9,p[2][1]],[p[3][0],TOP+9,p[3][1]],[0,0],[0,0],[0,0]);
  tri('dark',[p[1][0],TOP+.7,p[1][1]],[p[0][0],TOP+.7,p[0][1]],[p[3][0],TOP+9,p[3][1]],[0,0],[0,0],[0,0]);tri('dark',[p[1][0],TOP+.7,p[1][1]],[p[3][0],TOP+9,p[3][1]],[p[2][0],TOP+9,p[2][1]],[0,0],[0,0],[0,0])};
const mon=(x,z,a)=>{prism('dark',turn(R(-11,-.6,11,.3),x,z,a),TOP+5,TOP+18,NS);prism('screen',turn(R(-10.4,.3,10.4,.45),x,z,a),TOP+5.6,TOP+17.4,NS);prism('dark',turn(R(-1,-1,1,0),x,z,a),TOP,TOP+6,NS);prism('dark',turn(R(-5,-3,5,3),x,z,a),TOP,TOP+.4,NS);prism('white',turn(R(-7,7,7,11.5),x,z,a),TOP,TOP+.6,NS)};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function plant(x,z,r,y,h,n=16,k='leaf'){for(let i=0;i<n;i++){const a=i/n*6.283+rnd()*.5,L=r*(.65+rnd()*.35),t=h*(.55+rnd()*.5),w=r*.13+.5,c=Math.cos(a),s=Math.sin(a);
  const P=(f,v,o)=>[x+c*L*f-s*o,y+v,z+s*L*f+c*o],a0=P(.04,0,0),m1=P(.45,t*.75,w),m2=P(.45,t*.75,-w),e=P(1,t*.8,0),z0=[0,0];tri(k,a0,m1,m2,z0,z0,z0);tri(k,m1,e,m2,z0,z0,z0)}}
function tree(x,z,r,h){cyl('pot',x,z,r*.5,0,15,{bev:1});cyl('walnut',x,z,1.4,14,h*.6,NS);for(let i=0;i<5;i++)plant(x+(rnd()-.5)*r*.5,z+(rnd()-.5)*r*.5,r*.8,h*(.35+i*.09),h*.28,13,i%2?'leaf':'leaf2')}
function sofa(x0,z0,x1,z1,back,seats,k='sofa',arms=true){const d=8;let sx0=x0,sz0=z0,sx1=x1,sz1=z1;const b={U:[x0,z0,x1,z0+d],D:[x0,z1-d,x1,z1],L:[x0,z0,x0+d,z1],R:[x1-d,z0,x1,z1]}[back];
  rbox(k,...b,3,4,31,{bev:1.5,solid:true});if(back=='U')sz0+=d;if(back=='D')sz1-=d;if(back=='L')sx0+=d;if(back=='R')sx1-=d;const hz=back=='U'||back=='D';
  if(arms){if(hz){rbox(k,x0,z0,x0+d,z1,3,4,24,{bev:1.5});rbox(k,x1-d,z0,x1,z1,3,4,24,{bev:1.5});sx0+=d;sx1-=d}else{rbox(k,x0,z0,x1,z0+d,3,4,24,{bev:1.5});rbox(k,x0,z1-d,x1,z1,3,4,24,{bev:1.5});sz0+=d;sz1-=d}}
  box(k,sx0,sz0,sx1,sz1,4,11,{solid:true});for(let i=0;i<seats;i++){const f=i/seats,g=(i+1)/seats;hz?rbox(k,sx0+(sx1-sx0)*f+.3,sz0,sx0+(sx1-sx0)*g-.3,sz1,2,11,17,{bev:1.3}):rbox(k,sx0,sz0+(sz1-sz0)*f+.3,sx1,sz0+(sz1-sz0)*g-.3,2,11,17,{bev:1.3})}}
const wc=(x,z,a)=>{prism('ceramic',turn(round(-7,0,7,22,[2,2,7,7]),x,z,a),4,15,{bev:1.5});prism('white',turn(round(-7,2,7,22.5,[2,2,7,7]),x,z,a),15,16.4,NS);prism('wall',turn(R(-12,-2,12,0),x,z,a),0,44,NS);prism('steel',turn(R(-4,0,4,.4),x,z,a),34,39,NS)};
const basin=(x,z,rx,rz,y=33)=>{prism('ceramic',disc(x,z,rx,rz),y,y+5,NS);prism('shade',disc(x,z,rx-1.2,rz-1.2),y+5,y+5.1,NS)};
const S=(x,z,a)=>swivel.push([x,z,a]),T=(x,z,a)=>tub.push([x,z,a]); // a: 0 faces up the sheet, 90 left, 180 down, -90 right

/* ---------- workstations: 24 at 3'-11.5" x 1'-11.75" ---------- */
[[263.6,509.9],[263.6,624.4],[-38.8,624.4]].forEach(([x,z],b)=>{
  for(let i=0;i<4;i++){const a=x+i*47.5;box('white',a+.15,z,a+47.35,z+23.3,TOP-1.2,TOP,NS);box('white',a+.15,z+24.2,a+47.35,z+47.5,TOP-1.2,TOP,NS);
    box('dark',a-.8,z+3,a+.8,z+44.5,0,TOP-1.2,NS);
    [[z+15,180],[z+32.5,0]].forEach(([mz,r])=>mon(a+21,mz,r==0?0:180));
    box('oak',a+31.5,z+1,a+46.5,z+18,2,24,NS);box('oak',a+31.5,z+29.5,a+46.5,z+46.5,2,24,NS);
    S(a+23.6,z-6,180);S(a+23.6,z+53.5,0)}
  box('dark',x+189.2,z+3,x+190.8,z+44.5,0,TOP-1.2,NS);solids.push([x,z,x+190,z+47.5]);box('fabric',x,z+23.2,x+190,z+24.3,TOP-4,46,NS);
  (b<2?[x-16,x+190]:[x+190]).forEach(p=>{box('oak',p,z,p+16,z+47.5,0,30);box('soil',p+1,z+1,p+15,z+46.5,30,30.3,NS);for(let i=0;i<3;i++)plant(p+8,z+8+i*15.7,8.6,30,17,15)})});
/* 7 GM cubicles */
function gm(x0,top){const x1=x0+63,m=x0+31.4;if(top){cab(x0,489,x1,504,48);desk(x0,537,x1,567,0,'oak');lap(m,549,180);S(m+.8,530,180);bench(x0,585.3,x1,604.4)}
  else{bench(x0,666.3,x1,685.5);desk(x0,703.9,x1,733.9,0,'oak');lap(m,722,0);S(x0+(x0==638||x0>830?32.7:30.2),741,0);cab(x0,766.9,x1,780.9,48)}}
function bench(x0,z0,x1,z1){box('oak',x0,z0,x1,z1,0,12);rbox('fabric',x0+.4,z0+.4,x1-.4,z1-.4,3,12,18,{bev:1.2,solid:false})}
[736.3,803.3,902.9].forEach(x=>gm(x,1));[538.5,638,738.3,837.9].forEach(x=>gm(x,0));
[[799.4,487,803.2,607],[736.3,604.9,799.4,607],[803.2,604.9,866.3,607],[902.9,604.9,967.8,607],[536.4,663.9,538.4,727.9],[536.4,663.9,601.4,666],[638,663.9,702.7,666],[736.2,663.9,801.3,666],[837.9,663.9,902.7,666],[700.9,663.9,702.7,783.9],[536.4,781.6,601.4,783.9],[638,781.6,701,783.9],[738.3,781.6,801.3,783.9],[837.9,781.6,900.8,783.9]].forEach(w=>box('screenp',...w,0,48));
box('oak',705.8,693.9,733,727.9,0,H);prism('oak',round(706.9,664,732,694,[0,0,12,12]),0,30);plant(719.5,678,10,30,18,16);
/* GM discussion table */
const rtab=(x,z,r,k='oak')=>{cyl(k,x,z,r,TOP-1.3,TOP);cyl('dark',x,z,1.6,.8,TOP-1.3,NS);cyl('dark',x,z,r*.6,0,.8,NS)};
rtab(682.5,544.6,15.7);T(652,543.7,-90);T(696.5,521.5,150);T(694.5,569,30);
/* corner meeting table */rtab(12,755.9,15.7);T(12.4,725,180);T(-12.5,769,-60);T(36.6,769.5,60);
/* phone booths */
[88.1,155.6,223].forEach(x=>{glass(x+1,729,x+1,783,0,90,60);glass(x+47,729,x+47,783,0,90,60);box('dark',x,727.9,x+48,783.9,90,94,NS);box('fabric',x+2,781.5,x+46,783.5,0,36,NS);rbox('oak',x+2,738,x+18,774,[0,5,5,0],TOP-1.3,TOP);lap(x+10,756,90);T(x+25,756.4,90)});
box('oak',136.1,733,155.6,735,0,90);box('oak',203.6,733,223,735,0,90);
/* window bar counter with 5 seats */
box('oak',279,759.9,487.1,783.9,TOP-1.5,TOP);[290,383,476].forEach(x=>box('dark',x-1,763,x+1,782,0,TOP-1.5,NS));for(let i=0;i<5;i++)T(312.1+37.5*i,757,180);
/* mandir */
prism('marble',round(519.8,484,631.8,606.9,[16,0,0,16]),0,5,NS);prism('marble',round(539.9,491,631.8,600,[11,0,0,11]),5,6,NS);
box('marble',599.8,487,631.8,604,5,13);cab(615.8,515.5,631.8,575.4,38,'walnut','marble');box('jali',629.8,487,631.7,604,13,H,NS);
prism('glow',(()=>{const o=[];for(let i=0;i<40;i++){const t=i/40*6.283;o.push([t,0])}return[[629,520],[629.7,520],[629.7,571],[629,571]]})(),50,88,NS);
for(let i=0;i<32;i++){const a=i/32*6.283,b=(i+1)/32*6.283;beam('brass',[628.4,70+17*Math.sin(a),545.5+17*Math.cos(a)],[628.4,70+17*Math.sin(b),545.5+17*Math.cos(b)],1.6)}
[526,565].forEach(z=>{cyl('brass',622,z,2.6,38,39,NS);cyl('brass',622,z,.8,39,47,NS);cyl('brass',622,z,2.4,47,48.5,NS);cyl('glow',622,z,.6,48.5,50.5,NS)});
[492,499].forEach(z=>box('oak',531,z-1,533,z+1,6,H,NS));[592,599].forEach(z=>box('oak',531,z-1,533,z+1,6,H,NS));beam('brass',[575,H,545.5],[575,96,545.5],.5);cyl('brass',575,545.5,4,88,93,{bev:2,solid:false});

/* ---------- reception ---------- */
prism('fluted',round(609.2,397,715,426,[14,0,0,14],12),0,30);prism('marble',round(608.2,396,715,403,[6,0,0,2]),30,42,NS);prism('marble',round(609.2,403,715,426.5,[0,0,0,12]),30,31.2,NS);
for(let i=0;i<34;i++)box('oak',624+i*2.7,395.9,625.3+i*2.7,397.2,2,30,NS);
S(647.2,435,0);S(687.7,435,0);mon(647,413,0);mon(688,413,0);
rbox('marble',563.4,347.3,611.4,395.3,2,12,14,{solid:true});box('walnut',569,353,606,390,0,12,NS);cyl('pot',587,371,5,14,22,NS);plant(587,371,9,22,12,14);
cab(268,223,292,287.9,H-1,'oak');cab(268,311.9,292,374.7,34,'oak','marble');box('oak',280,312,292,374.7,56,84,NS);box('steel',274,322,288,336,34,47,NS);
box('marble',268,374.7,292,433,40,42);box('oak',268,431,292,433,0,40);[391.4,417.9].forEach(z=>{cyl('leather',264.2,z,9,27,30,{bev:1,solid:true});cyl('metal',264.2,z,1.2,1,27,NS);cyl('metal',264.2,z,8,0,1,NS)});
/* planter outside promoter cabin */
box('dark',728.1,290.9,880.1,309.9,0,16);box('soil',729.1,291.9,879.2,308.9,16,16.3,NS);tree(739,301,10,46);[755.5,769,782,794].forEach((x,i)=>plant(x,i%2?299:303,10,16,20,18));
for(let i=0;i<150;i++){const x=812+rnd()*64,z=293+rnd()*15,r=.6+rnd();prism('pebble',disc(x,z,r,r,6),16.3,16.8+rnd()*.5,NS)}cyl('pebble',868.5,300,5,16,22,{bev:2,solid:false});cyl('pebble',859,301.5,4,16,19,{bev:1,solid:false});

/* ---------- meeting rooms ---------- */
[[60.2,57,82.9],[268.5,266,291.2]].forEach(([z,t,s])=>{prism('walnut',round(360.5,z,426.5,z+128,3),TOP-1.6,TOP);box('dark',385,z+20,402,z+24,0,TOP-1.6,NS);box('dark',385,z+104,402,z+108,0,TOP-1.6,NS);box('dark',389,z+34,398,z+94,TOP,TOP+.15,NS);
  S(394.7,t,180);S(394.7,z+131.5,0);for(let i=0;i<3;i++){S(354,s+41.35*i,-90);S(433.5,s+41.35*i,90)}});
box('dark',476+9,95,487,150,40,72,NS);box('dark',485,300,487,355,40,72,NS);
/* ---------- VP cabins ---------- */
[[82.4,185.1,112.4,261.6,39.4,183.9,110.4,201.9,16,204.4,32.6,283.4,60,233.2,130,207,245],[73,313.1,102.9,389.6,29.9,311.9,100.9,329.9,8,332.4,24.5,411.4,50.5,361.2,120.5,335,372.8],[70,477.1,100,553.6,26.9,536.8,98,554.8,8,455.3,24.5,534.4,47.5,505.5,117.6,493.8,531.5]].forEach(a=>{
  prism('walnut',round(a[0],a[1],a[2],a[3],6),TOP-1.6,TOP);box('dark',a[0]+8,a[1]+12,a[0]+10,a[3]-12,2,TOP-2,NS);box('dark',a[0]+6,a[1]+8,a[2]-6,a[1]+10,0,TOP-1.6,NS);box('dark',a[0]+6,a[3]-10,a[2]-6,a[3]-8,0,TOP-1.6,NS);
  cab(a[4],a[5],a[6],a[7],27,'oak','oak');cab(a[8],a[9],a[10],a[11],30,'oak','white');S(a[12],a[13],-90);S(a[14],a[15],90);S(a[14],a[16],90);lap(a[0]+11,a[13],90);plant((a[8]+a[10])/2,a[9]+9,8,30,14,12)});
cab(24,557.8,167.2,575.8,36);
/* ---------- promoter cabin, left ---------- */
cab(727,16,890.8,36.3,30,'walnut','walnut');cab(727,36.3,754.5,84.4,29,'walnut','walnut');desk(727,84.4,837.4,127.7,0,'walnut');box('walnut',733,121,834,122.5,6,28,NS);lap(795,104,180);
S(776.5,77.5,180);S(813.8,77.5,180);[747.7,784.8,821.2].forEach(x=>S(x,147,0));
sofa(733,243.4,851,285.9,'D',3,'sofa');rbox('sofa',741.5,243.4,769,278,2,11,17.2,{bev:1.3});box('rug',740,196,846,262,.4,.9,NS);
function shelf(x0,z0,x1,z1){box('walnut',x0,z0,x1,z1,0,28);box('walnut',x1-1.5,z0,x1,z1,28,H-1);const n=Math.round((z1-z0)/30);for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n;box('walnut',x0,z-.5,x1,z+.5,28,H-1,NS)}
  [44,60,76,92,108].forEach((y,j)=>{box('walnut',x0,z0,x1,z1,y-.5,y+.5,NS)});[28,44.5,60.5,76.5,92.5].forEach((y,j)=>{for(let i=0;i<n;i++){let z=z0+(z1-z0)*i/n+1.5,e=z0+(z1-z0)*(i+(rnd()>.35?.75:.35))/n;while(z<e){const w=1+rnd()*1.4,h=8+rnd()*4;box(['book1','book2','white','dark'][rnd()*4|0],x0+3,z,x0+11,z+w,y,y+h,NS);z+=w+.05}}});solids.push([x0,z0,x1,z1])}
shelf(918.8,104.1,939.8,287.9);cab(918.8,28,939.8,80.1,H-1,'walnut');
/* ---------- promoter cabin, right ---------- */
prism('walnut',[[942.8,79],[1066,77.2],[1068.8,80],[1068.8,110],[1066,113],[942.8,110.6]],TOP-1.8,TOP);box('dark',1052,84,1054,107,0,TOP-1.8,NS);cab(942.8,28,962.8,79,28,'walnut','walnut');box('walnut',964,106,1050,107.5,6,28,NS);cab(970.9,8,1125.7,28,30,'walnut','walnut');
S(986.8,57,180);S(1036.7,57,180);[977.5,1014.7,1051.7].forEach(x=>S(x,131.5,0));lap(987,95,180);lap(1037,95,180);
cab(942.8,167.4,960.8,308.9,30,'walnut','white');cab(1024.8,287.9,1125.7,307.9,30,'walnut','white');cab(1149.7,287.9,1189.8,303.9,30,'walnut','white');
box('leather',1150,176,1177,241.6,4,11,{solid:true});rbox('leather',1177,172,1185,249.6,3,4,31,{bev:1.5});rbox('leather',1150,241.6,1185,249.6,3,4,24,{bev:1.5});rbox('leather',1150,176,1177,208.5,2,11,17,{bev:1.3});rbox('leather',1150,209,1177,241.6,2,11,17,{bev:1.3});
prism('leather',[[1131,120],[1155,111],[1177,172],[1150,176]],4,17);prism('leather',[[1155,111],[1163,108.5],[1185,170.6],[1185,176],[1177,176]],4,31,{solid:true});
box('rug',1082,130,1149,262,.4,.9,NS);prism('marble',disc(1121.4,181.6,15,30),14,15.5);cyl('dark',1121.4,168,3,0,14,NS);cyl('dark',1121.4,195,3,0,14,NS);
{const c=[1114.8,255.8,-43];prism('sofa',turn(round(-15,-17,15,10,3),...c),5,17,{bev:1.5});prism('sofa',turn(round(-15,9,15,17,3),...c),5,31,{bev:1.5})}
cyl('marble',1166.6,267.2,9.8,19,20,{solid:true});cyl('brass',1166.6,267.2,1,1,19,NS);cyl('brass',1166.6,267.2,7,0,1,NS);
/* store, toilets, pantry */
cab(1149.7,80.1,1205.8,99.9,72);cab(1129.7,8,1177.7,28,72);
cab(37,9,90.2,27,18,'oak','fabric');rbox('marble',123.5,16,147.5,100,[0,0,0,5],30,33,{solid:true});basin(137.4,36.8,7,9.5);basin(137.4,76,7,9.5);box('mirror',146.9,20,147.4,96,42,84,NS);cab(64.1,153,88.1,180,84);wc(35.2,94,180);wc(39.8,172,180);
cab(205,8,243,28,33,'oak','marble');basin(222,18,10.5,7);wc(155.5,39,-90);wc(155.5,101.8,-90);[41.4,67.5].forEach(z=>prism('ceramic',round(278.7,z-7,291,z+7,[6,0,0,6]),20,44,{bev:1}));box('oak',271,54.5,291,56,16,56);cab(271,104.1,291,129,84);
cab(271,133,291,180,34,'oak','marble');box('white',275,146,290,160,34,54,NS);
wc(1032.8,329.4,-90);cab(1080.5,311.9,1101.8,382.9,31,'oak','marble');basin(1091.8,363.7,8,11,31);box('mirror',1101.2,342,1101.7,380,42,84,NS);
cab(1109.8,311.9,1129.7,382.9,34,'oak','marble');box('steel',1113.1,320.8,1127.1,338.8,33.6,34.6,NS);cab(1171.8,311.9,1205.8,359.9,84);
/* storage beside training room, server, store */
cab(890.8,365.9,970.9,408,H-1,'oak');box('dark',897,450,921,483,0,78);for(let i=0;i<9;i++)box('copper',900+i*2,449.6,900.6+i*2,450,60,61,NS);
cab(906.9,667.9,928.9,726.9,84);cab(905.8,727.9,918.8,783.9,84);cab(927.8,752.9,966.8,782.9,84);
/* training room: 8 seats */
prism('oak',round(718,405,838,447,[0,8,8,0]),TOP-1.4,TOP);box('dark',735,424,820,428,0,TOP-1.4,NS);[737,763.5,790,816.5].forEach(x=>{T(x,402,180);T(x,450,0)});
/* promoter dining: 6 seats */
prism('marble',round(1068.9,435.1,1147.7,482.3,23.5,10),TOP-1.4,TOP);box('dark',1092,453,1124,464,0,TOP-1.4,NS);[1093.3,1123.3].forEach(x=>{T(x,433,180);T(x,484.4,0)});T(1068,458.6,-90);T(1149,458.6,90);
cab(1189.8,386.9,1205.8,528,30,'walnut','white');cab(1024.8,531.7,1189.8,551.9,30,'walnut','white');
/* ---------- lounge ---------- */
box('rug',1040,600,1156,732,.4,.9,NS);sofa(1042.2,572.8,1148.5,608.2,'U',2,'sofa');sofa(1147.3,614.8,1182.7,721,'R',2,'sofa');sofa(1060.5,722.1,1118.7,757,'D',1,'sofa');
rbox('leather',1034,637,1052.3,709,2,6,17,{bev:1.5});box('dark',1036,640,1050,706,0,6,NS);prism('marble',round(1081.7,639.1,1111.7,687.1,2),14,15.5);box('walnut',1086,644,1107,682,0,14,NS);
cab(970.9,610,988.8,727.9,18,'walnut','walnut');box('dark',972.5,645,974.6,698.8,30,60,NS);box('screen',974.6,646,974.8,697.8,31,59,NS);
{const c=[1004,759,40];prism('leather',turn(round(-15,-16,15,12,3),...c),7,18,{bev:1.5});prism('leather',turn(round(-14,9,14,18,4),...c),9,38,{bev:1.5});[-1,1].forEach(s=>prism('leather',turn(round(s*17-3,-12,s*17+3,8,2),...c),9,24,{bev:1}));cyl('metal',1004,759,10,0,1.5,NS);cyl('metal',1004,759,1.5,1,8,NS)}
cyl('marble',1166,735.7,8,0,3,NS);{let p=[1166,3,735.7];for(let i=1;i<=14;i++){const t=i/14,q=[1166-35.4*t*t,3+80*Math.sin(t*1.9)/Math.sin(1.57),735.7-32.7*t*t];beam('brass',p,q,.9);p=q}prism('lamp',disc(p[0],p[2],9.6),p[1]-9,p[1]-1,{bev:3,solid:false})}
[1050,1104].forEach(x=>{cyl('pot',x,771,7,0,14,{bev:.6});plant(x,771,12.3,14,28,22)});tree(1162.5,767.5,16,78);

/* ---------- floors ---------- */
const FLOORS=[['fcarpet',-38.8,575.8,536.4,783.9],['fcarpet',167,436,538.9,575.8],['fcarpet',536.4,607,967.8,783.9],['fcarpet',634.8,487,967.8,607],['fstone',167,184,295,436],['fstone',499,312,715,484],['fstone',535.9,436,715,484],['fstone',715,290.9,1024.8,366],['fstone',970.9,366,1024.8,529.6],
['foak',8,184,167,554.8],['foak',295,16,487.2,434],['foak',727,16,939.8,287.9],['foak',942.8,16,1190,309],['foak',718,366,890.8,484],['foak',1024.8,386.9,1205.8,529.6],['foak',970.9,529.6,1189.8,783.9],
['ftile',8,8,295,180],['ftile',1024.8,311.9,1205.8,382.9],['ftile',1125.7,8,1205.8,100],['fstone',499,148,715,200],['fstone',620.6,200,715,312],['fstone',658.6,16,715,140],['fstone',499,208,658.6,303.5],['ftile',890.8,366,967.8,484],['fstone',535.9,487,631.8,604]];
function floor(k,x0,z0,x1,z1,y=.25){const a=[x0,y,z0],b=[x0,y,z1],c=[x1,y,z1],d=[x1,y,z0],u=p=>[p[0]/96,p[2]/96];tri(k,a,b,c,u(a),u(b),u(c));tri(k,a,c,d,u(a),u(c),u(d))}
FLOORS.forEach(f=>floor(...f));
prism('slab',[[0,0],[1213.8,0],[1213.8,564],[1205.8,564],[1205.8,575.8],[1196.1,575.8]].concat(FAC.slice().reverse().slice(1,-1),[[-45,575.8],[0,567.8]]),-14,0,NS);
/* ceiling, seen only from inside */
{const y=H-.5,q=(k,x0,z0,x1,z1,y)=>{const a=[x0,y,z0],b=[x1,y,z0],c=[x1,y,z1],d=[x0,y,z1],o=[0,0];tri(k,a,b,c,o,o,o);tri(k,a,c,d,o,o,o)};q('ceil',-45,0,1213,800,y);q('ceil',60,800,1140,826,y);
for(let x=20;x<1190;x+=72)for(let z=52;z<780;z+=76)if(!(x>495&&x<665&&z<312))q('light',x,z,x+40,z+5,y-.3)}

/* rooms: name, size printed on the sheet, modelled clear rectangle, standing point and look point, note */
const ROOMS=[
['Reception',"18'-0\" × 14'-0\"",[499.2,312,715,484],[556,470,660,320],'Reception desk with two seats, facing the lifts and the main glass doors.'],
['Work stations',"48'-0\" × 26'-4\"",[-38.8,467.8,536.4,783.9],[215,705,300,500],'24 desks in three islands, each 3\'-11½" wide, with planters, three phone booths and a five-seat window counter.'],
['GM zone',"27'-9\" × 20'-0\"",[634.8,487,967.8,783.9],[655,634,860,560],'Seven cubicles, each with a desk, visitor bench and storage, plus a small discussion table.'],
['Mandir',"8'-0\" × 9'-6\"",[535.9,487,631.8,604],[492,556,640,545],'Raised platform open to the work floor.'],
['Meeting room 01',"16'-0\" × 16'-6\"",[295,223,487.2,433],[312,420,440,280],'Table for eight, 5\'-6" × 10\'-8". The dashed partition opens it into meeting room 02.'],
['Meeting room 02',"16'-0\" × 17'-10\"",[295,16,487.2,220],[318,206,430,60],'Table for eight, 5\'-6" × 10\'-8", with a window.'],
['Promoter cabin 01',"16'-0\" × 24'-5\"",[727,16,918.8,287.9],[895,236,770,90],'Desk, three visitor chairs, sofa and a full-height library wall.'],
['Promoter cabin 02',"20'-6\" × 24'-8\"",[942.8,16,1189.8,308.9],[1000,284,1090,120],'10\'-6" desk, three visitor chairs and a sofa along the window.'],
['Lounge',"18'-3\" × 21'-2\"",[970.9,529.6,1189.8,783.9],[1003,585,1120,700],'Three sofas, centre table and TV unit beside the glass facade.'],
['Promoter dining',"15'-0\" × 11'-9\"",[1024.8,386.9,1205.8,528],[1042,508,1130,440],'Table for six behind glass, storage on two sides.'],
["Kid's training room","14'-4\" × 9'-9\"",[718,366.3,890.8,484],[872,470,760,415],'Shared table for eight.'],
['VP cabin 01',"13'-2\" × 10'-0\"",[8,434.9,167.2,554.8],[150,452,50,520],'Desk with side return, two visitor chairs.'],
['VP cabin 02',"13'-2\" × 10'-0\"",[8,311.9,167.2,431.9],[150,415,50,345],'Desk with side return, two visitor chairs.'],
['VP cabin 03',"13'-2\" × 10'-0\"",[16,184,167.2,303.9],[148,290,40,220],'Desk with side return, two visitor chairs and a window.'],
['Pantry',"6'-0\" × 5'-2\"",[1109.8,311.9,1171.8,382.9],[1146,372,1120,325],'Sink counter and storage niche.'],
['Promoters toilet',"6'-0\" × 6'-0\"",[1032.8,311.9,1101.8,382.9],[1066,368,1060,320],''],
['Female toilet',"11'-7\" × 13'-8\"",[8,16,147.5,180],[104,165,120,40],'Two cubicles and two basins.'],
['Male toilet',"11'-7\" × 9'-5\"",[151.5,16,291,129],[248,116,230,20],'Two cubicles, two urinals and a basin.'],
['Server',"6'-2\" × 4'-0\"",[893.8,436,967.8,484],[958,470,900,462],''],
['Store room, cabin',"6'-4\" × 7'-8\"",[1129.7,8,1205.8,100],[1186,60,1150,20],''],
['Store room, GM zone',"5'-2\" × 9'-9\"",[905.8,666.9,967.8,783.9],[946,690,935,775],'']];
