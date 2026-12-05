(() => {
 const script=document.currentScript, project=script.dataset.project, product=script.dataset.product;
 if (!script.dataset.endpoint) return;
 const endpoint=new URL(script.dataset.endpoint,location.href);
 const local=['localhost','127.0.0.1'].includes(location.hostname);
 let started=false;
 function start(){
  if(started || navigator.globalPrivacyControl || navigator.doNotTrack==='1' || localStorage.getItem('metrics-opt-out')==='1')return;
  started=true;
  const id=()=>crypto.randomUUID(), time=()=>Math.floor(Date.now()/1000),key='metrics:'+project;
  let visitor=localStorage.getItem(key);if(!visitor)localStorage.setItem(key,visitor=id());
  let visit=JSON.parse(sessionStorage.getItem(key)||'null');
  if(!visit || time()-visit.last>1800)visit={s:id(),last:time()};
  const page=id(),qs=new URLSearchParams(location.search),ua=navigator.userAgent;
  const utm=Object.fromEntries(['source','medium','campaign','term','content'].map(k=>[k,qs.get('utm_'+k)||'']));
  const device=/iPad|Tablet/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)?'Tablet':/Mobile|Android|iPhone/i.test(ua)?'Mobile':'Desktop';
  const browser=/Edg/.test(ua)?'Edge':/Firefox|FxiOS/.test(ua)?'Firefox':/Chrome|CriOS/.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':'Other';
  const os=/iPhone|iPad/.test(ua)?'iOS':/Android/.test(ua)?'Android':/Windows/.test(ua)?'Windows':/Mac/.test(ua)?'macOS':'Other';
  let scene=location.search.includes('room')?'room':'studio',color='',material='',queue=[],busy=false,failures=0;
  const base={product,v:visitor,page,utm,ref:document.referrer?new URL(document.referrer).origin:'',device,browser,os,screen:screen.width<600?'small':screen.width<1100?'medium':'large'};
  function record(kind,val='',ms=0){
   if(localStorage.getItem('metrics-opt-out')==='1'){queue=[];return}
   if(time()-visit.last>1800)visit.s=id();visit.last=time();sessionStorage.setItem(key,JSON.stringify(visit));
   if(queue.length<180)queue.push({...base,s:visit.s,id:id(),ts:time(),kind,val,ms,scene,color,material});
  }
  async function flush(exit=false){
   if(busy||!queue.length)return;
   if(localStorage.getItem('metrics-opt-out')==='1'){queue=[];return}
   const batch=queue.slice(0,40),body=JSON.stringify({events:batch});
   if(exit && navigator.sendBeacon(endpoint,new Blob([body],{type:'text/plain'}))){queue.splice(0,batch.length);return}
   busy=true;
   try{const res=await fetch(endpoint,{method:'POST',body,credentials:'omit',signal:AbortSignal.timeout(6000)});if(!res.ok)throw Error();queue.splice(0,batch.length);failures=0}
   catch{if(++failures>=3){queue.splice(0,batch.length);failures=0}}finally{busy=false}
  }
  record('view',scene);let tick=document.hidden?null:performance.now();
  function active(){if(tick!==null){record('active','',performance.now()-tick);tick=performance.now()}}
  document.addEventListener('visibilitychange',()=>{if(document.hidden){active();tick=null;flush(true)}else tick=performance.now()});
  setInterval(()=>{active();flush()},15000);
  addEventListener('pagehide',()=>{active();record('exit',ready?'ready':'loading');flush(true)});
  let ready=false;
  const iframe=document.querySelector('iframe');
  function bind(){
   if(ready)return;ready=true;
   const w=iframe.contentWindow,canvas=w.document.querySelector('canvas'),api=w.fanControls;
   record('ready','first_frame',performance.now());
   const wrap=(key,fn)=>{const original=api[key];api[key]=function(...args){const result=original.apply(this,args);try{fn(...args)}catch{}return result}};
   let selected=0;wrap('select',index=>{if(index===selected)return;active();selected=index;material=['Plastic017A','Plastic017A','Metal033'][index];record('style',['shanye1','shanye2','sy1'][index])});
   let previousLevel=0,running=false;wrap('speed',level=>{if(level===previousLevel)return;previousLevel=level;if(!!level!==running){running=!!level;record('power',running?'on':'off')}record('speed',String(level))});
   const timers={};function settle(key,fn){clearTimeout(timers[key]);timers[key]=setTimeout(fn,350)}
   wrap('color',(part,index,value)=>settle('color',()=>{active();color=value;record('color',value)}));
   for(const el of document.querySelectorAll('.lift input,.tilt input'))el.addEventListener('change',()=>record(el.closest('.lift')?'height':'tilt',el.value));
   new MutationObserver(()=>{const next=document.body.classList.contains('room')?'room':'studio';if(scene!==next){active();scene=next;record('scene',scene)}}).observe(document.body,{attributes:true,attributeFilter:['class']});
   let points=new Map(),start,dist,zoom;
   canvas.addEventListener('pointerdown',e=>{points.set(e.pointerId,[e.clientX,e.clientY]);if(points.size===1){start=[e.clientX,e.clientY,performance.now()];zoom=null}if(points.size===2)dist=distance()});
   function distance(){const [a,b]=points.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
   canvas.addEventListener('pointermove',e=>{if(points.has(e.pointerId)){points.set(e.pointerId,[e.clientX,e.clientY]);if(points.size===2 && Math.abs(distance()-dist)>3)zoom=distance()>dist?'zoom_in':'zoom_out'}});
   canvas.addEventListener('pointerup',e=>{points.delete(e.pointerId);if(!points.size&&start){if(zoom||Math.hypot(e.clientX-start[0],e.clientY-start[1])>4)record(zoom||'rotate','',performance.now()-start[2]);start=null}});
   canvas.addEventListener('pointercancel',()=>{points.clear();start=null});
   canvas.addEventListener('wheel',e=>settle('zoom',()=>record(e.deltaY<0?'zoom_in':'zoom_out')),{passive:true});
   canvas.addEventListener('webglcontextlost',()=>record('load_error','webglcontextlost'));
   document.querySelector('#home').addEventListener('click',()=>record('reset'));
   document.querySelector('#menuToggle').addEventListener('click',()=>record('menu'));
   for(const r of w.performance.getEntriesByType('resource')){
    const path=new URL(r.name).pathname;
    const metric=/\.glb$/i.test(path)?'glb_download':/\.hdr$/i.test(path)?'hdr_download':path.includes('/materials/')?'texture_download':null;
    if(metric)record('performance',metric,r.duration);
   }
   const marks=k=>w.performance.getEntriesByName(k)[0]?.startTime;
   if(marks('fan-decode-end')>=marks('fan-download-end'))record('performance','glb_parse_decode',marks('fan-decode-end')-marks('fan-download-end'));
   const nav=performance.getEntriesByType('navigation')[0];if(nav?.loadEventEnd)record('performance','page_load',nav.loadEventEnd);
   if(!document.hidden){let start=performance.now(),frames=0;const sample=()=>{if(document.hidden)return;frames++;const dt=performance.now()-start;if(dt>=1000)record('performance','fps',1000*frames/dt);else requestAnimationFrame(sample)};requestAnimationFrame(sample)}
   flush();
  }
  function watchErrors(){const w=iframe?.contentWindow;if(w)w.addEventListener('fan-load-error',e=>{record('load_error',e.detail);flush()},{once:true})}
  iframe?.addEventListener('load',watchErrors);watchErrors();
  if(iframe?.contentDocument?.documentElement?.dataset.ready)bind();else addEventListener('fan-ready',bind,{once:true});
  if(typeof PerformanceObserver==='function')for(const type of ['paint','largest-contentful-paint'])try{
   new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.name==='first-contentful-paint'||type==='largest-contentful-paint')setTimeoutMetric(e.name||'LCP',e.startTime)}).observe({type,buffered:true})
  }catch{}
  const metrics={};function setTimeoutMetric(k,v){clearTimeout(metrics[k]);metrics[k]=setTimeout(()=>record('performance',k,v),1000)}
 }
 if(localStorage.getItem('metrics-consent')==='yes'||(local&&location.port==='5231'&&new URLSearchParams(location.search).get('analytics')==='test'))start();
 addEventListener('metrics-consent',e=>{if(e.detail===true){localStorage.removeItem('metrics-opt-out');localStorage.setItem('metrics-consent','yes');start()}else{localStorage.removeItem('metrics-consent');localStorage.setItem('metrics-opt-out','1')}});
})();

