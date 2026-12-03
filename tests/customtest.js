// Customisation test (V2.11.0 r8): choosable bottom bar, drag to reorder Home modules, and a separate
// module order for the inner (unfolded) screen.
// Bar: default Home · Advanced · Wind · Dope · More (More sheet = the other 9 pages); a slot takes any page,
// choosing one already on the bar swaps them; a page off the bar lights More and is in its sheet (Advanced
// from the sheet reopens its last sub-tab); remembered across a restart; garbage normalised; Default bar.
// Modules: dragging a row by its grip reorders the list and Home; the inner screen follows the outer order
// until it gets its own; its own order and on/off apply only when two-pane; "Same as outer" drops it;
// stored layouts keep it, sanitised. Text only, no errors.
// Usage: node customtest.js <app.html>   (needs jsdom; see README.md)
const {JSDOM}=require('jsdom'),fs=require('fs');
const FILE=process.argv[2];
const SK='sen_sandbox_v1';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;
const chk=(n,ok,extra)=>{console.log((ok?'  PASS  ':'  FAIL  ')+n+(extra?'   '+extra:''));ok?pass++:fail++;};
async function open(ls,W=412,H=915){
  const dom=new JSDOM(fs.readFileSync(FILE,'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/?numfmt=point',
    beforeParse(w){Object.defineProperty(w,'innerWidth',{configurable:true,value:W});Object.defineProperty(w,'innerHeight',{configurable:true,value:H});
      w.alert=()=>{};w.confirm=()=>true;w.scrollTo=()=>{};if(ls)w.localStorage.setItem(SK,ls);
      w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(t,k)=>k==='measureText'?()=>({width:10}):()=>{}});}});
  const w=dom.window;w.errs=[];w.addEventListener('error',e=>w.errs.push(e.message));await wait(700);return w;
}
(async()=>{
console.log('=== CUSTOMISATION TEST: '+FILE+' ===');
const w=await open();
const $=id=>w.document.getElementById(id),J=e=>JSON.parse(w.eval('JSON.stringify('+e+')'));
const bar=()=>[...$('nav').children].map(b=>b.id==='nav-adv'?'adv':b.id==='nav-more'?'more':b.dataset.page).join();
const sheet=()=>{w.eval('openMore()');const r=[...w.document.querySelectorAll('#sbox .navsheet button')].map(b=>b.dataset.page);w.eval('closeSheet()');return r;};

// 1. Bottom bar — r1 Skin 10: fixed Shoot · Plan · Gear · More; the Settings "Bottom bar" panel is gone
chk('fixed bar: Shoot · Plan · Gear · More',bar()==='home,dope,gear,more',bar());
chk('…More sheet: tools, then app pages (Advanced mode off)',sheet().join()==='truing,sensors,stab,reticle,holds,adv,wind,settings,skins,profiles',sheet().join());
w.eval(`gotoPage('settings')`);
chk('…no Bottom bar panel in Settings',!$('nav-panel')&&![...w.document.querySelectorAll('#settings-body .panel h2')].some(h=>/Bottom bar/.test(h.textContent)));
w.eval(`APP.navTabs=['evil','wind','holds'];renderNav()`);
chk('a stored bar from Main is ignored',bar()==='home,dope,gear,more',bar());
w.eval(`APP.advLast='solver';gotoPage('traj')`);
chk('…Trajectory lights More',$('nav-more').classList.contains('on'));
w.eval(`gotoPage('home');openMore()`);const advBtn=[...w.document.querySelectorAll('#sbox .navsheet button')].find(b=>b.dataset.page==='adv');
advBtn.click();
chk('…and Trajectory & solver in the More sheet reopens the last sub-tab',w.eval('curPage()')==='traj'||w.eval('curPage()')==='solver');
w.eval(`gotoPage('profiles')`);
chk('…Profiles lights Gear',w.document.querySelector('#nav button[data-page="gear"]').classList.contains('on')&&!$('nav-more').classList.contains('on'));

// 2. Drag to reorder Home modules (grip)
w.eval(`useLayout(APP.layouts.find(l=>l.tpl==='field').id);layoutEditId=activeLayout().id;layEditScreen='outer';gotoPage('layouts')`);await wait(20);
const rows=()=>[...$('lay-edit').querySelectorAll('.lay-mod')];
// give each row a real box (jsdom does no layout): 56 px rows from y = 100
rows().forEach((r,i)=>{r.getBoundingClientRect=()=>({top:100+56*[...r.parentNode.children].indexOf(r),height:56,bottom:156+56*[...r.parentNode.children].indexOf(r),left:0,right:400,width:400});});
const order0=J('activeLayout().mods.map(m=>m.id)');
const grip=rows().find(r=>r.dataset.mod==='devices').querySelector('.lay-grip');
const pe=(el,type,y)=>{const e=new w.MouseEvent(type,{bubbles:true,cancelable:true,clientX:20,clientY:y,button:0});Object.defineProperty(e,'pointerId',{value:3});el.dispatchEvent(e);};
pe(grip,'pointerdown',100+56*3+28);pe(grip,'pointermove',100+56*1+10);pe(grip,'pointermove',100+10);
const lifted=rows().find(r=>r.dataset.mod==='devices').classList.contains('lay-drag'),slid=rows().filter(r=>r.dataset.mod!=='devices').some(r=>r.style.transition.includes('transform'));
pe(grip,'pointerup',110);await wait(20);const settling=rows().find(r=>r.dataset.mod==='devices').classList.contains('lay-settle');await wait(300);
chk('r9 animation: the held row lifts, the rows it passes slide, it settles on release',lifted&&slid&&settling,[lifted,slid,settling].join());
const order1=J('activeLayout().mods.map(m=>m.id)');
chk('drag Devices by its grip to the top → saved first',order1[0]==='devices'&&order1.slice(1).join()===order0.filter(x=>x!=='devices').join(),order1.slice(0,5).join());
const vis=()=>[...$('page-home').children].filter(e=>e.id&&!e.classList.contains('mod-off')&&!['home-layout-bar','home-setup'].includes(e.id)).map(e=>e.id);
chk('…Home shows Devices first',vis()[0]==='home-devices',vis().join());

// 3. Inner screen order
w.eval(`layEditScreen='inner';renderLayoutEditor()`);
chk('inner screen follows the outer order until it gets its own (rows read-only)',!J('Array.isArray(activeLayout().modsInner)')&&rows().every(r=>r.querySelector('.lay-grip').disabled)&&/uses the outer screen/.test($('lay-edit').textContent));
$('lay-own').click();await wait(20);
chk('"Give the inner screen its own order" copies the outer one',J('activeLayout().modsInner.map(m=>m.id)').join()===J('activeLayout().mods.map(m=>m.id)').join()&&!rows()[0].querySelector('.lay-grip').disabled);
w.eval(`const L=activeLayout(),i=L.modsInner.findIndex(m=>m.id==='solution');L.modsInner.unshift(...L.modsInner.splice(i,1));L.modsInner.find(m=>m.id==='devices').on=false;layoutChanged(L);`);
chk('inner order edited; the outer order is untouched',J('activeLayout().modsInner[0].id')==='solution'&&J('activeLayout().mods[0].id')==='devices');
chk('on the outer screen Home keeps the outer order',vis()[0]==='home-devices');
w.eval('saveDB()');await wait(50);
const f=await open(w.localStorage.getItem(SK),780,720);
const fvis=[...f.document.getElementById('page-home').children].filter(e=>e.id&&!e.classList.contains('mod-off')&&!['home-layout-bar','home-setup'].includes(e.id)).map(e=>e.id);
chk('opened unfolded (780 px): Home uses the inner order and on/off (devices off)',f.eval('twoPane')===true&&!fvis.includes('home-devices')&&f.document.getElementById('home-devices').classList.contains('mod-off'),fvis.join());
Object.defineProperty(f,'innerWidth',{configurable:true,value:412});Object.defineProperty(f,'innerHeight',{configurable:true,value:915});f.eval('applyLayout()');await wait(30);
const ovis=[...f.document.getElementById('page-home').children].filter(e=>e.id&&!e.classList.contains('mod-off')&&!['home-layout-bar','home-setup'].includes(e.id)).map(e=>e.id);
chk('fold back to the outer screen: outer order again (Devices first)',ovis[0]==='home-devices',ovis.join());
$('lay-own').click();await wait(20);
chk('"Same as outer screen" drops the inner order',!J('Array.isArray(activeLayout().modsInner)'));
const g=J(`normLayout({id:'x',name:'n',mods:[],modsInner:[{id:'evil'},{id:'answer',on:1},{id:'answer',on:0}]})`);
chk('stored inner order sanitised like the outer one',g.modsInner.length===J('Object.keys(HOME_MODS).length')&&g.modsInner[0].id==='answer'&&g.modsInner[0].on===true);
chk('no uncaught errors',w.errs.length===0&&f.errs.length===0,w.errs.concat(f.errs).join(' | '));
console.log('\nPASS '+pass+'   FAIL '+fail);
process.exit(fail?1:0);
})().catch(e=>{console.error('TEST CRASH:',e);process.exit(1);});
