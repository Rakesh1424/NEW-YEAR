'use strict';
const $=id=>document.getElementById(id),c=$('c'),g=$('g'),x=c.getContext('2d'),gx=g.getContext('2d'),q=new URLSearchParams(location.search);
const NAME=(q.get('name')||window.LOVE_NAME||'love').slice(0,24),TARGET=new Date(2027,0,1).getTime();
const GOLD='#ffcf7a',ROSE='#ff5a8a',CHAMP='#ffe9c7',LILAC='#c9a7ff',DIM='#8d86b8';
const MONO='ui-monospace,"SF Mono",Menlo,Consolas,monospace',SCRIPT='"Dancing Script","Snell Roundhand","Segoe Script","Brush Script MT",cursive';
// Where the face sits in the photo (fractions of width, height). Change for a new photo.
const FOCUS=[.48,.37];
let W,H,D,FS,CW,CH,stars,heart,carved,year,pairs,scene,t0,photo,port,face,rockets=[],parts=[],rise=[],ghosts=[],lastDigit,nextRocket=0,burstDone,typed,doneAt,lay;
const now=()=>performance.now()/1000,rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=a=>a[Math.random()*a.length|0];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=u=>u*u*(3-2*u),mix=(a,b,u)=>a+(b-a)*u;
const flick=(set,i,t,s=3)=>set[(i*7+Math.floor(t*s+i*.37))%set.length];
function put(ch,px,py,col,size=FS,a=1,bold=''){x.globalAlpha=clamp(a);x.fillStyle=col;x.font=`${bold} ${size}px ${MONO}`;x.fillText(ch,px,py);x.globalAlpha=1}
function script(s,px,py,size,col,w=700,a=1){x.font=`${w} ${size}px ${SCRIPT}`;const m=x.measureText(s).width;if(m>W*.92)x.font=`${w} ${size*W*.92/m}px ${SCRIPT}`;x.globalAlpha=clamp(a);x.fillStyle=col;x.fillText(s,px,py);x.globalAlpha=1}
// Draw a shape at one pixel per grid cell and return the filled cell centres.
function mask(draw){const o=document.createElement('canvas');o.width=Math.ceil(W/CW);o.height=Math.ceil(H/CH);const k=o.getContext('2d',{willReadFrequently:true});k.scale(1/CW,1/CH);k.textAlign='center';k.textBaseline='middle';draw(k);const d=k.getImageData(0,0,o.width,o.height).data,r=[];for(let j=0;j<o.height;j++)for(let i=0;i<o.width;i++)if(d[(j*o.width+i)*4+3]>127)r.push([(i+.5)*CW,(j+.5)*CH]);return r}
const curve=t=>[16*Math.sin(t)**3,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))];
const hc=()=>({x:W/2,y:H*.5,r:Math.min(W*.4,H*.25)/16});
function shapes(){const {x:X,y:Y,r}=hc();
 const path=k=>{k.beginPath();for(let t=0;t<6.3;t+=.05){const p=curve(t);k.lineTo(X+p[0]*r,Y+p[1]*r)}k.fill()};
 const all=mask(path),col=p=>p[0]/CW-.5|0,row=p=>p[1]/CH-.5|0;
 // 2027 is carved with a 3x5 block font so it stays readable on the text grid.
 const F={2:'111001111100111',0:'111101101101111',7:'111001001001001'},bw=Math.max(1,Math.round(32*r*.74/CW/15)),bh=Math.max(1,Math.round(bw*.9)),ox=Math.round(X/CW-7.5*bw),oy=Math.round((Y-2*r)/CH-2.5*bh);
 const hole=p=>{const i=Math.floor((col(p)-ox)/bw),j=Math.floor((row(p)-oy)/bh);return i>=0&&i<15&&j>=0&&j<5&&i%4<3&&F['2027'[i/4|0]][j*3+i%4]==='1'};
 heart=all.filter(p=>!hole(p));carved=all.filter(hole);
 year=mask(k=>{k.font='900 100px Arial Black,Arial,sans-serif';const size=100*Math.max(W*.3,Math.min(W*.86,330))/k.measureText('2027').width;k.font=`900 ${size}px Arial Black,Arial,sans-serif`;k.fillText('2027',X,Y-r)});
 const s=[...heart].sort((a,b)=>a[0]-b[0]),d=[...year].sort((a,b)=>a[0]-b[0]),n=Math.max(s.length,d.length);let ls,ld;
 pairs=Array.from({length:n},(_,i)=>{const a=Math.floor(i*s.length/n),b=Math.floor(i*d.length/n),extra=b===ld;const p={s:s[a],d:d[b],extra};ls=a;ld=b;return p})}
// Photo to coloured ASCII cells, pre-rendered to its own canvas.
function ascii(img,sx,sy,sw,sh,w,h){const gh=W<600?5.2:6.4,cw=.6*gh,cols=Math.max(8,Math.round(w/cw)),rows=Math.max(8,Math.round(cols*.6*sh/sw)),o=document.createElement('canvas');o.width=cols;o.height=rows;
 const k=o.getContext('2d',{willReadFrequently:true});k.imageSmoothingQuality='high';k.drawImage(img,sx,sy,sw,sh,0,0,cols,rows);const d=k.getImageData(0,0,cols,rows).data,N=cols*rows,L=[],bg=new Uint8Array(N),st=[];
 for(let i=0;i<N;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2];L[i]=.5*(.299*r+.587*g+.114*b)+.5*Math.max(r,g,b)}
 const light=i=>{const p=d.subarray(i*4,i*4+4);return p[3]<128||L[i]>150&&Math.max(p[0],p[1],p[2])-Math.min(p[0],p[1],p[2])<40};
 const add=(i,j)=>{if(i<0||j<0||i>=cols||j>=rows)return;const n=j*cols+i;if(!bg[n]&&light(n)){bg[n]=1;st.push(i,j)}};
 for(let i=0;i<cols;i++){add(i,0);add(i,rows-1)}for(let j=0;j<rows;j++){add(0,j);add(cols-1,j)}
 while(st.length){const j=st.pop(),i=st.pop();add(i+1,j);add(i-1,j);add(i,j+1);add(i,j-1)}
 const cut=bg.map((v,n)=>v||d[n*4+3]<128||bg[n-cols]||bg[n+cols]||(n%cols&&bg[n-1])||(n%cols<cols-1&&bg[n+1])?1:0);
 const V=L.map((l,n)=>{let s=0,m=0;const i=n%cols,j=n/cols|0;for(let b=-2;b<=2;b++)for(let a=-4;a<=4;a++){const u=i+a,v=j+b;if(u>=0&&v>=0&&u<cols&&v<rows){s+=L[v*cols+u];m++}}return l+1.6*(l-s/m)});
 const so=V.filter((_,n)=>!cut[n]).sort((a,b)=>a-b),lo=so[so.length*.03|0],hi=so[so.length*.97|0];
 const ramp='  .:-~=+*?!7%8@0',stops=[[72,16,44],[160,36,84],[255,96,140],[255,196,158],[255,246,230]],cells=[],holes=[];
 for(let n=0;n<N;n++){const u=(n%cols+.5)/cols,v=((n/cols|0)+.5)/rows;if(cut[n]){holes.push({u,v});continue}
  const ink=.34+.66*clamp((V[n]-lo)/(hi-lo||1))**.85,ch=ramp[Math.round(ink*(ramp.length-1))];if(ch===' ')continue;
  const b=Math.round(ink*23)/23*4,i=Math.min(3,b|0),col='rgb('+stops[i].map((a,z)=>mix(a,stops[i+1][z],b-i)|0)+')';cells.push({u,v,ch,col,b})}
 cells.sort((a,b)=>a.b-b.b);
 const P={w:cols*cw,h:rows*gh,gh,cells,holes,cv:document.createElement('canvas')};P.cv.width=P.w*D;P.cv.height=P.h*D;
 const p=P.cv.getContext('2d');p.scale(D,D);p.font=`bold ${gh*1.05}px ${MONO}`;p.textAlign='center';p.textBaseline='middle';let last;
 for(const e of cells){if(e.col!==last)p.fillStyle=last=e.col;p.fillText(e.ch,e.u*P.w,e.v*P.h)}return P}
function portraits(){port=face=null;if(!photo)return;try{const iw=photo.width,ih=photo.height,s=Math.min(W*.8,H*.66,600),f=Math.min(s/iw,s/ih);port=ascii(photo,0,0,iw,ih,iw*f,ih*f);
 const side=.6*Math.min(iw,ih),S=Math.min(W*.96,H*.6,600);face=ascii(photo,clamp(FOCUS[0]*iw-side/2,0,iw-side),clamp(FOCUS[1]*ih-side/2,0,ih-side),side,side,S,S)}catch(e){console.warn('Portrait skipped',e)}}
function layout(){const wide=W>H*1.1,pw=port?port.w:0,ph=port?port.h:0;
 const a=wide?{x:W*.03,y:H*.06,w:W*.42,h:H*.8}:{x:W*.04,y:H*.02,w:W*.92,h:port?H*.34:0},k=port?Math.min(a.w/pw,a.h/ph,1):0;
 const box=wide?{x:port?W*.47:W*.2,y:H*.1,w:port?W*.5:W*.6,h:H*.72}:{x:W*.04,y:port?H*.37:H*.1,w:W*.92,h:port?H*.49:H*.7};
 const text=[[`Dear ${NAME},`,ROSE],['The clock struck twelve and the whole sky lit up, but it still couldn\'t outshine that smile.',CHAMP],['May 2027 bring you slow mornings, loud laughter, brave new chapters, and a love that always feels like home.',CHAMP],['Here\'s to 365 new days, with you in every single one of them.',CHAMP],['with love, always ♥',GOLD]];
 let fs=28,lines;for(;;fs--){x.font=`600 ${fs}px ${SCRIPT}`;lines=[];for(const [s,col] of text){let l='';for(const w of s.split(' ')){const t=l?l+' '+w:w;if(l&&x.measureText(t).width>box.w-36){lines.push([l,col]);l=w}else l=t}lines.push([l,col])}if(lines.length*fs*1.3<box.h-48||fs<12)break}
 box.h=Math.min(box.h,lines.length*fs*1.3+56);
 lay={full:{x:(W-pw)/2,y:(H-ph)/2-H*.03,w:pw,h:ph},side:{x:a.x+(a.w-pw*k)/2,y:a.y+(a.h-ph*k)/2,w:pw*k,h:ph*k},box,lines,fs,total:lines.reduce((n,l)=>n+l[0].length,0)}}
function border(b){const nx=Math.floor(b.w/CW),ny=Math.floor(b.h/CH),title=`a little note for ${NAME}`;let ts=24;x.font=`700 ${ts}px ${SCRIPT}`;let tw=x.measureText(title).width;if(tw>b.w-80){ts*=(b.w-80)/tw;tw=b.w-80}
 const cx=b.x+b.w/2,r=b.x+nx*CW,bt=b.y+ny*CH;
 for(let i=0;i<=nx;i++){const px=b.x+i*CW,end=i===0?0:i===nx?1:-1;if(end>=0||Math.abs(px-cx)>tw/2+28)put(end<0?'─':'╭╮'[end],px,b.y,GOLD);if(end>=0||Math.abs(px-cx)>14)put(end<0?'─':'╰╯'[end],px,bt,GOLD)}
 for(let j=1;j<ny;j++){put('│',b.x,b.y+j*CH,GOLD);put('│',r,b.y+j*CH,GOLD)}
 script(title,cx,b.y,ts,GOLD);put('♥',cx-tw/2-16,b.y,ROSE);put('♥',cx+tw/2+16,b.y,ROSE);put('♥',cx,bt,ROSE)}
function letter(t){const {box:b,lines,fs}=lay;border(b);let n=typed,cur;x.textAlign='left';
 lines.forEach(([s,col],i)=>{if(n<0)return;const part=s.slice(0,n),py=b.y+34+i*fs*1.3;script(part,b.x+18,py,fs,col,600);cur=[b.x+22+x.measureText(part).width,py];n-=s.length});
 x.textAlign='center';if(cur&&t*2%2<1)put('♥',cur[0]+4,cur[1],ROSE)}
function drawPort(r,a=1){if(!port)return;x.globalAlpha=a;x.drawImage(port.cv,r.x,r.y,r.w,r.h);x.globalAlpha=1}
function boom(px,py,n=70){const pal=pick([[GOLD,CHAMP],[ROSE,CHAMP],[LILAC,CHAMP],[GOLD,ROSE]]),sp=Math.min(W,H)*.35;
 for(let i=0;i<n+14;i++){const ring=i>=n,a=ring?(i-n)/14*6.283:rnd(6.283),v=ring?sp*.45:rnd(sp,sp*.2);parts.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,ch:ring?'♥':pick("*+x.o'`"),col:ring?ROSE:pick(pal),life:rnd(2,1.1),age:0})}
 if(actx&&!muted){const len=actx.sampleRate*.4|0,buf=actx.createBuffer(1,len,actx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=rnd(1,-1)*(1-i/len)**3;const s=actx.createBufferSource(),f=actx.createBiquadFilter(),v=actx.createGain();s.buffer=buf;f.type='lowpass';f.frequency.value=900;v.gain.value=.18;s.connect(f).connect(v).connect(actx.destination);s.start()}}
const rocket=()=>rockets.push({x:rnd(W*.9,W*.1),y:H,ty:rnd(H*.4,H*.08),v:H*rnd(1,.7)});
function sky(t,dt){for(const s of stars)put(s.ch,s.x,s.y,DIM,FS,.35+.5*Math.sin(t*s.s+s.p));
 rockets=rockets.filter(r=>{r.y-=r.v*dt;put('^',r.x,r.y,CHAMP);for(let i=1;i<5;i++)put('.',r.x,r.y+i*CH*.8,GOLD,FS,1-i/5);if(r.y>r.ty)return true;boom(r.x,r.y);return false});
 parts=parts.filter(p=>{p.age+=dt;const k=Math.exp(-1.6*dt);p.vx*=k;p.vy=p.vy*k+60*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;put(p.ch,p.x,p.y,p.col,FS*1.1,1-p.age/p.life);return p.age<p.life})}
function beat(t){const p=t%1.15,b=q=>Math.exp(-(((p-q)/.07)**2));return 1+.06*b(.1)+.04*b(.34)}
const heartCol=py=>{const h=hc(),u=clamp((py-h.y+12*h.r)/(29*h.r));return `rgb(${mix(255,122,u)|0},${mix(140,20,u)|0},${mix(180,60,u)|0})`};
function drawHeart(t){const h=hc(),s=beat(t),at=p=>[h.x+(p[0]-h.x)*s,h.y+(p[1]-h.y)*s];
 heart.forEach((p,i)=>{const m=i%47===0;put(m?'♥':flick('+*=:%~x',i,t),...at(p),m?CHAMP:heartCol(p[1]),FS,1,'bold')});
 carved.forEach((p,i)=>i%6||put('.',...at(p),DIM,FS,.25));
 for(let i=0;i<170;i++){const p=curve(i/170*6.283+t*.12);put(i%5?'·':'*',h.x+p[0]*h.r*1.18,h.y+p[1]*h.r*1.18,GOLD,FS,.5+.5*Math.sin(t*2+i))}}
const digits=(t,i)=>flick('#%@&8*',i,t,1.2);
function go(s){scene=s;t0=now();lastDigit=0;burstDone=false;typed=0;doneAt=0;
 if(s==='finale'){rise=[];ghosts=[];if(port){const r=lay.side;port.cells.forEach((e,i)=>i%4||ghosts.push([r.x+e.u*r.w,r.y+e.v*r.h,e.ch,e.col]))}const b=lay.box;for(let i=0;i<220;i++)ghosts.push([rnd(b.x+b.w,b.x),rnd(b.y+b.h,b.y),pick('*+.♥:'),pick([CHAMP,GOLD,ROSE])])}
 $('preview').hidden=s!=='wait';$('next').hidden=s!=='letter';$('replay').hidden=s!=='finale';
 $('hint').textContent=s==='ready'?'it\'s 2027 ✦ tap the heart ♥':s==='finale'?'tap the sky for fireworks':''}
function finale(t,e){ghosts.forEach((p,i)=>e<2&&put(p[2],p[0]+Math.sin(e*3+i)*8,p[1]-e*(40+i%60),p[3],FS,1-e/2));
 const base=H-$('bar').offsetHeight-14,S=Math.min(W*.96,H*.54,600)*(1+.015*Math.sin(t*3)),X=W/2,Y=H*.45+Math.sin(t*1.6)*6,K=S/2.5;
 const f=(a,b)=>(a*a+b*b-1)**3-a*a*b**3,at=(u,v)=>[X+(u-.5)*S,Y+(v-.5)*S],map=(u,v)=>[(u-.5)*2.5,(.5-v)*2.5+.12];
 if(face){x.font=`bold ${face.gh*1.05}px ${MONO}`;const draw=(p,ch,col,a)=>{if(f(...map(p.u,p.v))>0)return;const k=ease(clamp((e-.8-(1-p.v)*1.6)/.8));if(!k)return;const [px,py]=at(p.u,p.v);x.globalAlpha=a*k;x.fillStyle=col;x.fillText(ch,px,py+(1-k)*80)};
  for(const p of face.cells)draw(p,p.ch,p.col,1);face.holes.forEach((p,i)=>i%3||draw(p,'♥.:+'[i%4],ROSE,.35));x.globalAlpha=1}
 for(let i=0;i<150;i++){const a=i/150*6.283,dx=Math.cos(a),dy=Math.sin(a);let lo=0,hi=1.7;for(let n=0;n<14;n++){const m=(lo+hi)/2;f(dx*m,dy*m)>0?hi=m:lo=m}put(i%4?'*':'♥',X+dx*lo*K,Y-(dy*lo-.12)*K,GOLD,FS*1.2,.65+.35*Math.sin(t*4+i*.5))}
 if(rise.length<70&&Math.random()<.25)rise.push({x:rnd(W),y:H+10,v:rnd(90,35),p:rnd(6),ch:pick('♥♥♥*+'),col:pick([ROSE,'#ff9ec4',GOLD,'#ffb48a',CHAMP]),s:rnd(1.8,.9)});
 rise=rise.filter(p=>{p.y-=p.v/60;put(p.ch,p.x+Math.sin(t+p.p)*18,p.y,p.col,FS*p.s,.75);return p.y>-20});
 if(t>nextRocket){rocket();nextRocket=t+rnd(1.6,.7)}
 script('to 2027, together',X,H*.09,Math.min(W*.11,60),GOLD);script(`♥ ${NAME} ♥`,X,base-32,Math.min(W*.09,42),ROSE);put('01 · 01 · 2027',X,base,GOLD,13)}
let prev=now();
function frame(){const t=now(),dt=Math.min(.05,t-prev),e=t-t0,X=W/2;prev=t;
 const bg=x.createRadialGradient(X,H/2,0,X,H/2,Math.hypot(W,H)/2);bg.addColorStop(0,'#1a1030');bg.addColorStop(.6,'#0c0a1c');bg.addColorStop(1,'#07060f');x.fillStyle=bg;x.fillRect(0,0,W,H);
 x.textAlign='center';x.textBaseline='middle';sky(t,dt);const h=hc();
 if(scene==='wait'){const left=TARGET-Date.now();if(left<=3000)go('count');else{const s=left/1000|0,v=[s/3600|0,(s/60|0)%60,s%60].map(n=>String(n).padStart(2,'0')),size=Math.min(W/11,H/14,64),gap=size*2.1;
   script(`♥ for ${NAME}, with love ♥`,X,H*.06,30,GOLD);v.forEach((n,i)=>{put(n,X+(i-1)*gap,H*.14,CHAMP,size,1,'bold');put(['HOURS','MINS','SECS'][i],X+(i-1)*gap,H*.14+size*.7,DIM,10)});
   if(t%1<.5)for(const d of [-.5,.5])put(':',X+d*gap,H*.14,ROSE,size);script('until 2027 begins',X,H*.14+size*1.4,22,LILAC);drawHeart(t);script(`for ${NAME}`,X,h.y+21*h.r+8,28,ROSE)}}
 else if(scene==='count'){const n=Math.floor(e);if(n>=3){go('ready');for(let i=0;i<5;i++)rocket()}else{if(lastDigit!==n+1){lastDigit=n+1;bell(523*[1,1.125,1.25][n])}
   const fr=e-n,s=1-.35*fr,cells=mask(k=>{k.font=`900 ${Math.min(W,H)*.6*s}px Arial,sans-serif`;k.fillText(3-n,X,H*.45)});cells.forEach((p,i)=>put(flick('01#%@*+',i,t,8),...p,GOLD,FS,1-fr*fr,'bold'));script('almost midnight…',X,H*.82,34,LILAC)}}
 else if(scene==='ready'){if(t>nextRocket){rocket();nextRocket=t+1}drawHeart(t);script('it\'s 2027, my Sister',X,H*.14,Math.min(W*.1,52),GOLD)}
 else if(scene==='open'){pairs.forEach((p,i)=>{const u=clamp((e-p.s[0]/W*.45)/.85),k=ease(u);if(p.extra&&u===1)return;const flying=u>0&&u<1,done=u===1;
    put(done?digits(t,i):flying?pick('+*=:%~x01#'):flick('+*=:%~x',i,t),mix(p.s[0],p.d[0],k),mix(p.s[1],p.d[1],k)-Math.sin(u*3.14)*CH*5,done?GOLD:heartCol(p.s[1]),FS,p.extra?1-u:1,'bold')});
   if(e>1.3){if(!burstDone){burstDone=true;boom(X,h.y-h.r,120);boom(W*.18,H*.25);boom(W*.82,H*.25)}const a=(e-1.3)*1.5;const big=Math.min(W*.13,80,H*.11),small=Math.min(W*.09,44,H*.065),ny=Math.min(H*.85,H-$('bar').offsetHeight-small*.7),hy=ny-big*1.2;script('Happy New Year',X,hy,big,CHAMP,700,a);script(`${NAME} ♥`,X,ny,small,ROSE,700,a)}
   if(e>6)go('portrait')}
 else if(scene==='portrait'){if(e<1.2)year.forEach((p,i)=>put(digits(t,i),p[0]+Math.sin(i)*e*90,p[1]-e*(80+i%130),GOLD,FS,1-e/1.2,'bold'));
   if(port){const r=lay.full;if(e>3)drawPort(r);else{x.font=`bold ${port.gh*1.05}px ${MONO}`;port.cells.forEach((p,i)=>{const u=clamp((e-p.v*1.4-(i%13)*.015)/1.2);if(!u)return;const s=year[i%year.length],k=ease(u);x.fillStyle=u<1?GOLD:p.col;x.globalAlpha=u<1&&i%3===0?.5+.5*Math.sin(t*20+i):1;x.fillText(p.ch,mix(s[0],r.x+p.u*r.w,k),mix(s[1],r.y+p.v*r.h,k))});x.globalAlpha=1}}
   if(e>(port?5.5:1.2))go('letter')}
 else if(scene==='letter'){const k=ease(clamp(e/1.2)),a=lay.full,b=lay.side;drawPort({x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),w:mix(a.w,b.w,k),h:mix(a.h,b.h,k)});
   if(e>1.2){typed=Math.max(typed,Math.min(lay.total,(e-1.2)*34|0));letter(t);if(typed>=lay.total){doneAt=doneAt||t;if(t-doneAt>5)go('finale')}}}
 else finale(t,e);
 gx.clearRect(0,0,g.width,g.height);gx.drawImage(c,0,0,g.width,g.height);requestAnimationFrame(frame)}
// Music box: 32 steps of an original tune in C major.
let actx,muted=false,step=0,at=0;
function tone(f,when,vol,dur,type='sine'){const o=actx.createOscillator(),v=actx.createGain();o.type=type;o.frequency.value=f;v.gain.setValueAtTime(vol,when);v.gain.exponentialRampToValueAtTime(.001,when+dur);o.connect(v).connect(actx.destination);o.start(when);o.stop(when+dur)}
function bell(f,when){if(!actx||muted)return;when=when||actx.currentTime;tone(f,when,.12,1.4);tone(f*2,when,.03,.9);tone(f*3,when,.015,.5,'triangle')}
const TUNE=[76,0,79,84,83,0,79,0,81,0,84,81,79,0,76,0,77,0,81,86,84,81,79,0,76,79,74,0,72,0,0,0],BASS=[48,55,45,52,41,48,43,48],hz=m=>440*2**((m-69)/12);
function music(){if(actx)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;actx=new A();at=actx.currentTime+.6;setInterval(()=>{while(at<actx.currentTime+.4){const m=TUNE[step%32];if(m)bell(hz(m),at);if(step%4===0&&!muted)tone(hz(BASS[step/4%8]),at,.07,1.3,'triangle');step++;at+=.34}},100)}
function tap(px,py){actx&&actx.resume();
 if(scene==='wait')$('hint').textContent='not midnight yet, love ♥ tap preview midnight';
 else if(scene==='ready'){music();[523,659,784].forEach((f,i)=>bell(f,actx&&actx.currentTime+i*.12));go('open')}
 else if(scene==='letter'){if(typed<lay.total){typed=lay.total;t0=Math.min(t0,now()-1.2-lay.total/34)}else go('finale')}
 else if(scene==='finale')boom(px??rnd(W),py??rnd(H*.6))}
c.onclick=ev=>{const h=hc();if(scene==='wait'&&Math.hypot(ev.clientX-h.x,ev.clientY-h.y)>18*h.r)return;tap(ev.clientX,ev.clientY)};
addEventListener('keydown',ev=>{if((ev.key==='Enter'||ev.key===' ')&&ev.target.tagName!=='BUTTON'){ev.preventDefault();tap()}});
$('preview').onclick=()=>{music();go('count')};$('next').onclick=()=>tap();$('replay').onclick=()=>{parts=[];go('ready')};
$('sound').onclick=()=>{muted=!muted;if(!muted)music();$('sound').textContent=muted?'♪ sound off':'♪ sound on'};
function resize(){D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*D;c.height=H*D;g.width=W/2;g.height=H/2;x.setTransform(D,0,0,D,0,0);
 FS=clamp(Math.min(W,H)/52,10,16);CW=.62*FS;CH=1.12*FS;
 stars=Array.from({length:W*H/CW/CH*.02|0},()=>({x:rnd(W),y:rnd(H),ch:pick(".`'*+"),s:rnd(3,.6),p:rnd(6)}));shapes();portraits();layout()}
let timer;addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(resize,200)});
function start(){resize();const s=q.get('scene');go(q.has('preview')?'count':['open','portrait','letter','finale'].includes(s)?s:Date.now()>=TARGET?'ready':'wait');requestAnimationFrame(frame)}
const ready=document.fonts?Promise.race([document.fonts.load('700 30px "Dancing Script"'),new Promise(r=>setTimeout(r,1500))]).catch(()=>{}):Promise.resolve();
ready.then(()=>{if(!window.PHOTO_SRC)return start();const i=new Image();i.onload=()=>{photo=i;start()};i.onerror=start;i.src=window.PHOTO_SRC});
