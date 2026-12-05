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
  f.src=p+'?embed=1';ov.insertBefore(f,sk);frames[p]=f;return f;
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
})();
