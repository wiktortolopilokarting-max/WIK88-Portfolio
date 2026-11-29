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
