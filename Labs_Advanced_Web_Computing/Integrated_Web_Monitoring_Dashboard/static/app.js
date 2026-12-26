const $ = id => document.getElementById(id);
let lastGood = null, socket = null, source = null, retries = 0, fallbacks = 0, failures = 0, successes = 0;
let ages = [], points = [], evalRows = [], wasm = null, wasmMemory = null, selectedPixels = null;
const MAX_POINTS = 45;

function setConnection(ok, message) { $('connectionDot').style.background = ok ? 'var(--green)' : 'var(--amber)'; $('connectionText').textContent = message; }
function updateReading(data, isFallback = false) {
  if (!data || !data.server_time_ms) return;
  if (!isFallback) { lastGood = data; successes++; }
  const age = Math.max(0, Date.now() - data.server_time_ms);
  if (!isFallback) { ages.push(age); if (ages.length > 100) ages.shift(); }
  points.push(data.load); if (points.length > MAX_POINTS) points.shift();
  $('temperature').textContent = Number.isFinite(data.temperature) ? data.temperature.toFixed(1) : 'N/A';
  $('load').textContent = data.load.toFixed(1);
  $('memory').textContent = data.memory.toFixed(1);
  $('latency').textContent = age.toFixed(0) + (isFallback ? ' *' : '');
  $('lastUpdate').textContent = new Date(data.server_time_ms).toLocaleTimeString();
  $('updates').textContent = data.update_id;
  $('successes').textContent = successes;
  $('avgLatency').textContent = (ages.length ? (ages.reduce((a,b)=>a+b,0)/ages.length).toFixed(1) + ' ms' : '—');
  drawChart(); updateHeap();
}
function drawChart() {
  const c=$('chart'), ctx=c.getContext('2d'), w=c.width, h=c.height; ctx.clearRect(0,0,w,h);
  ctx.strokeStyle='#26334c';ctx.lineWidth=1; for(let i=1;i<4;i++){let y=i*h/4;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
  if(points.length<2)return; const max=100,min=0;ctx.strokeStyle='#65a7ff';ctx.lineWidth=3;ctx.beginPath();
  points.forEach((v,i)=>{const x=i*w/(MAX_POINTS-1),y=h-(v-min)/(max-min)*h;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();
}
function updateHeap(){const m=performance.memory;$('heap').textContent=m? (m.usedJSHeapSize/1048576).toFixed(1)+' MB':'Not available';}
function showFallback(message){$('fallbackBox').textContent=message;$('fallbacks').textContent=fallbacks;$('failures').textContent=failures;$('retries').textContent=retries;}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function safePoll(){for(let attempt=0;attempt<4;attempt++){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),1800);try{const r=await fetch('/api/poll',{cache:'no-store',signal:controller.signal});if(!r.ok)throw new Error('HTTP '+r.status);const d=await r.json();clearTimeout(timer);updateReading(d);return;}catch(e){clearTimeout(timer);failures++;if(attempt<3){retries++;$('retries').textContent=retries;await wait(250*(attempt+1));}}}if(lastGood){fallbacks++;showFallback('Server unavailable. Showing the last saved reading.');updateReading(lastGood, true);}else showFallback('Server unavailable. No saved reading yet.');$('failures').textContent=failures;}
let pollTimer=null;
function stopTransport(){if(pollTimer)clearInterval(pollTimer);pollTimer=null;if(source){source.close();source=null;}if(socket){socket.onclose=null;socket.close();socket=null;}}
function connect(){stopTransport();const mode=$('transport').value;$('transportTag').textContent=mode.toUpperCase();setConnection(false,'Connecting…');
 if(mode==='rest'){safePoll();pollTimer=setInterval(safePoll,1200);setConnection(true,'REST polling active');}
 if(mode==='sse'){source=new EventSource('/events');source.onopen=()=>setConnection(true,'SSE connected');source.onmessage=e=>{try{updateReading(JSON.parse(e.data));}catch{}};source.addEventListener('outage',()=>{failures++;$('failures').textContent=failures;setConnection(false,'SSE waiting for recovery');if(lastGood){fallbacks++;showFallback('SSE unavailable. Keeping the last reading.');}});source.onerror=()=>setConnection(false,'SSE reconnecting…');}
 if(mode==='ws'){const proto=location.protocol==='https:'?'wss':'ws';socket=new WebSocket(`${proto}://${location.host}/ws`);socket.onopen=()=>setConnection(true,'WebSocket connected');socket.onmessage=e=>{const d=JSON.parse(e.data);if(d.type==='update')updateReading(d);else if(d.type==='outage'){failures++;$('failures').textContent=failures;setConnection(false,'Server outage');if(lastGood){fallbacks++;showFallback('WebSocket unavailable. Keeping the last reading.');}}};socket.onclose=()=>{setConnection(false,'WebSocket reconnecting…');setTimeout(()=>{if($('transport').value==='ws')connect();},1500)};socket.onerror=()=>setConnection(false,'WebSocket connection error');}
}
async function setFailure(enabled){await fetch('/api/failure',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({enabled})});$('failureBtn').textContent=enabled?'Restore server':'Simulate server failure';if(!enabled){showFallback('Server restored.');connect();}else{showFallback('Failure simulated. Last reading retained.');if($('transport').value==='rest')safePoll();}}
$('failureBtn').addEventListener('click',async()=>{const enabled=$('failureBtn').textContent==='Simulate server failure';try{await setFailure(enabled);}catch(e){showFallback('Could not change failure mode: '+e.message)}});
$('transport').addEventListener('change',connect);$('reconnect').addEventListener('click',async()=>{await loadAsset();connect();});

async function loadAsset(){const useCdn=$('assetSource').value==='cdn';const url=useCdn?'https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js':'/assets/lodash.min.js';try{if(window._)delete window._;await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.onload=resolve;s.onerror=()=>reject(new Error('Asset failed to load'));document.head.appendChild(s)});$('assetLoaded').textContent=useCdn?'jsDelivr CDN':'Local origin';$('assetLoaded').style.color='var(--green)';if(window._){$('lastUpdate').title='Lodash check: '+_.random(1,9999)}}catch(e){$('assetLoaded').textContent='Load failed';$('assetLoaded').style.color='var(--amber)';showFallback('Asset source failed: '+e.message)}}
$('assetSource').addEventListener('change',loadAsset);

async function loadWasm(){const r=await fetch('/assets/grayscale.wasm');if(!r.ok)throw new Error('WASM module could not be loaded');const result=await WebAssembly.instantiate(await r.arrayBuffer());wasm=result.instance;wasmMemory=wasm.exports.memory;if(!wasmMemory||!wasm.exports.grayscale)throw new Error('Unexpected WASM exports');$('imageStatus').textContent='WebAssembly ready.';}
$('imageFile').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const img=new Image();img.onload=()=>{const c=$('originalCanvas'),ctx=c.getContext('2d');const scale=Math.min(1,900/img.width,900/img.height);c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);ctx.drawImage(img,0,0,c.width,c.height);selectedPixels=ctx.getImageData(0,0,c.width,c.height);$('imageStatus').textContent=`Image loaded: ${c.width} × ${c.height}`;URL.revokeObjectURL(img.src)};img.src=URL.createObjectURL(f)});
function outputImage(pixels,start,label){const out=new ImageData(pixels,$('originalCanvas').width,$('originalCanvas').height);$('outputCanvas').width=out.width;$('outputCanvas').height=out.height;$('outputCanvas').getContext('2d').putImageData(out,0,0);const ms=performance.now()-start;$('imageTime').textContent=ms.toFixed(3)+' ms';$('imageStatus').textContent=label+' completed in '+ms.toFixed(3)+' ms';evalRows.push({time:new Date().toISOString(),metric:'image_'+label.toLowerCase(),value_ms:ms});}
function grayscaleJS(src){const p=new Uint8ClampedArray(src);for(let i=0;i<p.length;i+=4){const g=Math.round((p[i]*299+p[i+1]*587+p[i+2]*114)/1000);p[i]=p[i+1]=p[i+2]=g;}return p;}
$('jsProcess').addEventListener('click',()=>{if(!selectedPixels)return $('imageStatus').textContent='Choose an image.';const t=performance.now(),p=grayscaleJS(selectedPixels.data);outputImage(p,t,'JavaScript')});
$('wasmProcess').addEventListener('click',()=>{if(!selectedPixels)return $('imageStatus').textContent='Choose an image.';if(!wasm)return $('imageStatus').textContent='WebAssembly is loading.';const t=performance.now(),ptr=1024,bytes=selectedPixels.data.length;if(ptr+bytes>wasmMemory.buffer.byteLength)return $('imageStatus').textContent='Image is too large for current WASM memory.';new Uint8Array(wasmMemory.buffer).set(selectedPixels.data,ptr);wasm.exports.grayscale(ptr,bytes/4);const p=new Uint8ClampedArray(wasmMemory.buffer,ptr,bytes).slice();outputImage(p,t,'WebAssembly')});
$('downloadEval').addEventListener('click',()=>{const rows=[{time:new Date().toISOString(),metric:'average_receive_age_ms',value:ages.length?ages.reduce((a,b)=>a+b,0)/ages.length:0},{time:new Date().toISOString(),metric:'retries',value:retries},{time:new Date().toISOString(),metric:'fallbacks',value:fallbacks},{time:new Date().toISOString(),metric:'failures',value:failures},{time:new Date().toISOString(),metric:'successful_updates',value:successes},...evalRows];const csv='time,metric,value\n'+rows.map(r=>`${r.time},${r.metric},${r.value}`).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='integration_session_evaluation.csv';a.click();URL.revokeObjectURL(a.href)});
loadAsset();loadWasm().catch(e=>$('imageStatus').textContent=e.message);connect();
