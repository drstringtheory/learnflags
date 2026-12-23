import { clamp, lerp, ss, eo, back, flagTex, canvas } from './core.js';
const W=1080,H=1920,F='Inter';let CH=[];
const US=/^(america|american|usa)/i,JP=/^(japan|japanese)/i,KEY=/^(shrank|shrink|two|inches|exactly|same|size|dog|giant|jungle|cliff|mile|thirty-four|miles|twenty|stories|nobody|buttons|canyon|drive|rain|water|balloon|cats|notice|apple|hundred|people|everything|town|food|years|team|rice|ball|block|thirty|days|connected|pantries|like|comment|pantry)/i;
export function setWords(ws){const L=ws.map(([w,s,e,c])=>({w,s,e,c}));let cur=[];CH=[];L.forEach((x,i)=>{cur.push(x);const n=L[i+1];const len=cur.reduce((a,b)=>a+b.w.length+1,0);if(!n||/[.,?!:]$/.test(x.w)||cur.length>=5||len>=22||n.s-x.e>.4||n.c!==x.c){CH.push(cur);cur=[];}});
 // merge lonely single words into the previous chunk of the same sentence clip where short
 for(let i=CH.length-1;i>0;i--){const a=CH[i-1],b=CH[i];const la=a.reduce((s,x)=>s+x.w.length+1,0),lb=b.reduce((s,x)=>s+x.w.length+1,0);if(b.length===1&&a[0].c===b[0].c&&la+lb<=24&&!/[.?!]$/.test(a[a.length-1].w)){CH[i-1]=a.concat(b);CH.splice(i,1);}}
 for(let i=1;i<CH.length;i++){const a=CH[i-1],b=CH[i];if(b.length===1&&a[0].c===b[0].c&&a.length>=3&&!/[.,?!:]$/.test(a[a.length-1].w))b.unshift(a.pop());}
 CH.forEach((c,i)=>{c.t0=c[0].s-.06;c.t1=CH[i+1]?Math.min(CH[i+1][0].s-.06,c[c.length-1].e+.55):c[c.length-1].e+.5;});}
export const chunks=()=>CH;
function word(c,s,x,y,z,col){c.font=`900 ${z}px ${F}`;c.lineJoin='round';c.lineWidth=z*.24;c.strokeStyle='#0b0c10';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y);}
const KEYOF=()=>O.key||/^(like|comment)/i;
let O={};const capY=t=>{for(const[a,b,y]of O.cy||[])if(t>=a&&t<b)return y;return 1335;};
function captions(c,t){const k=CH.find(k=>t>=k.t0&&t<k.t1);if(!k)return;const Z=78,CX=520,MAXW=800;c.save();c.font=`900 ${Z}px ${F}`;c.textAlign='left';c.textBaseline='middle';c.shadowColor='rgba(0,0,0,.35)';const w=k.map(x=>c.measureText(x.w).width),g=32;
 // split in max two balanced lines
 const tot=w.reduce((a,b)=>a+b+g,-g);let br=k.length;if(tot>MAXW){let best=1e9;for(let i=1;i<k.length;i++){const a=w.slice(0,i).reduce((q,b)=>q+b+g,-g),b=w.slice(i).reduce((q,b)=>q+b+g,-g);const m=Math.max(a,b);if(m<best){best=m;br=i;}}}
 const lines=[[0,br]];if(br<k.length)lines.push([br,k.length]);const wd=lines.map(([a,b])=>w.slice(a,b).reduce((q,x)=>q+x+g,-g));const sc=Math.min(1,MAXW/Math.max(...wd));const p=back((t-k.t0)/.16);c.translate(CX,capY(t));c.scale(sc*lerp(.86,1,p),sc*lerp(.86,1,p));c.globalAlpha=clamp((t-k.t0)/.06);
 lines.forEach(([a,b],li)=>{let x=-wd[li]/2;const y=(li-(lines.length-1)/2)*94;for(let i=a;i<b;i++){const q=k[i],on=t>=q.s-.03&&t<(k[i+1]?k[i+1].s-.03:q.e+.3);const col=US.test(q.w)?'#58b4ff':JP.test(q.w)?'#ff5a5a':KEYOF().test(q.w)?'#ffd92e':'#ffffff';const s=on?1.08:1;c.save();c.translate(x+w[i]/2,y);c.scale(s,s);word(c,q.w,-w[i]/2,0,Z,col);c.restore();x+=w[i]+g;}});c.restore();}
// big scene title: words rise out of a mask, thin accent underline
function title(c,t,a,b,txt,{y=300,size=120,col='#fff',acc='#fff',maxW=860,cx=540}={}){if(t<a||t>b)return;const lines=[].concat(txt);c.save();c.textAlign='center';c.textBaseline='middle';c.font=`900 ${size}px ${F}`;const mw=Math.max(...lines.map(l=>c.measureText(l).width));const k=Math.min(1,maxW/mw);const z=size*k;const out=ss(b-.25,b,t);c.globalAlpha=1-out;
 lines.forEach((l,i)=>{const e=eo((t-a-i*.09)/.42);const yy=y+i*z*1.06;c.save();c.beginPath();c.rect(0,yy-z*.66,W,z*1.32);c.clip();c.font=`900 ${z}px ${F}`;c.lineJoin='round';c.lineWidth=z*.17;c.strokeStyle='rgba(8,10,18,.92)';const Y=yy+(1-e)*z*1.3;c.strokeText(l,cx,Y);c.fillStyle=col;c.fillText(l,cx,Y);c.restore();});
 const e=eo((t-a-.2)/.45),ww=Math.min(mw*k,maxW)*.5*e,yb=y+(lines.length-1)*z*1.06+z*.74;c.fillStyle='rgba(8,10,18,.92)';c.beginPath();c.roundRect(cx-ww-5,yb-5,2*ww+10,20,10);c.fill();c.fillStyle=acc;c.beginPath();c.roundRect(cx-ww,yb,2*ww,10,5);c.fill();c.restore();}
const FL={};const fl=k=>FL[k]||(FL[k]=flagTex(k).image);
function chip(c,k,label,x,y,a){if(a<=0)return;c.save();c.globalAlpha=a;c.translate(x,y);c.font=`900 40px ${F}`;const w=c.measureText(label).width+104;c.fillStyle='rgba(10,13,24,.82)';c.beginPath();c.roundRect(-w/2,-34,w,68,34);c.fill();c.save();c.beginPath();c.roundRect(-w/2+18,-19,60,38,6);c.clip();c.drawImage(fl(k),-w/2+18,-19,60,38);c.restore();c.fillStyle='#fff';c.textAlign='left';c.textBaseline='middle';c.fillText(label,-w/2+88,2);c.restore();}
const shade=(c)=>{let g=c.createLinearGradient(0,0,0,520);g.addColorStop(0,'rgba(6,9,20,.30)');g.addColorStop(1,'rgba(6,9,20,0)');c.fillStyle=g;c.fillRect(0,0,W,520);};
const big=(c,s,x,y,z,col,lw=.17)=>{c.font=`900 ${z}px ${F}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=z*lw;c.strokeStyle='rgba(8,10,18,.94)';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y);};
function ruler(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='rgba(8,10,18,.9)';c.beginPath();c.roundRect(-268,-68,536,136,24);c.fill();c.fillStyle='#ffd02a';c.beginPath();c.roundRect(-256,-56,512,112,14);c.fill();c.fillStyle='#17130a';for(let i=0;i<=16;i++){const h=i%8===0?46:i%4===0?34:20;c.fillRect(-242+i*30-2,-56,5,h);}c.font=`900 58px ${F}`;c.textAlign='center';c.textBaseline='middle';c.fillText('2 INCHES',0,24);c.restore();}
function thumb(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#fff';c.beginPath();c.roundRect(-36,-8,18,42,5);c.fill();c.beginPath();c.moveTo(-12,-6);c.lineTo(2,-38);c.quadraticCurveTo(14,-40,14,-26);c.lineTo(11,-10);c.lineTo(30,-10);c.quadraticCurveTo(40,-8,37,4);c.lineTo(30,28);c.quadraticCurveTo(28,34,20,34);c.lineTo(-12,34);c.closePath();c.fill();c.restore();}
function bub(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#fff';c.beginPath();c.roundRect(-38,-32,76,52,18);c.fill();c.beginPath();c.moveTo(-18,14);c.lineTo(-22,38);c.lineTo(6,16);c.fill();c.fillStyle='#17130a';for(const q of[-18,0,18]){c.beginPath();c.arc(q,-6,5.5,0,7);c.fill();}c.restore();}
function pill(c,t,a,b,y,lab,col,ic){if(t<a||t>b)return;const e=back(clamp((t-a)/.35)),o=1-ss(b-.2,b,t);c.save();c.globalAlpha=o;c.translate(520,y);c.scale(Math.max(.01,e),Math.max(.01,e));c.fillStyle='rgba(8,10,18,.92)';c.beginPath();c.roundRect(-282,-70,564,140,70);c.fill();c.fillStyle=col;c.beginPath();c.roundRect(-272,-60,544,120,60);c.fill();ic(c,-196,0,1.12+.1*Math.sin(t*7));c.font=`900 ${lab.length>5?58:70}px ${F}`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(lab,50,3);c.restore();}
const FLC={us:'#3f9bff',jp:'#ff3b3b',key:'#ffd92e',ok:'#2fc26a'};
export function overlay(c,t,v,ov){O=ov||{};shade(c);const h=O.hook;
 if(h&&t<h[0]){const o=1-ss(h[0]-.3,h[0]-.12,t),k=back(clamp((t-.08)/.3));c.save();c.globalAlpha=o;c.translate(540,905);c.scale(Math.max(.01,k),Math.max(.01,k));big(c,'VS',0,0,210,'#fff');c.restore();}
 for(const[a,b]of O.split||[])if(t>=a&&t<b){c.fillStyle='rgba(10,14,26,.9)';c.fillRect(534,0,12,H);c.fillStyle='#fff';c.fillRect(537,0,6,H);const q=clamp(Math.min((t-a)/.2,(b-t)/.2));chip(c,'us','USA',270,560,q);chip(c,'jp','JAPAN',810,560,q);}
 for(const[a,b,l,o={}]of O.titles||[])title(c,t,a,b,l,{y:270,size:124,maxW:900,...o,acc:FLC[o.acc]||o.acc||'#ffd92e'});
 O.draw&&O.draw(c,t,{big,title,chip,back,ss,clamp,lerp,eo,word});
 const y=O.hyp;if(y&&t>y[0]&&t<y[1]){c.save();c.globalAlpha=clamp(Math.min((t-y[0])/.3,(y[1]-t)/.2));c.font=`900 38px ${F}`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=9;c.lineJoin='round';c.strokeStyle='rgba(8,10,18,.9)';c.strokeText('Hypothetical scenario',520,1735);c.fillStyle='#fff';c.fillText('Hypothetical scenario',520,1735);c.restore();}
 const p=O.cta;if(p){pill(c,t,p[0],p[2],300,'LIKE','#2f7be8',thumb);pill(c,t,p[1],p[2],470,'COMMENT','#e23c3c',bub);}
 captions(c,t);}
export{title,chip};
