// A separate transparent layer. No photo sampling and no network requests.
// The optical centre and water bounds follow the crop of each photograph.
(() => {
 const canvas=document.getElementById('sea-light'), toggle=document.getElementById('sea-motion');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const hero=canvas.parentElement;
 const brush=canvas.getContext('2d'); if(!brush)return;
 const map={
  island:[1536,1024,1066,192,1],
  yacht:[1874,839,1670,251,.54],
  beacon:[1890,832,1246,97,.79],
  dusk:[1536,1024,738,198,1.1]
 };
 const {sin,cos,PI}=Math;
 let source,view,box,paused=false,visible=true,seconds=0,last=0,frame=0;
 const isWater=(x,y,id)=>{
  if(id==='yacht')return y>545+.035*x;
  if(id!=='island')return false;
  if(y<218&&y>86)return x<1019||x>1117;
  if(x<70&&y<450)return true;
  if(x>1398&&y<351)return true;
  if(y>716&&x<212)return true;
  return y>915;
 };
 let seed=571;
 function roll(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const gleams=Array.from({length:1300},()=>[roll(),roll(),roll(),roll()]);
 function align(){
  source=document.getElementById('panorama');
  view=source.parentElement.dataset.id||'island';
  const [width,height,lightX,lightY,scale]=map[view];
  const port=source.currentSrc.includes('backup/island-portrait.jpg');
  const iw=port?710:width;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const [ox,oy]=getComputedStyle(source).objectPosition.split(' ').map(p=>parseFloat(p)/100);
  const k=Math.max(w/iw,h/height);
  const ratio=Math.min(devicePixelRatio||1,1.65,1960/w);
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  const dx=(w-iw*k)*ox-(port?600*k:0),dy=(h-height*k)*oy;
  box={width,height,lightX,lightY,scale,dx,dy,k,ratio,
     visiblePoints:gleams.filter(([x,y])=>isWater(x*width,y*height,view))};
 }
 function gleam(c,x,y,r,a){
  const glow=c.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,'rgba(255,253,221,'+a+')');
  glow.addColorStop(.165,'rgba(255,222,144,'+a*.7+')');
  glow.addColorStop(.45,'rgba(255,195,90,'+a*.26+')');
  glow.addColorStop(1,'rgba(255,184,68,0)');
  c.fillStyle=glow;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function draw(t){
  const c=brush,{width,height,lightX:x,lightY:y,scale:s,dx,dy,k,ratio,visiblePoints}=box;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
  if(!source.complete||!source.naturalWidth||source.classList.contains('unavailable'))return;
  c.setTransform(k*ratio,0,0,k*ratio,dx*ratio,dy*ratio);
  c.save();c.lineCap='round';
  // Reflections live only on visible water.
  for(const [u,v,q,r] of visiblePoints){
   const wave=sin(q*159+t*(1.4+r*1.8));
   if(wave<.60)continue;
   const a=((wave-.60)/.40)**2;
   const px=u*width+sin(t*.9+q*5)*1.9,py=v*height+sin(t*1.76+r*11)*.8;
   c.globalAlpha=a*(.20+.58*r);
   c.fillStyle='#fff8df';c.beginPath();
   c.ellipse(px,py,.9+q*3.9,.36+.75*q,-.09+sin(q*4)*.07,0,2*PI);c.fill();
   if(q>.85)gleam(c,px,py,4.75,.42);
  }
  c.globalAlpha=1;
  // The lantern grows bright when the optic turns towards the viewer.
  const heading=t*2*PI/8.8-.97;
  const strength=(.5+.5*cos(heading))**14;
  const night=view==='dusk'||view==='beacon';
  if(night){
   const L=(view==='dusk'?1:-1)*(164+218*(.5+.5*sin(heading)));
   c.save();c.translate(x,y);c.rotate(view==='dusk'?.094:.026);
   const g=c.createLinearGradient(0,0,L,0);
   g.addColorStop(0,'#fff0ac');g.addColorStop(1,'#ffd29200');
   c.fillStyle=g;c.globalAlpha=.025+strength*.02;
   for(let j=0;j<10;j++){
    c.beginPath();c.moveTo(0,-4);c.lineTo(L,-5-j*3);c.lineTo(L,5+j*3);c.lineTo(0,4);c.fill();
   }
   c.restore();
  }
  gleam(c,x,y,(20+52*strength)*s,.12+.76*strength);
  gleam(c,x,y,15*s,.26+.66*strength);
  c.globalAlpha=.34+.64*strength;
  c.fillStyle='#fffce6';c.beginPath();c.ellipse(x,y,(1.35+3.8*strength)*s,(1.4+3.4*strength)*s,0,0,2*PI);c.fill();
  // Three distant gulls. Short wingbeats alternate with long banking glides.
  if(view!=='dusk'){
   const flight=(t+7)%35;
   const ahead=width*(1.13-flight*.046);
   for(let i=0;i<3;i++){
    const birdX=ahead+[0,50,76][i];
    const birdY=(view==='island'?165:view==='yacht'?135:266)+[0,-17,12][i]+sin(t*.74+i*.23)*16;
    if(birdX<-32||birdX>width+32)continue;
    const size=[1,.71,.57][i]*(view==='island'?.82:1.18);
    const flap=sin(t*6+i*2.4)*(.5+.5*cos(t*1.35+i*.81))**3;
    const tip=1+9*flap;
    c.save();c.translate(birdX,birdY);c.scale(size,size);c.rotate(.23*sin(t*.94+i));
    c.globalAlpha=.82;c.fillStyle=view==='island'?'#fffdfa':'#1e343e';
    c.beginPath();c.moveTo(-15,-tip);c.quadraticCurveTo(-6,-5,-1,0);
    c.quadraticCurveTo(6,-6,14,-tip-2);c.quadraticCurveTo(8,-4,0,2);c.quadraticCurveTo(-7,-4,-15,-tip);c.fill();
    c.fillStyle='#273337';c.beginPath();c.moveTo(-15,-tip);c.lineTo(-11,-tip*.74-1);c.lineTo(-9,-tip*.58-.3);c.fill();c.restore();
   }
  }
  c.restore();
 }
 function cycle(ms){
  frame=0;
  if(last===0||ms-last>1000/26){
   if(last)seconds+=Math.min(.15,(ms-last)/1000);
   draw(seconds);last=ms;
  }
  frame=requestAnimationFrame(cycle);
 }
 function sync(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;last=0;
  const text=paused?'Play scene animation':'Pause scene animation';
  toggle.setAttribute('aria-label',text);toggle.title=text;
  toggle.dataset.paused=String(paused);
  toggle.hidden=reduced.matches;
  if(reduced.matches){brush.clearRect(0,0,canvas.width,canvas.height);canvas.hidden=true;return;}
  canvas.hidden=false;
  if(!paused&&visible&&!document.hidden)frame=requestAnimationFrame(cycle);
 }
 function refresh(){align();if(!reduced.matches)draw(seconds)}
 canvas.hidden=false;align();
 toggle.addEventListener('click',()=>{paused=!paused;sync()});
 document.addEventListener('visibilitychange',sync);
 hero.addEventListener('scenechange',()=>{refresh();sync()});
 hero.addEventListener('load',e=>{if(e.target.id==='panorama')refresh()},true);
 reduced.addEventListener('change',()=>{sync();refresh()});
 window.addEventListener('resize',refresh,{passive:true});
 if('ResizeObserver' in window)new ResizeObserver(refresh).observe(hero);
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(hero);
 sync();
})();

