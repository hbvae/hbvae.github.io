// Local canvas portrait. The image itself stays unchanged; only its reveal mask moves.
(() => {
  const button=document.querySelector('.portrait');
  const photo=button.querySelector('img');
  const canvas=button.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement;
  const W=460,H=522,Y=26,w=312,h=437;
  const stacked=matchMedia('(max-width: 900px)');
  let X=stacked.matches?68:44;
  const layer=document.createElement('canvas'),mask=document.createElement('canvas');
  const ink=layer.getContext('2d'),m=mask.getContext('2d',{willReadFrequently:true});
  const cells=[],glyphs=[],dust=[];
  const columns=156,rows=219,letters='@#8XS%;:.';
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>{const u=clamp(x);return u*u*(3-2*u)};
  let seed=1997;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  let ready=false,visible=false,hover=false,locked=false,focus=false;
  let frame=0,last=0,clock=0,amount=0,goal=0,opacityMap,ratio=1;
  const theme=()=>root.classList.contains('dark');
  function language(){
    button.setAttribute('aria-label',root.lang.startsWith('zh')?'赵浩博的照片，切换完整照片与字符消散效果':'Haobo Zhao. Toggle full portrait and ASCII effect');
  }
  function sample(){
    mask.width=columns;mask.height=rows;
    m.drawImage(photo,0,0,columns,rows);
    const rgb=m.getImageData(0,0,columns,rows).data;
    opacityMap=m.createImageData(columns,rows);
    // Positive values are inside the image. Soft waves break into progressively smaller cells.
    function field(x,y){
      const right= w-x-(42+14*Math.sin(y*.047)+9*Math.cos(y*.102)+17*ease((y-245)/120));
      const foot=h-y-(39+12*Math.sin(x*.067)+9*Math.cos(x*.147)+24*x/w);
      const left=x-9-3*Math.sin(y*.083);
      const top=y-11-4*Math.cos(x*.093)-10*x/w;
      const edge=Math.min(right,foot,left,top);
      const d=Math.hypot((x-w*.5)/113,(y-h*.355)/142);
      return Math.min(y-13-4*Math.cos(x*.097), Math.max(edge, (1-d)*130+20));
    }
    function colorAt(x,y){
      const i=4*(Math.floor(y*rows/h)*columns+Math.floor(x*columns/w));
      const [r,g,b]=[rgb[i],rgb[i+1],rgb[i+2]];
      const light=(r*.2126+g*.7152+b*.0722)/255;
      const blue=b>r+45;
      const l=blue?'rgb('+r+','+g+','+b+')':'rgb('+Math.min(r,95)+','+Math.min(g,117)+','+Math.min(b+22,166)+')';
      const d=blue?'#6fb9ff':'rgb('+Math.min(225,118+r*.55)+','+Math.min(234,143+g*.55)+','+Math.min(255,182+b*.45)+')';
      return {l,d,light};
    }
    for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
      const x=(i+.5)*w/columns,y=(j+.5)*h/rows;
      const sharp=(x<30&&y<h-92)||y<28;
      const wave=4*Math.sin(Math.floor(x/6)*5+Math.floor(y/6)*3.74);
      const value=field(x,y)+(rand()-.5)*(sharp?8:20)+wave;
      cells.push(Math.max(-7,value/(sharp?9:17)));
    }
    for(let y=3;y<h;y+=7.4)for(let x=3;x<w;x+=6.1){
      const gap=field(x,y),side=(x<30&&y<h-92)||y<28;
      const strength=ease((24-gap)/28);
      if(strength<.01)continue;
      const c=colorAt(x,y);
      const spread=clamp(-gap/(side?18:68));
      const angle=rand()*Math.PI*2;
      const down=y>h-100&&x<w-65;
      const dx=down?rand()*23-9:x<w*.15?-rand()*35:x>w*.56?20+rand()*83:rand()*32-16;
      const dy=down?rand()*54:y<30?-rand()*23:(rand()-.52)*83;
      if(rand()<strength*(1-spread*.55)){
        const index=Math.min(8,Math.floor(c.light*4+spread*3+rand()*3));
        glyphs.push({x,y,c,dx:dx*spread*spread*.78,dy:dy*spread*spread*.78,
          glyph:letters[index],phase:angle,fade:strength*(.92-spread*.43),size:rand()>.65?10:8});
      }
      for(let j=0;j<3;j++){
        const f=rand()*(.28+spread*.92);
        dust.push({x:x+rand()*5-2.5,y:y+rand()*6-3,dx:dx*f,dy:dy*f,c,
          phase:rand()*6.28,r:.35+rand()*1.12,fade:(.33+rand()*.55)*strength,blue:rand()<.3});
      }
    }
  }
  function composite(){
    // Advance the photo boundary into the character field when the portrait is restored.
    const data=opacityMap.data;
    for(let i=0;i<cells.length;i++)data[i*4+3]=255*ease(.45+cells[i]+amount*7.6);
    m.putImageData(opacityMap,0,0);
    ink.globalCompositeOperation='source-over';
    ink.drawImage(photo,0,0,layer.width,layer.height);
    if(amount<1){
      ink.globalCompositeOperation='destination-in';
      ink.drawImage(mask,0,0,layer.width,layer.height);
    }
  }
  function resize(){
    ratio=Math.min(2,Math.max(1,devicePixelRatio||1));
    canvas.width=W*ratio;canvas.height=H*ratio;
    layer.width=Math.round(w*ratio);layer.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ink.imageSmoothingQuality='high';
    composite();paint();
  }
  function paint(){
    const dark=theme(),loose=1-amount;
    ctx.clearRect(0,0,W,H);
    ctx.globalAlpha=1;ctx.drawImage(layer,X,Y,w,h);
    if(loose<.002)return;
    const accent=dark?'#84c5ff':'#2477d8';
    for(const p of glyphs){
      const phase=p.phase+clock*.73;
      const x=X+p.x+(p.dx+1.7*Math.sin(phase))*loose;
      const y=Y+p.y+(p.dy+2.5*Math.cos(phase))*loose;
      ctx.fillStyle=dark?p.c.d:p.c.l;
      ctx.font='600 '+p.size+'px Consolas,monospace';
      ctx.globalAlpha=p.fade*loose*(.86+.14*Math.sin(phase))*clamp(Math.min(x,W-x,y,H-y)/16);
      ctx.fillText(p.glyph,x,y);
    }
    for(const p of dust){
      const phase=p.phase+clock*.86;
      const x=X+p.x+(p.dx+4*Math.sin(phase))*loose;
      const y=Y+p.y+(p.dy+5*Math.cos(phase*.88))*loose;
      const edge=clamp(Math.min(x,W-x,y,H-y)/14);
      if(edge<=0)continue;
      ctx.globalAlpha=loose*edge*p.fade*(.7+.28*Math.sin(phase));
      ctx.fillStyle=p.blue?accent:dark?p.c.d:p.c.l;
      ctx.beginPath();ctx.arc(x,y,p.r,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function animate(now){
    frame=0;
    if(!visible||document.hidden)return;
    if(now-last<32&&!reduce.matches){frame=requestAnimationFrame(animate);return}
    const dt=Math.min(.065,(now-last)/1000);last=now;
    if(!reduce.matches)clock+=dt;
    if(goal!==amount){
      amount=reduce.matches?goal:amount+(goal-amount)*(1-Math.exp(-dt*(goal?5.4:3.5)));
      if(Math.abs(amount-goal)<.002)amount=goal;
      composite();
    }
    paint();
    if(!reduce.matches&&(amount!==goal||amount<1))frame=requestAnimationFrame(animate);
  }
  function update(){
    goal=locked||hover||focus?1:0;
    if(ready&&visible&&!document.hidden&&!frame)frame=requestAnimationFrame(animate);
  }
  button.addEventListener('pointerenter',e=>{hover=e.pointerType==='mouse';update()});
  button.addEventListener('pointerleave',()=>{hover=false;update()});
  button.addEventListener('focus',()=>{focus=button.matches(':focus-visible');update()});
  button.addEventListener('blur',()=>{focus=false;update()});
  button.addEventListener('click',()=>{
    locked=!locked;focus=false;
    if(!locked)hover=false;
    button.setAttribute('aria-pressed',String(locked));update();
  });
  button.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      locked=focus=hover=false;button.setAttribute('aria-pressed','false');update();
    }
  });
  language();
  new MutationObserver(()=>{language();update()}).observe(root,{attributeFilter:['class','lang']});
  reduce.addEventListener('change',update);
  stacked.addEventListener('change',()=>{X=stacked.matches?68:44;update()});
  document.addEventListener('visibilitychange',update);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible)button.classList.add('entered');
    update();
  },{threshold:.06}).observe(button);
  function init(){
    if(ready||!photo.naturalWidth)return;
    sample();resize();ready=true;
    button.classList.add('ready');update();
    new ResizeObserver(()=>{if(ratio!==Math.min(2,Math.max(1,devicePixelRatio||1)))resize()}).observe(button);
  }
  if(photo.complete)init();else photo.addEventListener('load',init,{once:true});
})();
