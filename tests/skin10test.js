// Skin 10 "Ultimate" (sandbox V2.18.1-r1): the redesign layer on top of the unchanged solver.
// Checks: Ultimate is seeded once as the in-use layout; the big answer equals the solver's own numbers (mil and
// clicks, wind side); the range keypad and the range tape set the session distance through the same path as Home;
// the clock-face wind sheet sets speed and direction; the lane draws one streak direction per wind; the Reticle
// page puts the hold mark on target placement (hold right → dot left of centre); More hides the engineering pages
// until Advanced mode; Settings splits Basic / Advanced; the first-run wizard makes a scope + rifle and lands in
// the pickers; a missing BC can be typed in the ammo picker; user text never becomes HTML; restart keeps it all.
// Usage: node skin10test.js <app.html>   (needs jsdom; see README.md)
const {JSDOM}=require('jsdom'),fs=require('fs');
const FILE=process.argv[2];
const SK='sen_sandbox_v1';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;
const chk=(n,ok,extra)=>{console.log((ok?'  PASS  ':'  FAIL  ')+n+(extra!=null&&extra!==''?'   '+extra:''));ok?pass++:fail++;};
async function open(ls,W=412,H=915){
  const dom=new JSDOM(fs.readFileSync(FILE,'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/?numfmt=point',
    beforeParse(w){Object.defineProperty(w,'innerWidth',{configurable:true,value:W});Object.defineProperty(w,'innerHeight',{configurable:true,value:H});
      w.matchMedia=q=>({matches:/coarse/.test(q),addEventListener(){},removeEventListener(){}});
      w.alert=()=>{};w.confirm=()=>true;w.scrollTo=()=>{};if(ls)w.localStorage.setItem(SK,ls);
      w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:10}):()=>{}});}});
  const w=dom.window;w.errs=[];w.addEventListener('error',e=>w.errs.push(e.message));await wait(700);return w;
}
(async()=>{
console.log('=== SKIN 10 TEST: '+FILE+' ===');
let w=await open();
const $=id=>w.document.getElementById(id),J=e=>JSON.parse(w.eval('JSON.stringify('+e+')')),T=id=>($(id)||{}).textContent||'';
const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const btn=(root,re)=>[...(typeof root==='string'?$(root):root).querySelectorAll('button')].find(b=>re.test(b.textContent));

// 1. Ultimate layout
chk('Ultimate seeded first and in use (once)',J("APP.layouts.filter(l=>l.tpl==='ultimate').length")===1&&J('activeLayout().name')==='Ultimate'&&J('APP.layouts[0].tpl')==='ultimate');
const vis=[...$('page-home').children].filter(e=>e.id&&!e.classList.contains('mod-off')&&!['home-layout-bar','home-setup'].includes(e.id)).map(e=>e.id).join();
chk('Shoot shows summary · answer · range · wind · lane · devices',vis==='home-summary,home-hero,home-range,home-windchip,home-windview,home-devices',vis);
chk('no rifle yet: the answer says what to choose',/Choose a rifle|Select rifle/.test(T('home-hero')),T('home-hero'));

// 2. The answer is the solver's answer
w.eval(`Bus.setRifle(DB.rifles.find(x=>/\\.25/.test(x.name)).id);Bus.setProj(DB.projectiles.find(p=>/^Altaros ATP Queen/.test(p.name)).id);Bus.setWx('cur',DB.weathers[0].id);Bus.setWx('zero',DB.weathers[0].id);S.dist_m=85;Bus.setWind(3,90,'manual');Bus.notify();gotoPage('home')`);await wait(60);
const sol=J('{e:uLast.sol.mrElev,w:uLast.sol.mrWind,ce:uLast.sol.clElev}');
const big=[...$('home-hero').querySelectorAll('.u-big')].map(e=>e.textContent);
chk('elevation = solver mrElev (1 dp)',big[0]===(+Math.abs(sol.e).toFixed(1)).toFixed(1),big[0]+' vs '+sol.e);
chk('wind from 3 o\'clock → hold/dial R, = solver mrWind',sol.w>0&&big[1]==='R'+Math.abs(sol.w).toFixed(1),big[1]+' vs '+sol.w);
chk('clicks under the answer = solver clicks',T('home-hero').includes(Math.abs(Math.round(sol.ce))+' clk'));
w.eval(`Bus.setWind(3,270,'manual');Bus.notify()`);await wait(30);
chk('wind from 9 o\'clock → L',/^L/.test($('home-hero').querySelectorAll('.u-big')[1].textContent));

// 3. Range: keypad + tape
w.eval('uRangePad()');await wait(10);
['⌫','⌫','1','2','0'].forEach(k=>{});   // fresh entry replaces the shown value
for(const k of ['1','2','0'])click(btn('sbox',new RegExp('^'+k+'$')));
chk('keypad: typing replaces the old value',$('sh-num').value==='120',$('sh-num').value);
click(btn('sbox',/^\+50$/));click(btn('sbox',/^Set$/));await wait(30);
chk('Set → session distance 170 m, sheet closed',w.eval('S.dist_m')===170&&!$('sheet').classList.contains('open'),w.eval('S.dist_m'));
chk('…remembered as a recent range',J('APP.uRecent')[0]===170);
w.eval('uRangePad()');click(btn('sbox',/^yd$/));chk('keypad yd: value converted',$('sh-num').value===String(Math.round(170/0.9144)),$('sh-num').value);
w.eval("setUnit('range','m');closeSheet()");
w.eval('uRangePad()');$('sh-num').value='5000';click(btn('sbox',/^Set$/));await wait(20);
chk('keypad clamps at the solver limit (3500 m)',w.eval('S.dist_m')===3500,w.eval('S.dist_m'));
w.eval('homeInput("dist",100);Bus.notify()');await wait(20);
const tape=$('u-tape'),pe=(t,x)=>tape.dispatchEvent(new w.PointerEvent(t,{bubbles:true,clientX:x,pointerId:1}));
pe('pointerdown',200);pe('pointermove',150);pe('pointerup',150);await wait(40);
chk('tape: drag left 50 px → +5 steps (100 → 125 m)',w.eval('S.dist_m')===125,w.eval('S.dist_m'));

// 4. Wind sheet (clock)
click($('home-windchip'));await wait(10);
click(btn('sbox',/^2$/));click(btn('sbox',/^\+$/));click(btn('sbox',/^\+$/));
chk('clock note: 2 o\'clock = 87 % cross from the right + headwind',/87 % crosswind from the right, 50 % headwind/.test(T('sbox')),T('sbox').slice(-80));
click(btn('sbox',/^Done$/));await wait(30);
chk('Done → wind 4 m/s from 60°, manual',J('[S.wind.speed,S.wind.dir,S.wind.source]').join()==='4,60,manual',J('[S.wind.speed,S.wind.dir,S.wind.source]').join());
chk('wind button reads "from 2:00"',/from 2:00/.test(T('home-windchip')),T('home-windchip'));
const st=[...$('home-windview').querySelectorAll('line.u-wl')];
chk('lane: streaks drawn, all one direction for one wind',st.length>5&&new Set(st.map(l=>l.getAttribute('style').split(';').slice(0,2).join())).size===1,st.length);

// 5. Reticle page — target placement
w.eval(`Bus.setWind(4,90,'manual');Bus.notify();gotoPage('reticle')`);await wait(30);
chk('Reticle page: dial + hold wind is the default, two steps',/Dial/.test(T('ret-body'))&&$('ret-body').querySelectorAll('.u-step').length===2);
chk('…hold right → "mark left of centre"',/mark left of centre/.test(T('ret-body')),T('ret-body').slice(-120));
click(btn('ret-body',/^Hold all$/));chk('Hold all: turret stays at zero',/Turret stays at zero/.test(T('ret-body')));
click(btn('ret-body',/^Dial all$/));chk('Dial all: dial both, aim dead centre',/Aim dead centre/.test(T('ret-body')));

// 6. More / Advanced mode / Settings split
w.eval('openMore()');const items=()=>[...w.document.querySelectorAll('#sbox .navsheet button')].map(b=>b.dataset.page);
chk('More: Bench, Formulas, Layouts hidden by default',!['bench','formulas','layouts'].some(k=>items().includes(k)));
click(w.document.querySelector('#sbox .u-tog'));
chk('Advanced mode on → listed, and remembered',['bench','formulas','layouts'].every(k=>items().includes(k))&&w.eval('APP.advMode')===true);
w.eval('closeSheet();gotoPage("settings")');await wait(10);
const shown=()=>[...w.document.querySelectorAll('#settings-body > .panel:not(.u-hide) h2')].map(h=>h.textContent.trim().split(/\s/)[0]);
chk('Settings Basic: Display, Units, Field, Data storage only',shown().every(t=>/^(Display|Units|Field|Data)/.test(t))&&shown().length>=3,shown().join());
click(btn('u-set-seg',/Advanced/));chk('Settings Advanced: the rest (Calculation, Colours …)',shown().some(t=>/Calculation/.test(t))&&shown().some(t=>/Colours/.test(t))&&!shown().some(t=>/^Units/.test(t)),shown().join());

// 7. First-run wizard
const nR=J('DB.rifles.length'),nS=J('DB.scopes.length');
w.eval('uWizOpen()');chk('wizard opens on step 1',!$('u-wiz').hidden&&/Step 1 of 3/.test(T('u-wiz')));
click(btn('u-wiz',/^\.308$/));
chk('.308 → firearm defaults (MV 800 m/s, zero 100 m)',w.eval('uWiz.mv')===800&&w.eval('uWiz.zero')===100);
click(btn('u-wiz',/^⅛ MOA$/));click(btn('u-wiz',/Next · Ammo/));await wait(20);
const r=J('getRifle()');
chk('…rifle made and in use: .308, 800 m/s, ⅛ MOA scope, twist noted as assumed',J('DB.rifles.length')===nR+1&&r.cal==='.308'&&r.mv===800&&/assumed/.test(r.notes)&&J('rifleScope(getRifle()).click')===0.125&&J('rifleScope(getRifle()).adjUnit')==='moa',JSON.stringify([r.cal,r.mv,r.notes,J('rifleScope(getRifle())')]));
chk('…a scope was added only if none matched',J('DB.scopes.length')<=nS+1);
chk('step 2: ammo for .308',/Step 2 of 3/.test(T('u-wiz'))&&/Your ammo/.test(T('u-wiz')));
click(btn('u-wiz',/Add and use it/));await wait(20);
chk('…own ammo added (maker BC, not trued) and in use',/My \.308/.test(J('getProj().name'))&&J('getProj().bcg7')===0.3&&/not trued/.test(J('getProj().notes')));
click(btn('u-wiz',/Next · Weather/));chk('step 3: weather',/Weather now/.test(T('u-wiz')));
click(btn('u-wiz',/Done — shoot/));await wait(30);
chk('Done → wizard closed, Shoot page, answer shown',$('u-wiz').hidden&&w.eval('curPage()')==='home'&&$('home-hero').querySelectorAll('.u-big').length===2);
w.eval(`homeInput('dist',2000);Bus.notify()`);await wait(40);
chk('.308 at 2000 m solves (firearm range)',J('uLast.sol!=null')&&J('uLast.sol.mrElev')>10,J('uLast.sol&&uLast.sol.mrElev'));

// 8. A missing BC is typed in the ammo picker
w.eval(`DB.projectiles.push({id:'nobc',name:'<img src=x id=pwn2>',cal:'.308',type:'slug',mfg:'',diam:7.82,mass:175,oal:0,bcg7:0,bcg1:0,c:0,ff:0,notes:'BC PENDING'});pickSheet('proj');sheetPick('proj','nobc')`);await wait(20);
chk('no-BC pick keeps the picker open with a BC row',$('sheet').classList.contains('open')&&!!w.document.querySelector('#sbox .u-bc'));
chk('…its name is text, never HTML',!$('pwn2'));
const bi=w.document.querySelector('#sbox .u-bc input');bi.value='0,243';click(w.document.querySelector('#sbox .u-bc .u-use'));await wait(30);
chk('typed "0,243" → G7 0.243 saved, solving again',J("DB.projectiles.find(p=>p.id==='nobc').bcg7")===0.243&&J('uLast.sol!=null'));
w.eval(`getRifle().name='<img src=x id=pwn3>';gotoPage('gear')`);await wait(10);
chk('Gear: names are text, never HTML',!$('pwn3')&&/<img/.test(T('gear-body')));

// 9. Restart
w.eval('saveDB()');await wait(60);const w2=await open(w.localStorage.getItem(SK));
chk('restart: Ultimate still in use, not seeded twice, Advanced mode and recent ranges kept',J.call(null,'0')===0&&JSON.parse(w2.eval("JSON.stringify([APP.layouts.filter(l=>l.tpl==='ultimate').length,activeLayout().tpl,APP.advMode,APP.uRecent.length>0])"))+''==='1,ultimate,true,true',w2.eval("JSON.stringify([APP.layouts.filter(l=>l.tpl==='ultimate').length,activeLayout().tpl,APP.advMode])"));
chk('no errors',w.errs.length===0&&w2.errs.length===0,w.errs.concat(w2.errs).slice(0,3).join(' / '));
console.log(`PASS ${pass}   FAIL ${fail}`);process.exit(fail?1:0);
})().catch(e=>{console.log('TEST CRASH: '+e.stack);process.exit(1);});
