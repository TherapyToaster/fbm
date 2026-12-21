/* Mr. Toasty's Blister Pack: ARTcade card + overlay player for therapytoaster.com/arcade.
   Load with one tag: <script src="https://therapytoaster.github.io/fbm/blister/arcade-card.js"><\/script> (injected by tt-live loaders/arcade.js
   from arcade/games.json entries with "inject": true).
   Same pattern as toast-survivors/ and tag-wall/: inserts a featured .tt-ns card AFTER the
   Toast Survivors: Therapy Hours card (fallbacks down the featured list, then before .ta-grid) once,
   re-checks under Squarespace soft navigation, and opens the app in a .tt-ns-ov overlay
   (iframe of the standalone page). Does not modify any other game's arcade-card.js. */
(function(){
if(window.__ttBlisterCard)return;window.__ttBlisterCard=1;
var NAME="Mr. Toasty's Blister Pack",NAME_UP="MR. TOASTY'S BLISTER PACK";
var LIVE="https://therapytoaster.github.io/fbm/blister/";
var THUMB="https://therapytoaster.github.io/fbm/blister/thumb.webp";
/* Skullz hides other .tt-ns cards with display:none. Re-assert ours with higher
   specificity and re-append the tag so it wins the cascade after that script runs. */
function showStyle(){
  var st=document.getElementById("tt-blister-show");
  if(!st){st=document.createElement("style");st.id="tt-blister-show"}
  st.textContent="#tt-arc div.tt-ns[data-blister-card]{display:grid!important}";
  (document.head||document.documentElement).appendChild(st);
}
showStyle();
(function(){
  if(document.getElementById("tt-blister-ovcss"))return;
  var st=document.createElement("style");st.id="tt-blister-ovcss";
  st.textContent="@media (max-height:500px){#tt-blister-ov .tt-ns-ov-bar{padding:2px 8px;font-size:10px;gap:8px;border-bottom-width:1px}#tt-blister-ov .tt-ns-ov-bar a{font-size:10px}#tt-blister-ov .tt-ns-ov-x{width:26px;height:26px;font-size:15px}}";
  (document.head||document.documentElement).appendChild(st);
})();
var CARD='<button type="button" class="tt-ns-shot" data-blister-play aria-label="Play '+NAME+'" style="background-image:url('+THUMB+')"><span class="tt-ns-new">NEW</span></button>'+
 '<div><p class="tt-ns-k">// new machine</p><h2 class="tt-ns-t">'+NAME+'</h2>'+
 '<p class="tt-ns-d">Build your own mint-in-box Mr. Toasty vinyl action figure: 12 figures, 15 molded accessories, 10 backing cards, holo finishes and a live collector wall.</p>'+
 '<button type="button" class="tt-ns-play" data-blister-play>&#9654; PLAY</button>'+
 '<a class="tt-ns-new-tab" href="'+LIVE+'" target="_blank" rel="noopener">open in new tab &#8599;</a>'+
 '<p class="tt-ns-keys">PICK A FIGURE &middot; FILL 3 BLISTER TRAYS &middot; TILT FOR HOLO SHINE &middot; SURPRISE ME &middot; DOWNLOAD YOUR CARD</p></div>';

function anchor(root){
  var a0=root.querySelector("[data-tsth-card]");
  if(a0)return{parent:a0.parentNode,ref:a0.nextSibling};
  var a1=root.querySelector("[data-tagwall-card]");
  if(a1)return{parent:a1.parentNode,ref:a1.nextSibling};
  var a2=root.querySelector("[data-tb-card]");
  if(a2)return{parent:a2.parentNode,ref:a2.nextSibling};
  var a3=root.querySelector("[data-summer-card]");
  if(a3)return{parent:a3.parentNode,ref:a3.nextSibling};
  var a4=root.querySelector("[data-pf-card]");
  if(a4)return{parent:a4.parentNode,ref:a4.nextSibling};
  var a5=root.querySelector("[data-crumb-card]");
  if(a5)return{parent:a5.parentNode,ref:a5.nextSibling};
  var a6=root.querySelector("[data-bo-card]");
  if(a6)return{parent:a6.parentNode,ref:a6.nextSibling};
  var a7=root.querySelector("[data-kart-card]");
  if(a7)return{parent:a7.parentNode,ref:a7.nextSibling};
  var a8=root.querySelector("[data-pit-card]");
  if(a8)return{parent:a8.parentNode,ref:a8.nextSibling};
  var a9=root.querySelector("[data-crypt-card]");
  if(a9)return{parent:a9.parentNode,ref:a9.nextSibling};
  var a10=root.querySelector("[data-sk-card]");
  if(a10)return{parent:a10.parentNode,ref:a10.nextSibling};
  var ns=root.querySelector(".tt-ns:not([data-sk-card]):not([data-crypt-card]):not([data-pit-card]):not([data-kart-card]):not([data-bo-card]):not([data-crumb-card]):not([data-pf-card]):not([data-summer-card]):not([data-tb-card]):not([data-tagwall-card]):not([data-tsth-card]):not([data-blister-card])");
  if(ns)return{parent:ns.parentNode,ref:ns.nextSibling};
  var grid=root.querySelector(".ta-grid");
  if(grid)return{parent:grid.parentNode,ref:grid};
  return null;
}
function place(node,root){
  var a=anchor(root);if(!a)return false;
  /* a.ref === node means we are already sitting in the right spot.
     insertBefore(node, node) would retrigger the observer and hang the page. */
  if(a.ref===node||(node.parentNode===a.parent&&node.nextSibling===a.ref))return true;
  a.parent.insertBefore(node,a.ref);
  return true;
}
function insert(){
  showStyle();
  var root=document.getElementById("tt-arc");if(!root)return;
  var existing=root.querySelector("[data-blister-card]");
  if(existing){place(existing,root);return}
  var a=anchor(root);if(!a)return;
  var d=document.createElement("div");
  d.className="tt-ns";
  d.setAttribute("data-blister-card","");
  d.setAttribute("aria-label","Featured game: "+NAME);
  d.innerHTML=CARD;
  a.parent.insertBefore(d,a.ref);
}

function close(){
  var o=document.getElementById("tt-blister-ov");if(o)o.remove();
  if(!document.getElementById("tt-sk-ov")&&!document.getElementById("tt-crypt-ov")&&!document.getElementById("tt-pit-ov")&&!document.getElementById("tt-kart-ov")&&!document.getElementById("tt-bo-ov")&&!document.getElementById("tt-crumb-ov")&&!document.getElementById("tt-pf-ov")&&!document.getElementById("tt-summer-ov")&&!document.getElementById("tt-tb-ov")&&!document.getElementById("tt-tw-ov")&&!document.getElementById("tt-tsth-ov")&&!document.getElementById("tt-ns-ov")&&!document.getElementById("tt-beats-ov"))
    document.documentElement.classList.remove("tt-ns-lock");
}
function focusFrame(f){
  try{if(f&&f.contentWindow)f.contentWindow.focus();else if(f)f.focus()}catch(e){try{f.focus()}catch(e2){}}
}
function open(){
  close();
  var o=document.createElement("div");o.id="tt-blister-ov";o.className="tt-ns-ov";
  o.setAttribute("role","dialog");o.setAttribute("aria-label",NAME);
  o.innerHTML='<div class="tt-ns-ov-bar"><span>'+NAME_UP+'</span><a href="'+LIVE+'" target="_blank" rel="noopener">open in new tab &#8599;</a><button type="button" class="tt-ns-ov-x" aria-label="Close game">&times;</button></div>';
  var f=document.createElement("iframe");f.src=LIVE;f.title=NAME;
  f.setAttribute("allow","fullscreen; pointer-lock; autoplay; gamepad; clipboard-write");
  f.setAttribute("allowfullscreen","");
  f.setAttribute("tabindex","0");
  o.appendChild(f);document.body.appendChild(o);
  document.documentElement.classList.add("tt-ns-lock");
  o.querySelector(".tt-ns-ov-x").onclick=close;
  /* Focus the iframe so clicks and keys go to the game, not the page. */
  setTimeout(function(){focusFrame(f)},50);
  f.addEventListener("load",function(){setTimeout(function(){focusFrame(f)},30)});
}

document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-blister-play]");
  if(b){e.preventDefault();open()}
});
document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});

function check(){close();showStyle();insert()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",insert);else insert();
window.addEventListener("mercury:load",check);
window.addEventListener("load",insert);
/* soft-nav safety net */
try{
  new MutationObserver(function(){
    var root=document.getElementById("tt-arc");if(!root)return;
    insert();
  }).observe(document.body||document.documentElement,{childList:true,subtree:true});
}catch(e){}
var waits=0,waitTimer=setInterval(function(){
  waits++;insert();
  if(waits>40)clearInterval(waitTimer);
},100);
})();
