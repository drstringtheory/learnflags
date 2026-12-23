// shared scene helpers: pooled actors (nothing stale stays visible), walkers, flyers, jumpers, map/globe shots
import { THREE, v3, Batch, MAT, sign, put, rng, lerp, clamp, ss, eio, eo, ei, back, glide, U, canvas, JP } from './core.js';
import * as E from './env_us.js'; import * as J from './env_jp.js'; import * as X from './env_misc.js'; import * as V from './vehicles.js'; import * as F from './fx.js';
import { Human, CAST, crowd, onPath } from './people.js';
export { E, J, X, V, F, Human, CAST, crowd, onPath };
export const PI=Math.PI, H2=PI/2, C={}, G=(k,f)=>C[k]||(C[k]=f());
const catm=(a,b,c,d,u)=>.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u);
export const cam=(u,K,e=glide)=>{const n=K.length-1,q=e(u)*n,i=Math.min(n-1,Math.floor(q)),f=q-i;const o=[];for(let k=0;k<7;k++){const g=j=>{const r=K[clamp(j,0,n)];return r[k]===undefined?46:r[k];};o.push(n===1?lerp(g(0),g(1),f):catm(i>0?g(i-1):2*g(0)-g(1),g(i),g(i+1),i+2<=n?g(i+2):2*g(n)-g(n-1),f));}return{p:o.slice(0,3),l:o.slice(3,6),f:o[6]};};
let cur=null,gy=()=>0;
export const begin=(S,t,g)=>{cur=S;S.pool||(S.pool={});for(const k in S.pool){const o=S.pool[k];(o.g||o).visible=false;}gy=g||(()=>0);S.up(t);return S;};
export const get=(k,f)=>{let o=cur.pool[k];if(!o){o=f(cur);const q=o.g||o;if(!q.parent)cur.s.add(q);cur.pool[k]=o;}(o.g||o).visible=true;return o;};
export const who=(c,id=0)=>get('h'+c+id,()=>new Human(CAST[c]));
export const cr=(k,c,id=0)=>get('c'+c+k+'_'+id,()=>crowd(1+(k-1)%12,c));
export const at=(h,x,z,ry=0,y)=>{h.g.position.set(x,y===undefined?gy(x,z):y,z);h.g.rotation.set(0,ry,0);return h;};
export const place=(o,x,y,z,ry=0)=>{const g=o.g||o;g.position.set(x,y,z);g.rotation.set(0,ry,0);return o;};
const wp=v3();
export const wr=(h,side)=>{h.g.updateMatrixWorld(true);return h.b['wr'+side].getWorldPosition(v3());};
export const hold=(h,o,side='L',dy=-.03,yaw=0,f=0)=>{const w=wr(h,side);o.position.set(w.x+Math.sin(h.g.rotation.y)*f,w.y+dy-.05,w.z+Math.cos(h.g.rotation.y)*f);o.rotation.set(0,h.g.rotation.y+yaw,0);return o;};
export const carryPose=(h,y=.98)=>{h.hand('L',v3(.3,y+.02,.33),v3(.8,-.4,-.7));h.hand('R',v3(-.3,y+.02,.33),v3(-.8,-.4,-.7));};
export const carry=(h,c,y=.98)=>{carryPose(h,y);const s=h.s,a=h.g.rotation.y;c.position.set(h.g.position.x+Math.sin(a)*.42*s,h.g.position.y+(y-.12)*s,h.g.position.z+Math.cos(a)*.42*s);c.rotation.y=a;};
export const wk=(h,s,x,z,dx,dz,v,o={})=>{const d=v*s,l=Math.hypot(dx,dz);const X=x+dx/l*d,Z=z+dz/l*d;at(h,X,Z,Math.atan2(dx,dz),o.y);h.walk(d+(o.off||0),o);if(o.e&&h.expr)h.expr(o.e,s+x);return h;};
// lists of extras: walk [k,x,z,dx,dz,v] / stand [k,x,z,ry]
export const W=(c,s,L,o={})=>L.map(([k,x,z,dx,dz,v],i)=>wk(cr(k,c,'w'+i),s,x,z,dx,dz,v||1.3,{off:i*.37,...o}));
export const ST=(c,t,L,o={})=>L.map(([k,x,z,ry,q={}],i)=>{const h=at(cr(k,c,'s'+i),x,z,ry,q.y);h.stand(t,{ph:i*1.7,look:Math.sin(t*.8+i*1.9)*.5,...o,...q});return h;});
export const wave=(h,t,s='R',i=0)=>h.hand(s,v3(s==='R'?-.5:.5,1.64+Math.sin(t*9+i)*.05,.12));
export const cheer=(h,t,i=0)=>{h.hand('L',v3(.34,1.86+Math.sin(t*7+i)*.06,.1));h.hand('R',v3(-.34,1.86+Math.cos(t*7+i)*.06,.1));};
export class Rider{constructor(h,bk){this.h=h;this.bk=bk;this.g=new THREE.Group();this.g.add(bk,h.g);}go(x,z,ry,d,o={},y=0){this.g.position.set(x,y,z);this.g.rotation.y=ry;V.ride(this.h,this.bk,d,o);return this;}}
export const rider=(k,c,col)=>get('r'+c+k,()=>new Rider(crowd(k,c),V.bike(col||'#5a9bd0',{basket:c==='jp',jp:c==='jp'})));
export const car=(kind,col,x,z,ry,d=0,y=0,id='')=>{const v=get('v'+kind+col+id,()=>V.usCar(kind,col));place(v,x,y,z,ry);V.roll(v,d);return v;};
export const grp=f=>{const g=new THREE.Group(),b=new Batch();f(b,g);b.build(g);g.userData.dyn=1;return g;};
export const prop=(k,f)=>get('p'+k,f);
export const briefcase=()=>grp(b=>{b.bev('gloss',.1,.27,.38,'#1c1d22',0,-.31,0,.025);b.box('metal',.105,.03,.04,'#c9b26a',0,-.14,.1);b.box('metal',.105,.03,.04,'#c9b26a',0,-.14,-.1);for(const s of[1,-1])b.tube('matte',v3(0,-.05,s*.07),v3(0,.0,s*.05),.011,'#111',6);b.tube('matte',v3(0,.0,-.05),v3(0,.0,.05),.013,'#111',6);});
export const signpost=(w,h,l,o,ph=2.2)=>{const g=new THREE.Group(),b=new Batch();b.cyl('metal',.04,.04,ph+h,'#8d9298',0,0,-.05,10);b.cyl('concrete',.24,.28,.12,'#8d8a82',0,0,-.05,14);b.build(g);put(g,sign(w,h,l,{dbl:true,...o}),0,ph+h/2,0);g.userData.dyn=1;return g;};
// flat paint on the ground
export const flat=(w,h,draw)=>{const m=sign(w,h,[],{bg:null,draw,px:120});m.geometry.rotateX(-H2);m.material.polygonOffset=true;m.material.polygonOffsetFactor=-6;m.material.polygonOffsetUnits=-6;m.userData.dyn=1;return m;};
// ---- flying: body tilted forward around the hips. pitch 0 = upright, 1.4 = superman
export const fly=(h,x,y,z,ry,p,t,{arms='fwd',ph=0,look=0,leg=1,roll=0}={})=>{h.reset();const P0=p;p=clamp(p,0,1.4);const b=h.b,q=t*2.1+ph;b.spine.rotation.x=-.1*p;b.chest.rotation.x=-.12*p;b.neck.rotation.x=-.32*p;b.head.rotation.set(-.42*p,look*.6,0);const k=Math.sin(q*1.4)*.05*leg,l=lerp(.0,.10,p/1.4);
 h.foot('L',.09,.12-l*.3,-.03-l+k,lerp(.35,1.0,Math.min(1,p)),.05);h.foot('R',-.09,.17,-.05-l-k,lerp(.35,1.0,Math.min(1,p)),-.05);
 if(arms==='fwd'){h.hand('R',v3(-.17,lerp(1.2,2.0,Math.min(1,p)),lerp(.35,.2,p)),v3(-1,-.2,0));h.hand('L',v3(.3,.88,-.08+k));}else if(arms==='side'){h.hand('L',v3(.3,.88,-.1+k));h.hand('R',v3(-.3,.88,-.1-k));}else if(arms==='wide'){h.hand('L',v3(.66,1.34+k,.02));h.hand('R',v3(-.66,1.34-k,.02));}else if(arms==='hover'){h.hand('L',v3(.46,1.02+k,.1));h.hand('R',v3(-.46,1.02-k,.1));}
 const e=new THREE.Euler(P0,ry,roll,'YXZ');h.g.rotation.copy(e);const o=v3(0,.95*h.s,0).applyEuler(e);h.g.position.set(x-o.x,y-o.y+Math.sin(q)*.05,z-o.z);return h;};
export const FL=(c,t,L,o={})=>L.map(([k,x,y,z,ry,p,v=0,q={}],i)=>{const d=v*t;return fly(cr(k,c,'f'+i),x+Math.sin(ry)*d,y,z+Math.cos(ry)*d,ry,p,t,{ph:i*1.3,...o,...q});});
// ---- low-gravity hop: a = airtime, x moves dist per hop. returns height
export const hopY=(u,H)=>4*H*u*(1-u);
export const hop=(h,s,x,z,ry,{H=2.2,T=Math.sqrt(8*H/1.62),D=0,c=.35,off=0,arms=1,y,look=0,once}={})=>{if(once&&s+off>T+c)s=T+c-1e-4-off;const P=T+c,q=(s+off)/P,n=Math.floor(q),r=(q-n)*P;const air=r>c?(r-c)/T:0;const yy=hopY(air,H);const d=(n+air)*D;const X=x+Math.sin(ry)*d,Z=z+Math.cos(ry)*d;h.reset();const b=h.b;const sq=r<c?Math.sin(r/c*PI):0;b.hips.position.y-=.26*sq+.01;b.hips.position.z-=.08*sq;b.spine.rotation.x=.35*sq+.06;b.head.rotation.set(-.2*sq+(air>.5?.18:-.05),look,0);const tk=Math.sin(Math.min(1,air*1.02)*PI);
 h.foot('L',.11,.085+.24*tk,.02+.1*tk,.5*tk,.1);h.foot('R',-.11,.085+.1*tk,-.05-.22*tk,.8*tk,-.1);const a=arms*(tk*.75);h.hand('L',v3(.3+.3*a,.88+.45*a+Math.sin(s*2.2)*.05*a,.06));h.hand('R',v3(-.3-.3*a,.88+.45*a-Math.sin(s*2.2)*.05*a,.06));at(h,X,Z,ry,(y===undefined?gy(X,Z):y)+yy);h.air=air;h.yy=yy;return h;};
export const HP=(c,s,L,o={})=>L.map(([k,x,z,ry,q={}],i)=>hop(cr(k,c,'j'+i),s,x,z,ry,{off:i*1.13,H:1.1+(i%3)*.45,...o,...q}));
// ================= globe / map =================
const pulse=(t,a,b)=>a+(b-a)*(.5+.5*Math.sin(t*5.2));
const gv=(S,t,K)=>{S.up(t);const q=X.over(K.lon,K.lat,K.d);S.sun.position.copy(X.over(K.lon-38+(K.sun||0),K.lat+16,60));S.face({position:v3(q.x,q.y,q.z)});return{S,cam:{p:[q.x,q.y,q.z],l:[0,-(K.dy||0),0],f:K.f||31},near:1,ao:0};};
const DV=1.35;
// opening: both countries light up, then a dive to one of them (us|jp)
export function open(t,T,to='us'){const S=G('globe',X.globe);const e=eo(clamp(t/1.3)),z=ei(clamp((t-DV+.0)/(T-DV)))*.0+Math.pow(clamp((t-(T-.75))/.75),2.2);S.us.material.opacity=ss(.05,.35,t)*pulse(t,.62,.95)*(1-z*.6);S.jp.material.opacity=ss(.3,.6,t)*pulse(t+.5,.7,1)*(1-z*.6);S.others.material.opacity=0;S.pu.g.scale.setScalar(Math.max(.001,back(clamp((t-.02)/.4))));S.pj.g.scale.setScalar(Math.max(.001,back(clamp((t-.25)/.4))));const L=to==='us'?[-97,40]:[-222,37];
 return gv(S,t,{lon:lerp(lerp(-160,-166,e),L[0],eio(clamp((t-(T-1.0))/1.0))),lat:lerp(lerp(41,45,e),L[1],eio(clamp((t-(T-1.0))/1.0))),d:lerp(lerp(78,62,e),13.5,z),dy:-1.2*(1-z)*-1*-1});}
// outro: pull back so the loop lands on the opening framing
export function outro(s,T,from='us'){const S=G('globe',X.globe),u=clamp(s/T),e=eo(clamp(u*1.1));S.us.material.opacity=ss(.1,.5,u)*.9;S.jp.material.opacity=ss(.1,.5,u)*.9;S.others.material.opacity=0;S.pu.g.scale.setScalar(Math.max(.001,back(clamp((u-.1)/.3))));S.pj.g.scale.setScalar(Math.max(.001,back(clamp((u-.2)/.3))));return gv(S,s-T,{lon:lerp(from==='us'?-110:-215,-160,e),lat:lerp(40,41,e),d:lerp(15,78,e),dy:-1.2*e});}
// finale on the flag map: neutral pan over both countries, then onto the winner at time tw
export function finale(s,tw,dur,win,o={}){const S=G('map',X.flagMap);begin(S,s+3);const g=ss(tw,tw+.9,s);const c=win==='jp'?S.jpC:S.usC;S.glow.position.copy(c).add(v3(0,7,2));S.glow.intensity=g*(win==='jp'?95:130);S.halo.position.set(c.x,-.45,c.z);S.halo.scale.setScalar(win==='jp'?1:1.5);S.halo.material.opacity=g*(.5+.15*Math.sin(s*3));
 const A=[-3.2,74,86,-2.6,0,16,44],B=[-2.2,64,75,-2.4,0,13,44];const Z=win==='jp'?[[9,38,46,8.4,0,7,43],[12.6,21,31,12.2,0,4.4,43]]:[[-7,40,40,-7.5,0,2,45],[-9.5,28,25,-9,0,-3.4,47]];
 const c1=cam(clamp(s/tw),[A,B],u=>u),k=eio(clamp((s-tw+.25)/1.5)),c2=cam(clamp((s-tw)/(dur-tw)),Z);const m=(a,b)=>a.map((v,i)=>lerp(v,b[i],k));return{S,cam:{p:m(c1.p,c2.p),l:m(c1.l,c2.l),f:lerp(c1.f,c2.f,k)},sh:[0,0,0,34],near:1,...o};}
// ---- timeline
export const timeline=(TL,T)=>({CUTS:TL.map(q=>q[0]),shot:t=>{let i=0;while(i<TL.length-1&&t>=TL[i+1][0]-1e-6)i++;const a=TL[i][0],b=i<TL.length-1?TL[i+1][0]:T;return TL[i][1](t-a,t,clamp((t-a)/(b-a)),b-a);}});
// ---- common sets
export const sub=(k='sub',w=0)=>G(k,()=>{const S=E.suburb(w);return S.done();});
export const jp=(k='jp',w=0)=>G(k,()=>{const S=J.jpStreet(w);S.done();S.setTrain(-300);S.setTrain2(300);S.alarm=false;S.gate(0);return S;});
export const sta=()=>G('sta',()=>{const S=J.station();S.done();return S;});
export const mkt=()=>G('mkt',E.market); export const hwy=()=>G('hwy',E.highway);
export const twn=()=>G('twn',()=>E.town().done()); export const rur=()=>G('rur',()=>J.rural().done()); export const apt=()=>G('apt',()=>J.apartment().done()); export const ais=()=>G('ais',()=>X.aisle().done());
// cars of the street sets: solid and optionally hidden
export const carsOn=(S,on)=>S.cars.forEach(c=>{c.visible=on;c.userData.set&&on&&c.userData.set(0);});
export const jpTr=(S,o={})=>{S.alarm=!!o.alarm;S.gate(o.gate||0);S.setTrain(o.a===undefined?-300:o.a);S.setTrain2(o.b===undefined?300:o.b);};
