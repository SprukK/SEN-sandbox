// Skin 10 "Ultimate" (sandbox V2.18.1-r1): the redesign layer on top of the unchanged solver.
// r2: + zero "other", ammo without BC (tag "No BC"), 2-step wizard, chips, truing snapshots + "BC confirmed", built-in air (worst case, local average).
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
chk('Shoot shows chips · answer · range · wind · lane · devices',vis==='home-chips,home-hero,home-range,home-windchip,home-windview,home-devices',vis);
chk('no rifle yet: the answer says what to choose, never the old "Trajectory tab"',/Choose a rifle/.test(T('home-hero'))&&!/Trajectory tab/.test(T('home-hero')),T('home-hero'));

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
w.eval('uWizOpen()');chk('wizard opens on step 1',!$('u-wiz').hidden&&/Step 1 of 2/.test(T('u-wiz')));
click(btn('u-wiz',/^\.308$/));
chk('.308 → firearm defaults (MV 800 m/s, zero 100 m)',w.eval('uWiz.mv')===800&&w.eval('uWiz.zero')===100);
click(btn('u-wiz',/^⅛ MOA$/));
{const zi=w.document.querySelector('#u-wiz .u-zin input');zi.value='300';zi.dispatchEvent(new w.Event('change'));}
chk('r2: zero distance "other" field → 300 m',w.eval('uWiz.zero')===300&&w.document.querySelector('#u-wiz .u-zin').classList.contains('on'));
click(btn('u-wiz',/Next · Ammo/));await wait(20);
const r=J('getRifle()');
chk('…rifle made and in use: .308, 800 m/s, zero 300 m, ⅛ MOA scope, twist noted as assumed',J('DB.rifles.length')===nR+1&&r.zero===300&&r.cal==='.308'&&r.mv===800&&/assumed/.test(r.notes)&&J('rifleScope(getRifle()).click')===0.125&&J('rifleScope(getRifle()).adjUnit')==='moa',JSON.stringify([r.cal,r.mv,r.notes,J('rifleScope(getRifle())')]));
chk('…a scope was added only if none matched',J('DB.scopes.length')<=nS+1);
chk('step 2: ammo for .308',/Step 2 of 2/.test(T('u-wiz'))&&/Your ammo/.test(T('u-wiz')));
click(btn('u-wiz',/Add and use it/));await wait(20);
chk('r2: own ammo without a BC is allowed and tagged "No BC"',/My \.308/.test(J('getProj().name'))&&J('getProj().bcg7')===0&&[...w.document.querySelectorAll('#u-wiz .u-badge.need')].some(b=>b.textContent==='No BC'));
{const bi=w.document.querySelector('#u-wiz .u-bcin');bi.value='0,3';}
click(btn('u-wiz',/Add and use it/));await wait(20);
chk('…own ammo with the maker BC "0,3" (not trued) and in use',J('getProj().bcg7')===0.3&&/not trued/.test(J('getProj().notes')));
chk('r2: no weather step — Step 2 of 2 ends with Done',/Step 2 of 2/.test(T('u-wiz'))&&!!btn('u-wiz',/Done — shoot/)&&!/Weather now/.test(T('u-wiz')));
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

// 10. r2: No BC on Shoot, chips, truing snapshot, built-in air
w.eval(`Bus.setProj(DB.projectiles.find(p=>p.bcg7===0&&p.cal==='.308'&&/My/.test(p.name)).id);Bus.notify();gotoPage('home')`);await wait(30);
chk('r2: No BC on Shoot — "No BC — add it to get dope" + Add the BC',/No BC — add it to get dope/.test(T('home-hero'))&&!!btn('home-hero',/Add the BC/),T('home-hero').slice(0,80));
chk('r2: chips Rifle · Ammo · Weather (r7: Air renamed), ammo tagged No BC; session bar hidden on Shoot',$('home-chips').querySelectorAll('.u-sc').length===3&&/Weather/.test(T('home-chips'))&&!/Air/.test(T('home-chips'))&&/No BC/.test(T('home-chips'))&&w.document.documentElement.classList.contains('u-chips-on'));
w.eval(`gotoPage('gear')`);chk('…session bar back on other pages',!w.document.documentElement.classList.contains('u-chips-on'));
w.eval(`Bus.setRifle(DB.rifles.find(x=>/\.25/.test(x.name)).id);const q=DB.projectiles.find(p=>/^Altaros ATP Queen/.test(p.name));Bus.setProj(q.id);Bus.setWx('cur',DB.weathers[0].id);
  APP.chronoStr={shots:[280.1,281.4,279.8,280.6,300],off:[4]};S.dist_m=85;Bus.setWind(2,60,'manual');document.getElementById('home-cant').value='1.5';Bus.notify();`);
const before=J("getProj().bcg7");
// impacts truing through the app's own page: one row at 85 m
w.eval(`gotoPage('truing')`);await wait(20);
const tdOk=w.eval(`(()=>{try{tdLast={pid:getProj().id,drag:'g7',bc:0.121,ds:[50,85],band:0.004,mv:S.mv,rows:[{d:50,a:0,dial:0.4,unit:'mil',off:0},{d:85,a:0,dial:2.1,unit:'mil',off:0}]};tdApply();return true;}catch(e){return e.message}})()`);
const sn=J('getProj().trueSnaps');
chk('r2: confirming a truing stores a snapshot on the projectile',tdOk===true&&Array.isArray(sn)&&sn.length===1&&sn[0].method==='drops'&&sn[0].bc===0.121&&sn[0].bcBefore===before,String(tdOk));
chk('…with the shot string (kept shots only), wind, air, cant, distances, rifle',sn&&sn[0].shots.v.join()==='280.1,281.4,279.8,280.6'&&sn[0].wind.speed===2&&sn[0].wind.dir===60&&sn[0].air.temp!=null&&sn[0].air.pres>0&&sn[0].cant===1.5&&sn[0].dists.join()==='50,85'&&/\.25/.test(sn[0].rifle.name)&&sn[0].rows.length===2);
chk('…and the ammo is tagged "BC confirmed"',/^BC confirmed/.test(w.eval('uBcBadge(getProj()).textContent')));
w.eval(`gotoPage('gear')`);chk('Gear: BC history lists it; tapping opens the session',/BC history/.test(T('gear-body'))&&(()=>{click(btn('gear-body',/BC confirmed G7 0,121|BC confirmed G7 0.121/));return /Truing session/.test(T('sbox'))&&/Shot string/.test(T('sbox'))&&/Cant/.test(T('sbox'));})());
w.eval('closeSheet()');
// velocity truing adds a second snapshot (newest first)
w.eval(`tuLastResult={mode:'single',drag:'g7',bc:0.1255,pid:getProj().id,pts:[{d:23,v:272.4}],mv:280.3,air:{temp:12,pres:965,rh:70,src:'True my BC page (station pressure)'}};tuApply();`);
const sn2=J('getProj().trueSnaps');
chk('r2: a velocity truing adds a second snapshot, newest first',sn2.length===2&&sn2[0].method==='single'&&sn2[0].points[0].v===272.4&&sn2[0].air.pres===965&&sn2[1].method==='drops');
// typing over a confirmed BC ends "confirmed" but keeps the history
w.eval(`(()=>{const p=getProj();openProjForm(p.id);document.getElementById('pf-bcg7').value='0.13';saveProj(p.id);})()`);await wait(20);
chk('typed BC → no longer "BC confirmed", history kept',!J('getProj().bcTrued')&&J('getProj().trueSnaps.length')===2&&!/confirmed/.test(w.eval('uBcBadge(getProj()).textContent')));
// export → import keeps clean snapshots, refuses tampered ones
chk('import: clean snapshots pass the whitelist, tampered ones do not',w.eval(`uSnapsOk(getProj().trueSnaps)`)===true&&w.eval(`uSnapsOk([{...getProj().trueSnaps[0],evil:'<img>'}])`)===false&&w.eval(`uSnapsOk(new Array(21).fill(getProj().trueSnaps[0]))`)===false);
// built-in air
const nW=J('DB.weathers.length');
w.eval(`pickSheet('wx')`);click(btn('sbox',/Worst case/));await wait(20);
const cw=J('getWx(S.curWxId)');
chk('r2: Worst case → −5 °C · 1013 hPa sea level · 80 % (reuses the library entry when it matches)',cw.temp===-5&&cw.pres===1013&&cw.presType==='sea'&&cw.rh===80&&J('DB.weathers.length')<=nW+1);
// local average with a simulated GPS + archive
w.eval(`navigator.geolocation={getCurrentPosition:ok=>ok({coords:{latitude:46.24,longitude:14.42,altitude:999}})};
  window.fetch=async u=>{window.lastUrl=u;const t=[],a=[],b=[],c=[];for(let y=2016;y<=2025;y++)for(let m=1;m<=12;m++)for(let d=1;d<=28;d++){t.push(y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'));a.push(m===new Date().getMonth()+1?1.5:20);b.push(m===new Date().getMonth()+1?85:60);c.push(m===new Date().getMonth()+1?1020:1012);}
    return {ok:true,json:async()=>({elevation:412,daily:{time:t,temperature_2m_mean:a,relative_humidity_2m_mean:b,pressure_msl_mean:c}})};};`);
w.eval(`pickSheet('wx')`);click($('u-wx-local'));await wait(60);
const lw=J("DB.weathers.find(x=>x.id==='wx-sen-local')");
chk('r2: Local average = this month over 10 years, QNH + terrain altitude (not the GPS 999 m)',lw&&lw.temp===1.5&&lw.rh===85&&lw.pres===1020&&lw.presType==='sea'&&lw.alt===412&&J('S.curWxId')==='wx-sen-local'&&/start_date=\d{4}-01-01/.test(w.eval('lastUrl')),JSON.stringify(lw));

// 11. r3: Plan at a glance, sun mode, lane label
w.eval(`Bus.setRifle(DB.rifles.find(x=>/\.25/.test(x.name)).id);Bus.setProj(DB.projectiles.find(p=>/^Altaros ATP Queen/.test(p.name)).id);Bus.setWx('cur',DB.weathers[0].id);homeInput('dist',85);Bus.setWind(3,90,'manual');APP.planStep=10;APP.planTo=150;Bus.notify();gotoPage('dope')`);await wait(40);
const prs=[...$('plan-quick').querySelectorAll('button.u-pr')];
chk('r3 Plan: rows every 10 m to 150 m + the current 85 m',prs.length===16&&prs.filter(b=>b.classList.contains('cur')).length===1,prs.length);
const cur=prs.find(b=>b.classList.contains('cur')),sol85=J('uLast.sol.mrElev');
chk('…the 85 m row = the Shoot answer (same solver call)',cur&&cur.querySelector('.u-pe').textContent===Math.abs(sol85).toFixed(1).replace('.',',')||cur&&cur.querySelector('.u-pe').textContent===Math.abs(sol85).toFixed(1),cur&&cur.querySelector('.u-pe').textContent+' vs '+sol85);
chk('…the zero row reads 0 (never −0)',prs.some(b=>b.classList.contains('zero')&&b.querySelector('.u-pe').textContent==='0'));
click(prs.find(b=>b.querySelector('.u-pd').textContent==='120'));await wait(30);
chk('…tap a row → that range on Shoot',w.eval('S.dist_m')===120&&w.eval('curPage()')==='home');
w.eval('gotoPage("dope")');click(btn('plan-quick',/^25$/));chk('…step 25 → rows every 25 m',w.eval('APP.planStep')===25&&[...$('plan-quick').querySelectorAll('button.u-pr .u-pd')].map(e=>e.textContent).slice(0,3).join()==='25,50,75');
click($('u-sun'));chk('r3 sun mode: one tap in the header → light look, remembered',w.document.documentElement.classList.contains('sun')&&w.eval('APP.sun')===true&&$('u-sun').getAttribute('aria-pressed')==='true');
w.eval(`gotoPage('home');Bus.setWind(4,90,'manual');Bus.notify()`);await wait(20);
chk('r3 lane: bend labelled "not to scale"',/bend not to scale/.test(T('home-windview')));

// 12. r4: the remaining field pages on the Skin 10 page layer
chk('r4: Wind, Truing, Sensors and Holds carry the Skin 10 page layer',['wind','truing','sensors','holds'].every(p=>$('page-'+p).classList.contains('u-pg'))&&/V2\.18\.1-r4/.test([...w.document.querySelectorAll('style')].map(x=>x.textContent).join('')));
chk('r5: Trajectory, Shot solver, Stability, Bench and Formulas carry it too',['traj','solver','stab','bench','formulas'].every(p=>$('page-'+p).classList.contains('u-pg')));
chk('r6: Profiles, Layouts and Settings carry it too — every tool page is on Skin 10',['profiles','layouts','settings'].every(p=>$('page-'+p).classList.contains('u-pg'))&&[...w.document.querySelectorAll('.page')].filter(p=>!p.classList.contains('u-pg')).map(p=>p.id).sort().join()==='page-dope,page-gear,page-home,page-reticle,page-skins',[...w.document.querySelectorAll('.page')].filter(p=>!p.classList.contains('u-pg')).map(p=>p.id).join());
w.eval(`gotoPage('skins')`);await wait(30);
chk('r6 Skins: Reticle Vector and Topo Field listed as coming candidates (not selectable)',['Reticle Vector','Topo Field'].every(n=>[...$('skins-body').querySelectorAll('.u-skin')].some(b=>b.disabled&&b.querySelector('.u-sn').textContent===n))&&$('skins-body').querySelectorAll('.u-skin').length===8);
w.eval(`gotoPage('traj');runTraj&&runTraj()`);await wait(40);
chk('r5 Trajectory: drop-table rows keep all nine cells (phone shows them as blocks)',[...$('tr-tbody').querySelectorAll('tr')].length>3&&[...$('tr-tbody').querySelectorAll('tr')].every(r=>r.children.length===9));
w.eval(`gotoPage('holds')`);await wait(30);
chk('r4 Holds: rows keep their five cells (range · hold · clk · mark · wind)',[...$('hd-tbody').querySelectorAll('tr')].every(r=>r.children.length===5)&&$('hd-tbody').children.length>3);
{const w3=await open(w.localStorage.getItem(SK),840,910);w3.eval(`gotoPage('truing')`);await wait(40);
 const r3=w3.document.getElementById('sol-rail');const onT=r3.classList.contains('u-pg')&&w3.document.documentElement.classList.contains('pane-page');
 w3.eval(`gotoPage('home')`);await wait(40);
 chk('r4 inner screen: Truing results in the right pane keep the page look, Home\'s rail does not',onT&&!r3.classList.contains('u-pg'));
 chk('r4 inner screen: no errors',w3.errs.length===0,w3.errs.slice(0,2).join(' / '));}

// 13. r7: Weather now (Manual · Live · copy from external sensor · copy from zero)
w.eval(`Bus.setRifle(DB.rifles.find(x=>/\.25/.test(x.name)).id);Bus.setWx('cur',DB.weathers[0].id);gotoPage('home');Bus.notify()`);await wait(30);
click([...$('home-chips').querySelectorAll('.u-sc')][2]);await wait(30);
chk('r7: the Weather chip opens "Weather now" with Manual · Live, both copy buttons and Use',w.document.getElementById('sheet').classList.contains('open')&&/Weather now/.test(T('sbox'))&&btn('u-wx-mode',/^Manual$/)&&btn('u-wx-mode',/^Live/)&&/Copy from external sensor/.test(T('u-wx-sens'))&&/Copy from zero/.test(T('u-wx-zero'))&&$('u-wx-use'));
click(btn('u-wx-mode',/^Live/));
chk('r7 Live with no weather sensor: says so honestly and stays Manual',!w.eval('APP.wxLive')&&/No connected device reports/.test(T('u-wx-mmsg'))&&btn('u-wx-mode',/^Manual$/).classList.contains('on'));
click($('u-wx-sens'));chk('r7 Copy from external sensor with none: message, fields unchanged',/No connected device reports/.test(T('u-wx-nmsg')));
w.eval(`U_WX_SENSORS.push(()=>({temp:7.5,pres:968.2,presType:'station',rh:55,src:'Test meter'}))`);
click($('u-wx-sens'));chk('r7 Copy from external sensor: a sensor reading fills the fields (station pressure)',$('u-wx-t').value==='7.5'&&$('u-wx-p').value==='968.2'&&$('u-wx-rh').value==='55'&&$('u-wx-af').hidden&&/Test meter/.test(T('u-wx-nmsg')));
click(btn('u-wx-mode',/^Live/));
const lv=J("DB.weathers.find(x=>x.id==='wx-sen-now')");
chk('r7 Live with a sensor: follows it (session weather = the reading)',w.eval('APP.wxLive')===true&&w.eval('S.curWxId')==='wx-sen-now'&&lv.temp===7.5&&w.eval('S.cp')===968.2);
w.eval(`uWxLive({temp:8,pres:967,presType:'station',rh:50,src:'Test meter'})`);chk('…the next reading updates the session',w.eval('S.ct')===8&&w.eval('S.cp')===967);
w.eval('U_WX_SENSORS.length=0');click(btn('u-wx-mode',/^Manual$/));chk('…Manual stops Live',w.eval('APP.wxLive')===false);
click($('u-wx-zero'));const z=J('zeroConds()');
chk('r7 Copy from zero: the rifle\'s zero air (station pressure) fills the fields',+$('u-wx-t').value===Math.round(z.temp*10)/10&&+$('u-wx-p').value===Math.round(z.pres*10)/10&&+$('u-wx-rh').value===Math.round(z.rh*10)/10&&$('u-wx-af').hidden);
$('u-wx-t').value='3';$('u-wx-rh').value='80';$('u-wx-p').value='1022';click(btn('u-wx-kind',/Sea level/));$('u-wx-a').value='';click($('u-wx-use'));
chk('r7: sea-level pressure without an altitude is refused',/altitude/.test(T('u-wx-nmsg'))&&w.document.getElementById('sheet').classList.contains('open'));
$('u-wx-a').value='298';click($('u-wx-use'));
const nw=J("DB.weathers.find(x=>x.id==='wx-sen-now')"),qs=1022*Math.pow(1-2.25577e-5*298,5.25588);
chk('r7 Manual: typed QNH 1022 hPa at 298 m → session station pressure '+qs.toFixed(2)+' hPa (ICAO), saved as the current weather',nw.presType==='sea'&&nw.pres===1022&&nw.alt===298&&w.eval('S.curWxId')==='wx-sen-now'&&Math.abs(w.eval('S.cp')-qs)<1e-6&&w.eval('S.ct')===3&&w.eval('S.crh')===80,w.eval('S.cp'));
chk('…the chip shows it',/3\.0 °C/.test(T('home-chips'))&&/986 hPa/.test(T('home-chips')),T('home-chips'));
w.eval(`UNITS.temp='f';UNITS.pres='inhg';UNITS.alt='ft'`);click([...$('home-chips').querySelectorAll('.u-sc')][2]);await wait(20);
$('u-wx-t').dispatchEvent(new w.Event('focus'));
chk('r7 units: fields follow Settings (°F · inHg · ft), stored canonical',/°F/.test(T('sbox'))&&/inHg/.test(T('sbox'))&&Math.abs(+$('u-wx-t').value-3)<1e-9,$('u-wx-t').value+' | '+[...$('sbox').querySelectorAll('label')].map(l=>l.textContent).join(','));
w.eval(`UNITS.temp='c';UNITS.pres='hpa';UNITS.alt='m';closeSheet()`);

// r8: swipe-to-close is wired once; root pull-to-refresh is held while a sheet is open (real touch drags: real-Chrome check)
chk('r8: sheet swipe wired once (fieldInit)',w.eval('typeof sheetSwipeInit')==='function'&&w.eval('sheetSwipeInit._on')===true);
{const css=[...w.document.querySelectorAll('style')].map(x=>x.textContent).join('');
chk('r8: no pull-to-refresh while a sheet is open (overscroll-behavior on html/body), handle takes the gesture',/html:has\(\.sheet\.open\),html:has\(\.sheet\.open\) body\{overscroll-behavior-y:contain\}/.test(css)&&/\.sgrab\{position:relative;touch-action:none\}/.test(css));}

// 9. Restart
w.eval('saveDB()');await wait(60);const w2=await open(w.localStorage.getItem(SK));
chk('restart: sun mode kept',w2.document.documentElement.classList.contains('sun'));
chk('restart: trueSnaps kept',JSON.parse(w2.eval("JSON.stringify(DB.projectiles.some(p=>Array.isArray(p.trueSnaps)&&p.trueSnaps.length===2))"))===true);
chk('restart: Ultimate still in use, not seeded twice, Advanced mode and recent ranges kept',J.call(null,'0')===0&&JSON.parse(w2.eval("JSON.stringify([APP.layouts.filter(l=>l.tpl==='ultimate').length,activeLayout().tpl,APP.advMode,APP.uRecent.length>0])"))+''==='1,ultimate,true,true',w2.eval("JSON.stringify([APP.layouts.filter(l=>l.tpl==='ultimate').length,activeLayout().tpl,APP.advMode])"));
chk('no errors',w.errs.length===0&&w2.errs.length===0,w.errs.concat(w2.errs).slice(0,3).join(' / '));
console.log(`PASS ${pass}   FAIL ${fail}`);process.exit(fail?1:0);
})().catch(e=>{console.log('TEST CRASH: '+e.stack);process.exit(1);});
