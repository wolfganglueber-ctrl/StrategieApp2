const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:1050},deviceScaleFactor:2});p.on('pageerror',e=>console.log(e.message));
await p.goto('http://localhost:8098/index.html');
await p.evaluate(async()=>{const a=await import('/js/art.js');document.body.innerHTML='';const c=document.createElement('canvas');c.width=2000;c.height=2100;c.style='position:fixed;left:0;top:0;width:1000px;height:1050px';document.body.append(c);const x=c.getContext('2d');x.scale(2,2);x.fillStyle='#7a9a58';x.fillRect(0,0,1000,1050);
const col={main:'#2f6fed',dark:'#173c96',light:'#a9c6ff'};const fig=(w,t,X,Y,s)=>{a.setSoft(w);x.save();x.translate(X,Y);x.scale(s,s);a.drawFigure(x,t,col,1,false,{faction:'kingdom',stage:0,ups:new Set()});x.restore()};
fig(0,'archer',250,505,10.5);fig(1,'archer',740,505,10.5);['warrior','defender','rider','knight','mage'].forEach((t,i)=>{fig(0,t,120+i*190,840,2.2);fig(1,t,120+i*190,1000,2.2)});
x.fillStyle='#fff';x.font='600 26px sans-serif';x.textAlign='center';x.fillText('Alt, mit Umrandung',250,40);x.fillText('Alt, ohne Umrandung',740,40)});
await p.screenshot({path:process.argv[2]});await b.close()})()
