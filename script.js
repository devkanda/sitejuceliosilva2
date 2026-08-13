const body=document.body,menu=document.querySelector('.mobile-menu'),openBtn=document.querySelector('.menu-open'),closeBtn=document.querySelector('.menu-close');
function setMenu(open){menu.classList.toggle('open',open);body.classList.toggle('menu-active',open);menu.setAttribute('aria-hidden',String(!open));openBtn.setAttribute('aria-expanded',String(open));(open?closeBtn:openBtn).focus()}
openBtn.addEventListener('click',()=>setMenu(true));closeBtn.addEventListener('click',()=>setMenu(false));menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open'))setMenu(false)});
document.querySelectorAll('.accordion article').forEach(item=>{const btn=item.querySelector('button');btn.addEventListener('click',()=>{const wasOpen=item.classList.contains('open');document.querySelectorAll('.accordion article').forEach(i=>{i.classList.remove('open');i.querySelector('button').setAttribute('aria-expanded','false')});if(!wasOpen){item.classList.add('open');btn.setAttribute('aria-expanded','true')}})});
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
const floating=document.querySelector('.floating'),hero=document.querySelector('.hero');new IntersectionObserver(([entry])=>floating.classList.toggle('show',!entry.isIntersecting),{threshold:.15}).observe(hero);

// Carrossel infinito, automático e com controles apenas no desktop
const resultsSection=document.querySelector('.results'),resultsTrack=document.querySelector('.result-track'),resultCards=[...document.querySelectorAll('.result-card')],resultPrev=document.querySelector('.result-prev'),resultNext=document.querySelector('.result-next'),resultCounter=document.querySelector('.result-counter');
if(resultsSection&&resultsTrack&&resultCards.length&&resultPrev&&resultNext){
  const desktopResults=window.matchMedia('(min-width:851px)'),reducedMotion=window.matchMedia('(prefers-reduced-motion:reduce)'),cloneCount=Math.min(2,resultCards.length);
  let resultIndex=0,physicalIndex=cloneCount,physicalCards=[],resultTimer=null,resultScrollTimer=null,resultLoopTimer=null,resultsVisible=false;
  const modulo=(value,total)=>(value%total+total)%total;
  const updateResultCounter=()=>{resultCounter.textContent=`${String(resultIndex+1).padStart(2,'0')} / ${String(resultCards.length).padStart(2,'0')}`};
  const stopResultTimer=()=>{window.clearInterval(resultTimer);resultTimer=null};
  const clearLoopTimer=()=>{window.clearTimeout(resultLoopTimer);resultLoopTimer=null};
  const cloneResult=card=>{const clone=card.cloneNode(true);clone.classList.add('result-clone');clone.setAttribute('aria-hidden','true');clone.querySelectorAll('img').forEach(img=>img.loading='eager');return clone};
  const removeResultClones=()=>resultsTrack.querySelectorAll('.result-clone').forEach(clone=>clone.remove());
  const jumpToPhysical=index=>{physicalIndex=index;resultsTrack.scrollTo({left:physicalCards[index].offsetLeft,behavior:'auto'})};
  const normalizeLoop=()=>{const canonical=cloneCount+resultIndex;if(physicalIndex!==canonical)jumpToPhysical(canonical)};
  const moveResult=direction=>{
    if(!desktopResults.matches)return;
    clearLoopTimer();
    if(physicalIndex<cloneCount||physicalIndex>=cloneCount+resultCards.length)normalizeLoop();
    physicalIndex+=direction;
    resultIndex=modulo(resultIndex+direction,resultCards.length);
    resultsTrack.scrollTo({left:physicalCards[physicalIndex].offsetLeft,behavior:reducedMotion.matches?'auto':'smooth'});
    updateResultCounter();
    if(physicalIndex<cloneCount||physicalIndex>=cloneCount+resultCards.length)resultLoopTimer=window.setTimeout(normalizeLoop,reducedMotion.matches?0:750);
  };
  const startResultTimer=()=>{stopResultTimer();if(desktopResults.matches&&!reducedMotion.matches&&resultsVisible)resultTimer=window.setInterval(()=>moveResult(1),5000)};
  const setupResultCarousel=()=>{
    stopResultTimer();clearLoopTimer();removeResultClones();resultIndex=0;
    if(desktopResults.matches){
      const before=document.createDocumentFragment(),after=document.createDocumentFragment();
      resultCards.slice(-cloneCount).forEach(card=>before.appendChild(cloneResult(card)));
      resultCards.slice(0,cloneCount).forEach(card=>after.appendChild(cloneResult(card)));
      resultsTrack.insertBefore(before,resultsTrack.firstChild);resultsTrack.appendChild(after);
      physicalCards=[...resultsTrack.querySelectorAll('.result-card')];physicalIndex=cloneCount;
      window.requestAnimationFrame(()=>{jumpToPhysical(physicalIndex);startResultTimer()});
    }else{
      physicalCards=resultCards;physicalIndex=0;resultsTrack.scrollTo({left:0,behavior:'auto'});
    }
    updateResultCounter();
  };
  resultPrev.addEventListener('click',()=>{moveResult(-1);startResultTimer()});
  resultNext.addEventListener('click',()=>{moveResult(1);startResultTimer()});
  resultsTrack.addEventListener('scroll',()=>{if(!desktopResults.matches||!physicalCards.length)return;window.clearTimeout(resultScrollTimer);resultScrollTimer=window.setTimeout(()=>{const nearest=physicalCards.reduce((best,card,index)=>Math.abs(card.offsetLeft-resultsTrack.scrollLeft)<best.distance?{index,distance:Math.abs(card.offsetLeft-resultsTrack.scrollLeft)}:best,{index:physicalIndex,distance:Infinity});physicalIndex=nearest.index;resultIndex=modulo(physicalIndex-cloneCount,resultCards.length);updateResultCounter()},140)},{passive:true});
  resultsSection.addEventListener('mouseenter',stopResultTimer);
  resultsSection.addEventListener('mouseleave',startResultTimer);
  resultsSection.addEventListener('focusin',stopResultTimer);
  resultsSection.addEventListener('focusout',event=>{if(!resultsSection.contains(event.relatedTarget))startResultTimer()});
  new IntersectionObserver(([entry])=>{resultsVisible=entry.isIntersecting;resultsVisible?startResultTimer():stopResultTimer()},{threshold:.25}).observe(resultsSection);
  desktopResults.addEventListener('change',setupResultCarousel);
  setupResultCarousel();
}
