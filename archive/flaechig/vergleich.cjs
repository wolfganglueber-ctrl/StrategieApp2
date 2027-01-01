// Vergleich alt/neu: node vergleich.cjs AUS.png (Server auf 8098 mit Spielkopie, darin <figur>_linie.png)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1290},deviceScaleFactor:2});p.on('pageerror',e=>console.log(e.message));
await p.goto('http://localhost:8098/index.html');
await p.evaluate(async()=>{const a=await import('/js/art.js');document.body.innerHTML='';const c=document.createElement('canvas');c.width=3000;c.height=2580;c.style='position:fixed;left:0;top:0;width:1500px;height:1290px';document.body.append(c);const x=c.getContext('2d');x.scale(2,2);x.imageSmoothingQuality='high';x.fillStyle='#7a9a58';x.fillRect(0,0,1500,1290);
const col={main:'#2f6fed',dark:'#173c96',light:'#a9c6ff'};
// Bildausschnitt x0,x1,z0,z1 wie in ausgabe(), k = Maßstab im Spiel, b = Bodenhöhe im Spiel
const F={schuetze:[-16,26,-2.4,43.6,1.05,5.6,'archer','kingdom','#f2d27a'],ritter:[-25,29,-2.5,59.5,.9,9.4,'knight','kingdom','#f2d27a'],greif:[-33,41,-2.5,79,.92,9.4,'griffin','kingdom','#f2d27a'],kroete:[-23,31,-3.5,32,1.04,9,'basilisk','witches','#c084fc']};
const B={};for(const n in F){const i=new Image();i.src='/'+n+'_linie.png';await i.decode();B[n]=i}
const klein=(i,h)=>{let s=i,w=i.width,hh=i.height;while(hh>h*2){const t=document.createElement('canvas');t.width=w/2;t.height=hh/2;const g=t.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,0,0,t.width,t.height);s=t;w=t.width;hh=t.height}return s};
const sockel=(rim)=>{const e=(cx,cy,rx,ry,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill()};e(2,13,17,6,'rgba(0,0,0,.35)');e(0,10,15,5.5,col.dark);x.fillRect(-15,6,30,4);const g=x.createLinearGradient(-15,0,15,0);g.addColorStop(0,col.light);g.addColorStop(.45,col.main);g.addColorStop(1,col.dark);e(0,6,15,5.5,g);x.strokeStyle=rim;x.lineWidth=1.3;x.stroke();const q=x.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(5,10,40,.55)');q.addColorStop(1,'rgba(5,10,40,0)');x.save();x.translate(0,7);x.scale(13,4);x.fillStyle=q;x.fillRect(-1,-1,2,2);x.restore()};
const neu=(n,X,Y,s)=>{const[x0,x1,z0,z1,k,b,,,rim]=F[n];x.save();x.translate(X,Y);x.scale(s,s);sockel(rim);const h=(z1-z0)*k;x.drawImage(klein(B[n],h*s*2),x0*k,b-z1*k,(x1-x0)*k,h);x.restore()};
const alt=(n,X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s,s);a.drawFigure(x,F[n][6],col,1,false,{faction:F[n][7],stage:0,ups:new Set()});x.restore()};
const T=(t,X,Y,g=24)=>{x.fillStyle='#fff';x.textAlign='center';x.font=(g>20?'600 ':'')+g+'px sans-serif';x.fillText(t,X,Y)};
const N=['schuetze','ritter','greif','kroete'],XX=[150,500,880,1270];T('Alt',40,40);T('Neu',44,500);
N.forEach((n,i)=>{T(['Bogenschütze','Ritter','Greifenreiter','Riesenkröte'][i],XX[i]+20,40,22);alt(n,XX[i],400,4.7);neu(n,XX[i],1000,6.4);alt(n,XX[i]-50,1235,1.6);neu(n,XX[i]+60,1235,1.6)});T('So groß wie auf der Karte (links alt, rechts neu):',700,1290-165,18)});
await p.screenshot({path:process.argv[2]});await b.close()})()
