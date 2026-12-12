const menuToggle=document.getElementById('menuToggle');
const navigation=document.getElementById('navigation');
if(menuToggle&&navigation){
  const setMenuOpen=(open)=>{
    navigation.classList.toggle('open',open);
    menuToggle.setAttribute('aria-expanded',String(open));
    menuToggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
    menuToggle.textContent=open?'×':'☰';
  };
  menuToggle.addEventListener('click',()=>setMenuOpen(menuToggle.getAttribute('aria-expanded')!=='true'));
  navigation.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>setMenuOpen(false)));
  document.addEventListener('keydown',event=>{if(event.key==='Escape')setMenuOpen(false)});
  document.addEventListener('click',event=>{if(!navigation.contains(event.target)&&!menuToggle.contains(event.target))setMenuOpen(false)});
}
const year=document.getElementById('year');
if(year)year.textContent=new Date().getFullYear();

/* Reveal sections as they enter the viewport. */
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealTargets=document.querySelectorAll('.section,.content-section,.feature-card,.stat,.media-tile,.quote-band,.direction-band,.partner-band,.page-intro');
if(!reduceMotion&&'IntersectionObserver'in window){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}
  }),{threshold:.12});
  revealTargets.forEach(el=>{el.classList.add('reveal-up');revealObserver.observe(el)});
}else revealTargets.forEach(el=>el.classList.add('is-visible'));

/* Image skeleton -> image reveal. */
document.querySelectorAll('img').forEach(img=>{
  if(img.complete&&img.naturalWidth){img.classList.add('is-loaded');return}
  img.classList.add('is-loading');
  img.addEventListener('load',()=>{img.classList.remove('is-loading');img.classList.add('is-loaded')},{once:true});
  img.addEventListener('error',()=>img.classList.remove('is-loading'),{once:true});
});

/* 3D tilt for cards on pointer devices. */
if(!reduceMotion&&window.matchMedia('(pointer:fine)').matches){
  document.querySelectorAll('.feature-card,.media-tile').forEach(card=>{
    card.addEventListener('pointermove',event=>{
      const r=card.getBoundingClientRect(),x=(event.clientX-r.left)/r.width,y=(event.clientY-r.top)/r.height;
      card.classList.add('is-tilting');
      card.style.transform='perspective(850px) rotateX('+((.5-y)*5)+'deg) rotateY('+((x-.5)*7)+'deg) translateY(-3px)';
    });
    card.addEventListener('pointerleave',()=>{card.style.transform='';card.classList.remove('is-tilting')});
  });
}

/* Count-up pop on statistics. */
if('IntersectionObserver'in window){
  const statObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('is-counted');statObserver.unobserve(entry.target)}
  }),{threshold:.5});
  document.querySelectorAll('.stat').forEach(el=>statObserver.observe(el));
}

/* Social avatar cluster in the footer. */
document.querySelectorAll('.site-footer .social-links').forEach(group=>{
  if(group.querySelector('.social-avatars'))return;
  const avatars=document.createElement('div');avatars.className='social-avatars';avatars.setAttribute('aria-label','Driver and social profiles');
  [['WT','index.html','Driver portfolio'],['IG','https://www.instagram.com/xwucuz/','Instagram'],['TT','https://www.tiktok.com/@jakub.skurwysyn','TikTok']].forEach(([label,url,name])=>{
    const a=document.createElement('a');a.href=url;a.textContent=label;a.title=name;a.setAttribute('aria-label',name);
    if(url.startsWith('http')){a.target='_blank';a.rel='noopener noreferrer'}
    avatars.appendChild(a);
  });
  group.parentNode.insertBefore(avatars,group);
});

/* Save/like controls for the media gallery. */
document.querySelectorAll('.media-tile').forEach(tile=>{
  if(tile.querySelector('.media-like'))return;
  const like=document.createElement('button');like.type='button';like.className='media-like';like.textContent='♡';like.setAttribute('aria-label','Save this image');like.setAttribute('aria-pressed','false');
  like.addEventListener('click',()=>{
    const active=like.getAttribute('aria-pressed')!=='true';
    like.setAttribute('aria-pressed',String(active));like.textContent=active?'♥':'♡';like.setAttribute('aria-label',active?'Remove saved image':'Save this image');
    showToast(active?'Image saved to your favourites':'Image removed from favourites');
    if(active)burstConfetti(like);
  });
  tile.appendChild(like);
});

/* Device welcome: detected suggestion + explicit desktop/mobile choice. */
const storageKey='wt-portfolio-device-choice';
let storedChoice=null;
try{storedChoice=localStorage.getItem(storageKey)}catch(e){}
const suggested=window.matchMedia('(max-width: 760px)').matches?'mobile':'desktop';
if(storedChoice==='desktop'||storedChoice==='mobile')document.documentElement.dataset.experience=storedChoice;
const welcome=document.createElement('div');welcome.className='device-welcome';welcome.setAttribute('role','dialog');welcome.setAttribute('aria-modal','true');welcome.setAttribute('aria-labelledby','deviceTitle');
welcome.innerHTML=`
 <div class="device-dialog">
  <p class="device-kicker">WT. / DRIVER PORTFOLIO</p>
  <h2 id="deviceTitle">Welcome to my world.</h2>
  <p>Select how you're viewing the portfolio. We'll tailor the experience to your device. Your screen will remain fully responsive either way.</p>
  <div class="device-options">
   <button class="device-option" type="button" data-device="desktop"><span class="device-icon">▣</span><strong>DESKTOP</strong><small>Computer / laptop</small></button>
   <button class="device-option" type="button" data-device="mobile"><span class="device-icon">▯</span><strong>MOBILE</strong><small>Phone</small></button>
  </div>
  <label class="device-remember"><input type="checkbox" checked> Remember my choice on this device</label>
  <button class="button device-confirm" type="button" disabled>Enter portfolio <span>↗</span></button>
  <button class="device-skip" type="button">Continue with detected device</button>
 </div>`;
document.body.appendChild(welcome);
let selectedDevice=null;
const optionButtons=welcome.querySelectorAll('[data-device]');
const confirmButton=welcome.querySelector('.device-confirm');
optionButtons.forEach(btn=>{
  if(btn.dataset.device===suggested)btn.classList.add('is-suggested');
  btn.addEventListener('click',()=>{
    selectedDevice=btn.dataset.device;
    optionButtons.forEach(option=>{option.classList.toggle('is-selected',option===btn);option.setAttribute('aria-pressed',String(option===btn))});
    confirmButton.disabled=false;
  });
});
function showToast(message){
  let toast=document.querySelector('.device-toast');
  if(!toast){toast=document.createElement('div');toast.className='device-toast';toast.setAttribute('role','status');document.body.appendChild(toast)}
  toast.innerHTML='<span class="toast-check">✓</span><span></span>';toast.querySelector('span:last-child').textContent=message;
  requestAnimationFrame(()=>toast.classList.add('is-visible'));
  clearTimeout(toast._hideTimer);toast._hideTimer=setTimeout(()=>toast.classList.remove('is-visible'),2600);
}
function burstConfetti(origin){
  if(reduceMotion)return;
  const r=origin.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  for(let i=0;i<18;i++){
    const bit=document.createElement('i');bit.className='confetti-piece';bit.style.left=cx+'px';bit.style.top=cy+'px';
    bit.style.setProperty('--dx',(Math.random()*180-90)+'px');bit.style.setProperty('--dy',(Math.random()*-150-20)+'px');
    bit.style.background=['#55c7ff','#1266e8','#ffffff','#9edfff'][i%4];document.body.appendChild(bit);setTimeout(()=>bit.remove(),900);
  }
}
function enterPortfolio(device){
  const remember=welcome.querySelector('input[type="checkbox"]').checked;
  document.documentElement.dataset.experience=device;
  if(remember){try{localStorage.setItem(storageKey,device)}catch(e){}}
  else{try{localStorage.removeItem(storageKey)}catch(e){}}
  welcome.classList.remove('is-open');showToast(device==='desktop'?'Desktop experience selected':'Mobile experience selected');burstConfetti(confirmButton);
}
confirmButton.addEventListener('click',()=>{if(selectedDevice)enterPortfolio(selectedDevice)});
welcome.querySelector('.device-skip').addEventListener('click',()=>enterPortfolio(suggested));

/* Short cinematic intro before the device selector; intentionally no brand mark/logo. */
const raceIntro=document.createElement('div');raceIntro.className='race-intro';raceIntro.setAttribute('aria-label','Portfolio loading');
raceIntro.innerHTML='<div class="race-intro-inner"><p class="race-intro-kicker">RACING DRIVER PORTFOLIO</p><h1 class="race-intro-name">Wiktor Tołopiło</h1><p class="race-intro-sub">POLAND&nbsp; / &nbsp;MOTORSPORT&nbsp; / &nbsp;DRIVER DEVELOPMENT</p><div class="race-intro-track"><span></span></div><p class="race-intro-status">PREPARING YOUR EXPERIENCE</p></div>';
document.body.appendChild(raceIntro);
const finishIntro=()=>{
  raceIntro.classList.add('is-leaving');
  setTimeout(()=>raceIntro.remove(),600);
  if(storedChoice!=='desktop'&&storedChoice!=='mobile')setTimeout(()=>welcome.classList.add('is-open'),420);
};
if(reduceMotion)setTimeout(finishIntro,250);else setTimeout(finishIntro,1900);


/* Copy email with a success check and toast. */
document.querySelectorAll('a[href^="mailto:"]').forEach(link=>{
  const copy=document.createElement('button');copy.type='button';copy.className='copy-email';copy.textContent='Copy email';
  copy.style.cssText='margin-left:12px;padding:7px 10px;border:1px solid #c8d6e5;border-radius:5px;background:#fff;color:#1266e8;font:700 9px Manrope;cursor:pointer';
  copy.addEventListener('click',async()=>{
    const email=link.href.replace('mailto:','');
    try{await navigator.clipboard.writeText(email);copy.textContent='✓ Copied';showToast('Email address copied');}
    catch(e){copy.textContent='Select email';showToast('Clipboard unavailable — use the email link');}
  });
  link.parentNode.appendChild(copy);
});

/* Search across the results tables; clear dissolves away and no-match feedback shakes. */
const resultFilter=document.getElementById('resultFilter');
const clearResultFilter=document.getElementById('clearResultFilter');
const resultFilterNote=document.getElementById('resultFilterNote');
if(resultFilter){
  const rows=[...document.querySelectorAll('.result-table tbody tr')];
  const applyFilter=()=>{
    const query=resultFilter.value.trim().toLowerCase();let shown=0;
    rows.forEach(row=>{const match=row.textContent.toLowerCase().includes(query);row.hidden=!match;if(match)shown++});
    if(resultFilterNote){resultFilterNote.textContent=query?(shown?shown+' matching result row(s).':'No matching results — try another term.'):'Filter the results tables by car, series or circuit.';resultFilterNote.classList.toggle('is-empty',!!query&&!shown)}
    resultFilter.parentElement.classList.toggle('is-error',!!query&&!shown);
  };
  resultFilter.addEventListener('input',applyFilter);
  clearResultFilter?.addEventListener('click',()=>{
    clearResultFilter.classList.add('is-clearing');
    setTimeout(()=>{resultFilter.value='';applyFilter();clearResultFilter.classList.remove('is-clearing');resultFilter.focus()},180);
  });
}

/* CTA label state swap: the action stays the same, the invitation gets more direct. */
const ctaLabels=new Map([['career.html','Explore the journey'],['contact.html','Let’s connect'],['goals.html','See the next step'],['partners.html','Explore partnerships']]);
document.querySelectorAll('a.button').forEach(link=>{
  const href=link.getAttribute('href')||'';const key=href.split('/').pop();const replacement=ctaLabels.get(key);
  if(!replacement)return;
  const textNode=[...link.childNodes].find(node=>node.nodeType===Node.TEXT_NODE&&node.nodeValue.trim());
  if(!textNode)return;
  const original=textNode.nodeValue;
  link.addEventListener('pointerenter',()=>{textNode.nodeValue=' '+replacement+' '});
  link.addEventListener('pointerleave',()=>{textNode.nodeValue=original});
  link.addEventListener('focus',()=>{textNode.nodeValue=' '+replacement+' '});
  link.addEventListener('blur',()=>{textNode.nodeValue=original});
});
