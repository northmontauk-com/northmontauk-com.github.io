// North Montauk • the lighthouse run. All geometry is drawn locally.
// The same time value drives light, camera, vessel and wildlife, in either direction.
(() => {
'use strict';
const pi = Math.PI;
const {sin,cos,pow,exp,min,max,sqrt,abs} = Math;
const clamp = v => max(0,min(1,v));
const mix = (a,b,f) => a+(b-a)*f;
function ease(a,b,v) { const u=clamp((v-a)/(b-a)); return u*u*(3-2*u); }
function ink(a,b,t){
 const rgb=[16,8,0].map(s=>Math.round(mix((a>>s)&255,(b>>s)&255,t)));
 return 'rgb('+rgb.join(',')+')';
}
function seeded(seed) {
 let n=seed; return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296;};
}
function skyGradient(c,y1,y2,stops) {
 const fill=c.createLinearGradient(0,y1,0,y2);
 stops.forEach(([p,col])=>fill.addColorStop(p,col));return fill;
}
function bloom(c,x,y,r,center,edge) {
 const grad=c.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,center);grad.addColorStop(.42,edge);grad.addColorStop(1,'rgba(255,187,94,0)');
 c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2);
}
function oval(c,x,y,w,h,color,angle=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,pi*2);c.fill();
}
function stroke(c,color,width,...points){
 c.beginPath();c.moveTo(points[0],points[1]);
 for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1]);
 c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function sailSky(c,W,t,f,n,sun,moon){
 const light=ease(0,.5,f), glow=sin(light*pi);
 const top=ink(0x254b69,0x051830,n);
 const shoulder=ink(0x90acbc,0x22466d,n);
 const peach=ink(0xf5b984,0x705d81,n);
 const rim=ink(0xffd999,0xd58c77,n);
 c.fillStyle=skyGradient(c,0,275,[[0,top],[.41,shoulder],[.7,peach],[.94,rim],[1,ink(0xffbc75,0xe19b79,n)]]);
 c.fillRect(0,0,W,279);
 // Pinpoints and a single meteor, only after sunset.
 let random=seeded(516);
 for(let k=0;k<130;k++){
  const x=random()*W-6*f,y=random()*191,a=random();
  c.globalAlpha=n*n*(.2+.6*a)*(.76+.24*sin(2*t+k))*(1-y/238);
  oval(c,x,y,.32+.8*a,.32+.8*a,'#fffcdf');
 }
 const dash=ease(.758,.815,f);
 if(dash>0&&dash<1){
  c.globalAlpha=sin(dash*pi)*.8;
  const x=W*(.59-dash*.17),y=15+dash*66;
  const tail=c.createLinearGradient(x,y,x+66,y-22);
  tail.addColorStop(0,'#fffae7');tail.addColorStop(1,'rgba(255,248,228,0)');
  stroke(c,tail,1.35,x,y,x+66,y-22);
 }
 c.globalAlpha=1-ease(.49,.78,f);
 bloom(c,sun.x,sun.y,320,'#fffbdcd9','#ffb05872');
 bloom(c,sun.x,sun.y,130,'#fff8d8','#ffca6b66');
 oval(c,sun.x,sun.y,33.4,33,'#fff8d1');
 c.globalAlpha=ease(.38,.84,f);
 bloom(c,moon.x,moon.y,87,'#fffae34a','#dfddf622');
 c.save();c.translate(moon.x,moon.y);c.rotate(-.45);c.fillStyle='#fff7db';
 c.beginPath();c.arc(0,0,15,.38*pi,1.55*pi);
 c.bezierCurveTo(-7,-6,-4,6,15*cos(.38*pi),15*sin(.38*pi));c.fill();c.restore();
 // Wind combs the undersides of long cloud banks. The thin edges catch the last light.
 random=seeded(608);
 for(let i=0;i<24;i++){
  const y=28+random()*213;
  const span=28+random()*227;
  const x=random()*(W+190)-90 - (1+(245-y)*.009)*t;
  const h=(2+random()*10)*(260-y)/208+1;
  const a=(.12+random()*.4)*(1-.47*n);
  c.beginPath();c.moveTo(x-span*.61,y+.5);
  for(let j=-11;j<=11;j++){
    const b=(1-(j/11)**2)*h;
    c.lineTo(x+j*span/19,y-b*(.34+random()*.41+.22*sin(j*.85+i)));
  }
  c.lineTo(x+span*.66,y+.2);c.lineTo(x+span*.04,y+h*.16);c.closePath();
  c.fillStyle=ink(i%3?0x6c768b:0xf4d2b0,0x192948,n);c.globalAlpha=a;c.fill();
  c.globalAlpha=a*(1-n)*.83;
  stroke(c,'#fff1bf',.5+glow*.6,x-span*.32,y+.25,x+span*.3,y+.7);
 }
 c.globalAlpha=1;
 for(let j=0;j<3;j++){
  random=seeded(9+j);
  c.fillStyle=ink([0xc99787,0x887e82,0x535f69][j],[0x685579,0x3d4260,0x263954][j],n);
  c.beginPath();c.moveTo(-30,276);
  for(let i=-30;i<W+145;i+=3){
   const x=i-f*(19+j*42);
   const gap=1-Math.exp(-((x-sun.x)**2)/(W*W*.021));
   const ridge=(.47+.12*sin(i*.026)+.2*sin(.012*i+2*j)+.04*random()+.04*cos(i*.14))*gap;
   c.lineTo(x,271-(39-j*11)*ridge+.65*random()+j*.8);
  }
  c.lineTo(W+18,276);c.closePath();c.fill();
 }
 c.globalAlpha=1-ease(.47,.75,f);
 bloom(c,sun.x,sun.y,156,'#fffcef44','#ffd07925');
 c.globalAlpha=1;
}
// Short, perspective-scaled wave facets and broken columns of reflected light.
function water(c,W,t,f,n,sun,moon,isle,scale){
 const horizon=273;
 const lane=1-ease(.46,.74,f);
 c.fillStyle=skyGradient(c,horizon,501,[[0,ink(0xd6ac90,0x7e7481,n)],[.09,ink(0x698b93,0x344e69,n)],[.43,ink(0x21586a,0x13344e,n)],[1,ink(0x052d40,0x071b33,n)]]);
 c.fillRect(0,horizon,W,230);
 c.save();c.globalAlpha=.76*lane;
 c.translate(sun.x,horizon);c.scale(1,2.35);
 bloom(c,0,0,W*.15,'#ffe691','#ffb76770');c.restore();
 let random=seeded(41);
 const bands=['#ffe7c2','#b4dde3','#5c9ba6','#17455e','#041c38','#2e667a'];
 for(let k=0;k<1380;k++){
  const d=random(),p=d*d,y=274+p*227,seed=random()*24;
  const a=sin(t*(1.24+.8*p)+seed);
  const x=random()*(W+135)-45 -f*(18+74*p)+d*6*a;
  const length=(1.4+random()*28)*(.19+1.16*d)*(.8+a*.28);
  c.globalAlpha=(.13+.30*random())*(1-.36*n)*(.8+.2*cos(2*t+seed));
  c.fillStyle=bands[k%6];c.fillRect(x,y+(.28+p*1.7)*a,length,.35+1.45*p);
 }
 // Reflection ripples vary in spacing and brightness, independently of the sky.
 function column(cx,y0,spread,strength,warm){
  for(let i=0;i<220;i++){
   const d=random(),p=d*d;
   const b=sin(1.8*t+i*.37),u=(random()+random()-1);
   const x=cx+u*(.23+p)*spread+b*6*d;
   const y=y0+p*(505-y0)+d*b*1.8;
   const k=clamp(1-abs(u)*1.13);
   c.fillStyle=warm?(i%3?'#ffe08d':'#fffad5'):'#b4dae2';
   c.globalAlpha=strength*k*(.56+b*.4)*(1-p*.68);
   c.fillRect(x,y,(.25+d)*(.75+random()*18),.45+1.72*d);
  }
 }
 column(sun.x,274,162,lane,true);
 column(moon.x,274,108,n*.47,false);
 column(isle,293+32*f,75*scale,ease(.56,.84,f)*.96,true);
 c.globalAlpha=1;
}
function tern(c,x,y,z,t,col){
 c.save();c.translate(x,y);c.scale(z,z);c.rotate(.14*sin(t*.72));
 const beat=sin(5.3*t)*pow(.5+.5*sin(t*1.6),2);
 const lift=5+beat*11;
 c.beginPath();c.moveTo(-22,-lift*.6);
 c.quadraticCurveTo(-10,-lift-3,0,0);c.quadraticCurveTo(9,-lift-4,21,-lift*.66);
 c.quadraticCurveTo(10,-lift*.7,0,3);c.quadraticCurveTo(-9,-lift*.55,-22,-lift*.6);
 c.fillStyle=col;c.fill();c.restore();
}
function seal(c,x,y,s,progress,t,n,flip){
 if(progress<=0||progress>=1)return;
 const h=ease(0,.2,progress)*(1-ease(.78,1,progress));
 c.save();c.translate(x,y);c.scale(flip?-s:s,s);
 for(let i=0;i<3;i++){
  const r=(progress*2+i/3)%1;
  c.globalAlpha=sin(r*pi)*h*.61;
  c.beginPath();c.ellipse(0,0,29+r*49,5+7*r,0,0,2*pi);
  c.strokeStyle='#d7dac2';c.lineWidth=1.2;c.stroke();
 }
 c.globalAlpha=1;
 oval(c,0,2,34*h,7*h,'#061d2e77');
 c.save();c.beginPath();c.rect(-67,-72,135,74);c.clip();
 c.translate(0, (1-h)*61+sin(t*2.4)*2-7);c.rotate(-.1+sin(t*2)*.09);
 const hide=skyGradient(c,-43,12,[[0,'#b69676'],[.2,'#8a8176'],[.64,'#4e5c63'],[1,'#243f4c']]);
 oval(c,-1,-2,25,28,hide);
 oval(c,0,-20,23,22,hide);
 for(let i=0;i<14;i++){
  const angle=pi+pi*i/13;
  oval(c,cos(angle)*18,-20+sin(angle)*17,1.9,1.2,'#292d392e',angle);
 }
 oval(c,4,-13,14,10,'#b9b1a1');
 const eyes=1-.94*pow(max(0,cos(2.4*t)),60);
 for(const cx of [-8,12]){
  oval(c,cx,-24,3.4,4*eyes,'#091e2b');
  oval(c,cx+1,-25,1.05,eyes,'#fffaf0');
 }
 oval(c,4,-16,4.8,2.95,'#162534');stroke(c,'#293438',1,4,-16,4,-11,0,-9);
 stroke(c,'#293438',1,4,-11,8,-9);
 for(let j=-1;j<=1;j++){
  stroke(c,'#d9cfbc',.82,-1,-12+j*1.9,-25,-10+j*6);
  stroke(c,'#d9cfbc',.82,9,-12+j*1.9,32,-10+j*6);
 }
 c.restore();
 stroke(c,'#b8d4d1',1.7,-29,0,-15,2,10,2,19,1,26,2);
 c.restore();
}
function beacon(c,x,y,scale,t,f,W){
 const on=ease(.5,.72,f);if(!on)return;
 const phase=(f-.6)*pi*5.7;
 const swing=cos(phase);
 const length=(W*.9)*(abs(swing)**.64);
 const flare=pow(max(0,sin(phase)),14);
 c.save();c.translate(x,y);c.scale(swing>0?-1:1,1);
 c.rotate(-.045-.055*sin(phase));
 c.globalAlpha=on*(.6+flare*.4);
 const edge=c.createLinearGradient(0,0,max(1,length),0);
 edge.addColorStop(0,'#ffefb7e0');edge.addColorStop(.24,'#ffe7a864');edge.addColorStop(1,'#ffdc9500');
 c.fillStyle=edge;
 for(let i=0;i<14;i++){
  const v=.18+i*.085;
  c.globalAlpha=on*(.06+flare*.045);
  c.beginPath();c.moveTo(0,-5*scale);c.lineTo(length,-.094*length*v);
  c.lineTo(length,.094*length*v);c.lineTo(0,5*scale);c.fill();
 }
 c.globalAlpha=on*(.74+flare*.26);
 bloom(c,0,0,(62+68*flare)*scale,'#fffbcb','#ffbc5844');
 oval(c,0,0,7*scale,6*scale,'#fffde5');
 c.restore();
}


// The landing, drawn relative to the lantern's vertical axis. The waterline is y=0.
function drawIsland(c, time, night) {
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const n = Math.max(0, Math.min(1, night));
  const tone = (a,b) => {
    const channel = s => Math.round((a >> s & 255)*(1-n)+(b >> s & 255)*n);
    return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')';
  };
  function gradient(x,y,u,v,stops) {
    const g = c.createLinearGradient(x,y,u,v);
    for (const [k,col] of stops) g.addColorStop(k,col);
    return g;
  }
  function path(fill, points, stroke, weight=1) {
    c.beginPath(); c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    if(fill){c.closePath(); c.fillStyle=fill; c.fill();}
    if(stroke){c.lineWidth=weight; c.strokeStyle=stroke; c.stroke();}
  }
  const line = (color,w,...points) => path(null,points,color,w);
  function dot(x,y,rx,ry,color) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fillStyle=color; c.fill();
  }
  function rect(x,y,w,h,color) {
    c.fillStyle=color; c.fillRect(x,y,w,h);
  }
  function light(x,y,r,strength) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba(255,220,125,'+strength+')');
    g.addColorStop(.32,'rgba(255,181,75,'+(.48*strength)+')');
    g.addColorStop(1,'rgba(255,150,65,0)');
    rect(x-r,y-r,2*r,2*r,g);
  }
  let seed = 883;
  const random = () => (seed = seed * 16807 % 2147483647)/2147483647;
  const ink=tone(0x1a303a,0x07182b), dark=tone(0x33464a,0x0c2034);
  const rock=tone(0x5c5955,0x173247),lit=tone(0xb18b68,0x42536a);
  const edge=tone(0xffcd87,0xc48d58), glint=tone(0xffedae,0xffdda4);
  const turf=tone(0xaf954a,0x385357), leaves=tone(0x183f3c,0x092334);
  const spruce=tone(0x435c45,0x113341),leaf=tone(0x68713f,0x1b4143);
  const petal=[tone(0xe6dcbb,0x5f7285),tone(0xdc9581,0x765b6a),tone(0x8c9cb0,0x34506b)];
  // Sheltered lawn. Repeating clumps of foliage give the edge a broken silhouette.
  path(dark,[-145,-2,-124,-16,-111,-17,-77,-29,-53,-32,-27,-40,18,-41,54,-34,100,-36,141,-29,181,-19,199,-10,212,-1,206,1,161,0,115,1,64,-1,18,1,-45,-1,-91,0]);
  path(leaf,[-122,-15,-75,-30,-28,-38,11,-41,66,-34,120,-35,176,-20,144,-17,74,-19,30,-24,-33,-21,-86,-15]);
  path(turf,[-103,-22,-67,-31,-18,-37,55,-34,104,-34,165,-24,110,-29,66,-25,20,-25,-35,-29]);
  function bush(x,y,r,flower) {
    dot(x,y-r*.35,r,r*.42,leaves);
    for(let j=0;j<5;j++) {
      const dx=(j-2)*r*.33, dy=y-r*(.25+random()*.46)*(1-Math.abs(dx/r)*.55);
      dot(x+dx,dy,r*.34,r*.32,j<2?leaf:spruce);
      if(flower) {
        const size = r*(.065+random()*.065);
        dot(x+dx-1,dy-r*.2,size*1.3,size,flower);
        dot(x+dx+.8,dy-r*.25,size,size*.75,petal[0]);
      }
    }
  }
  for(const [x,y,s] of [[-92,-23,12],[-74,-27,10],[-50,-29,13],[42,-31,11],[56,-31,13],[127,-31,12],[151,-25,14],[171,-19,10]]) bush(x,y,s);
  // Palm crowns and fine, slightly wind-bent fronds.
  function palm(x,y,h,bend) {
    const dx=x+bend, dy=y-h;
    path(rock,[x-1.6,y,x+bend*.25-1,y-h*.46,dx-.5,dy,dx+.7,dy,x+bend*.25+1,y-h*.46,x+1.6,y]);
    line(lit,.85,x-1.1,y,x+bend*.25-1,y-h*.46,dx-.45,dy);
    for (let j=0;j<8;j++) {
      const wx = (j%2?1:-1)*(11+(j%4)*2.7), wy=dy-10+j*2.6;
      c.beginPath(); c.moveTo(dx,dy);
      c.quadraticCurveTo(dx+wx*.55,wy-9,dx+wx,wy+4+Math.sin(time*1.6+j)*.95);
      c.quadraticCurveTo(dx+wx*.59,wy-2,dx,dy+2);
      c.fillStyle=j%3===0?spruce:leaves; c.fill();
    }
  }
  palm(55,-31,30,-4); palm(131,-29,36,6); palm(143,-26,25,7);
  // The ivory tent is transparent at its edges, with amber light under the canvas.
  const cloth=tone(0xffe6b2,0xc2aa92), silk=tone(0xfff4d5,0xe7d0a3), fold=tone(0xdcab7a,0x756472);
  for(const x of [56,76,100,123]) line(lit,1.15,x,-49,x,-30);
  rect(57,-47,65,15,gradient(0,-47,0,-32,[[0,tone(0x88563c,0xbb6943)],[.4,tone(0xb6794e,0xde9356)],[1,dark]]));
  for(const x of [59,76,91,106,121]){
    line(ink,.85,x,-46,x,-31);
    dot(x+4,-41,.95,1.15,glint);
    light(x+4,-41,6,.25+.55*n);
  }
  for(const [x,y,w] of [[69,-59,18],[108,-58,19],[89,-68,22]]) {
    line(ink,.72,x,y-3,x,-46);
    dot(x,y-3,.95,.95,edge);
    c.beginPath();c.moveTo(x-w,-46);c.quadraticCurveTo(x-3,y+8,x,y);
    c.quadraticCurveTo(x+4,y+9,x+w,-46);c.closePath();c.fillStyle=cloth;c.fill();
    path(silk,[x,y,x-4,-46,x-w,-46,x-6,(y-46)/2]);
    path(fold,[x,y,x+4,-46,x+w,-46,x+7,(y-46)/2+2]);
  }
  line(edge,2,52,-46,127,-46);
  line(glint,.8,52,-45.2,127,-45.2);
  for(const x of [56,88,123]) line(cloth,1.45,x,-46,x,-31);
  for (const x of [49,62,82,115,134,157]) bush(x,-26+Math.abs(x-95)*.07,7+random()*4,petal[Math.floor(random()*3)]);
  // Elliptical granite podium, terrace railing and access stairs.
  const base=gradient(-48,0,48,0,[[0,lit],[.24,rock],[1,dark]]);
  rect(-48,-39,96,11,base);
  dot(0,-28,48,4.5,base);
  dot(0,-39,48.7,5.9,ink);
  dot(0,-39.8,48,5.4,lit);
  dot(10,-39.6,34,4,dark);
  // Dressed granite with alternating ashlar joints.
  const stone=gradient(-24,0,24,0,[
    [0,tone(0xefac60,0xde965b)],[.18,tone(0xf7c57c,0xb67a4d)],
    [.4,tone(0xd39a65,0x765347)],[.66,tone(0x916857,0x343949)],
    [.72,tone(0x6f5751,0x2a3547)],[1,tone(0x40454a,0x152939)]]);
  path(stone,[-13.5,-151,13.5,-151,23.5,-40,16,-38,0,-37,-15,-38,-23.5,-40],ink,.95);
  c.save(); c.globalAlpha*=.38;
  for(let j=1;j<=15;j++){
    const y=-150+6.9*j,w=13.45+.615*j;
    line(ink,.62,-w,y,-w*.48,y+1.45,w*.3,y+1.8,w,y);
    for(let k=0;k<3;k++){
      const x=w*(-.86+k*.59+(j%2)*.22);
      line(ink,.55,x,y+1,x+.44*Math.sign(x),y+7.6);
      if(random()>.7)line(silk,1.1,x+.8,y+2.7,x+4,y+3);
    }
  }
  c.restore();
  line(edge,1.3,-13.2,-150,-22.8,-43);
  // Window reveals and lamplit entrance.
  for(const [x,y,w,h] of [[-4,-136,4,9],[-5,-108,4.5,10],[-6,-82,5,10],[9,-58,9,19]]){
    rect(x-w/2-1,y-1,w+2,h+2,rock);
    rect(x-w/2,y,w,h,ink);
    rect(x-w/2-1.2,y+h,w+2.4,1,lit);
    if(y===-108||y===-58){
      rect(x-w*.33,y+1.7,w*.66,h-3,tone(0xc49866,0xffc573));
      line(ink,.7,x,y,x,y+h,x,y+h*.5,x-w*.48,y+h*.5,x+w*.48,y+h*.5);
      light(x,y+h*.5,w*2.2,n*.62);
    }
  }
  path(dark,[-14,-148,-19,-152,-22,-157,22,-157,19,-152,14,-148]);
  line(lit,1.2,-18,-152,16,-152);
  dot(0,-157,23,2.3,ink);
  rect(-13,-175,26,18,dark);
  rect(-12.6,-189,25.2,17,gradient(-13,0,13,0,[[0,tone(0x6d858a,0xef9445)],[.46,glint],[1,tone(0x547078,0xb75c30)]]));
  dot(0,-181,6.2,7,tone(0xffcf76,0xffeb93));
  dot(0,-181,2.7,4.6,'#fffad9');
  for(const x of [-13,-8,-3.6,4,9,13])line(ink,x%13===0?1.95:.85,x,-190,x,-171);
  line(ink,2.35,-14,-172,14,-172);
  line(ink,2,-22,-157,22,-157);
  for(let x=-20;x<=20;x+=5) line(ink,1.05,x,-157,x,-169+.003*(400-x*x));
  for(const y of [-169,-164])line(ink,.96,-20,y,-10,y+.75,0,y+.95,10,y+.75,20,y);
  line(edge,.85,-22,-158.5,-8,-158);
  // Oxide-red metal roof and narrow antenna.
  const roof=gradient(-15,0,15,0,[[0,tone(0xf79056,0x9d4741)],[.43,tone(0xa0392b,0x622d38)],[1,tone(0x632730,0x1a2536)]]);
  line(ink,1.5,0,-204,0,-218);
  line(ink,.7,0,-218,0,-229);
  dot(0,-205,2.5,2.7,ink);
  c.beginPath();c.moveTo(-16,-190);c.quadraticCurveTo(-14,-199,0,-203.5);
  c.quadraticCurveTo(14,-199,16,-190);c.closePath(); c.fillStyle=roof;c.fill();
  line(tone(0xf9bc76,0x98504a),1,-13,-192,-9,-197,-2,-202);
  line(ink,2,-17,-190,17,-190);
  light(0,-181,11+13*n,.22+n*.54);
  // Balcony rail wraps around the base.
  for(let i=-6;i<=6;i++){
    const x=i*7.8,y=-34.5-4*(i/6)**4;
    line(ink,.85,x,y,x,y-7);
  }
  line(ink,.9,-47,-45.8,-38,-43,-23,-42,0,-41.5,23,-42,38,-43,47,-45.8);
  // Faceted boulders arranged in two receding shelves.
  for(let row=0;row<2;row++){
    let x=-142+row*3;
    while(x<207) {
      const size=Math.min(5+13*random(),212-x);
      const land=Math.min(1,(x+148)/72,(215-x)/82);
      const y= row?-.4-random()*1.6:-5*land-3;
      const h=(.52+.86*random())*size*land*(row?.55:1)+1.8;
      const v= random()>.46?rock:dark;
      path(v,[x-3,y,x,y-h*.63,x+size*.55,y-h,x+size,y-h*.5,x+size,y]);
      path(row?dark:lit,[x-2,y-1,x,y-h*.63,x+size*.55,y-h,x+size*.27,y-h*.46]);
      path(ink,[x+size*.29,y,x+size*.72,y-h*.39,x+size,y-h*.5,x+size,y]);
      x+=size*.94;
    }
  }
  for(const [x,y,r] of [[-101,-16,10],[-65,-23,14],[-43,-20,10],[37,-20,11],[64,-20,11],[145,-14,10]])bush(x,y,r,petal[Math.floor(random()*3)]);
  // A timber jetty reaches the sailboat at left.
  for(let x=-198;x<=-110;x+=15){
    line(ink,2.6,x,-12,x,0);
    line(lit,.76,x-.95,-12,x-.95,-1.2);
    line(ink,.84,x,-7,x+14,0);
  }
  line(ink,3.6,-203,-9,-124,-9,-77,-27,-48,-28);
  line(lit,1.5,-203,-10,-124,-10,-77,-28,-48,-29);
  for(const [x,y] of [[-198,-14],[-138,-14],[-78,-31],[-40,-42],[41,-42],[117,-32]]){
    line(ink,1.4,x,y+5,x,y);
    dot(x,y,1.26,1.7,glint);
    light(x,y,8,.22+n*.65);
  }
  c.restore();
}

// West light on the mainsail, two overlapping headsails and a counter stern.
// The local origin lies midway along the waterline. The sea supplies heel and pitch.
function drawCutter(c, time, night, breeze) {
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const ink = '#102738', teak = '#935338', brass = '#efb964';
  const gold = night > .65 ? '#ffc96e' : '#f2cb85';
  const curve = (points, fill, stroke, thickness=.7) => {
    c.beginPath();
    for (const p of points) {
      if (p.length === 6) c.bezierCurveTo(...p);
      else if (p.length === 4) c.quadraticCurveTo(...p);
      else if (p === points[0]) c.moveTo(...p);
      else c.lineTo(...p);
    }
    if (fill) { c.closePath(); c.fillStyle=fill; c.fill(); }
    if (stroke) { c.lineWidth=thickness; c.strokeStyle=stroke; c.stroke(); }
  };
  const line = (p,s=ink,w=.65) => curve(p,null,s,w);
  const dot = (x,y,r,tone) => {
    c.fillStyle=tone; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill();
  };
  const ramp = (axis, stops) => {
    const g=c.createLinearGradient(...axis);
    stops.forEach(([pos,color])=>g.addColorStop(pos,color));
    return g;
  };
  const haze = (x,y,r,opacity) => {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba(255,204,93,'+opacity+')');
    g.addColorStop(1,'rgba(255,173,48,0)');
    c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r);
  };
  const cord = 'rgba(28,36,45,.8)';
  const hem = '#aa7950';
  const belly=breeze*1.4, flutter=Math.sin(time*7);
  // Standing rigging, mast and gilded trucks.
  line([[-95,-22],[-11,-201],[104,-27]],cord,.82);
  line([[-4,-20],[-10,-203]],ink,3.4);
  line([[-5,-22],[-10.9,-203]],brass,1.35);
  line([[-9,-200],[-4,-188]],cord,1.35);
  line([[-27,-132],[9,-131]],ink,1.35);
  line([[-20,-169],[1,-168]],ink,1.15);
  line([[-22,-24],[-27,-132],[-20,-169],[-10,-199],[1,-168],[9,-131],[12,-25]],cord,.64);
  line([[-9,-199],[-9,-210]],ink,1.35);
  dot(-9,-209.7,1.6,gold);
  // Split-tail burgee.
  curve([[-10,-208],[-18,-210,-24,-203+flutter,-37,-207+2*flutter],
    [-28,-203+flutter],[-36,-199+2*flutter],[-23,-197+flutter,-19,-200,-10,-201]],'#a94432',ink,.6);
  line([[-11,-205],[-18,-206,-23,-200+flutter,-30,-203+flutter]],'#f2d297',1.5);
  // Mainsail. Seams follow the changing belly, clipped inside the roach.
  const main = ramp([-81,-90,-7,-83],[
    [0,'#c99462'],[.09,'#f4c881'],[.33,'#ffebbf'],[.72,'#fff8dc'],[.93,'#f2d7a4'],[1,'#bf9059']]);
  curve([[-13,-197],[-30,-151,-64+belly,-89,-88,-51],[-62,-46+belly,-11,-46],
    [-13+belly,-132,-13,-197]],main,'#795338',1);
  c.save(); c.clip();
  for(let j=0;j<9;j++){
    const y=-175+15*j;
    line([[-99,y+6],[-47,y-5+belly,-9,y]],'rgba(143,84,43,.38)',.65);
    line([[-99,y+5],[-47,y-6+belly,-9,y-1]],'rgba(255,253,223,.75)',.95);
  }
  for (let k=0;k<4;k++) {
    line([[-89,-51],[-66+k*12,-63,-12,-150+28*k]],'rgba(133,94,54,.22)',.65);
  }
  line([[-14,-194],[-32,-148,-62+belly,-91,-84,-51]],'#fff1c0',2);
  line([[-17,-199],[-15+belly,-117,-14,-45]],'rgba(161,106,55,.48)',.7);
  curve([[-90,-52],[-76,-66],[-63,-48]],'rgba(153,95,53,.24)');
  // Eight-pointed compass rose woven into the canvas.
  c.save(); c.translate(-29,-117); c.rotate(-.04);
  for(let i=0;i<8;i++){
    const reach=i%2?5:9;
    curve([[0,0],[-1.55,-1.55],[0,-reach]],'#234353');
    curve([[0,0],[1.55,-1.55],[0,-reach]],'#b17d43');
    c.rotate(Math.PI/4);
  }
  c.restore(); c.restore();
  // Boom and sheets.
  line([[-90,-50],[-7,-44.5]],ink,3.5);
  line([[-90,-51],[-7,-45.5]],'#dba469',1.55);
  line([[-86,-49],[-80,-22],[-82,-48]],ink,.82);
  // Staysail behind the jib.
  curve([[-4,-146],[66,-32],[31,-31,2,-36],[6+belly,-90,-4,-146]],
    ramp([0,-75,47,-81],[[0,'#a17657'],[.14,'#dbb582'],[.6,'#fff0c6'],[1,'#c69966']]),hem,.9);
  c.save(); c.clip();
  for(let i=0;i<7;i++) line([[-6,-130+i*15],[18,-126+i*15,63,-135+i*15]],'rgba(104,78,54,.42)',.64);
  c.restore();
  line([[2,-36],[-22,-20]],cord,.65);
  // High-clewed outer jib.
  const jib=ramp([2,-100,73,-117],[[0,'#a1745a'],[.1,'#d5a267'],[.34,'#ffdc9d'],[.72,'#fffbe6'],[1,'#f9d490']]);
  curve([[-5,-189],[44,-119,98,-32],[59,-32,14,-51],
    [24+belly,-93,6+belly,-147,-5,-189]],jib,'#745642',.9);
  c.save(); c.clip();
  for(let i=0;i<9;i++){
    const y=-169+i*16;
    line([[-8,y-4],[23,y+3+belly,56,y+9,98,y+7]],'rgba(145,92,49,.37)',.7);
    line([[-8,y-5],[23,y+2+belly,56,y+8,98,y+6]],'rgba(255,249,216,.55)',.75);
  }
  line([[-5,-189],[47,-105,96,-29]],'#fffad7',2.35);
  line([[13,-54],[66,-32+belly,99,-35]],'#ae8355',.85);
  for(let k=0;k<4;k++) line([[95,-33],[40,-50,7,-58-32*k]],'rgba(152,81,27,.18)',.65);
  c.restore();
  line([[14,-51],[-13,-23]],cord,.85);
  line([[-49,-24],[-29,-132],[-12,-198]],cord,.66);
  line([[-21,-23],[-24,-132],[-7,-132]],cord,.8);
  line([[9,-21],[-5,-132]],cord,.58);
  // Hull layers in the blue hour.
  c.save();
  c.globalAlpha *= night*.35;
  curve([[-13,-197],[-30,-151,-64+belly,-89,-88,-51],[-62,-46+belly,-11,-46],[-13+belly,-132,-13,-197]],'#1c3560');
  curve([[-4,-146],[66,-32],[31,-31,2,-36],[6+belly,-90,-4,-146]],'#1c3560');
  curve([[-5,-189],[44,-119,98,-32],[59,-32,14,-51],[24+belly,-93,6+belly,-147,-5,-189]],'#1c3560');
  c.restore();
  // Deck fittings and the helmsman, seen against the horizon.
  line([[-96,-20],[-94,-31],[-75,-29],[-75,-19]],ink,1.1);
  line([[-96,-31],[-86,-25,-74,-29],[-53,-24,-29,-28]],ink,.72);
  line([[-44,-18],[-44,-28]],ink,1.1);
  line([[-58,-21],[-57,-30]],ink,1.45);
  c.strokeStyle=teak; c.lineWidth=1.2;
  c.beginPath();c.arc(-57,-28,4.1,0,Math.PI*2);c.stroke();
  curve([[-70,-19],[-71,-28,-68,-32],[-65,-32],[-62,-26],[-57,-29],[-57,-27],[-63,-24],[-65,-26],[-64,-18]],'#fff1cc',ink,.9);
  dot(-66,-34.6,2.5,'#bd7341');
  curve([[-69,-34],[-70,-40,-64,-38,-63,-36],[-61,-35],[-66,-35]],ink);
  line([[-68,-32],[-65,-31]],'#952d27',1.2);
  curve([[-54,-19],[-49,-24],[-37,-24],[-30,-32],[8,-32],[19,-24],[35,-24],[49,-20]],teak,ink,.8);
  curve([[-35,-24],[-30,-32],[8,-32],[17,-23]],'#ffeac4');
  line([[-33,-32],[-28,-34,8,-33],[13,-31]],'#83371f',2.1);
  line([[-34,-33],[-28,-35,8,-34],[12,-32]],'#ffd386',1.15);
  for(let j=0;j<4;j++){
    const x=-29+j*10;
    curve([[x,-26],[x+1,-30],[x+7,-30],[x+7,-26]],night>.48?'#ffd385':'#314654',ink,.8);
  }
  for(let i=0;i<5;i++){
    const x=32+i*16, y=-19-(x*x/1090);
    line([[x,y],[x,y-8]],ink,1);
  }
  line([[18,-27],[58,-27,97,-36],[103,-28]],ink,.85);
  line([[45,-21],[47,-26],[56,-26],[59,-22]],teak,1.65);
  const paint=ramp([0,-25,1,2],[[0,'#162334'],[.46,'#163d53'],[.79,'#0c2537'],[1,'#031a29']]);
  curve([[-99,-24],[-29,-16,35,-17,106,-29],[95,-24,78,-3,66,-1],
    [37,1,-26,1,-59,-1],[-76,-6,-89,-15,-99,-24]],paint,ink,1);
  line([[-98,-23],[-34,-16,35,-17,105,-28]],'#fbeecf',3.3);
  line([[-100,-25],[-34,-18,35,-19,106,-30]],'#a25733',2);
  line([[-100,-26],[-34,-19,35,-20,106,-31]],gold,1);
  line([[-88,-17],[-48,-10,39,-10,97,-22]],brass,.95);
  line([[-76,-9],[-33,-4,50,-4,80,-10]],'#f1e2c8',1.55);
  line([[-65,-3],[-39,-.5,46,0,70,-3]],'#a45133',1.45);
  for(const x of [-34,-20,-6, 13,27,41,55]){
    const y=-9.6-x*x*.00092;
    dot(x,y,1.8,brass); dot(x,y,1.1,night>.57?'#fee497':ink);
  }
  curve([[81,-23],[89,-25],[86,-22]],gold);
  if(night>0){
    haze(-11,-28,29,.28*night);
    haze(-10,-203,9,.64*night);
    haze(98,-35,7,.49*night);
    c.globalAlpha *= Math.min(night*1.8,1);
    dot(-10,-203,1.55,'#fff1b4'); dot(98,-35,1.4,'#f88761');
  }
  c.restore();
}


// Transparent scene layers supply broken reflections along the waterline.
function layer(width,height){
 const node=document.createElement('canvas');
 node.width=width*2;node.height=height*2;
 return node;
}
const land=layer(430,245), hull=layer(236,236);
function reflected(c,layer,x,y,origin,baseline,s,t,alpha){
 c.save();c.translate(x,y);c.scale(s,s);
 const w=layer.width/2;
 for(let j=0;j<48;j++){
  const depth=j*2.8;
  const offset=sin(t*2+depth*1.2)*(.8+.06*depth)+3*cos(t*1.11+depth*.25);
  c.globalAlpha=alpha*(1-j/48)*(.63+.31*sin(t*2.1+j*12));
  c.drawImage(layer,0,(baseline-depth*1.39-3)*2,layer.width,6,-origin+offset,depth+1,w,2.62);
 }
 c.globalAlpha=1;
 c.drawImage(layer,-origin,-baseline,w,layer.height/2);
 c.restore();
}
function port(c,x,y,scale){
 c.save();c.translate(x,y);c.scale(scale,scale);
 for (let x=-130;x<0;x+=42){
  c.fillStyle='#172d3a';c.fillRect(x,-33,13,54);
  c.fillStyle='#795345';c.fillRect(x,-32,3,53);
 }
 c.fillStyle='#26393e';c.fillRect(-146,-32,154,14);
 c.fillStyle='#df9960';c.fillRect(-146,-36,154,4);
 for(let q=-82;q<=0;q+=82){
  c.fillStyle='#362f32';c.fillRect(q,-60,14,80);
  c.fillStyle='#9d7050';c.fillRect(q,-60,5,80);
  for(let i=0;i<3;i++)stroke(c,'#e3bb84',2,q-1,-55+3*i,q+15,-54+3*i);
 }
 c.beginPath();c.moveTo(-78,-49);c.quadraticCurveTo(-40,-5,8,-49);
 c.strokeStyle='#754635';c.lineWidth=2.6;c.stroke();
 c.restore();
}
function marker(c,x,y,t,n,s){
 c.save();c.translate(x,y);c.scale(s,s);c.rotate(.10*sin(t*2));
 oval(c,0,5,17,4,'#071a2c85');
 const red=ink(0xba4830,0x753139,n);
 stroke(c,red,3,-7,-6,-3,-31,3,-31,7,-6);
 stroke(c,red,1.9,-6,-10,4,-23,-4,-23,6,-10);
 stroke(c,'#362e31',2,-6,-31,6,-31);
 oval(c,0,-6,13,5,'#df7241');c.fillStyle=red;c.fillRect(-13,-6,26,6);
 oval(c,0,-1,13,3,red);
 stroke(c,'#f4c990',1.2,-12,-7,-4,-6);
 c.globalAlpha=.38+.62*pow(max(0,cos(t*2.4)),4);
 bloom(c,0,-35,14,'#fff598','#ff673442');
 oval(c,0,-35,2.1,2.5,'#fff5d6');
 c.restore();
 stroke(c,'#d0e0d591',1.1,x-22,y+3,x-13,y+1,x-2,y+3,x+12,y+2,x+19,y+3);
}
function paint(c,W,f){
 const t=f*24,phase=ease(0,1,f),n=ease(.1,.88,f);
 const span=clamp((W-530)/640);
 const sun={x:W*(.449-.066*span-.095*phase),y:154+189*ease(.02,.72,f)};
 const moon={x:W*(.389-.119*phase),y:201-136*ease(.22,1,f)};
 const scale=mix(.52+.17*span,.935+.245*span,ease(.18,1,f));
 const isle=W*(.847-.019*phase), base=294+32*phase;
 const velocity=ease(0,.14,f)*(1-ease(.81,1,f));
 const boatScale=mix(.74+.29*span,.58+.23*span,phase);
 const arrival=isle-191*scale-62*boatScale;
 const x=mix(104+span*82,arrival,.32*f+.68*phase);
 const y=385+sin(phase*pi)*6-37*phase+sin(t*2.25)*1.35;
 const random=seeded(452);
 c.save();c.lineCap='round';c.lineJoin='round';
 sailSky(c,W,t,f,n,sun,moon);
 water(c,W,t,f,n,sun,moon,isle,scale);
 if(f<.81){
  for(let i=0;i<6;i++){
   const bx=W*(.82-.96*f)+[0,-46,28,94,126,165][i]*mix(.58,1,span);
   const by=102+[0,-23,-29,-15,15,-31][i]+sin(t*.7+i)*8+t*1.8;
   tern(c,bx,by,[.68,.38,.52,.41,.27,.35][i],t+i*1.6,'#11283b');
  }
 }
 const lc=land.getContext('2d');
 lc.setTransform(2,0,0,2,420,474);lc.clearRect(-210,-237,430,245);drawIsland(lc,t,n);
 reflected(c,land,isle,base,210,237,scale,t,.49);
 beacon(c,isle,base-181*scale,scale,t,f,W);
 for(const px of [-198,-138,89]){
  for(let i=0;i<22;i++){
   const d=i/22,dx=sin(t*1.78+i*5+px)*6;
   c.globalAlpha=n*(1-d)*(.5+.35*cos(i+t*2.11));
   c.fillStyle='#ffcd76';c.fillRect(isle+px*scale+dx*.8,base+3+d*90,3+d*12,1.35);
  }
 }
 c.globalAlpha=1;
 const bx=W*(.532-.42*phase);
 marker(c,bx,334+12*phase+sin(t*2.03)*1.8,t,n,.81+.22*span);
 if(phase<.35)port(c,mix(32,80,span)-phase*W*.87,369,.79+span*.31);
 // The stern wake narrows as the boat loses speed near the pier.
 c.save();c.translate(x,y);c.scale(boatScale,boatScale);
 for(let i=0;i<150;i++){
  const p=(random()+t*.62)%1;
  const side=i%2?1:-1;
  const vx=62-p*(160+155*velocity),vy=2+side*(p**1.9)*19+random()*5;
  c.globalAlpha=(1-p)*(.2+.72*velocity)*(.5+random()*.5);
  c.fillStyle=i%3?'#e4f2e3':'#8ccfd1';c.fillRect(vx,vy,1+random()*(5+10*p),.62+random()*1.3);
 }
 c.restore();
 const hc=hull.getContext('2d');
 hc.setTransform(2,0,0,2,236,444);hc.clearRect(-118,-222,236,236);hc.save();
 hc.rotate(.013*sin(t*2.25+.45)+.012*sin(t*1.08));drawCutter(hc,t,n,sin(t*2.1));hc.restore();
 reflected(c,hull,x,y,118,222,boatScale,t,.52);
 for(let i=0;i<24;i++){
  const sx=x+boatScale*(73-random()*125),dy=sin(t*2+i)*1.42;
  c.globalAlpha=.39+random()*.52;
  stroke(c,'#ffe9c8',.75+random(),sx,y+dy,sx+5+random()*12,y+dy-.6);
 }
 c.globalAlpha=1;
 // Two harbour seals, one trailing behind the other.
 const sw=W*(.76-.26*phase);
 seal(c,sw+47*span+30,404+sin(t)*2,.64,(f-.337)/.252,t+.8,n,true);
 seal(c,sw,432+sin(t*2)*3,.88+.25*span,(f-.251)/.31,t,n,false);
 c.restore();
}



function mountRun(){
 const sail=document.getElementById('sail'), art=document.getElementById('film');
 const key=document.getElementById('passage'), panel=document.getElementById('logbook');
 const timer=document.getElementById('timecode'), position=document.getElementById('position');
 const points=Array.from(panel.querySelectorAll('[data-point]'));
 const say=document.getElementById('voyage-status'), label=sail.querySelector('span');
 const spoken=[
  'The cutter leaves the pier under cream sails.',
  'Two harbor seals surface near the boat at sunset.',
  'Stars appear as the lighthouse beam sweeps across the sky.',
  'The boat has reached North Montauk under a crescent moon.'
 ];
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const duration=24000;
 const ctx=art.getContext('2d',{alpha:false});if(!ctx)return;
 let p=0,playing=false,frame=0,last=0,chapter=-1,visible=true,initialized=false;
 const readout=f=>'0:'+String(Math.floor(f*24)).padStart(2,'0');
 function render(){
  ctx.setTransform(art.height/500,0,0,art.height/500,0,0);
  paint(ctx,500*art.width/art.height,p);
 }
 function layout(){
  const box=key.parentElement.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const ratio=Math.min(2.5,window.devicePixelRatio||1,2250/box.width);
  art.width=Math.round(box.width*ratio);art.height=Math.round(box.height*ratio);
  render();
 }
 function sync(announce=false){
  const j=p>=1?3:p>=.56?2:p>=.246?1:0;
  if(j!==chapter){
   chapter=j;
   points.forEach((b,i)=>{if(i===j)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  }
  const v=Math.round(p*1000);
  if(Number(position.value)!==v)position.value=String(v);
  const stamp=readout(p);
  if(timer.textContent!==stamp){
   timer.textContent=stamp;
   position.setAttribute('aria-valuetext',stamp+' of 0:24, '+points[j].textContent.trim());
  }
  const action=motion.matches?(p>=1?'Start over':'Next scene'):
   playing?'Pause':p>=1?'Sail again':p>0?'Resume':'Set sail';
  if(label.textContent!==action)label.textContent=action;
  sail.setAttribute('data-state',playing?'playing':'ready');
  if(announce)say.textContent=spoken[j]+(playing?' Under sail.':(p>0&&p<1&&!motion.matches)?' Paused.':'');
 }
 function stopFrame(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;last=0;
 }
 function loop(ms){
  frame=0;
  if(!playing||!visible||document.hidden)return;
  if(!last||ms-last>=1000/32){
   if(last)p=clamp(p+Math.min(170,ms-last)/duration);
   last=ms;
   if(p===1)playing=false;
   render();sync(!playing);
  }
  if(playing)frame=requestAnimationFrame(loop);
 }
 function schedule(){
  stopFrame();
  if(playing&&visible&&!document.hidden)frame=requestAnimationFrame(loop);
 }
 function select(to,announce=true){
  playing=false;stopFrame();p=clamp(to);render();sync(announce);
 }
 function activate(){
  if(motion.matches){
   const next=points.find(el=>Number(el.dataset.point)>p+.0001);
   select(next?Number(next.dataset.point):0);
  } else {
   if(p>=1)p=0;
   playing=!playing;sync(true);schedule();
  }
 }
 function ready(){
  if(initialized)return;
  layout();
  if(!art.width||!art.height)return;
  initialized=true;
  key.classList.add('still-hidden');art.hidden=false;
  panel.hidden=false;sail.hidden=false;sync();
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(layout).observe(key.parentElement);
  else window.addEventListener('resize',layout);
 }
 sail.addEventListener('click',activate);
 points.forEach(b=>b.addEventListener('click',()=>select(Number(b.dataset.point))));
 position.addEventListener('input',()=>select(Number(position.value)/1000,false));
 position.addEventListener('change',()=>select(Number(position.value)/1000));
 motion.addEventListener('change',()=>select(p));
 document.addEventListener('visibilitychange',schedule);
 // A static, accessible SVG is shown until the first frame is ready.
 if(typeof IntersectionObserver==='undefined'){ready();return;}
 new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  if(visible)ready();schedule();
 },{rootMargin:'280px 0px'}).observe(key.parentElement);
}
if(typeof document!=='undefined'&&document.getElementById('film'))mountRun();
})();

