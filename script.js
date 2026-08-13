const body=document.body,menu=document.querySelector('.mobile-menu'),openBtn=document.querySelector('.menu-open'),closeBtn=document.querySelector('.menu-close');
function setMenu(open){menu.classList.toggle('open',open);body.classList.toggle('menu-active',open);menu.setAttribute('aria-hidden',String(!open));openBtn.setAttribute('aria-expanded',String(open));(open?closeBtn:openBtn).focus()}
openBtn.addEventListener('click',()=>setMenu(true));closeBtn.addEventListener('click',()=>setMenu(false));menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open'))setMenu(false)});
document.querySelectorAll('.accordion article').forEach(item=>{const btn=item.querySelector('button');btn.addEventListener('click',()=>{const wasOpen=item.classList.contains('open');document.querySelectorAll('.accordion article').forEach(i=>{i.classList.remove('open');i.querySelector('button').setAttribute('aria-expanded','false')});if(!wasOpen){item.classList.add('open');btn.setAttribute('aria-expanded','true')}})});
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
const floating=document.querySelector('.floating'),hero=document.querySelector('.hero');new IntersectionObserver(([entry])=>floating.classList.toggle('show',!entry.isIntersecting),{threshold:.15}).observe(hero);

// Carrossel automático e controles apenas no desktop
const resultsSection=document.querySelector('.results'),resultsTrack=document.querySelector('.result-track'),resultCards=[...document.querySelectorAll('.result-card')],resultPrev=document.querySelector('.result-prev'),resultNext=document.querySelector('.result-next'),resultCounter=document.querySelector('.result-counter');
if(resultsSection&&resultsTrack&&resultCards.length&&resultPrev&&resultNext){
  const desktopResults=window.matchMedia('(min-width:851px)'),reducedMotion=window.matchMedia('(prefers-reduced-motion:reduce)');
  let resultIndex=0,resultTimer=null,resultScrollTimer=null,resultsVisible=false;
  const updateResultCounter=()=>{resultCounter.textContent=`${String(resultIndex+1).padStart(2,'0')} / ${String(resultCards.length).padStart(2,'0')}`};
  const stopResultTimer=()=>{window.clearInterval(resultTimer);resultTimer=null};
  const startResultTimer=()=>{stopResultTimer();if(desktopResults.matches&&!reducedMotion.matches&&resultsVisible)resultTimer=window.setInterval(()=>showResult(resultIndex+1),5000)};
  const resultTarget=index=>Math.min(resultCards[index].offsetLeft,resultsTrack.scrollWidth-resultsTrack.clientWidth);
  const showResult=(index,restart=false)=>{resultIndex=(index+resultCards.length)%resultCards.length;resultsTrack.scrollTo({left:resultTarget(resultIndex),behavior:reducedMotion.matches?'auto':'smooth'});updateResultCounter();if(restart)startResultTimer()};
  resultPrev.addEventListener('click',()=>showResult(resultIndex-1,true));
  resultNext.addEventListener('click',()=>showResult(resultIndex+1,true));
  resultsTrack.addEventListener('scroll',()=>{if(!desktopResults.matches)return;window.clearTimeout(resultScrollTimer);resultScrollTimer=window.setTimeout(()=>{const nearest=resultCards.reduce((best,card,index)=>Math.abs(resultTarget(index)-resultsTrack.scrollLeft)<best.distance?{index,distance:Math.abs(resultTarget(index)-resultsTrack.scrollLeft)}:best,{index:0,distance:Infinity});resultIndex=nearest.index;updateResultCounter()},120)},{passive:true});
  resultsSection.addEventListener('mouseenter',stopResultTimer);
  resultsSection.addEventListener('mouseleave',startResultTimer);
  resultsSection.addEventListener('focusin',stopResultTimer);
  resultsSection.addEventListener('focusout',event=>{if(!resultsSection.contains(event.relatedTarget))startResultTimer()});
  new IntersectionObserver(([entry])=>{resultsVisible=entry.isIntersecting;resultsVisible?startResultTimer():stopResultTimer()},{threshold:.25}).observe(resultsSection);
  desktopResults.addEventListener('change',()=>{stopResultTimer();resultIndex=0;resultsTrack.scrollTo({left:0,behavior:'auto'});updateResultCounter();startResultTimer()});
  updateResultCounter();
}
