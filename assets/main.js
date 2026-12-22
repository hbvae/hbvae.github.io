const root=document.documentElement;
const langToggle=document.querySelector('#langToggle');
const themeToggle=document.querySelector('#themeToggle');
const burger=document.querySelector('#navBurger');
const nav=document.querySelector('#navLinks');
let lang='en';
let typingDone=false;
let typingToken=0;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;

function syncTypeOutputs(){
  const slots=[...document.querySelectorAll('.hero .type-slot')];
  slots.forEach((slot,index)=>{
    const sizer=slot.querySelector('.type-sizer');
    const out=slot.querySelector('.type-out');
    if(!sizer||!out)return;
    let html=sizer.innerHTML;
    if(index===slots.length-1)html=html.replace(/_\s*$/,'')+'<span class="hold-underscore">_</span>';
    out.innerHTML=html;
  });
}

function showHeroRest(){
  if(typingDone)return;
  typingDone=true;
  document.querySelectorAll('.hero-desc,.hero-links,.hero-banner-wrap').forEach((el,index)=>{
    setTimeout(()=>el.classList.add('is-in'),index*150);
  });
}

function setLanguage(next,completeTyping=true){
  lang=next;
  root.lang=next==='zh'?'zh-CN':'en';
  document.querySelectorAll('[data-zh][data-en]').forEach(el=>{el.innerHTML=el.dataset[next]});
  langToggle.textContent=next==='zh'?'EN':'中';
  langToggle.setAttribute('aria-label',next==='zh'?'Switch to English':'切换为中文');
  document.title=next==='zh'?'赵浩博 · Haobo Zhao':'Haobo Zhao · 赵浩博';
  nav.setAttribute('aria-label',next==='zh'?'主导航':'Main navigation');
  themeToggle.setAttribute('aria-label',next==='zh'?'切换深浅主题':'Toggle color theme');
  burger.setAttribute('aria-label',next==='zh'?'导航菜单':'Navigation menu');
  document.querySelector('meta[name=description]').content=next==='zh'?'赵浩博的个人主页':'Haobo Zhao’s personal homepage';
  try{localStorage.setItem('lang',next)}catch(_){}
  if(completeTyping){
    typingToken+=1;
    syncTypeOutputs();
    if(!typingDone)showHeroRest();
  }
}
langToggle.addEventListener('click',()=>setLanguage(lang==='zh'?'en':'zh',true));
themeToggle.addEventListener('click',()=>{
  root.classList.toggle('dark');
  try{localStorage.setItem('theme',root.classList.contains('dark')?'dark':'light')}catch(_){}
});
burger.addEventListener('click',()=>{
  const open=nav.classList.toggle('open');
  burger.setAttribute('aria-expanded',String(open));
});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');burger.setAttribute('aria-expanded','false')}));

function typeLine(slot,speed,done,holdEnd=false){
  if(typingDone)return;
  const token=typingToken;
  const out=slot.querySelector('.type-out');
  const sizer=slot.querySelector('.type-sizer');
  if(!out||!sizer){done?.();return}
  let text=sizer.textContent.replace(/\s+/g,' ').trim();
  const holdUnderscore=/_$/.test(text)||holdEnd;
  if(/_$/.test(text))text=text.slice(0,-1);
  const cursor=document.createElement('span');
  cursor.className='cursor';
  out.textContent='';
  out.appendChild(cursor);
  let index=0;
  (function step(){
    if(token!==typingToken)return;
    if(index<text.length){
      out.insertBefore(document.createTextNode(text.charAt(index)),cursor);
      index+=1;
      setTimeout(step,speed+(Math.random()*10-5));
      return;
    }
    if(holdUnderscore){
      cursor.remove();
      const underscore=document.createElement('span');
      underscore.className='hold-underscore';
      underscore.textContent='_';
      out.appendChild(underscore);
    }else{
      out.innerHTML=sizer.innerHTML;
    }
    done?.();
  })();
}

function runHeroTyping(){
  const slots=[...document.querySelectorAll('.hero .type-slot')];
  const eyebrow=document.querySelector('.hero-eyebrow');
  if(reduceMotion||!slots.length){syncTypeOutputs();eyebrow?.classList.add('is-in');showHeroRest();return}
  setTimeout(()=>eyebrow?.classList.add('is-in'),120);
  function next(index){
    if(index>=slots.length){showHeroRest();return}
    const last=index===slots.length-1;
    setTimeout(()=>typeLine(slots[index],index===0?50:60,()=>last?showHeroRest():next(index+1),last),index===0?300:120);
  }
  const begin=()=>next(0);
  if(document.fonts?.ready)document.fonts.ready.then(begin).catch(begin);else begin();
}

const reveals=document.querySelectorAll('.reveal');
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}
}),{threshold:.12});
reveals.forEach(el=>observer.observe(el));

const sections=[...document.querySelectorAll('main section[id]')];
const links=[...nav.querySelectorAll('a')];
const sectionObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id))}
}),{rootMargin:'-30% 0px -60%'});
sections.forEach(section=>sectionObserver.observe(section));

const topics=[...document.querySelectorAll('.topic-map button')];
function selectTopic(selected){
  topics.forEach(button=>{
    const active=button===selected;
    button.setAttribute('aria-pressed',String(active));
    document.getElementById(button.getAttribute('aria-controls')).hidden=!active;
  });
}
topics.forEach(button=>{
  for(const event of ['pointerenter','click','focus'])button.addEventListener(event,()=>selectTopic(button));
});

document.querySelector('#year').textContent=new Date().getFullYear();
let initialLanguage='en';
try{initialLanguage=localStorage.getItem('lang')||'en'}catch(_){}
setLanguage(initialLanguage==='zh'?'zh':'en',false);
runHeroTyping();
