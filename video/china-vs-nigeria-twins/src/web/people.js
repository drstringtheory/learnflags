import { THREE, v3, rng, lerp, clamp, ss, Batch, MAT, bevBox } from './core.js';
// ===== Organic characters: garments are smooth-blended distance fields, meshed with surface nets and skinned to a skeleton =====
const J={hips:[0,.93,0],spine:[0,1.06,0],chest:[0,1.22,0],neck:[0,1.435,0],head:[0,1.5,.005],
 shL:[.178,1.365,0],elL:[.262,1.115,-.005],wrL:[.335,.885,.01],hipL:[.088,.9,0],knL:[.094,.49,.008],anL:[.096,.085,-.012],
};for(const k of['sh','el','wr','hip','kn','an'])J[k+'R']=[-J[k+'L'][0],J[k+'L'][1],J[k+'L'][2]];
const PAR={hips:null,spine:'hips',chest:'spine',neck:'chest',head:'neck',shL:'chest',elL:'shL',wrL:'elL',shR:'chest',elR:'shR',wrR:'elR',hipL:'hips',knL:'hipL',anL:'knL',hipR:'hips',knR:'hipR',anR:'knR'};
const BN=Object.keys(PAR);const BI=Object.fromEntries(BN.map((b,i)=>[b,i]));
// primitives → signed distance
const ell=(c,r,b)=>({b,c,R:Math.max(...r),f:(x,y,z)=>{x-=c[0];y-=c[1];z-=c[2];const k0=Math.hypot(x/r[0],y/r[1],z/r[2]),k1=Math.hypot(x/r[0]/r[0],y/r[1]/r[1],z/r[2]/r[2]);return k1<1e-6?-Math.min(...r):k0*(k0-1)/k1;}});
const cone=(a,b2,r1,r2,b,{sq=1,cut0,cut1}={})=>{const d=[b2[0]-a[0],b2[1]-a[1],b2[2]-a[2]],l2=d[0]**2+d[1]**2+d[2]**2,l=Math.sqrt(l2);return{b,c:a,R:l+r1,f:(x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2];let h=(px*d[0]+py*d[1]+pz*d[2])/l2;const hr=h;h=clamp(h);let q=Math.hypot(px-d[0]*h,py-d[1]*h,(pz-d[2]*h)/sq)-lerp(r1,r2,h);if(cut1!=null)q=Math.max(q,(hr-cut1)*l);if(cut0!=null)q=Math.max(q,(cut0-hr)*l);return q;}};};
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
export{ell,cone,mesh as sdf};
function mesh(prims,k,cell,color,out,post,free){ // surface nets
 let lo=[9,9,9],hi=[-9,-9,-9];
 for(const p of prims){for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p.c[i]-p.R-.05);hi[i]=Math.max(hi[i],p.c[i]+p.R+.05);}}
 if(!free){lo[1]=Math.max(lo[1],-.03);hi[0]=Math.min(hi[0],.52);lo[0]=Math.max(lo[0],-.52);}const cf=typeof color==='function'?color:null;if(cf)color='#fff';
 const F=(x,y,z)=>{let d=9;for(const p of prims)d=smin(d,p.f(x,y,z),k);if(post)d=post(x,y,z,d);return d;};
 const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/cell)+1),N=n[0]*n[1]*n[2],V=new Float32Array(N);
 const ix=(i,j,l)=>i+n[0]*(j+n[1]*l);
 for(let l=0;l<n[2];l++)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++)V[ix(i,j,l)]=F(lo[0]+i*cell,lo[1]+j*cell,lo[2]+l*cell);
 const id=new Int32Array(N).fill(-1),base=out.p.length/3;let cnt=0;const c=new THREE.Color(color);
 for(let l=0;l<n[2]-1;l++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){let m=0,sx=0,sy=0,sz=0;const g=[];for(let q=0;q<8;q++)g.push(V[ix(i+(q&1),j+(q>>1&1),l+(q>>2&1))]);const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];for(const[a,b]of E){if((g[a]<0)!==(g[b]<0)){const t=g[a]/(g[a]-g[b]);sx+=lerp(a&1,b&1,t);sy+=lerp(a>>1&1,b>>1&1,t);sz+=lerp(a>>2&1,b>>2&1,t);m++;}}
  if(!m)continue;let x=lo[0]+(i+sx/m)*cell,y=lo[1]+(j+sy/m)*cell,z=lo[2]+(l+sz/m)*cell;const e=cell*.6;let nx,ny,nz,L;for(let it=0;it<2;it++){nx=F(x+e,y,z)-F(x-e,y,z);ny=F(x,y+e,z)-F(x,y-e,z);nz=F(x,y,z+e)-F(x,y,z-e);L=Math.hypot(nx,ny,nz)||1;const d=F(x,y,z)*.7;if(!it){x-=nx/L*d;y-=ny/L*d;z-=nz/L*d;}}
  out.p.push(x,y,z);out.n.push(nx/L,ny/L,nz/L);if(cf)c.copy(cf(x,y,z));out.c.push(c.r,c.g,c.b);if(free)id[ix(i,j,l)]=base+cnt++;if(free)continue;
  const w={};for(const p of prims){const a=Math.exp(-Math.max(p.f(x,y,z),-.05)/.022);for(const[b,s]of(Array.isArray(p.b)?p.b:[[p.b,1]]))w[b]=(w[b]||0)+a*(typeof s==='function'?s(x,y,z):s);}
  const S=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4),t=S.reduce((a,b)=>a+b[1],0);for(let q=0;q<4;q++){out.si.push(S[q]?BI[S[q][0]]:0);out.sw.push(S[q]?S[q][1]/t:0);}id[ix(i,j,l)]=base+cnt++;}
 for(let l=1;l<n[2]-1;l++)for(let j=1;j<n[1]-1;j++)for(let i=1;i<n[0]-1;i++){const a=V[ix(i,j,l)]<0;const q=(A,B,C,D,f)=>{if(A<0||B<0||C<0||D<0)return;f?out.i.push(A,B,C,A,C,D):out.i.push(A,C,B,A,D,C);};
  if(a!==(V[ix(i+1,j,l)]<0))q(id[ix(i,j-1,l-1)],id[ix(i,j,l-1)],id[ix(i,j,l)],id[ix(i,j-1,l)],a);
  if(a!==(V[ix(i,j+1,l)]<0))q(id[ix(i-1,j,l-1)],id[ix(i-1,j,l)],id[ix(i,j,l)],id[ix(i,j,l-1)],a);
  if(a!==(V[ix(i,j,l+1)]<0))q(id[ix(i-1,j-1,l)],id[ix(i,j-1,l)],id[ix(i,j,l)],id[ix(i-1,j,l)],a);}
}
const rigid=(out,batch,bone)=>{for(const k in batch.b){const o=batch.b[k],B=out.p.length/3;out.p.push(...o.p);out.n.push(...o.n);out.c.push(...o.c);for(let i=0;i<o.p.length/3;i++){out.si.push(BI[bone],0,0,0);out.sw.push(1,0,0,0);}for(const i of o.i)out.i.push(i+B);}};
export const cache={};export const stats={fresh:0};
const PT={};const pcol=(c1,p)=>{if(!p)return c1;const a=new THREE.Color(c1),b=new THREE.Color(p.c),e=new THREE.Color(p.d||p.c),s=p.s||22;return(x,y,z)=>{const u=Math.atan2(x,z+.0001)*.16;if(p.t==='stripe')return Math.sin(y*s*4)>.35?b:a;if(p.t==='vert')return Math.sin(u*s*5)>.5?b:a;if(p.t==='check')return(Math.sin(y*s*3)>.55||Math.sin(u*s*4)>.55)?b:a;const q=Math.sin(u*s*4+Math.sin(y*s*2)*1.2)*Math.sin(y*s*3.4);return q>.42?b:q<-.5?e:a;};};
function geometry(o){const key=JSON.stringify(o);if(cache[key])return cache[key];stats.fresh++;
 const out={p:[],n:[],c:[],si:[],sw:[],i:[]},cell=o.lod?.021:.0125,g=o.girth||1,fem=o.fem?1:0;
 const sk=o.skin||'#e3ac85';const hy=1.625; // head centre
 // head + neck + ears + nose
 const H=[ell([0,hy+.018,-.006],[.111,.128,.122],'head'),ell([0,hy-.064,.022],[.066+.010*(1-fem),.066,.08],'head'),cone([0,1.40,-.012],[0,1.53,0],.052-.006*fem,.05-.006*fem,[['neck',1],['head',.4]])];
 for(const s of[1,-1])H.push(ell([s*.112,hy-.012,-.004],[.018,.032,.022],'head'));
 mesh(H,.05,cell,sk,out);
 mesh([ell([0,hy-.022,.122],[.0155,.022,.022],'head')],.01,Math.min(cell,.009),new THREE.Color(sk).multiplyScalar(.95),out);
 // arms / hands
 const long=o.sleeve!=='short';for(const s of['L','R']){const m=s==='L'?1:-1,W=J['wr'+s],E=J['el'+s],S=J['sh'+s];const dx=(W[0]-E[0]),dy=(W[1]-E[1]);const hx=W[0]+dx*.24,hy2=W[1]+dy*.24;
  const A=[cone(E,W,.036,.027,[['el'+s,1]]),ell([hx,hy2,W[2]+.004],[.022,.052,.036],'wr'+s),cone([W[0]+dx*.1,W[1]+dy*.1,W[2]+.02],[hx-m*.004,hy2-.018,W[2]+.052],.0135,.0115,'wr'+s),ell([hx+dx*.17,hy2+dy*.2,W[2]+.006],[.017,.036,.032],'wr'+s)];if(!long)A.push(cone([lerp(S[0],E[0],.45),lerp(S[1],E[1],.45),0],E,.042,.037,'sh'+s));mesh(A,.028,cell*.85,sk,out);}
 // top garment
 const tc=pcol(o.top||'#8db6e0',o.pat),tc0=o.top||'#8db6e0',th=o.coat?.014:.004;
 const T=[ell([0,1.255,-.004],[(.158-.016*fem)*g+th,.165,(.106)*g+th],'chest'),ell([0,1.09,0],[(.14-.012*fem)*g+th,.16,(.108)*(g>1?g*1.12:g)+th],'spine'),ell([0,.965,-.002],[(.148+.008*fem)*g+th,.085+(o.coat?.05:0),(.116)*g+th],'hips'),cone([.1,1.385,-.008],[-.1,1.385,-.008],.058+th,.058+th,'chest')];
 if(fem)T.push(ell([0,1.27,.055],[.112,.06,.062],'chest'));
 for(const s of['L','R']){const S=J['sh'+s],E=J['el'+s],W=J['wr'+s];if(long){T.push(cone(S,E,.056*Math.sqrt(g)+th,.046+th,'sh'+s),cone(E,W,.045+th,.036+th,'el'+s,{cut1:.97}));}else T.push(cone(S,E,.056*Math.sqrt(g)+th,.055+th,'sh'+s,{cut1:.52}));}
 mesh(T,.055,cell,tc,out,(x,y,z,d)=>Math.max(d,(o.coat?.80:.885)-y));
 if(o.tunic){const L=o.tunic,wl=[['hips',1],['hipL',(x)=>.8*ss(-.04,.1,x)],['hipR',(x)=>.8*ss(-.04,.1,-x)]];mesh([ell([0,.95,0],[.158*g,.09,.125*g],'hips'),cone([0,.98,0],[0,L-.05,0],.142*g,.178*g,wl,{sq:.84,cut1:.95})],.04,cell,tc,out);}
 if(o.sash){const S=o.sash;mesh([cone([.115,1.4,-.02],[.1,1.33,.105*g],.05,.052,'chest',{sq:1}),cone([.1,1.33,.105*g],[-.04,1.12,.125*g],.052,.06,[['chest',.6],['spine',.4]]),cone([-.04,1.12,.125*g],[-.15*g,.96,.06],.06,.05,'hips'),cone([.12,1.4,-.03],[.09,1.12,-.125*g],.05,.07,'chest'),cone([.09,1.12,-.125*g],[.07,.72,-.16*g],.07,.075,[['spine',.5],['hips',.5]])],.05,cell,S,out);}
 // bottom garment
 const bc=pcol(o.bottom||'#4a5568',o.patB);
 if(o.skirt){const L=o.skirt;const wl=[['hips',1],['hipL',(x)=>.9*ss(-.04,.1,x)],['hipR',(x)=>.9*ss(-.04,.1,-x)]];mesh([ell([0,.93,0],[.155*g,.09,.122*g],'hips'),cone([0,.95,0],[0,L-.06,0],.135*g,.2*g,wl,{sq:.86,cut1:.94})],.04,cell,bc,out);
  for(const s of['L','R'])mesh([cone(J['hip'+s],J['kn'+s],.066,.05,'hip'+s),cone(J['kn'+s],J['an'+s],.05,.033,'kn'+s)],.03,cell,o.legs||sk,out);}
 else{const sh=o.shorts;const P=[ell([0,.925,-.004],[.15*g,.1,.12*g],'hips')];for(const s of['L','R']){P.push(cone(J['hip'+s],J['kn'+s],.083*Math.sqrt(g),.06+(sh?.012:0),'hip'+s,sh?{cut1:.8}:{}));if(!sh)P.push(cone(J['kn'+s],[J['an'+s][0],.05,J['an'+s][2]],.059,.05,'kn'+s,{cut1:.95}));}
  mesh(P,.045,cell,bc,out);if(sh)for(const s of['L','R'])mesh([cone(J['hip'+s],J['kn'+s],.062,.05,'hip'+s),cone(J['kn'+s],J['an'+s],.05,.034,'kn'+s)],.03,cell,sk,out);}
 for(const s of['L','R']){const A=J['an'+s];mesh([ell([A[0],.052,.045],[.046,.044,.1],'an'+s),ell([A[0],.066,-.035],[.043,.056,.055],'an'+s)],.04,cell*.85,o.shoes||'#3b2a20',out,(x,y,z,d)=>Math.max(d,.014-y));mesh([ell([A[0],.016,.042],[.05,.03,.108],'an'+s),ell([A[0],.016,-.035],[.046,.03,.062],'an'+s)],.05,cell,o.sole||'#e8e4da',out,(x,y,z,d)=>Math.max(d,y-.026,.001-y));}
 // hair
 const hc=o.hairCol||'#3a2618',st=o.hair||'short';
 if(st==='hijab'){const hcol=o.hijab||'#d9c7e0';mesh([ell([0,hy+.03,-.012],[.134,.137,.137],'head'),ell([0,hy-.07,-.01],[.122,.12,.112],'head'),cone([0,1.44,0],[0,1.33,.01],.1,.14,[['neck',.4],['chest',.6]]),ell([0,1.33,.0],[.185,.085,.135],'chest')],.05,cell,hcol,out,(x,y,z,d)=>Math.max(d,-(Math.hypot(x/.082,(y-hy+.012)/.103)-1)*.08<0?d:Math.min(z-.03,.02)));}
 if(st!=='bald'&&st!=='hijab'){const cap=ell([0,hy+.034,-.02],[.127,.132,.132],'head');const face=(x,y,z)=>{ // positive inside the face opening
   const line=hy+(st==='fringe'||st==='bob'?.052:st==='side'?.075+x*.18:.082)-Math.abs(x)*.12;const f=Math.min(z-.022+(y<hy-.02?.0:0),line-y);return f;};
  const HP=[cap];if(st==='short'||st==='side'||st==='grey')HP.push(ell([(st==='side'?-.03:0),hy+.128,.052],[.088,.042,.062],'head'));
  if(st==='curly'){for(let k=0;k<13;k++){const a=k*2.4,r=.1*Math.sqrt(k/13);HP.push(ell([Math.cos(a)*r,hy+.13-r*.35,-.02+Math.sin(a)*r],[.046,.044,.046],'head'));}}
  if(st==='bob')HP.push(ell([0,hy-.035,-.035],[.137,.115,.105],'head'));
  if(st==='long')HP.push(ell([0,hy-.07,-.055],[.128,.18,.075],'head'),ell([0,hy-.2,-.075],[.1,.11,.045],[['head',.6],['chest',.4]]));
  if(st==='pony')HP.push(ell([0,hy+.075,-.155],[.034,.034,.034],'head'),cone([0,hy+.06,-.17],[0,hy-.12,-.2],.042,.018,'head'));
  if(st==='bun')HP.push(ell([0,hy+.115,-.1],[.052,.048,.052],'head'));
  mesh(HP,.035,cell,hc,out,(x,y,z,d)=>Math.max(d,face(x,y,z),(st==='long'||st==='pony'||st==='bob'?-9:hy-.062+Math.max(0,z*.9))-y));}
 // small rigid details
 const D=new Batch();
 if(o.tie){D.box('m',.05,.2,.01,o.tie,0,1.18,.118*g+th,0,-.06);D.bev('m',.045,.035,.02,o.tie,0,1.375,.082+th,.008);}
 if(o.collar){for(const s of[1,-1])D.box('m',.058,.036,.01,o.collar,s*.034,1.374,.071+th,s*.25,-.55,-s*.5);D.box('m',.02,.2,.006,o.collar,0,1.145,.121*g+th,0,-.07);for(const y of[1.17,1.26])D.sph('m',.006,'#f4f6f8',0,y,.127*g+th,1,1,.6,6);}
 if(o.lapel){for(const s of[1,-1])D.box('m',.05,.22,.012,new THREE.Color(tc0).multiplyScalar(.75),s*.052,1.16,.108*g+th,s*.3,-.06,s*.16);D.box('m',.07,.2,.006,'#f6f6f4',0,1.185,.112*g+th-.004,0,-.06);}
 if(o.pack){D.bev('m',.27,.36,.13,o.pack,0,1.03,-.185*Math.sqrt(g)-.01,.045);D.bev('m',.2,.16,.05,new THREE.Color(o.pack).multiplyScalar(.8),0,1.06,-.262*Math.sqrt(g)-.01,.02);for(const s of[1,-1])mesh([cone([s*.1,1.40,.01],[s*.1,1.34,.088*g],.017,.017,'chest'),cone([s*.1,1.34,.088*g],[s*.105,1.12,.108*g],.017,.017,'chest'),cone([s*.105,1.12,.108*g],[s*.14*g,1.0,-.03],.014,.014,'chest')],.02,.011,new THREE.Color(o.pack).multiplyScalar(.7),out);}
 rigid(out,D,'chest');
 if(o.belt){const B2=new Batch();B2.cyl('m',.15*g,.152*g,.03,o.belt,0,.93,0,18);for(const q in B2.b){const a=B2.b[q].p;for(let i=2;i<a.length;i+=3)a[i]*=.8;}rigid(out,B2,'hips');}
 const F=new Batch();
 if(o.glasses){for(const s of[1,-1]){const g2=new THREE.TorusGeometry(.029,.0035,6,16);F.geo('m',g2,'#22252a',F.M(s*.043,hy+.004,.126));}F.box('m',.03,.005,.005,'#22252a',0,hy+.002,.128);for(const s of[1,-1])F.box('m',.004,.005,.12,'#22252a',s*.108,hy+.004,.06);}
 if(o.hat==='cap'){F.geo('m',DOME,o.hatCol,F.M(0,hy+.044,-.014,0,0,0,.150,.150,.158));F.cyl('m',.078,.082,.012,o.hatCol,0,hy+.052,.128,16);}
 if(o.hat==='helmet'){F.geo('m',DOME,o.hatCol,F.M(0,hy+.052,-.014,0,0,0,.146,.142,.166));for(const s of[-1,0,1])F.box('m',.018,.006,.2,o.hatCol,s*.05,hy+.165-Math.abs(s)*.018,-.012);for(const s of[1,-1])F.tube('m',v3(s*.108,hy+.04,.02),v3(s*.05,hy-.128,.035),.004,'#222');}
 if(o.hat==='turban'){for(let i=0;i<4;i++)F.geo('m',new THREE.TorusGeometry(.118-i*.012,.036,8,22).rotateX(Math.PI/2),new THREE.Color(o.hatCol).multiplyScalar(1-i%2*.1),F.M(0,hy+.075+i*.032,-.012+(i%2?.01:-.01),i%2?.2:-.16,0,i%2?.12:-.1,1,1,1.08));F.sph('m',.1,o.hatCol,0,hy+.15,-.01,1,.6,1,14);}
 if(o.hat==='gele'){F.geo('m',new THREE.TorusGeometry(.115,.034,8,22).rotateX(Math.PI/2),o.hatCol,F.M(0,hy+.075,-.012,-.18,0,0,1,1,1.08));for(let i=0;i<5;i++)F.sph('m',.115,new THREE.Color(o.hatCol).multiplyScalar(i%2?.86:1),(i-2)*.055,hy+.17-Math.abs(i-2)*.018,-.04,.75,.95,.8,12);}
 if(o.hat==='peci'){F.cyl('m',.127,.133,.119,o.hatCol,0,hy+.062,-.014,24);}
 if(o.hat==='fila'){F.cyl('m',.125,.133,.1,o.hatCol,0,hy+.055,-.014,24);F.sph('m',.128,o.hatCol,.02,hy+.15,-.014,1,.42,1,16);}
 if(o.hat==='straw'){F.cyl('m',.095,.128,.1,o.hatCol,0,hy+.075,-.014,22);F.cyl('m',.235,.24,.014,o.hatCol,0,hy+.066,-.014,28);F.cyl('m',.129,.131,.026,'#5a3a28',0,hy+.08,-.014,22);}
 if(o.beard){F.sph('m',.075,o.beard,0,hy-.098,.052,.95,.5,.72,12);F.box('m',.062,.014,.02,o.beard,0,hy-.054,.112);}
 if(o.earr)for(const s of[1,-1])F.sph('m',.012,'#e8c23a',s*.122,hy-.05,.0,1,1.5,1,6);
 if(o.hat==='station'){F.cyl('m',.125,.13,.05,o.hatCol,0,hy+.075,-.012,20);F.cyl('m',.145,.14,.045,o.hatCol,0,hy+.12,-.012,20);F.cyl('m',.08,.085,.01,'#111',0,hy+.078,.115,16);F.box('m',.02,.022,.01,'#e8c23a',0,hy+.1,.122);}
 if(o.lod)face(F,o,0); // baked neutral face for background people
 rigid(out,F,'head');
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(out.p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(out.n,3));G.setAttribute('color',new THREE.Float32BufferAttribute(out.c,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(out.p.length/3*2),2));G.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(out.si,4));G.setAttribute('skinWeight',new THREE.Float32BufferAttribute(out.sw,4));G.setIndex(out.i);return cache[key]=G;}
const EY=1.628;const DOME=new THREE.SphereGeometry(1,20,8,0,6.2832,0,1.62);
function face(F,o){for(const s of[1,-1]){F.sph('m',.0215,'#fbfbf8',s*.043,EY,.108,1,1.12,.62,10);F.sph('m',.0118,o.eye||'#33241a',s*.041,EY-.001,.1175,1,1.1,.5,8);const b=F.M(s*.044,EY+.04,.112,0,s*.35,s*-.1,.05,.009,.012);F.geo('m',new THREE.BoxGeometry(1,1,1),o.brow||o.hairCol||'#3a2618',b);}F.geo('m',new THREE.TorusGeometry(.022,.0042,5,10,2.2),'#a5564a',F.M(0,EY-.062,.108,0,0,Math.PI+.47));}
const DOWN=v3(0,-1,0);
export class Human{
 constructor(o={}){this.o=o;this.g=new THREE.Group();const bones={},G=geometry(o);for(const b of BN){const B=bones[b]=new THREE.Bone();B.name=b;const p=PAR[b]?J[PAR[b]]:[0,0,0];B.position.set(J[b][0]-p[0],J[b][1]-p[1],J[b][2]-p[2]);if(PAR[b])bones[PAR[b]].add(B);}this.b=bones;
  const m=this.m=new THREE.SkinnedMesh(G,MAT.skin);m.add(bones.hips);bones.hips.updateMatrixWorld(true);m.bind(new THREE.Skeleton(BN.map(b=>bones[b])));m.castShadow=m.receiveShadow=true;m.boundingSphere=new THREE.Sphere(v3(0,.9,0),1.6);this.g.add(m);
  const s=(o.h||1.75)/1.78;this.s=s;this.g.scale.setScalar(s);bones.head.scale.setScalar(o.headS||1.17);
  this.g.userData.human=this;
  if(!o.lod){ // animated face
   const f=this.face=new THREE.Group();f.position.set(0,-J.head[1],-J.head[2]);bones.head.add(f);const M=(c,g)=>{const q=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,roughness:.35}));f.add(q);return q;};const sg=new THREE.SphereGeometry(1,18,14);
   this.eyes=[1,-1].map(s=>{const w=M('#fcfcfa',sg);w.position.set(s*.043,EY,.107);const p=M(o.eye||'#2f2118',sg);const hl=M('#ffffff',sg);hl.material=new THREE.MeshBasicMaterial({color:'#fff'});const b=M(o.brow||o.hairCol||'#3a2618',new THREE.CapsuleGeometry(.0058,.036,4,8));b.rotation.z=Math.PI/2;return{s,w,p,hl,b};});
   this.mo=M('#5b1f1c',sg);this.mo.position.set(0,EY-.07,.1);this.sm=M('#9c4f43',new THREE.TorusGeometry(.024,.0042,6,14,2.3));this.sm.position.set(0,EY-.058,.112);this.expr('smile');}
 }
 // e: smile neutral shock worry think ; t for blink/gaze
 expr(e,t=0,gx=0,gy=0){if(!this.eyes)return;const P={smile:[1,0,.0,0,1],neutral:[1,0,0,0,.45],shock:[1.32,.02,.0,1,0],worry:[1.08,.012,-.32,.0,-.8],think:[.9,.006,.2,0,-.3],glad:[.92,.01,0,.45,1.15]}[e]||[1,0,0,0,1];const bl=((t+this.o.h*7)%3.1)<.11?.12:1;
  for(const q of this.eyes){const k=P[0];q.w.scale.set(.0215*k,.0245*k*bl,.0135);q.p.scale.set(.0125*(k>1.2?.85:1),.0135*(k>1.2?.85:1)*bl,.006);q.p.position.set(q.s*.0415+gx*.008,EY+gy*.007,.1182-Math.abs(gx)*.001);q.hl.scale.setScalar(.0032*bl);q.hl.position.set(q.p.position.x+.004,q.p.position.y+.005,.1245);q.b.position.set(q.s*.044,EY+.038+P[1]*1.2+(k-1)*.02,.1135);q.b.rotation.set(0,q.s*.3,Math.PI/2+q.s*(-.1+P[2]));}
  const o=P[3];this.mo.visible=o>0;this.mo.scale.set(.017+(o<1?.008:0),.022*Math.max(o,.01),.01);const c=P[4];this.sm.visible=!(o>0);this.sm.rotation.z=c>=0?Math.PI+.42:.42;this.sm.position.y=EY-(c>=0?.054:.088)-(Math.abs(c)<.6?.006:0);this.sm.position.z=c>=0?.1105:.106;this.sm.scale.set(1,Math.max(.25,Math.abs(c)*.75),1);}
 reset(){for(const b of BN)this.b[b].quaternion.identity();this.b.hips.position.set(...J.hips);}
 // two-bone IK in character space (unscaled units). pole = bend direction
 ik(a,b,c,tgt,pole){const A=this.b[a],B=this.b[b];const Jw=v3(),q=new THREE.Quaternion();this.ws(A.parent,Jw,q);const S=A.position.clone().applyQuaternion(q).add(Jw);const l1=B.position.length(),l2=this.b[c].position.length();const d=v3().subVectors(tgt,S);let D=clamp(d.length(),.08,l1+l2-.002);d.normalize();const ca=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),an=Math.acos(ca);const ax=v3().crossVectors(d,pole).normalize();const u=d.clone().applyAxisAngle(ax,an);const el=S.clone().addScaledVector(u,l1),w=v3().subVectors(S.clone().addScaledVector(d,D),el).normalize();
  const orient=(bone,rest,dir,parentQ)=>{const R=rest.clone().normalize();const wq=new THREE.Quaternion().setFromUnitVectors(R,dir);bone.quaternion.copy(parentQ).invert().multiply(wq);return wq;};
  const q1=orient(A,B.position,u,q);const q2=orient(B,this.b[c].position,w,q1);return q2;}
 ws(b,p,q){p.set(0,0,0);q.identity();const ch=[];for(let x=b;x&&x.isBone;x=x.parent)ch.unshift(x);for(const x of ch){p.add(x.position.clone().applyQuaternion(q));q.multiply(x.quaternion);}return p;}
 hand(s,t,pole){return this.ik('sh'+s,'el'+s,'wr'+s,t,pole||v3(s==='L'?.35:-.35,-.35,-1));}
 foot(s,x,y,z,pitch=0,yaw=0){const q=this.ik('hip'+s,'kn'+s,'an'+s,v3(x,y,z),v3((s==='L'?.12:-.12),0,1));this.b['an'+s].quaternion.copy(q).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,yaw,0,'YXZ')));}
 // ---- poses ----
 stand(t,{ph=0,look=0,nod=0,lean=0,arms=true,shift=1}={}){this.reset();const b=this.b,q=Math.sin(t*.9+ph)*shift;b.hips.position.x+=q*.018;b.hips.position.y+=-.012+Math.sin(t*1.9+ph)*.003;b.hips.rotation.z=q*.02;b.spine.rotation.set(lean+Math.sin(t*1.9+ph)*.012,look*.15,-q*.02);b.chest.rotation.y=look*.2;b.neck.rotation.y=look*.25;b.head.rotation.set(nod,look*.45,q*.03);this.foot('L',.105,.085,-.012,0,.12);this.foot('R',-.105,.085,.0,0,-.12);if(arms){this.hand('L',v3(.255+q*.008,.86,.05));this.hand('R',v3(-.255+q*.008,.86,.05));}return this;}
 // d = distance travelled (m), feet stay planted during stance
 walk(d,{L=this.o.skirt?1.0:1.32,arms=[1,1],lean=.04,look=0,bob=1}={}){this.reset();d/=this.s;const b=this.b,ph=((d/L)%1+1)%1,st=.6;const F=p=>{p=(p%1+1)%1;const h=L*st/2;if(p<st){const u=p/st;return[lerp(h,-h,u),u>.72?(u-.72)/.28*.055:0,u<.12?lerp(-.32,0,u/.12):u>.68?(u-.68)/.32*.62:0];}const u=(p-st)/(1-st),e=u*u*(3-2*u);return[lerp(-h,h,e),.055*(1-u)+Math.sin(u*Math.PI)*.085,lerp(.62,-.32,e)];};
  const a=ph*Math.PI*2;b.hips.position.y+=-.028+Math.cos(a*2-.6)*.014*bob;b.hips.position.x+=Math.sin(a+.5)*.014;b.hips.rotation.y=Math.cos(a)*.1;b.spine.rotation.set(lean,-Math.cos(a)*.1,0);b.chest.rotation.y=-Math.cos(a)*.09+look*.2;b.neck.rotation.y=look*.3;b.head.rotation.set(-lean*.6,Math.cos(a)*.08+look*.5,0);
  const l=F(ph),r=F(ph+.5);const an=v=>.085+v[1]+Math.abs(Math.sin(v[2]))*.055;this.foot('L',.085,an(l),l[0]-.02,v3to(l[2]));this.foot('R',-.085,an(r),r[0]-.02,v3to(r[2]));
  const sw=Math.cos(a);if(arms[0])this.hand('L',v3(.25,.88+Math.abs(sw)*.02,.05-sw*.2*arms[0]));if(arms[1])this.hand('R',v3(-.25,.88+Math.abs(sw)*.02,.05+sw*.2*arms[1]));return this;}
 // seated on something: seat height y, feet targets
 sit(t,{y=.5,feet=[[.1,.085,.36],[-.1,.085,.36]],lean=0,look=0}={}){this.reset();const b=this.b;b.hips.position.set(0,y+.02,0);b.spine.rotation.x=lean;b.neck.rotation.y=look*.4;b.head.rotation.set(-lean*.7,look*.5,0);this.foot('L',...feet[0]);this.foot('R',...feet[1]);return this;}
}
const v3to=x=>x;
// tie a person to a polyline path at arc length s
export function onPath(h,pts,s,y=0){let L=0;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=L+l||i===pts.length-2){const u=(s-L)/l;h.g.position.set(lerp(a[0],b[0],u),(a[2]||0)*(1-u)+(b[2]||0)*u+y,lerp(a[1],b[1],u));h.g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);return h;}L+=l;}return h;}
// ===== cast =====
const SK=['#f0c4a0','#e3ac85','#c98d63','#a56a43','#7a4a2e','#5b3724'],JS=['#f1c9a6','#e8b993','#dfae86'];
export const CAST={
 hero:{h:1.80,skin:'#e6b08a',hair:'side',hairCol:'#4a2f1d',top:'#8fc1ea',collar:'#a9d2f3',tie:null,bottom:'#3d4454',belt:'#2a1c14',shoes:'#33221a',eye:'#3b5f7d'},
 neighbor:{h:1.67,fem:1,skin:'#b97c54',hair:'pony',hairCol:'#231712',top:'#e0508a',sleeve:'short',bottom:'#2b2f3a',shoes:'#f2f2f2',girth:.95},
 garage:{h:1.77,skin:'#dfa57e',hair:'bald',brow:'#8c8c88',top:'#b7473a',bottom:'#55647a',girth:1.22,shoes:'#6b4a30'},
 clerk:{h:1.74,skin:'#7a4a2e',hair:'curly',hairCol:'#17110e',top:'#2f9156',sleeve:'short',bottom:'#2f3440',shoes:'#222',glasses:1},
 grandma:{h:1.52,fem:1,skin:'#ecc19c',hair:'bun',hairCol:'#c9c7c4',top:'#8a6fa8',bottom:'#55506a',skirt:.38,legs:'#d9b79a',shoes:'#4a3b34',girth:1.12,coat:1,glasses:1},
 student:{h:1.62,skin:'#f0c8a4',hair:'fringe',hairCol:'#1a1614',top:'#2a3350',coat:1,collar:'#fff',bottom:'#2a3350',pack:'#c23b34',shoes:'#262626',girth:.92},
 office:{h:1.73,skin:'#e9bd97',hair:'side',hairCol:'#17130f',top:'#2c3140',coat:1,lapel:1,tie:'#9c2f38',bottom:'#2c3140',shoes:'#1a1512'},
 shopperJ:{h:1.6,fem:1,skin:'#f1caa8',hair:'bob',hairCol:'#2b1c15',top:'#e9a13c',bottom:'#3f5d7e',skirt:.42,shoes:'#f2efe8',girth:.94},
 mom:{h:1.66,fem:1,skin:'#8a5636',hair:'long',hairCol:'#1c120d',top:'#f0c04a',bottom:'#42648c',shoes:'#eee'},
 worker:{h:1.8,skin:'#cf9468',hair:'short',hairCol:'#3a2a1c',top:'#e8862e',bottom:'#4a4f58',girth:1.14,shoes:'#7a5a34',hat:'cap',hatCol:'#2b3a55'},
 stud1:{h:1.76,skin:'#f0c4a0',hair:'curly',hairCol:'#8a4b22',top:'#4a7fc2',bottom:'#8a7b5e',pack:'#3a3f4a',shoes:'#ddd'},
 stud2:{h:1.68,fem:1,skin:'#5b3724',hair:'bun',hairCol:'#120c09',top:'#7ac0a8',bottom:'#2f3f63',pack:'#d8653a',shoes:'#fff'},
 grandpa:{h:1.7,skin:'#eabd9b',hair:'grey',hairCol:'#d9d7d2',top:'#8b7a5c',coat:1,bottom:'#5b5f66',girth:1.12,shoes:'#3c2c20',glasses:1},
 farmer:{h:1.58,skin:'#dba67c',hair:'grey',hairCol:'#bdbab4',top:'#5c7f8c',bottom:'#6d6455',girth:1.05,shoes:'#3f5a45',hat:'cap',hatCol:'#d8cfa8'},
 staff:{h:1.72,skin:'#ecc19c',hair:'short',hairCol:'#17130f',top:'#26365e',coat:1,lapel:1,tie:'#b88a2a',bottom:'#26365e',shoes:'#111',hat:'station',hatCol:'#26365e'},
 shopman:{h:1.7,skin:'#e6b78f',hair:'short',hairCol:'#1a1512',top:'#f4f4f0',bottom:'#2b4a7a',skirt:.5,legs:'#2a2d35',shoes:'#222'},
 courierJ:{h:1.72,skin:'#e9bd97',hair:'short',hairCol:'#17130f',top:'#3d7d5c',bottom:'#2f3a36',shoes:'#222',hat:'cap',hatCol:'#3d7d5c'},
 dockU:{h:1.82,skin:'#6b4229',hair:'short',hairCol:'#120d0a',top:'#f0b429',bottom:'#3b4a66',girth:1.1,shoes:'#6b4a2c',hat:'cap',hatCol:'#f0b429'},
 dockU2:{h:1.7,fem:1,skin:'#efc09b',hair:'pony',hairCol:'#a5642c',top:'#f0b429',bottom:'#3b4a66',shoes:'#6b4a2c'},
 dockJ:{h:1.72,skin:'#e9bd97',hair:'fringe',hairCol:'#17130f',top:'#5b86c4',bottom:'#3a4152',shoes:'#222'},
 dockJ2:{h:1.6,fem:1,skin:'#f1caa8',hair:'bob',hairCol:'#1a1512',top:'#5b86c4',bottom:'#3a4152',shoes:'#eee'},
};
export const REG={};
export const crowdOpt=(k,c)=>{if(REG[c])return REG[c](k);const R=rng(k*131+(c==='jp'?7:1)),p=a=>a[Math.floor(R()*a.length)],fem=R()<.5?1:0,jp=c==='jp';const old=R()<.18;const o={lod:1,h:(fem?1.56:1.69)+R()*.14,skin:p(jp?JS:SK),fem,girth:.92+R()*(jp?.16:.3),hair:p(fem?['bob','long','pony','bun','fringe']:['short','side','fringe',jp?'side':'curly','short']),hairCol:old?'#c9c6c0':p(jp?['#17130f','#2b1c15','#1d1815','#3d2a1e']:['#17110e','#3a2618','#6b4425','#a06a35','#1d1310']),shoes:p(['#222','#eee','#6b4a30','#3a3a44'])};
 if(jp&&R()<.38){const c2=p(['#2c3140','#3a3d45','#4a4640','#26365e']);Object.assign(o,{top:c2,coat:1,lapel:1,bottom:c2,tie:fem?null:p(['#7a2f38','#31507a','#5a5a62'])});}else Object.assign(o,{top:p(['#d9d5c8','#5f86ad','#b25a4a','#6c8f66','#e0b04a','#444b5c','#c98aa0','#f0eee6','#7a6a9c']),bottom:p(['#3f5d7e','#2f3440','#7d7258','#54606e','#4a3f38']),sleeve:R()<.45&&!jp?'short':'long'});
 if(fem&&R()<.3)o.skirt=.4+R()*.15;if(R()<.32)o.pack=p(['#3a3f4a','#8a4a34','#40688a','#6b7a4a']);if(R()<.2)o.glasses=1;return o;};
export const crowd=(k,c)=>new Human(crowdOpt(k,c));

const hash=s=>{let a=2166136261,b=5381;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619);b=Math.imul(b,33)^s.charCodeAt(i);}return(a>>>0).toString(16)+(b>>>0).toString(16);};
const AT=[['position',3,Float32Array],['normal',3,Float32Array],['color',3,Float32Array],['skinWeight',4,Float32Array],['skinIndex',4,Uint16Array]];
export async function loadCache(){const L=await(await fetch('/cache/')).json();await Promise.all(L.map(async f=>{const buf=await(await fetch('/cache/'+f)).arrayBuffer();const H=new DataView(buf);const kl=H.getUint32(0,true),n=H.getUint32(4,true),m=H.getUint32(8,true);const key=new TextDecoder().decode(new Uint8Array(buf,12,kl));let o=Math.ceil((12+kl)/4)*4;const G=new THREE.BufferGeometry();for(const[k,d,A]of AT){G.setAttribute(k,new THREE.BufferAttribute(new A(buf,o,n*d),d));o+=n*d*A.BYTES_PER_ELEMENT;o=Math.ceil(o/4)*4;}G.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));G.setIndex(new THREE.BufferAttribute(new Uint32Array(buf,o,m),1));G.userData.saved=1;cache[key]=G;}));}
export async function saveCache(){for(const key in cache){const G=cache[key];if(G.userData.saved)continue;G.userData.saved=1;const kb=new TextEncoder().encode(key),n=G.attributes.position.count,ix=G.index,m=ix.count;const parts=[];let o=Math.ceil((12+kb.length)/4)*4;const h=new Uint8Array(o);const dv=new DataView(h.buffer);dv.setUint32(0,kb.length,true);dv.setUint32(4,n,true);dv.setUint32(8,m,true);h.set(kb,12);parts.push(h);for(const[k,d,A]of AT){const a=new A(G.attributes[k].array);parts.push(new Uint8Array(a.buffer));if(a.byteLength%4)parts.push(new Uint8Array(4-a.byteLength%4));}parts.push(new Uint8Array(new Uint32Array(ix.array).buffer));await fetch('/cache/'+hash(key)+'.bin',{method:'POST',body:new Blob(parts)});}}
