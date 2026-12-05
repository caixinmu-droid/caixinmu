const overlay = document.querySelector('#loading');
const label = overlay.querySelector('span');
const bar = overlay.querySelector('progress');
const retry = overlay.querySelector('button');
const entries = Object.entries(window.fanAssetSizes);
const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
const blobs = new Map();
const milestones = new Set();
let received = 0;
let stopped = false;
let lastText = '';
const abort = new AbortController();

function update(stage) {
  if (stopped) return;
  const percent = Math.min(99, Math.floor(80 * received / total + 4 * milestones.size));
  bar.value = percent;
  const text = (stage || (received < total ? 'Loading resources' : 'Preparing product')) + ' ' + percent + '%';
  if (text !== lastText) label.textContent = lastText = text;
}
function fail(error) {
  window.dispatchEvent(new CustomEvent('fan-load-error',{detail:error?.name || 'ResourceError'}));
  if (stopped) return;
  stopped = true;
  abort.abort();
  label.textContent = 'Loading failed. ';
  retry.hidden = false;
  retry.onclick = () => parent.location.reload();
  console.error('Fan startup failed', error);
}
async function download(path, size) {
  const response = await fetch(path, {signal: abort.signal, priority: path.startsWith('materials/') ? 'auto' : 'high'});
  if (!response.ok) throw Error(path + ' HTTP ' + response.status);
  const reader = response.body.getReader();
  const chunks = [];
  let bytes = 0;
  for (;;) {
    const {value, done} = await reader.read();
    if (done) break;
    chunks.push(value);
    bytes += value.byteLength;
    received += value.byteLength;
    update();
  }
  if (bytes !== size) throw Error('Unexpected resource size: ' + path);
  if(path==='Fan_under5.glb')performance.mark('fan-download-end');
  return new Blob(chunks, {type: response.headers.get('Content-Type') || ''});
}
let cursor = 0;
const jobs = entries.map(([path,size]) => {
  let resolve, reject;
  const promise = new Promise((yes,no) => { resolve=yes; reject=no });
  promise.catch(fail);
  blobs.set(path,promise);
  return async () => { try {resolve(await download(path,size))} catch(error){reject(error)} };
});
async function worker() {
  while (!stopped && cursor < jobs.length) await jobs[cursor++]();
}
window.fanStartup = {
  blob(path) {return blobs.get(path.replace(/^\.\//,''))},
  mark(name) {if(name==='Model decoded')performance.mark('fan-decode-end');milestones.add(name);update(name)},
  finish() {
    if (stopped || received !== total || milestones.size !== 4) throw Error('Incomplete product frame');
    bar.value = 100;
    label.textContent = 'Ready 100%';
    stopped = true;
    document.documentElement.dataset.ready = '1';
    overlay.remove();
    blobs.clear();
    if(parent!==window) parent.dispatchEvent(new Event('fan-ready'));
  }, fail
};
update();
for(let lane=0;lane<6;lane++) worker();
import('./assets/viewer-CwMRNz4S.js?rev=startup-2').catch(fail);
