// Particle name, hidden notes, flowers and chimes adapted from the local preview.
(() => {

const stage=document.querySelector('.hero-banner'),canvas=stage.querySelector('#heroCanvas'),g=canvas.getContext('2d',{willReadFrequently:true});
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let points=[],flowers=[],mouse=null,box,prev=0,visible=true,radius=42;
const spots=[
  [15,10,"偶尔会为一个细节改到深夜","Sometimes I tweak one detail till midnight"],
  [35,5,"在研究多模态智能体","I study multimodal agents"],
  [50,5,"最爱听许嵩（Vae）的歌","Vae is my favorite singer"],
  [65,5,"着迷于各种音乐现场","I love live music in all its forms"],
  [85,10,"上得厅堂，下得厨房","At home at a dinner party or in the kitchen"],
  [25,22,"健身小白","Still finding my way around the gym"],
  [75,22,"偏爱蓝色和留白","I love blue and white space"],
  [15,90,"喜欢随手记下零碎的想法","I jot down thoughts as they come"],
  [35,95,"喜欢琢磨穿搭","I love putting outfits together"],
  [50,88,"耳机里总有一首歌在单曲循环","There’s always a song on repeat"],
  [65,95,"关注 AI 安全与智能体安全","I study AI and agent safety"],
  [85,90,"资深美食品鉴官","Self-appointed food critic"],
  [25,78,"爱逛大街、小巷，也爱逛商场","I wander down alleys and through malls"],
  [75,78,"讲逻辑，也讲究生活的美感","An eye for logic and for beauty"],
  [50,75,"MBTI · #INFJ · 爱观察的理想主义者","MBTI · #INFJ · An observant idealist"]
].map(([x,y,zh,en])=>{
 const node=document.createElement('div');
 node.className='whisper';node.dataset.zh=zh;node.dataset.en=en;
 node.textContent=node.dataset[lang];stage.append(node);
 return {x,y,homeY:y,node};
});
let active=-1;
function showSpot(i){
 if(i===active)return;
 if(active>=0)spots[active].node.classList.remove('is-shown');
 active=i;
 if(i>=0)spots[i].node.classList.add('is-shown');
}
function closestSpot(x,y,w,h){
 let best=-1,min=1;
 spots.forEach((s,i)=>{
  const dx=(x-s.x*w/100)/Math.min(140,w*.14),dy=(y-s.y*h/100)/Math.min(58,h*.165);
  const dist=dx*dx+dy*dy;
  if(dist<min){min=dist;best=i}
 });
 return best;
}
canvas.addEventListener('keydown',e=>{
 if(e.key==='Escape')showSpot(-1);
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();
  showSpot((active+(e.key==='ArrowRight'?1:active<0?0:-1)+spots.length)%spots.length);
 }
});
canvas.addEventListener('blur',()=>showSpot(-1));
const random=(a,b)=>a+(b-a)*Math.random(),tau=2*Math.PI;
function sample(){
 box=canvas.getBoundingClientRect();
 const w=box.width,h=box.height,k=Math.min(2,window.devicePixelRatio||1);
 const bounds=stage.getBoundingClientRect();
 for(const spot of spots){
  const {x,homeY,node}=spot;
  const y=spot.y=w<650&&homeY===22?15:homeY;
  const side=node.offsetWidth/2+10;
  node.style.left=Math.min(bounds.width-side,Math.max(side,box.left-bounds.left+w*x/100))+'px';
  node.style.top=(box.top-bounds.top+h*y/100)+'px';
 }
 canvas.width=w*k;canvas.height=h*k;g.setTransform(k,0,0,k,0,0);
 const text='HAOBO ZHAO',family='Inter,Arial,sans-serif';
 let size=Math.min(w/4.2,245);
 g.font='800 '+size+'px '+family;
 size*=Math.min(1,w*.96/g.measureText(text).width);
 g.font='800 '+size+'px '+family;g.textAlign='center';g.textBaseline='alphabetic';
 const m=g.measureText(text);
 const natural=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
 const tall=Math.min(1.14,h*.41/natural);
 radius=Math.max(13,Math.min(46,natural*tall*.35));
 points=[];
 // Sample each line independently so the smaller letters retain their counters.
 function line(label,cy,px,stretch,spacing,stroke,reach){
  g.clearRect(0,0,w,h);
  g.save();
  g.font='800 '+px+'px '+family;
  const metrics=g.measureText(label);
  const baseline=(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2;
  g.translate(w/2,cy);g.scale(1,stretch);
  g.fillStyle=g.strokeStyle='white';
  g.lineWidth=stroke;g.lineJoin='round';
  g.strokeText(label,0,baseline);g.fillText(label,0,baseline);
  g.restore();
  const half=(metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent+stroke)*stretch/2+2;
  const top=Math.max(0,Math.floor((cy-half)*k));
  const rows=Math.min(canvas.height,Math.ceil((cy+half)*k))-top;
  const data=g.getImageData(0,top,canvas.width,rows).data;
  const gap=Math.max(1,Math.round(k*spacing));
  for(let y=0;y<rows;y+=gap)for(let x=0;x<canvas.width;x+=gap){
   if(data[4*(y*canvas.width+x)+3]<=128)continue;
   const a=x/k,b=(top+y)/k;
   points.push({x:a+random(-10,10),y:b+random(-10,10),a,b,
    r:random(.18,.54)*gap/k,power:random(1,31)*reach/60,reach,blue:Math.random()>.85});
  }
 }
 const small=Math.min(36,w*.057,h*.105);
 line('HELLO, HERE IS',h*(w<650?.265:.178),small,1,small/18,small*.018,small*.5);
 line(text,h/2,size,tall,Math.min(4.1,Math.max(1.55,w/274)),size*.024,radius);
 g.clearRect(0,0,w,h);
 restart();
}
function scatter(){
 flowers.forEach(f=>f.node.remove());flowers=[];
 const glyphs='✿❀❁✾✽❋✺✵✧✦*';
 for(let i=0;i<500&&flowers.length<25;i++){
  let x=random(5,95),y=random(5,95);
  if(x>20&&x<80&&y>30&&y<70){
   if(Math.random()>.5)x=x<50?random(5,20):random(80,95);
   else y=y<50?random(5,30):random(70,95);
  }
  if(flowers.some(f=>Math.hypot(x-f.x,y-f.y)<10))continue;
  const node=document.createElement('span');node.className='flower';node.setAttribute('aria-hidden','true');
  node.textContent=glyphs[Math.floor(random(0,glyphs.length))];node.style.left=x+'%';node.style.top=y+'%';
  stage.prepend(node);
  flowers.push({node,x,y,delay:random(0,10),period:random(6,12),scale:random(.5,1.3),rotation:random(0,tau),opacity:random(.5,1),v:0,s:1,alpha:.4,near:false,age:0});
 }
}
let raf=0;
function restart(){
 cancelAnimationFrame(raf);
 if(visible&&!document.hidden)raf=requestAnimationFrame(draw);
}
function draw(now){
 const dt=Math.min(.033,(now-prev)/1000);prev=now;
 if(visible&&box){
  const still=motion.matches;
  g.clearRect(0,0,box.width,box.height);
  const ink=document.documentElement.classList.contains('dark')?'#ffffffcc':'#000000cc';
  for(const p of points){
   const dx=mouse?p.x-mouse.x:Infinity,dy=mouse?p.y-mouse.y:Infinity;
   const d=Math.hypot(dx,dy);
   if(still){p.x=p.a;p.y=p.b}else if(d<p.reach){
    const push=(1-d/p.reach)*p.power;
    p.x+=d?push*dx/d:push;p.y+=d?push*dy/d:0;
   }else{
    if(Math.abs(p.x-p.a)>.1)p.x+=(p.a-p.x)*.1;
    if(Math.abs(p.y-p.b)>.1)p.y+=(p.b-p.y)*.1;
   }
   g.fillStyle=p.blue?'#3b82f6':ink;g.beginPath();g.arc(p.x,p.y,p.r,0,tau);g.fill();
  }
  for(const f of flowers){
   if(still){f.node.style.opacity=f.near?'.8':'.12';f.node.style.transform='scale('+f.scale+')';continue}
   f.age+=dt;
   const wave=(1-Math.cos(tau*Math.max(0,f.age-f.delay)/f.period))/2;
   const target=f.near?2.5:1;
   f.v+=dt*((target-f.s)*(f.near?150:20)-f.v*(f.near?12:10));f.s+=f.v*dt;
   const t=Math.min(1,(now-(f.start||0))/(f.near?300:1500));
   f.alpha=(f.from??.4)+((f.near?f.opacity:.4)-(f.from??.4))*(1-Math.cos(Math.PI*t))/2;
   f.node.style.opacity=f.alpha*(.6+.4*wave);
   f.node.style.transform='rotate('+(f.rotation+Math.PI*f.age/f.period)+'rad) scale('+f.scale*f.s*(.8+.4*wave)+')';
  }
 }
 if(!motion.matches&&visible&&!document.hidden)raf=requestAnimationFrame(draw);
}
function track(e){
 if(!visible)return;
 const rect=canvas.getBoundingClientRect();
 const x=e.clientX-rect.left,y=e.clientY-rect.top;
 mouse=x>=0&&x<=rect.width&&y>=0&&y<=rect.height?{x,y}:null;
 showSpot(mouse?closestSpot(x,y,rect.width,rect.height):-1);
 if(mouse&&playing)note(x/rect.width);
 for(const f of flowers){
  const b=f.node.getBoundingClientRect();
  const near=Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)<120;
  if(f.near!==near){if(motion.matches)restart();f.from=f.alpha;f.start=performance.now();f.near=near;f.node.classList.toggle('lit',near)}
 }
}
let audio,playing=false,idx=0,next=0,bus;
const button=document.getElementById('chime');
button.onclick=async()=>{
 if(!audio){
  audio=new AudioContext();
  bus=audio.createGain();bus.gain.value=0;bus.connect(audio.destination);
 }
 await audio.resume();
 playing=!playing;
 bus.gain.setTargetAtTime(playing?1:0,audio.currentTime,.03);
 button.setAttribute('aria-pressed',String(playing));
 const label=button.querySelector('span');
 label.dataset.zh=playing?'声音已开':'开启声音';
 label.dataset.en=playing?'Sound on':'Sound off';
 label.textContent=label.dataset[lang];
};
function note(pos){
 const t=audio.currentTime;if(t<next)return;
 const [hz,ms]=[[698.46, 600], [622.25, 300], [698.46, 600], [554.37, 300], [523.25, 600], [554.37, 300], [415.3, 1200], [349.23, 600], [415.3, 300], [554.37, 600], [698.46, 300], [830.61, 1200], [698.46, 300], [554.37, 300], [698.46, 300], [830.61, 1200]][idx++%16];next=t+ms/1000;
 const pan=audio.createStereoPanner(),env=audio.createGain(),filter=audio.createBiquadFilter();
 pan.pan.value=(pos-.5)*.6;filter.connect(env).connect(pan).connect(bus);
 env.gain.setValueAtTime(0,t).linearRampToValueAtTime(.06,t+.02).exponentialRampToValueAtTime(.006,t+.5).exponentialRampToValueAtTime(.0001,t+4);
 filter.frequency.setValueAtTime(2000,t).exponentialRampToValueAtTime(400,t+2);
 for(const mult of [1,2]){
  const o=audio.createOscillator(),v=audio.createGain();o.frequency.value=hz*mult;v.gain.value=mult===1?1:.01;
  o.connect(v).connect(filter);o.start(t);o.stop(t+4);
 }
}
new ResizeObserver(sample).observe(canvas);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;restart()}).observe(stage);
new MutationObserver(()=>{sample();restart()}).observe(document.documentElement,{attributeFilter:['lang','class']});
motion.addEventListener('change',restart);
document.addEventListener('visibilitychange',restart);
window.addEventListener('pointermove',track);
canvas.addEventListener('pointerdown',track);
const clear=()=>track({clientX:-1000,clientY:-1000});
window.addEventListener('blur',clear);window.addEventListener('scroll',clear);
let release;
window.addEventListener('pointerdown',e=>{clearTimeout(release);if(e.target!==canvas)clear()},true);
window.addEventListener('pointerup',e=>{
 if(e.pointerType!=='mouse'){mouse=null;release=setTimeout(clear,2400)}
});
window.addEventListener('pointercancel',clear);
document.documentElement.addEventListener('pointerleave',clear);
scatter();sample();restart();
document.fonts?.ready.then(sample);

})();
