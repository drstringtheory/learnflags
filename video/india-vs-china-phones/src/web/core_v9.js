import * as THREE from '/three/build/three.module.js';
export { THREE };
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);};
export const eio=u=>{u=clamp(u);return u*u*u*(u*(u*6-15)+10);}, eo=u=>1-Math.pow(1-clamp(u),3), ei=u=>Math.pow(clamp(u),3), back=u=>{u=clamp(u);const c=1.7;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2);};
export const glide=u=>{u=clamp(u);return .35*u+.65*(.5-.5*Math.cos(Math.PI*u));};
export const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
export const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
export const JP='IPAGothic', EN='Inter';
// ---------- textures ----------
export const U={time:{value:0},snow:{value:0},win:{value:0}};
function tex(c,rep=true){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function noiseTex(size,base,amp,seed,blobs=0,extra){const R=rng(seed),c=canvas(size,size),x=c.getContext('2d');const d=x.createImageData(size,size);for(let i=0;i<size*size;i++){const v=base+(R()-.5)*amp;d.data.set([v,v,v,255],i*4);}x.putImageData(d,0,0);
  for(let i=0;i<blobs;i++){const r=size*(.04+R()*.16),px=R()*size,py=R()*size;for(const ox of[-size,0,size])for(const oy of[-size,0,size]){const g=x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,r);const k=R()<.5?0:255;g.addColorStop(0,`rgba(${k},${k},${k},.035)`);g.addColorStop(1,`rgba(${k},${k},${k},0)`);x.fillStyle=g;x.fillRect(px+ox-r,py+oy-r,2*r,2*r);}}
  extra&&extra(x,size,R);return tex(c);}
const T={
 asphalt:noiseTex(256,222,46,1,26), grass:noiseTex(256,214,60,2,60), concrete:noiseTex(256,236,16,3,20,(x,s)=>{x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=2;x.strokeRect(0,0,s,s);}),
 plaster:noiseTex(256,240,12,4,24),
 siding:noiseTex(256,242,8,5,6,(x,s)=>{for(let y=0;y<s;y+=s/8){const g=x.createLinearGradient(0,y,0,y+s/8);g.addColorStop(0,'rgba(0,0,0,.36)');g.addColorStop(.14,'rgba(0,0,0,.05)');g.addColorStop(1,'rgba(255,255,255,.15)');x.fillStyle=g;x.fillRect(0,y,s,s/8);}}),
 brick:noiseTex(256,226,34,6,10,(x,s,R)=>{const h=s/12,w=s/6;for(let r=0;r<12;r++)for(let k=-1;k<7;k++){x.fillStyle=`rgba(${R()<.5?0:255},${R()<.5?0:120},0,${R()*.13})`;const ox=k*w+(r%2)*w/2;x.fillRect(ox+1,r*h+1,w-2,h-2);x.strokeStyle='rgba(245,238,225,.85)';x.lineWidth=2.4;x.strokeRect(ox,r*h,w,h);}}),
 shingle:noiseTex(256,214,36,7,10,(x,s,R)=>{const h=s/8,w=s/8;for(let r=0;r<8;r++)for(let k=-1;k<9;k++){const ox=k*w+(r%2)*w/2;x.fillStyle=`rgba(${R()<.5?0:255},${R()<.5?0:255},${R()<.5?0:255},${R()*.12})`;x.fillRect(ox,r*h,w,h);x.fillStyle='rgba(0,0,0,.38)';x.fillRect(ox,r*h+h-4,w,4);x.fillStyle='rgba(0,0,0,.22)';x.fillRect(ox,r*h,2,h);}}),
 kawara:noiseTex(256,225,16,8,4,(x,s)=>{const n=8,w=s/n;for(let k=0;k<n;k++){const g=x.createLinearGradient(k*w,0,(k+1)*w,0);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.3,'rgba(255,255,255,.35)');g.addColorStop(.62,'rgba(0,0,0,.05)');g.addColorStop(1,'rgba(0,0,0,.5)');x.fillStyle=g;x.fillRect(k*w,0,w,s);}for(let r=0;r<8;r++){x.fillStyle='rgba(0,0,0,.4)';x.fillRect(0,r*s/8,s,4);}}),
 wood:noiseTex(256,228,14,9,4,(x,s,R)=>{for(let i=0;i<60;i++){x.fillStyle=`rgba(60,30,0,${R()*.13})`;x.fillRect(0,R()*s,s,1+R()*3);}for(let y=0;y<s;y+=s/4){x.fillStyle='rgba(0,0,0,.5)';x.fillRect(0,y,s,3);}}),
 tile:noiseTex(256,240,10,10,4,(x,s)=>{x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=2;for(let k=0;k<4;k++)for(let j=0;j<4;j++)x.strokeRect(k*s/4,j*s/4,s/4,s/4);}),
 corr:noiseTex(256,236,8,11,2,(x,s)=>{for(let k=0;k<16;k++){const w=s/16,g=x.createLinearGradient(k*w,0,(k+1)*w,0);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(.5,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(0,0,0,.28)');x.fillStyle=g;x.fillRect(k*w,0,w,s);}}),
};
export const TS={asphalt:4,grass:6,concrete:1.6,plaster:4,siding:1.6,brick:1.5,shingle:2,kawara:2,wood:1,tile:1.6,corr:2.4}; // metres per repeat
// ---------- environment map (sky + horizon blocks) so windows & paint reflect something ----------
export let ENV=null;
export function makeEnv(r){const s=new THREE.Scene();const c=canvas(1024,512),x=c.getContext('2d');let g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#3f7fd0');g.addColorStop(.42,'#a9d2f2');g.addColorStop(.5,'#fff3dc');g.addColorStop(.515,'#8a8a80');g.addColorStop(1,'#5d5f58');x.fillStyle=g;x.fillRect(0,0,1024,512);
  const R=rng(5);for(let i=0;i<26;i++){x.fillStyle=`rgba(255,255,255,${.25+R()*.4})`;x.beginPath();x.ellipse(R()*1024,90+R()*120,40+R()*70,8+R()*14,0,0,7);x.fill();}
  for(let i=0;i<46;i++){const w=14+R()*40,h=14+R()*62;x.fillStyle=['#6d6a66','#8d7f70','#59636e','#a39a8c'][i%4];x.fillRect(R()*1024,258-h,w,h);}
  x.fillStyle='#fff';x.beginPath();x.arc(700,130,20,0,7);x.fill();
  const t=tex(c,false);t.mapping=THREE.EquirectangularReflectionMapping;const p=new THREE.PMREMGenerator(r);ENV=p.fromEquirectangular(t).texture;
  for(const m of Object.values(MAT))if(m.isMeshStandardMaterial){m.envMap=ENV;}
}
// ---------- materials ----------
const L=(o={})=>new THREE.MeshLambertMaterial({vertexColors:true,...o});
const S=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,...o});
export const MAT={matte:L(),skin:L(),gloss:S({roughness:.28,metalness:.12,envMapIntensity:.9}),metal:S({roughness:.38,metalness:.75,envMapIntensity:1}),glass:S({color:new THREE.Color(3.2,2.9,2.6),roughness:.05,metalness:.88,envMapIntensity:1.25}),clear:S({roughness:.05,metalness:.5,transparent:true,opacity:.28,depthWrite:false}),glow:new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),leaf:L({side:THREE.DoubleSide}),mark:L({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})};
for(const k in T)MAT[k]=L({map:T[k]});
MAT.kawara=S({map:T.kawara,roughness:.5,metalness:.15,envMapIntensity:.5});
MAT.leaf.onBeforeCompile=s=>{s.uniforms.uT=U.time;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec4 wp0=vec4(position,1.); float hh=clamp(position.y*.22,0.,1.3); float w1=sin(uT*1.7+wp0.x*.35+wp0.z*.3), w2=sin(uT*5.3+wp0.x*3.1+wp0.y*2.7+wp0.z*2.3);
 transformed.x+=hh*(w1*.09+w2*.035); transformed.z+=hh*(w1*.05+w2*.03);`);
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;`);};
MAT.fire=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});MAT.snow=L({map:T.plaster});MAT.wet=S({roughness:.12,metalness:.35,envMapIntensity:.8});
// snow cover on upward faces + lit windows at night (all world materials except people)
for(const k in MAT){if(['skin','glow','fire','clear','snow','wet'].includes(k))continue;const m=MAT[k],old=m.onBeforeCompile;m.onBeforeCompile=s=>{old&&old.call(m,s);s.uniforms.uSn=U.snow;s.uniforms.uWi=U.win;s.vertexShader='varying float vSn;varying vec3 vSp;varying float vWid;\n'+s.vertexShader.replace('#include <fog_vertex>',`#include <fog_vertex>
 vSn=normalize(mat3(modelMatrix)*normal).y; vSp=(modelMatrix*vec4(position,1.)).xyz; vWid=floor(uv.x);`).replace('void main() {',(/attribute vec2 uv/.test(s.vertexShader)?'':'')+'void main() {');
 s.fragmentShader='uniform float uSn;uniform float uWi;varying float vSn;varying vec3 vSp;varying float vWid;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float sn0=vSn+.18*sin(vSp.x*3.1+vSp.z*2.3)*sin(vSp.z*2.7-vSp.x*1.7); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.90,.94,1.),smoothstep(.42,.62,sn0)*uSn);`)/*G*/;if(k==='glass')s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float lit=step(4.,vWid)*step(.42,fract(sin(vWid*91.7)*437.5)); outgoingLight+=lit*uWi*vec3(1.5,1.02,.5);
 #include <opaque_fragment>`);};m.customProgramCacheKey=()=>'env'+k;}
const NOSH={clear:1,glow:1,mark:1,fire:1};
// ---------- merged geometry batch ----------
const col=new THREE.Color(), tm=new THREE.Matrix4(), nm=new THREE.Matrix3(), tv=v3();
const boxCache={};const WR=rng(77);export const CLOUDS=[],LAMPS=[],GLOWS=[];
function boxGeo(w,h,d,ts){const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv,dims=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;uv.setXY(k,uv.getX(k)*dims[f][0]/ts,uv.getY(k)*dims[f][1]/ts);}return g;}
// box with bevelled edges (cheap: 1-segment chamfer) for soft highlights
export function bevBox(w,h,d,b=.03){b=Math.min(b,w*.49,h*.49,d*.49);const p=[],n=[],X=w/2,Y=h/2,Z=d/2;
 const quad=(a,b2,c,e)=>{const u=v3().subVectors(b2,a),v=v3().subVectors(e,a),m=u.cross(v).normalize();for(const q of[a,b2,c,a,c,e]){p.push(q.x,q.y,q.z);n.push(m.x,m.y,m.z);}};
 const tri=(a,b2,c)=>{const m=v3().subVectors(b2,a).cross(v3().subVectors(c,a)).normalize();for(const q of[a,b2,c]){p.push(q.x,q.y,q.z);n.push(m.x,m.y,m.z);}};
 const pt=(ax,sx,sy,sz)=>v3(sx*(X-(ax==0?0:b)),sy*(Y-(ax==1?0:b)),sz*(Z-(ax==2?0:b)));
 const fq=(a,b2,c,e,o)=>{const m=v3().subVectors(b2,a).cross(v3().subVectors(e,a));if(m.dot(o)<0)quad(a,e,c,b2);else quad(a,b2,c,e);};
 for(const s of[1,-1]){fq(pt(0,s,-1,-1),pt(0,s,1,-1),pt(0,s,1,1),pt(0,s,-1,1),v3(s,0,0));fq(pt(1,-1,s,-1),pt(1,1,s,-1),pt(1,1,s,1),pt(1,-1,s,1),v3(0,s,0));fq(pt(2,-1,-1,s),pt(2,1,-1,s),pt(2,1,1,s),pt(2,-1,1,s),v3(0,0,s));}
 for(const s of[1,-1])for(const t of[1,-1]){fq(pt(0,s,t,-1),pt(1,s,t,-1),pt(1,s,t,1),pt(0,s,t,1),v3(s,t,0));fq(pt(0,s,-1,t),pt(2,s,-1,t),pt(2,s,1,t),pt(0,s,1,t),v3(s,0,t));fq(pt(1,-1,s,t),pt(2,-1,s,t),pt(2,1,s,t),pt(1,1,s,t),v3(0,s,t));}
 for(const x of[1,-1])for(const y of[1,-1])for(const z of[1,-1]){const a=pt(0,x,y,z),b2=pt(1,x,y,z),c=pt(2,x,y,z);if(x*y*z>0)tri(a,b2,c);else tri(a,c,b2);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));return g;}
export class Batch{
 constructor(){this.b={};this.m=new THREE.Matrix4();this.st=[];}
 at(x,y,z,ry,fn,s=1){this.st.push(this.m.clone());tm.makeRotationY(ry||0);tm.scale(tv.set(s,s,s));tm.setPosition(x,y,z);this.m.multiply(tm);fn(this);this.m=this.st.pop();return this;}
 atM(M,fn){this.st.push(this.m.clone());this.m.multiply(M);fn(this);this.m=this.st.pop();return this;}
 geo(mat,g,c,M){ // M optional local matrix
  const o=this.b[mat]||(this.b[mat]={p:[],n:[],c:[],u:[],i:[]});const W=M?this.m.clone().multiply(M):this.m;nm.getNormalMatrix(W);const base=o.p.length/3;const P=g.attributes.position,N=g.attributes.normal,UV=g.attributes.uv,C=g.attributes.color;if(c!=null)col.set(c);
  for(let i=0;i<P.count;i++){tv.fromBufferAttribute(P,i).applyMatrix4(W);o.p.push(tv.x,tv.y,tv.z);tv.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();o.n.push(tv.x,tv.y,tv.z);if(C&&c==null)o.c.push(C.getX(i),C.getY(i),C.getZ(i));else o.c.push(col.r,col.g,col.b);UV?o.u.push(UV.getX(i),UV.getY(i)):o.u.push(0,0);}
  const flip=W.determinant()<0;if(g.index){const I=g.index.array;for(let i=0;i<I.length;i+=3)flip?o.i.push(base+I[i],base+I[i+2],base+I[i+1]):o.i.push(base+I[i],base+I[i+1],base+I[i+2]);}else for(let i=0;i<P.count;i+=3)flip?o.i.push(base+i,base+i+2,base+i+1):o.i.push(base+i,base+i+1,base+i+2);return this;}
 M(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){return new THREE.Matrix4().compose(v3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),v3(sx,sy,sz));}
 // y = bottom of box
 box(mat,w,h,d,c,x=0,y=0,z=0,ry=0,rx=0,rz=0){const ts=TS[mat]||1,k=TS[mat]?[w,h,d,ts].map(v=>v.toFixed(3)).join():'u';let g;if(k==='u'){g=boxCache.u||(boxCache.u=new THREE.BoxGeometry(1,1,1));this.geo(mat,g,c,this.M(x,y+h/2,z,rx,ry,rz,w,h,d));if(mat==='glass'){const u=this.b.glass.u,k=4+Math.floor(WR()*10);for(let i=u.length-48;i<u.length;i+=2)u[i]=k+.5;}return this;}g=boxCache[k]||(boxCache[k]=boxGeo(w,h,d,ts));return this.geo(mat,g,c,this.M(x,y+h/2,z,rx,ry,rz));}
 bev(mat,w,h,d,c,x=0,y=0,z=0,b=.03,ry=0,rx=0,rz=0){return this.geo(mat,bevBox(w,h,d,b),c,this.M(x,y+h/2,z,rx,ry,rz));}
 cyl(mat,r1,r2,h,c,x=0,y=0,z=0,seg=12,rx=0,rz=0,ry=0){const k='c'+seg+(r1/r2).toFixed(3);const g=boxCache[k]||(boxCache[k]=new THREE.CylinderGeometry(r1/r2,1,1,seg));return this.geo(mat,g,c,this.M(x,y,z,rx,ry,rz).multiply(this.M(0,h/2,0,0,0,0,r2,h,r2)));}
 sph(mat,r,c,x,y,z,sx=1,sy=1,sz=1,seg=12){const k='s'+seg;const g=boxCache[k]||(boxCache[k]=new THREE.SphereGeometry(1,seg,Math.ceil(seg*.7)));return this.geo(mat,g,c,this.M(x,y,z,0,0,0,r*sx,r*sy,r*sz));}
 tube(mat,a,b,r,c,seg=6){const d=v3().subVectors(b,a),l=d.length();const q=new THREE.Quaternion().setFromUnitVectors(v3(0,1,0),d.divideScalar(l));const g=boxCache['c'+seg+'1.000']||(boxCache['c'+seg+'1.000']=new THREE.CylinderGeometry(1,1,1,seg));return this.geo(mat,g,c,new THREE.Matrix4().compose(v3().addVectors(a,b).multiplyScalar(.5),q,v3(r,l,r)));}
 wire(mat,a,b,sag,r,c,n=8){let p=a;for(let i=1;i<=n;i++){const u=i/n,q=v3().lerpVectors(a,b,u);q.y-=sag*4*u*(1-u);this.tube(mat,p,q,r,c,4);p=q;}return this;}
 plane(mat,w,d,c,x=0,y=0,z=0,ry=0){const ts=TS[mat]||1;const g=new THREE.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*w/ts,uv.getY(i)*d/ts);return this.geo(mat,g,c,this.M(x,y,z,0,ry,0));}
 poly(mat,pts,c){const p=[],n=[],u=[];const ts=TS[mat]||1;const nn=v3().subVectors(pts[1],pts[0]).cross(v3().subVectors(pts[2],pts[0])).normalize();const ax=v3().subVectors(pts[1],pts[0]).normalize(),ay=v3().crossVectors(nn,ax);for(let i=1;i<pts.length-1;i++)for(const q of[pts[0],pts[i],pts[i+1]]){p.push(q.x,q.y,q.z);n.push(nn.x,nn.y,nn.z);const d=v3().subVectors(q,pts[0]);u.push(d.dot(ax)/ts,d.dot(ay)/ts);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return this.geo(mat,g,c);}
 ext(mat,pts,depth,c,M,bev=0){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));const g=new THREE.ExtrudeGeometry(s,{depth:depth-2*bev,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:2});g.translate(0,0,-depth/2+bev);return this.geo(mat,g,c,M);}
 build(parent,{cast=true}={}){const G=new THREE.Group();for(const k in this.b){const o=this.b[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));g.setIndex(o.i);const m=new THREE.Mesh(g,MAT[k]);m.castShadow=cast&&!NOSH[k];m.receiveShadow=k!=='glow'&&k!=='clear'&&k!=='fire';G.add(m);}parent&&parent.add(G);return G;}
}
// text sign (auto-fit), returns mesh facing +z. lines: [[text,scale,color,font]]
export function sign(w,h,lines,{bg='#fff',fg='#111',border=null,glow=false,pad=.1,px=200,r=0,draw,dbl=false}={}){
 const W=Math.min(1024,Math.round(w*px*(w*px<128?2:1))),H=Math.round(W*h/w),c=canvas(W,H),x=c.getContext('2d');if(bg){x.fillStyle=bg;x.beginPath();x.roundRect(0,0,W,H,r*H);x.fill();}if(border){x.strokeStyle=border;x.lineWidth=H*.06;x.beginPath();x.roundRect(H*.05,H*.05,W-H*.1,H-H*.1,r*H);x.stroke();}
 draw&&draw(x,W,H);if(lines.length){const tot=lines.reduce((a,l)=>a+(l[1]||1),0);let y=H*pad;const av=H*(1-2*pad);for(const[t,s=1,cl,f]of lines){const bh=av*s/tot;let fs=bh*.86;x.font=`900 ${fs}px ${f||EN}, ${JP}`;const mw=x.measureText(t).width;if(mw>W*(1-2*pad*.8))fs*=W*(1-2*pad*.8)/mw;x.font=`900 ${fs}px ${f||EN}, ${JP}`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=cl||fg;x.fillText(t,W/2,y+bh/2+fs*.04);y+=bh;}}
 const t=tex(c,false);t.generateMipmaps=true;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),glow?new THREE.MeshBasicMaterial({map:t,transparent:!bg||r>0}):new THREE.MeshLambertMaterial({map:t,transparent:!bg||r>0,alphaTest:(!bg||r>0)?.4:0}));if(dbl)m.material.side=THREE.DoubleSide;if(glow)GLOWS.push(m.material);m.receiveShadow=!glow;return m;}
export const put=(p,o,x,y,z,ry=0)=>{o.position.set(x,y,z);o.rotation.y=ry;p.add(o);return o;};
// ---------- vegetation ----------
export function tree(b,x,z,{h=5,r=1.7,c=['#5f9a3c','#79b24a','#4c8433'],trunk='#6b4d34',seed=1,y=0,n=900}={}){const R=rng(seed*97+3);b.cyl('wood',.09*r/1.5,.17*r/1.5,h*.62,trunk,x,y,z,8);for(let k=0;k<4;k++){const a=k*1.6+R();b.tube('wood',v3(x,y+h*.42,z),v3(x+Math.cos(a)*r*.6,y+h*.68,z+Math.sin(a)*r*.6),.05,trunk);}
 const bl=[];for(let k=0;k<7;k++){const a=k*.9+R()*.6,q=k?r*.55:0;bl.push([x+Math.cos(a)*q,y+h*.72+(R()-.35)*r*.75+(k?0:r*.35),z+Math.sin(a)*q,r*(.5+R()*.2)]);}leaves(b,bl,n,c,R,r*.095);}
const LG=new THREE.BufferGeometry();LG.setAttribute('position',new THREE.Float32BufferAttribute([0,-1,0,.6,0,.12,0,1,0,-.6,0,.12],3));LG.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));LG.setIndex([0,1,2,0,2,3]);
export function leaves(b,bl,n,c,R,s){const tot=bl.reduce((a,q)=>a+q[3]*q[3],0);const o=b.b.leaf||(b.b.leaf={p:[],n:[],c:[],u:[],i:[]});const ce=bl.reduce((a,q)=>a.add(v3(q[0],q[1],q[2])),v3()).multiplyScalar(1/bl.length);const ylo=Math.min(...bl.map(q=>q[1]-q[3])),yhi=Math.max(...bl.map(q=>q[1]+q[3]));
 for(const q of bl){b.sph('leaf',q[3]*.86,c[2],q[0],q[1],q[2],1,.92,1,9);const m=Math.round(n*q[3]*q[3]/tot);for(let i=0;i<m;i++){const u=R()*2-1,a=R()*6.283,s1=Math.sqrt(1-u*u),d=v3(Math.cos(a)*s1,u,Math.sin(a)*s1),p=v3(q[0],q[1],q[2]).addScaledVector(d,q[3]*(.82+R()*.24));const qn=new THREE.Quaternion().setFromUnitVectors(v3(0,0,1),d).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((R()-.5)*1.1,(R()-.5)*1.1,R()*6.28)));const base=o.p.length/3;const N=v3().subVectors(p,ce).normalize().lerp(d,.5).normalize();const W=b.m;const sc=s*(.75+R()*.6);
  col.set(c[R()<.5?0:1]).multiplyScalar(.72+.5*(p.y-ylo)/(yhi-ylo)+(R()-.5)*.12);for(let k=0;k<4;k++){tv.fromBufferAttribute(LG.attributes.position,k).multiplyScalar(sc).applyQuaternion(qn).add(p).applyMatrix4(W);o.p.push(tv.x,tv.y,tv.z);const nn=N.clone().transformDirection(W);o.n.push(nn.x,nn.y,nn.z);o.c.push(col.r,col.g,col.b);o.u.push(0,0);}o.i.push(base,base+1,base+2,base,base+2,base+3);}}}
export function bush(b,x,z,r=.5,c=['#5d9440','#77ab50','#4a7d34'],seed=1,y=0,n=90){const R=rng(seed*31+7);leaves(b,[[x,y+r*.6,z,r],[x+r*.6,y+r*.45,z+r*.2,r*.7],[x-r*.55,y+r*.45,z-r*.15,r*.72]],n,c,R,r*.16);}
export function flowers(b,x,z,w,d,n,cols,seed=1,y=0){const R=rng(seed);for(let i=0;i<n;i++){const px=x+(R()-.5)*w,pz=z+(R()-.5)*d,h=.12+R()*.14;b.box('leaf',.015,h,.015,'#4d8a35',px,y,pz);b.sph('leaf',.045,cols[i%cols.length],px,y+h,pz,1,.7,1,6);}}
export function grass(b,x0,z0,x1,z1,n,seed=1,y=0,c=['#6fa544','#5e9439','#86b858'],hh=.13){const R=rng(seed);const o=b.b.leaf||(b.b.leaf={p:[],n:[],c:[],u:[],i:[]});for(let i=0;i<n;i++){const x=lerp(x0,x1,R()),z=lerp(z0,z1,R()),a=R()*6.28;if(grass.ex&&grass.ex.some(e=>x>e[0]&&x<e[1]&&z>e[2]&&z<e[3]))continue;const h=hh*(.5+R()*.8),w=.022+hh*.06;const B=o.p.length/3;col.set(c[i%3]);for(const[p,q]of[[-1,0],[1,0],[0,1]]){tv.set(x+Math.cos(a)*w*p+(q?(Math.sin(a)*h*.4):0),y+q*h,z+Math.sin(a)*w*p+(q?Math.cos(a)*h*.4:0)).applyMatrix4(b.m);o.p.push(tv.x,tv.y,tv.z);o.n.push(0,1,0);const k=q?1.15:.72;o.c.push(col.r*k,col.g*k,col.b*k);o.u.push(0,0);}o.i.push(B,B+1,B+2);}}
// ---------- sky ----------
export function sky(top,mid,hor){const m=new THREE.Mesh(new THREE.SphereGeometry(900,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color(top)},b:{value:new THREE.Color(mid)},c:{value:new THREE.Color(hor)}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 a,b,c;void main(){float h=normalize(p).y;vec3 k=mix(c,b,smoothstep(-.02,.16,h));k=mix(k,a,smoothstep(.12,.7,h));gl_FragColor=vec4(k,1.);}'}));m.frustumCulled=false;m.renderOrder=-10;return m;}
export function cloudField(g,n,{r=260,y=60,seed=3,s=1}={}){const R=rng(seed),L=[];const mat=new THREE.MeshLambertMaterial({color:'#fff',emissive:'#8fa8c0',emissiveIntensity:.55,fog:false});for(let i=0;i<n;i++){const b=new Batch();const k=5+Math.floor(R()*4);for(let j=0;j<k;j++){const u=j/(k-1)*2-1;b.sph('matte',(5+R()*4)*(1.15-Math.abs(u)*.6)*s,'#fff',u*14*s,(1-Math.abs(u))*3*s*R(),(R()-.5)*7*s,1.2,.62,1,12);}CLOUDS.push(mat);const c=b.build(g,{cast:false});c.children.forEach(m=>{m.material=mat;m.receiveShadow=false;});const a=R()*6.28;c.position.set(Math.cos(a)*r*(.6+R()*.6),y*(.8+R()*.7),Math.sin(a)*r*(.6+R()*.6));L.push(c);c.userData.x=c.position.x;}return t=>L.forEach((c,i)=>c.position.x=c.userData.x+t*(1.1+i%3*.4));}
// ---------- waving flag ----------
export function flagTex(k){const c=canvas(600,k==='us'?316:400),x=c.getContext('2d'),H=c.height;if(k==='us'){for(let i=0;i<13;i++){x.fillStyle=i%2?'#fff':'#B22234';x.fillRect(0,i*H/13,600,H/13+1);}x.fillStyle='#3C3B6E';const uw=240,uh=H*7/13;x.fillRect(0,0,uw,uh);x.fillStyle='#fff';for(let r=0;r<9;r++)for(let q=0;q<(r%2?5:6);q++){const cx=uw*(q*2+1+(r%2))/12,cy=uh*(r+1)/10;x.beginPath();for(let j=0;j<10;j++){const a=-Math.PI/2+j*Math.PI/5,rr=j%2?3.7:9.4;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}x.fill();}}else{x.fillStyle='#fff';x.fillRect(0,0,600,400);x.fillStyle='#BC002D';x.beginPath();x.arc(300,200,120,0,7);x.fill();}return tex(c,false);}
const FT={};export const ftex=k=>FT[k]||(FT[k]=flagTex(k));
export function flag(k,w,h){const g=new THREE.PlaneGeometry(w,h,16,6);g.translate(w/2,0,0);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:ftex(k),side:THREE.DoubleSide}));m.castShadow=true;const P=g.attributes.position,X=Float32Array.from(P.array);m.userData.wave=t=>{for(let i=0;i<P.count;i++){const x=X[i*3],u=x/w;P.setZ(i,Math.sin(u*5.2-t*4.2+X[i*3+1]*1.4)*.12*w*u);P.setY(i,X[i*3+1]-u*u*.06*h);}P.needsUpdate=true;g.computeVertexNormals();};m.userData.wave(0);return m;}
