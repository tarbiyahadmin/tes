import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const browser = spawn(edge, ["--no-sandbox","--disable-crash-reporter","--disable-breakpad","--headless=new","--no-first-run","--no-default-browser-check","--disable-gpu","--disable-extensions","--disable-background-networking","--remote-debugging-pipe","--user-data-dir="+path.resolve(".tmp/browser-"+process.pid),"about:blank"], {stdio:["ignore","ignore","pipe","pipe","pipe"],windowsHide:true});
let id=0, buffer="";
const pending=new Map(), listeners=new Set();
browser.stdio[4].on("data",chunk=>{buffer+=chunk;let at;while((at=buffer.indexOf("\0"))!==-1){const msg=JSON.parse(buffer.slice(0,at));buffer=buffer.slice(at+1);if(msg.id){const waiter=pending.get(msg.id);if(waiter){pending.delete(msg.id);msg.error?waiter.reject(Error(msg.error.message)):waiter.resolve(msg.result);}} else {for(const handler of listeners)handler(msg);}}});
let err="";
browser.stderr.on("data",chunk=>err=(err+chunk).slice(-2200));
browser.on("exit",code=>{for(const waiter of pending.values())waiter.reject(Error("Browser exit "+code+" "+err));});
function send(method,params={},sessionId){return new Promise((resolve,reject)=>{const tag=++id;pending.set(tag,{resolve,reject});browser.stdio[3].write(JSON.stringify({id:tag,method,params,...(sessionId?{sessionId}:{})})+"\0");});}
const timeout=setTimeout(()=>{console.error("Browser check timed out",err);browser.kill();process.exit(1)},180000);
try {
const info=await send("Browser.getVersion");
console.log(info.product);
const {targetId}=await send("Target.createTarget",{url:"about:blank"});
const {sessionId}=await send("Target.attachToTarget",{targetId,flatten:true});
const c=(method,params)=>send(method,params,sessionId);
const evalPage=async expression=>{const r=await c("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);return r.result.value;};
await c("Page.enable"); await c("Runtime.enable");
const base="http://127.0.0.1:3126";
const failures=[];
listeners.add(msg=>{if(msg.method==="Runtime.exceptionThrown")failures.push(msg.params.exceptionDetails.exception?.description);});
async function go(route,width,height) {
  await c("Emulation.setDeviceMetricsOverride",{width,height,deviceScaleFactor:1,mobile:false});
  const nav=await c("Page.navigate",{url:base+route});
  if(nav.errorText)throw Error("Navigation "+nav.errorText);
  const ready=await evalPage(`new Promise(resolve=>{let n=0;const t=setInterval(()=>{if((document.readyState!=='loading'&&document.querySelector('h1'))||++n>100){clearInterval(t);resolve(document.querySelector('h1')?.textContent||document.body?.innerText)}},60)})`);
  if(!ready)throw Error("No page: "+route);
  await evalPage("document.fonts.ready.then(()=>true)");
  const metrics=await evalPage(`({title:document.querySelector('h1')?.innerText,viewport:innerWidth,width:document.documentElement.scrollWidth,pictures:[...document.querySelectorAll('img')].filter(i=>i.getBoundingClientRect().top<innerHeight&&i.getBoundingClientRect().bottom>0).map(i=>[i.currentSrc.slice(0,70),i.naturalWidth]),fonts:document.fonts.check('16px "Instrument Serif"') && document.fonts.check('16px Barlow')})`);
  console.log(route,width,JSON.stringify(metrics));
  assert.ok(metrics.width<=width,route+" overflow");
}
async function capture(name) { const shot=await c("Page.captureScreenshot",{format:"jpeg",quality:72});fs.writeFileSync(".tmp/"+name+".jpg",Buffer.from(shot.data,"base64")); }
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
for (const concept of ["courtyard","studio","yearbook"]) {
  for(const width of [320,390,820,1440]) {
    await go("/concepts/"+concept,width,880);
    assert.equal(await evalPage("document.querySelector('main').dataset.concept"),concept);
    assert.equal(await evalPage("document.querySelectorAll('.home-section').length"),4);
    await evalPage("document.querySelector('[aria-label=\"Next photograph\"]').click()");
    await wait(180);
    assert.match(await evalPage("document.querySelector('.gallery-legend').innerText"),/02/);
  }
}
assert.deepEqual(failures,[]);
} catch(e){console.error(e);process.exitCode=1;} finally {clearTimeout(timeout);browser.kill();}
