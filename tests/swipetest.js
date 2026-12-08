// V2.18.1-r8: swipe down closes a sheet (real Chromium, real touch events, outer 412 px + inner 780 px); no reload
const {chromium}=require('playwright'),path=require('path');
const FILE='file://'+path.resolve(process.argv[2]);let pass=0,fail=0;const ok=(c,m)=>{(c?pass++:fail++);console.log((c?'  PASS  ':'  FAIL  ')+m);};
(async()=>{const b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{});
for(const w of [412,780]){
 const ctx=await b.newContext({viewport:{width:w,height:860},hasTouch:true,isMobile:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(FILE);await p.waitForTimeout(1200);await p.evaluate(()=>window.__mark=1);
 const cdp=await ctx.newCDPSession(p);
 const drag=async(x,y0,y1,steps,ms)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:y0}]});
  for(let i=1;i<=steps;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y0+(y1-y0)*i/steps}]});await p.waitForTimeout(ms);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(400);};
 const open=async(long)=>{await p.evaluate(l=>openSheet('<h3>Test</h3>'+(l?'<p>row</p>'.repeat(120):'<p>short</p>')),long);await p.waitForTimeout(350);};
 const isOpen=()=>p.evaluate(()=>document.getElementById('sheet').classList.contains('open'));
 const grab=async()=>{const r=await p.evaluate(()=>{const g=document.querySelector('#sbox .sgrab').getBoundingClientRect();return{x:g.x+g.width/2,y:g.y+g.height/2};});return r;};
 await open(false);let g=await grab();await drag(g.x,g.y,g.y+300,15,16);ok(!(await isOpen()),w+': handle drag 300px closes');
 await open(false);g=await grab();await drag(g.x,g.y,g.y+40,4,30);ok(await isOpen(),w+': short drag 40px stays open');
 ok(await p.evaluate(()=>document.getElementById('sbox').style.transform===''),w+': springs back (no transform left)');
 await p.evaluate(()=>closeSheet());await p.waitForTimeout(300);
 await open(false);g=await grab();await drag(g.x,g.y,g.y+90,3,10);ok(!(await isOpen()),w+': quick flick closes');
 await open(true);const sc=await p.evaluate(()=>{const sh=document.getElementById('sheet'),sb=document.getElementById('sbox');return sb.scrollHeight>sb.clientHeight?'sbox':'sheet';});
 const mid=await p.evaluate(()=>{const r=document.getElementById('sbox').getBoundingClientRect();return{x:r.x+r.width/2,y:Math.min(r.bottom,innerHeight)*0.7};});
 await drag(mid.x,mid.y,mid.y-300,10,16);const st=await p.evaluate(s=>document.getElementById(s).scrollTop,sc);ok(st>50&&await isOpen(),w+': long sheet scrolls up normally ('+sc+' scrollTop '+st+')');
 await drag(mid.x,mid.y-200,mid.y+100,10,16);ok(await isOpen(),w+': pulling down in a scrolled sheet scrolls, does not close');
 await p.evaluate(s=>document.getElementById(s).scrollTop=0,sc);await p.waitForTimeout(100);
 await drag(mid.x,mid.y-250,mid.y+150,12,16);ok(!(await isOpen()),w+': pull down on body at top closes');
 ok(await p.evaluate(()=>window.__mark===1),w+': no reload/navigation');
 ok(errs.length===0,w+': no page errors '+errs.join('|'));
 await ctx.close();}
await b.close();console.log(`PASS ${pass}   FAIL ${fail}`);process.exit(fail?1:0);})();
