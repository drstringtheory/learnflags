const http=require('http'),fs=require('fs'),path=require('path');
const R={'/nm/':path.join(__dirname,'node_modules/'),'/three/':path.join(__dirname,'node_modules/three/'),'/fonts/':'/usr/share/fonts/opentype/inter/','/':path.join(__dirname,'web/')};
const T={'.js':'text/javascript','.html':'text/html','.json':'application/json','.otf':'font/otf'};
http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);for(const p in R){if(u.startsWith(p)){const f=path.join(R[p],u.slice(p.length)||'index.html');fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);s.end();return;}s.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});s.end(d);});return;}}}).listen(8765,()=>console.log('up'));
