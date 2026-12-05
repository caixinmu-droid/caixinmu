import"./modulepreload-polyfill-P2Xu9kJm.js";var e=document.querySelector(`iframe`),t=()=>e.contentWindow.fanControls,n=[`Lime`,`Champagne`,`Copper`],r=[`#83ba00`,`#dbc593`,`#c8a083`],i=0,a=0,o,s=document.querySelector(`.track`),c=document.querySelector(`#choose`);for(let e of[0,1,2]){let t=document.createElement(`div`);t.className=`slide`;let r=new Image;r.src=`./blade-`+(e+1)+`.png`,r.alt=n[e]+` blades`,t.append(r),s.append(t)}function l(){c.textContent=n[i%3]+`  ›`,s.style.transform=`translateX(-`+i*100+`%)`}var u=document.querySelector(`.blade`),d=!1,f=null,p=!1;async function m(n,o=!0,s=(i+n+3)%3){let c=o&&s!==a;if(d)return;d=!0;let f=matchMedia(`(prefers-reduced-motion: reduce)`).matches;async function p(frames,duration,easing){
 const entering=frames[0][0]!==0;
 const keys=f ? [{opacity:entering?.65:1},{opacity:entering?1:.65}] :
   frames.map(([angle,blur,offset])=>({transform:'perspective(800px) rotateY('+angle*n+'deg)',filter:'blur('+blur+'px)',offset}));
 const options={duration:f?140:duration,easing};
 const card=u.animate(keys,options);
 const product=c&&!f ? e.animate(keys.map(({filter,offset})=>({filter,offset})),options) : null;
 let raf;
 function turn(){
   const progress=card.effect.getComputedTiming().progress??1;
   const index=frames.findIndex((frame,i)=>i>0&&frame[2]>=progress);
   if(index>0){
     const [start,,from]=frames[index-1],[end,,to]=frames[index];
     t()?.turn(n*(start+(end-start)*(progress-from)/(to-from)));
   }
   raf=requestAnimationFrame(turn);
 }
 function complete(animation){
   return animation.finished || new Promise(resolve=>{animation.onfinish=animation.oncancel=resolve});
 }
 try{
   if(product)turn();
   await Promise.all(product?[complete(card),complete(product)]:[complete(card)]);
 }finally{cancelAnimationFrame(raf)}
}try{await p([[0,0,0],[-58,7,.6],[-86,11,.83],[-86,11,1]],400,`linear`),i=s,l(),c&&(a=s,t()?.select(a),document.querySelector(`#colorBlade`).value=r[a]),await p([[86,11,0],[36,7,.46],[6,1.7,.79],[0,0,1]],520,`ease-out`)}finally{c&&t()?.turn(0),d=!1}}function h(){clearInterval(o),o=setInterval(()=>{!document.hidden&&f===null&&m(1,!1)},3500)}l(),h();function g(){d||p||i===a||(m((i-a+3)%3==1?1:-1,!0,i),h())}u.onclick=g,u.onpointerdown=e=>{e.isPrimary&&(f=e.clientX,p=!1,clearInterval(o),u.setPointerCapture(e.pointerId))},u.onpointerup=e=>{if(f===null)return;let t=e.clientX-f;f=null,Math.abs(t)>24&&(p=!0,m(t<0?1:-1)),h()},u.onlostpointercapture=u.onpointercancel=()=>{if(f!==null){f=null;h()}},u.onkeydown=e=>{[`ArrowLeft`,`ArrowRight`].includes(e.key)?(e.preventDefault(),p=!1,m(e.key===`ArrowRight`?1:-1),h()):p=!1};var _=document.querySelector(`#power`),v=0;_.onclick=()=>y(+!v);function y(e){v=e,_.setAttribute(`aria-pressed`,String(e>0)),t()?.speed(e),document.querySelector(`output`).value=e?`0`+e:`Off`,document.querySelectorAll(`.steps button`).forEach((t,n)=>t.classList.toggle(`active`,n+1===e)),document.querySelectorAll(`.bars i`).forEach((t,n)=>t.classList.toggle(`on`,n<e))}for(let e=1;e<=5;e++){let t=document.createElement(`button`);t.textContent=e,t.setAttribute(`aria-label`,`Speed `+e),t.onclick=()=>y(e),document.querySelector(`.steps`).append(t)}for(let[e,n]of[`Blade`,`Body`,`Hub`].entries()){let i=document.createElement(`label`);i.textContent=n;let o=document.createElement(`input`);o.type=`color`,o.id=`color`+n,o.value=[r[0],`#242424`,`#151515`][e],o.oninput=()=>{n===`Blade`&&(r[a]=o.value),t()?.color(n,a,o.value)},i.append(o),document.querySelector(`nav`).append(i)}e.addEventListener(`load`,()=>{e.contentWindow.addEventListener(`keydown`,e=>{e.code===`Space`&&(e.preventDefault(),e.stopImmediatePropagation(),e.repeat||y(+!v))},!0),t()?.select(a),y(v)}),document.querySelector(`#home`).onclick=()=>location.reload();var b=[document.querySelector(`#studioView`),document.querySelector(`#sceneView`)];async function x(e,n){b.forEach(e=>e.disabled=!0);try{await window.fanViewerReady;await t().setRoom(e),document.body.classList.toggle(`room`,e),b.forEach((t,n)=>t.setAttribute(`aria-pressed`,String(!!n===e)));let r=e?`scene.html`:`showcase.html`;history[n?`pushState`:`replaceState`](null,``,r),matchMedia(`(prefers-reduced-motion: reduce)`).matches||document.querySelector(`.views`).animate([{opacity:.65},{opacity:1}],{duration:180})}finally{b.forEach(e=>e.disabled=!1)}}b.forEach((e,t)=>e.onclick=()=>{document.body.classList.contains(`room`)!==!!t&&x(!!t,!0)});var S=()=>location.pathname.endsWith(`/scene.html`)||location.search===`?room`;onpopstate=()=>x(S(),!1),S()&&x(!0,!1);