const {JSDOM}=require('jsdom'),fs=require('fs');
const file=process.argv[2];
const dom=new JSDOM(fs.readFileSync(file,'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/?numfmt=point'});
const w=dom.window,d=w.document;
// canvas + wakeLock aren't implemented in jsdom; stub just enough
w.HTMLCanvasElement.prototype.getContext=()=>({clearRect(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fill(){},fillText(){},setLineDash(){},save(){},restore(){},arc(){},closePath(){},measureText:()=>({width:10}),translate(){},scale(){},setTransform(){},rect(){},clip(){}});
let errs=[];w.addEventListener('error',e=>errs.push(e.message));
const origErr=w.console.error;w.console.error=(...a)=>errs.push(a.join(' '));

const click=el=>{const ev=new w.MouseEvent('click',{bubbles:true,cancelable:true});el.dispatchEvent(ev);};
const $=s=>d.querySelector(s), $$=s=>[...d.querySelectorAll(s)];
let pass=0,fail=0;
const chk=(n,ok,extra)=>{console.log((ok?'  PASS  ':'  FAIL  ')+n+(extra?'   '+extra:''));ok?pass++:fail++;};

setTimeout(()=>{
console.log('=== REAL-DOM CLICK TEST: '+file+' ===');
const bar=$$('#nav button');
console.log('  bottom bar buttons:',bar.map(b=>b.textContent.replace(/[^\x20-\x7e]/g,'').trim()).join(' | '));

// 1. the reported bug: click More
const more=$('#nav-more');
chk('#nav-more exists',!!more);
const before=errs.length;
click(more);
chk('clicking More throws nothing',errs.length===before,errs.slice(before).join(' / '));
const sheetOpen=$('#sheet').classList.contains('open');
chk('More opens the sheet',sheetOpen);
const items=$$('#sbox .navsheet button');
chk('More sheet lists 10 pages (r1 Skin 10: 7 tools + 3 app; Bench, Formulas, Layouts behind Advanced mode)',items.length===10,items.map(b=>b.dataset.page).join(','));

// 2. every More item navigates
let navFails=[];
click($('#nav-more'));click($('#sbox .u-tog'));   // r1: Advanced mode on → Bench, Formulas, Layouts listed
chk('Advanced mode adds Bench, Formulas, Layouts',$$('#sbox .navsheet button').length===13);w.closeSheet();
for(const id of ['stab','bench','truing','holds','profiles','sensors','settings','reticle','skins']){
  click($('#nav-more'));
  const b=$$('#sbox .navsheet button').find(x=>x.dataset.page===id);
  if(!b){navFails.push(id+':missing');continue;}
  const e0=errs.length; click(b);
  if(errs.length!==e0)navFails.push(id+':threw');
  else if(!$('#page-'+id).classList.contains('active'))navFails.push(id+':not-active');
  else if(!(id==='profiles'||id==='sensors'?$$('#nav button[data-page]').find(x=>x.dataset.page==='gear').classList.contains('on'):$('#nav-more').classList.contains('on')))navFails.push(id+':tab-not-lit');   // r1: profiles / devices light Gear
}
chk('all More pages navigate + light More (profiles, sensors: Gear)',navFails.length===0,navFails.join(' '));
chk('sheet closes after choosing',!$('#sheet').classList.contains('open'));

// 3. bottom-bar tabs still work
let barFails=[];
for(const b of $$('#nav button[data-page]')){
  const e0=errs.length; click(b);
  if(errs.length!==e0)barFails.push(b.dataset.page+':threw');
  else if(!$('#page-'+b.dataset.page).classList.contains('active'))barFails.push(b.dataset.page+':not-active');
}
chk('all bar tabs with a page navigate (r1 Skin 10: Shoot · Plan · Gear)',barFails.length===0&&$$('#nav button[data-page]').map(b=>b.dataset.page).join()==='home,dope,gear',barFails.join(' ')+' '+$$('#nav button[data-page]').map(b=>b.dataset.page).join());
// V2.11.0 r6: Advanced = Trajectory + Shot solver as sub-tabs, reopens the last one
// r1 Skin 10: Advanced (Trajectory & solver) lives in More → Tools; More stays lit on it
{const e0=errs.length,adv=()=>{click($('#nav-more'));click($$('#sbox .navsheet button').find(b=>b.dataset.page==='adv'));},more=$('#nav-more');adv();
 const t1=$('#page-traj').classList.contains('active')&&more.classList.contains('on');
 click($$('#page-traj .advtabs button').find(b=>b.dataset.adv==='solver'));
 const t2=$('#page-solver').classList.contains('active')&&more.classList.contains('on')&&$$('#page-solver .advtabs button.on').map(b=>b.dataset.adv).join()==='solver';
 click($$('#nav button[data-page]').find(b=>b.dataset.page==='home'));const t3=!more.classList.contains('on');
 adv();const t4=$('#page-solver').classList.contains('active');
 chk('Advanced (More → Trajectory & solver): Trajectory first, Shot solver sub-tab, More stays lit, reopens the last sub-tab',t1&&t2&&t3&&t4&&errs.length===e0,[t1,t2,t3,t4].join());
 click($$('#page-solver .advtabs button').find(b=>b.dataset.adv==='traj'));}
click($$('#nav button[data-page]').find(b=>b.dataset.page==='dope'));chk('More unlit on a bar page (Plan)',!$('#nav-more').classList.contains('on'));

// 4. act-bar chips open pickers
click($$('#nav button[data-page]').find(b=>b.dataset.page==='home'));
let chipFails=[];
const chips=$$('#actbar .actchip');
chk('act bar renders 6 chips',chips.length===6);
for(let i=0;i<chips.length;i++){
  const e0=errs.length; click($$('#actbar .actchip')[i]);
  if(errs.length!==e0)chipFails.push(i+':threw');
  const s=$('#sheet').classList.contains('open');
  if(!s&&i!==4)chipFails.push(i+':no-sheet');   // chip 4 = Wind, routes to the Wind tab by design
  if(s)click($('#sheet'));
}
chk('all act-bar chips respond',chipFails.length===0,chipFails.join(' '));

// 5. Home disclosures
click($$('#nav button[data-page]').find(b=>b.dataset.page==='home'));
chk('turret panel is a disclosure',$('#home-turret-panel').tagName==='DETAILS');
chk('manual wind is a disclosure',$('#home-manwind').tagName==='DETAILS');
chk('disclosure summaries populated',!!$('#ht-sum').textContent&&!!$('#hm-sum').textContent,
  JSON.stringify($('#ht-sum').textContent)+' / '+JSON.stringify($('#hm-sum').textContent));

// 6. V2.16.6 U-02 — Android back and Escape close a profile form (owner: ask only when something was typed)
{const pop=()=>w.dispatchEvent(new w.PopStateEvent('popstate',{state:null}));
 const isOpen=()=>$('#modal').classList.contains('open');
 w.confirm=()=>true;
 click($$('#nav button[data-page]').find(b=>b.dataset.page==='home'));w.eval("gotoPage('profiles')");
 w.eval('openRifleForm()');const pg=w.eval('curPage()');pop();
 chk('U-02 back with an untouched rifle form → form closed, page unchanged',!isOpen()&&w.eval('curPage()')===pg,pg+' → '+w.eval('curPage()'));
 w.eval('openRifleForm()');d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
 chk('U-02 Escape closes the form',!isOpen());
 let asked=0;w.confirm=()=>{asked++;return false;};
 w.eval('openRifleForm()');const nm=$('#rf-name');nm.value='typed';nm.dispatchEvent(new w.Event('input',{bubbles:true}));pop();
 chk('U-02 back after typing asks "discard changes?"; No keeps the form open',asked===1&&isOpen()&&w.eval('curPage()')===pg);
 w.confirm=()=>{asked++;return true;};pop();
 chk('U-02 … and Yes closes it without saving',asked===2&&!isOpen()&&!w.eval("DB.rifles.some(r=>r.name==='typed')"));
 w.eval("importData({schema:{projectiles:1},projectiles:[{id:'bk1',name:'Back test proj',cal:'.25',type:'slug',diam:6.35,mass:30,oal:10,bcg7:0.1,bcg1:0.2}]},{review:true})");
 chk('U-02 import review is open',isOpen()&&/1 new item/.test($('#mbox').textContent));
 pop();chk('U-02 back on the import review → closed, nothing imported',!isOpen()&&!w.eval("DB.projectiles.some(p=>p.name==='Back test proj')"));
 w.confirm=()=>true;}

console.log('');
chk('ZERO uncaught errors in whole run',errs.length===0,errs.slice(0,3).join(' / '));
console.log('\nPASS '+pass+'   FAIL '+fail);
process.exit(fail?1:0);
},600);
