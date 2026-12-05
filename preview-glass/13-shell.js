/* HamidOS site shell v2 (preview): all main pages switch under the same glass bar.
   Pages are preloaded in the background, so switching is a crossfade, not a load. */
(function(){
'use strict';
var MAIN=['/codes/','/os/','/planner/'];
var qs=new URLSearchParams(location.search);
if(qs.get('embed')==='1'){
  var st=document.createElement('style');
  st.textContent='#boot{display:none !important}';
  document.documentElement.appendChild(st);
  window.addEventListener('DOMContentLoaded',function(){var b=document.getElementById('boot'); if(b) b.remove(); document.body.classList.add('embedded');});
  return;
}
function norm(p){if(p.charAt(p.length-1)!=='/')p+='/';return p}
function pathOf(a){try{var u=new URL(a.href,location.origin);if(u.origin!==location.origin)return null;return norm(u.pathname)}catch(e){return null}}
function isMain(a){var p=pathOf(a);return !!p&&MAIN.indexOf(p)>-1}
function nav(){return document.querySelector('nav[aria-label]')}
function bar(){var n=nav();return n?Math.ceil(n.getBoundingClientRect().bottom):56}
var ov=null,frames={},cur=null,sk=null,order=['/','/codes/','/os/','/planner/'];
function build(){
  ov=document.createElement('div');ov.id='pview';
  ov.innerHTML='<div class="pv-sk"></div><button class="pv-back" type="button">→ رجوع</button>';
  document.body.appendChild(ov);sk=ov.querySelector('.pv-sk');
  ov.querySelector('.pv-back').onclick=function(){close()};
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
}
function top(){ov.style.top=bar()+'px'}
function frameFor(p){
  if(!ov)build();
  var f=frames[p];if(f)return f;
  f=document.createElement('iframe');f.title='صفحة';f.setAttribute('data-p',p);
  f.addEventListener('load',function(){try{var d=f.contentDocument,st=d.createElement('style');st.textContent='nav[aria-label="التنقل الرئيسي"]:not(#taskbar),#topbar{display:none!important}';d.head.appendChild(st);d.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a');if(!a)return;var h=a.getAttribute('href')||'';if(a.target==='_blank'||h.charAt(0)==='#')return;var p;try{var u=new URL(a.href,location.origin);if(u.origin!==location.origin)return;p=norm(u.pathname)}catch(x){return}if(p==='/'){ev.preventDefault();close()}else if(MAIN.indexOf(p)>-1){ev.preventDefault();open(p)}},true)}catch(e){}f.__ok=1;if(cur===p){f.classList.add('cur');sk.classList.remove('on')}});
  f.src=(p==='/planner/'?'/preview-glass/12-planner.html':p)+'?embed=1';ov.insertBefore(f,sk);frames[p]=f;return f;
}
function setActive(p){
  var n=nav();if(!n)return;var links=n.querySelectorAll('.links a'),act=null;
  links.forEach(function(a){var on=!!(p&&pathOf(a)===p);if(on)act=a;a.classList.toggle('pol-active',on)});
  if(p){if(window.__polPlace)window.__polPlace(act)}else if(window.__polUpd)window.__polUpd();
  n.classList.add('pol-sw');clearTimeout(setActive.t);setActive.t=setTimeout(function(){n.classList.remove('pol-sw')},450);
}
function open(p,push){
  if(cur===p)return;
  var f=frameFor(p);top();
  Object.keys(frames).forEach(function(k){if(k!==p)frames[k].classList.remove('cur')});
  cur=p;ov.classList.add('open');
  if(f.__ok){f.classList.add('cur');sk.classList.remove('on')}else sk.classList.add('on');
  document.documentElement.style.overflow='hidden';
  setActive(p);
  setTimeout(function(){if(cur===p){top()}},350);
  if(push!==false){try{history.pushState({pv:p},'',location.pathname)}catch(e){}}
}
function close(push){
  if(!ov||!ov.classList.contains('open'))return;
  cur=null;ov.classList.remove('open');
  Object.keys(frames).forEach(function(k){frames[k].classList.remove('cur')});
  sk.classList.remove('on');
  document.documentElement.style.overflow='';
  setActive(null);
  if(push!==false){try{history.pushState({},'',location.pathname)}catch(e){}}
}
/* the page spy resets the active link; keep it on the open page */
var guard=0;
new MutationObserver(function(){if(!cur||guard)return;var n=nav();if(!n)return;var a=null;n.querySelectorAll('.links a').forEach(function(x){if(pathOf(x)===cur)a=x});
  if(a&&!a.classList.contains('pol-active')){guard=1;setActive(cur);setTimeout(function(){guard=0},50)}}).observe(document.body,{attributes:true,attributeFilter:['class'],subtree:true});
window.addEventListener('popstate',function(e){if(e.state&&e.state.pv)open(e.state.pv,false);else close(false)});
window.addEventListener('resize',function(){if(ov&&cur)top()});
var swallow=0;
document.addEventListener('click',function(e){
  if(swallow&&Date.now()<swallow){e.preventDefault();e.stopPropagation();swallow=0;return}
  var a=e.target.closest&&e.target.closest('a');if(!a)return;
  if(ov&&ov.classList.contains('open')&&!isMain(a)){
    var h=a.getAttribute('href')||'';
    if(h.charAt(0)==='#'){close()}  /* section link: go back to the home page, the normal handler scrolls */
    return;
  }
  if(!isMain(a))return;
  if(a.target==='_blank')return;
  e.preventDefault();
  var p=pathOf(a);
  if(cur===p){close()}else open(p);
},true);
/* preload the pages in the background so switching is instant */
var q=['/codes/','/planner/','/os/'],started=0;
function warm(){if(started)return;started=1;(function next(){var p=q.shift();if(!p)return;frameFor(p);var f=frames[p];var t=setTimeout(next,6000);f.addEventListener('load',function(){clearTimeout(t);setTimeout(next,700)},{once:true})})()}
function idle(){(window.requestIdleCallback||function(c){setTimeout(c,1500)})(warm,{timeout:5000})}
if(document.readyState==='complete')setTimeout(idle,2500);else window.addEventListener('load',function(){setTimeout(idle,2500)});
['pointerdown','touchstart'].forEach(function(n){document.addEventListener(n,function(e){var a=e.target.closest&&e.target.closest('a');if(a&&isMain(a))frameFor(pathOf(a))},{passive:true,capture:true})});

/* drag across the glass bar: the pill follows the finger, release opens the link */
(function(){
  var box=null,startX=0,dragging=false,pid=null,hit=null;
  function linkAt(x,y){var els=document.elementsFromPoint(x,y);for(var i=0;i<els.length;i++){var a=els[i].closest&&els[i].closest('.cv-page nav .links a');if(a)return a}
    /* between cells: nearest link by x */
    var best=null,bd=1e9;box.querySelectorAll('a').forEach(function(a){var r=a.getBoundingClientRect(),c=(r.left+r.right)/2,d=Math.abs(c-x);if(d<bd){bd=d;best=a}});return best}
  document.addEventListener('pointerdown',function(e){
    var l=e.target.closest&&e.target.closest('.cv-page nav .links');if(!l||e.target.closest('#pol-menu-btn'))return;
    if(!window.matchMedia('(max-width:800px)').matches)return;
    box=l;startX=e.clientX;dragging=false;pid=e.pointerId;hit=null;
  },true);
  document.addEventListener('pointermove',function(e){
    if(!box||e.pointerId!==pid)return;
    if(!dragging){if(Math.abs(e.clientX-startX)<8)return;dragging=true;nav().classList.add('pol-drag');try{box.setPointerCapture(pid)}catch(x){}}
    var a=linkAt(e.clientX,e.clientY);if(a&&a!==hit){hit=a;if(window.__polPlace)window.__polPlace(a)}
  },true);
  function end(e){
    if(!box||e.pointerId!==pid)return;
    var was=dragging,a=hit;box=null;dragging=false;
    nav().classList.remove('pol-drag');
    if(was&&a){swallow=Date.now()+300;setTimeout(function(){swallow=0;a.click()},60)}
    else if(was&&window.__polUpd)window.__polUpd();
  }
  document.addEventListener('pointerup',end,true);document.addEventListener('pointercancel',end,true);
})();

/* ---- glass contact icons (test) ---- */
(function(){
  var P='fill:url(#gi-f);stroke:var(--gi-e,#fff);stroke-width:1.4;stroke-linejoin:round',
      P2='fill:url(#gi-f2);stroke:none',
      H='fill:none;stroke:var(--gi-h,#fff);stroke-width:.5;opacity:.55',
      L='fill:none;stroke:var(--gi-e,#fff);stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round';
  function sym(id,body,d){return '<symbol id="'+id+'" viewBox="0 0 24 24"><path style="'+P+'" d="'+d+'"/><path style="'+P2+'" d="'+d+'"/><path style="'+H+'" d="'+d+'" transform="translate(12 12) scale(.8) translate(-12 -12)"/>'+body+'</symbol>'}
  var wa=sym('gi-wa','<path style="'+L+'" d="M9 8.6c.3 2.8 2.6 5.1 5.5 5.6l1.2-1.3-1.9-1-.8.7c-.9-.4-1.7-1.2-2.1-2.1l.7-.8-1-1.9z"/>','M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z');
  var fb=sym('gi-fb','<path style="'+L+'" d="M13.5 20v-7h2.4l.4-2.8h-2.8V8.6c0-.8.3-1.3 1.4-1.3h1.5V4.8A18 18 0 0 0 14.2 4.7c-2.1 0-3.5 1.3-3.5 3.600v2H8.3V13h2.4v7"/>','M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z');
  var ig=sym('gi-ig','<circle style="'+L+'" cx="12" cy="12" r="3.6"/><path style="fill:var(--gi-h,#fff);stroke:none" d="M17 6.2a1.1 1.1 0 1 0 0 .01z"/>','M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z');
  function sprite(){
    if(document.getElementById('gi-wa'))return;
    var d=document.createElement('div');d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML='<svg width="0" height="0" aria-hidden="true"><defs>'+wa+fb+ig+'</defs></svg>';document.body.appendChild(d);
  }
  var st=document.createElement('style');
  st.textContent='.cv-contact-list a.gc{display:inline-flex;align-items:center;gap:12px;direction:rtl}'+
  '.gc-ic{position:relative;flex:none;width:40px;height:40px;border-radius:14px;display:inline-grid;place-items:center;overflow:hidden;background:linear-gradient(145deg,rgba(255,255,255,.26),rgba(255,255,255,.05));border:1px solid rgba(255,255,255,.38);box-shadow:inset 0 1px 0 rgba(255,255,255,.55),inset 0 -6px 12px rgba(255,255,255,.05),0 6px 16px rgba(10,6,40,.35);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transition:transform .25s cubic-bezier(.22,.9,.3,1)}'+
  '.gc-ic:after{content:"";position:absolute;top:-60%;left:-80%;width:50%;height:220%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:rotate(20deg);animation:gcshine 4.5s ease-in-out infinite}'+
  '@keyframes gcshine{0%,55%{left:-80%}100%{left:160%}}'+
  '.gc-ic svg.gi{width:24px;height:24px;margin:0;vertical-align:0;position:relative;z-index:1}'+
  'a.gc:active .gc-ic,a.gc:hover .gc-ic{transform:translateY(-2px) scale(1.06)}'+
  '@media(prefers-reduced-motion:reduce){.gc-ic:after{animation:none}}';
  document.head.appendChild(st);
  var map=[['wa.me','gi-wa'],['mailto:','gi-contact'],['facebook.com','gi-fb'],['instagram.com','gi-ig']];
  function apply(){
    var as=document.querySelectorAll('.cv-contact-list a:not(.gc):not(.pill)');
    if(!as.length)return; sprite();
    as.forEach(function(a){
      var h=a.getAttribute('href')||'',id=null;
      for(var i=0;i<map.length;i++)if(h.indexOf(map[i][0])>-1){id=map[i][1];break}
      if(!id)return;
      a.classList.add('gc');
      var w=document.createElement('span');w.className='gc-ic';
      w.innerHTML='<svg class="gi" aria-hidden="true" focusable="false"><use href="#'+id+'"></use></svg>';
      a.insertBefore(w,a.firstChild);
    });
  }
  var t=0;new MutationObserver(function(){clearTimeout(t);t=setTimeout(apply,60)}).observe(document.documentElement,{childList:true,subtree:true});
  apply();
  /* page switch animation: keyframes on the incoming page (opacity+transform only, no transitions) */
  var s2=document.createElement('style');
  s2.textContent='@keyframes pvin{from{opacity:0;transform:translate3d(0,16px,0) scale(.985)}to{opacity:1;transform:none}}'+
  '@keyframes pvov{from{opacity:0}to{opacity:1}}'+
  '#pview.open{animation:pvov .22s ease-out}'+
  '#pview iframe.cur{animation:pvin .34s cubic-bezier(.22,.9,.3,1) both;will-change:opacity,transform}'+
  '@media(prefers-reduced-motion:reduce){#pview.open,#pview iframe.cur{animation:none}}';
  document.head.appendChild(s2);
})();
})();
