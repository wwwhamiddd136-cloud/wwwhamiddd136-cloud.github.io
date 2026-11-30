/* HamidOS site shell: app-like navigation between the main pages.
   - On normal pages: taps on main-page links open a seamless overlay (iframe)
     under the same glass bar, with prefetch and a crossfade. No reload, no flash.
   - Inside the overlay (?embed=1): hides the page's own bar + OS lock screen. */
(function(){
'use strict';
var MAIN=['/','/codes/','/os/','/planner/','/projects/reelforge/','/projects/finance-tracker/'];
var qs=new URLSearchParams(location.search);

/* ---------- embedded mode: strip duplicate chrome ---------- */
if(qs.get('embed')==='1'){
  var st=document.createElement('style');
  st.textContent='#topbar,#tb-menu,nav[aria-label="التنقل الرئيسي"]{display:none !important}'+
    '#boot{display:none !important}'+
    'body.embedded{padding-top:12px !important}';
  document.documentElement.appendChild(st);
  window.addEventListener('DOMContentLoaded',function(){
    var b=document.getElementById('boot'); if(b) b.remove();
    document.body.classList.add('embedded');
  });
  return;
}

/* ---------- shell mode ---------- */
function pathOf(a){
  try{var u=new URL(a.href,location.origin); if(u.origin!==location.origin) return null; var p=u.pathname; if(p.length>1&&p.charAt(p.length-1)==='/') p=p.slice(0,-1); return p;}catch(e){return null}
}
function isMain(a){var p=pathOf(a); if(!p) return false; if(p.length>1&&p.charAt(p.length-1)!=='/') p=p+'/'; return MAIN.indexOf(p)>-1}
function navEl(){return document.getElementById('topbar')||document.querySelector('nav[aria-label]')}
function barBottom(){var n=navEl(); return n?Math.ceil(n.getBoundingClientRect().bottom):56}

var CSS='#pview{position:fixed;inset:0;opacity:0;pointer-events:none;transition:opacity .28s ease}'+
'#pview.open{opacity:1;pointer-events:auto}'+
'#pview .pv-fade{position:absolute;left:0;right:0;bottom:0;background:#07060f}'+
'#pview iframe{position:absolute;left:0;right:0;bottom:0;width:100%;height:auto;border:0;background:transparent;opacity:0;transition:opacity .32s ease}'+
'#pview iframe.rdy{opacity:1}'+
'#pview .pv-back{position:absolute;inset-inline-start:12px;z-index:2;direction:rtl;font-family:inherit;font-size:12.5px;color:#fff;'+
'padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.22);cursor:pointer;'+
'background:rgba(14,16,28,.55);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);'+
'opacity:0;transform:translateY(-6px);transition:opacity .3s ease .08s,transform .3s ease .08s}'+
'#pview.open .pv-back{opacity:1;transform:none}'+
'#pview .pv-back:active{transform:scale(.95)}'+
'#pview .pv-spin{position:absolute;top:50%;left:50%;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;'+
'border:3px solid rgba(255,255,255,.15);border-top-color:rgba(255,255,255,.75);opacity:0;transition:opacity .2s}'+
'#pview .pv-spin.on{opacity:1;animation:pvrot .8s linear infinite}'+
'@keyframes pvrot{to{transform:rotate(360deg)}}';

var ov=null, frame=null, cur=null, spinning=null, backBtn=null;

function buildOv(){
  var s=document.createElement('style'); s.textContent=CSS; document.head.appendChild(s);
  ov=document.createElement('div'); ov.id='pview';
  ov.innerHTML='<div class="pv-fade"></div><iframe title="صفحة" loading="eager"></iframe>'+
    '<button class="pv-back" type="button" aria-label="رجوع">→ رجوع</button><div class="pv-spin" aria-hidden="true"></div>';
  document.body.appendChild(ov);
  frame=ov.querySelector('iframe'); spinning=ov.querySelector('.pv-spin'); backBtn=ov.querySelector('.pv-back');
  backBtn.onclick=function(){closePv()};
  frame.addEventListener('load',function(){spinning.classList.remove('on'); frame.classList.add('rdy')});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closePv()});
}
function place(){
  var bb=barBottom();
  ov.querySelector('.pv-fade').style.top=bb+'px';
  frame.style.top=bb+'px'; frame.style.height='calc(100% - '+bb+'px)';
  backBtn.style.top=(bb+10)+'px';
  var n=navEl(), z=900;
  if(n){var bz=parseInt(getComputedStyle(n).zIndex,10); if(!isNaN(bz)) z=bz-1}
  ov.style.zIndex=z;
}
function openPv(p,push){
  if(!ov) buildOv();
  if(cur===p) return;
  cur=p; place();
  ov.classList.add('open'); spinning.classList.add('on'); frame.classList.remove('rdy');
  frame.src=(p==='/'?'/':p+'/')+'?embed=1';
  document.documentElement.style.overflow='hidden';
  if(push!==false){try{history.pushState({pv:p},'',location.pathname)}catch(e){}}
}
function closePv(push){
  if(!ov||!ov.classList.contains('open'))return;
  cur=null; ov.classList.remove('open');
  document.documentElement.style.overflow='';
  setTimeout(function(){if(!ov.classList.contains('open'))frame.src='about:blank'},360);
  if(push!==false){try{history.pushState({},'',location.pathname)}catch(e){}}
}
window.addEventListener('popstate',function(e){
  if(e.state&&e.state.pv){openPv(e.state.pv,false)}else{closePv(false)}
});

document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a'); if(!a||!isMain(a))return;
  if(a.target==='_blank')return;
  e.preventDefault();
  var p=pathOf(a), here=basePath();
  if(!ov||!ov.classList.contains('open')){
    if(p===here){window.scrollTo({top:0,behavior:'smooth'});return}
    openPv(p);
  }else{
    if(p===here){closePv()}else{openPv(p)}
  }
},true);

/* prefetch on intent */
var pref={};
function prefetch(p){
  if(pref[p])return; pref[p]=1;
  var l=document.createElement('link'); l.rel='prefetch'; l.href=p; document.head.appendChild(l);
}
document.addEventListener('pointerdown',function(e){
  var a=e.target.closest&&e.target.closest('a'); if(a&&isMain(a)) prefetch(pathOf(a));
},{passive:true,capture:true});
document.addEventListener('pointerover',function(e){
  var a=e.target.closest&&e.target.closest('a'); if(a&&isMain(a)) prefetch(pathOf(a));
},{passive:true,capture:true});
})();
