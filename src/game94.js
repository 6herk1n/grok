/* ================= Build ER (2026-12-14): Sempervyre weapons (AO Perennium weapons) =================
   A four-step tradeskill weapon line modelled on AO's Perennium weapons (ao-universe.com Shadowlands tradeskill guide):
     1. Sempervyre Sheet + Echo Apparatus (Double Barrel / Long Muzzle / Short Muzzle) -> barrel or muzzle   (Fabrication)
     2. Override Spike + Charge Carbine / Charge Rifle Frame -> hacked frame                                  (Breaking & Entry)
     3. barrel/muzzle + hacked frame -> half-finished weapon                                                    (Fabrication)
     4. half-finished weapon + Sempervyre Rivets -> Sempervyre Blaster / Longshot / Beamer                      (Fabrication)
   Sources: Sheets and Rivets drop from wild enemies Lv 50+ (AO: Hecklers), Echo Apparatus from dungeon bosses Lv 50+ and rarely
   their trash (AO: Spirit Tech from SL bosses), frames from terminal contracts at Lv 50+ (AO: Premium Nano-Charged rifles from
   missions), Override Spikes from the trader (AO: Advanced Hacker Tool from general stores).
   QL rules (AO): the frame decides the weapon's QL, QL 50-200 shown (internal 250-1000); every other part must be at least
   80% of it. Weapons come out Epic with about 30% more damage than an Epic of the same QL plus attack speed (Blaster, Beamer)
   or crit (Longshot): stronger than anything normal through the mid levels, overtaken by Legendary+ and Reach gear near the cap.
   All parts are 🧰 parts-bag materials (kind 'mat'), so they stack by QL, bank and locker like any other part. */
Object.assign(MATS,{
  psheet:{n:'Sempervyre Sheet',ic:'🟪'},privet:{n:'Sempervyre Rivets',ic:'📌'},spike:{n:'Override Spike',ic:'🗝️'},
  app_d:{n:'Echo Apparatus: Double Barrel',ic:'🌀'},app_l:{n:'Echo Apparatus: Long Muzzle',ic:'🌀'},app_s:{n:'Echo Apparatus: Short Muzzle',ic:'🌀'},
  frame_a:{n:'Charge Carbine Frame',ic:'🔧'},frame_r:{n:'Charge Rifle Frame',ic:'🔧'},
  pb_d:{n:'Double Sempervyre Barrel',ic:'🟣'},pb_l:{n:'Long Sempervyre Muzzle',ic:'🟣'},pb_s:{n:'Short Sempervyre Muzzle',ic:'🟣'},
  hk_a:{n:'Hacked Charge Carbine',ic:'🔓'},hk_r:{n:'Hacked Charge Rifle',ic:'🔓'},
  hf_b:{n:'Half-finished Sempervyre Blaster',ic:'⚙️'},hf_n:{n:'Half-finished Sempervyre Longshot',ic:'⚙️'},hf_m:{n:'Half-finished Sempervyre Beamer',ic:'⚙️'}});
const PER_QMIN=250,PER_QMAX=1000,PER_LV=50;// internal QL (shown QL 50-200); drops start at enemy level 50
// main = the part that decides the result's QL; with = the other part (must be >= 80% of main, or any QL when anyq)
const PER_REC=[
  {id:'pb_d',step:1,sk:'fab',main:'app_d',with:'psheet',out:'pb_d'},
  {id:'pb_l',step:1,sk:'fab',main:'app_l',with:'psheet',out:'pb_l'},
  {id:'pb_s',step:1,sk:'fab',main:'app_s',with:'psheet',out:'pb_s'},
  {id:'hk_a',step:2,sk:'bne',main:'frame_a',with:'spike',anyq:true,out:'hk_a'},
  {id:'hk_r',step:2,sk:'bne',main:'frame_r',with:'spike',anyq:true,out:'hk_r'},
  {id:'hf_b',step:3,sk:'fab',main:'hk_a',with:'pb_d',out:'hf_b'},
  {id:'hf_n',step:3,sk:'fab',main:'hk_r',with:'pb_l',out:'hf_n'},
  {id:'hf_m',step:3,sk:'fab',main:'hk_a',with:'pb_s',out:'hf_m'},
  {id:'w_b',step:4,sk:'fab',main:'hf_b',with:'privet',wpn:'blaster'},
  {id:'w_n',step:4,sk:'fab',main:'hf_n',with:'privet',wpn:'longshot'},
  {id:'w_m',step:4,sk:'fab',main:'hf_m',with:'privet',wpn:'beamer'}];
const PER_WPN={
  blaster:{n:'Sempervyre Blaster',wt:'rifle',ic:'🔫',k:1.3,bon:[['aspd',3]],d:'Fast, hard-hitting rifle (AO Perennium Blaster)'},
  longshot:{n:'Sempervyre Longshot',wt:'rifle',ic:'🎯',k:1.35,bon:[['crit',6]],d:'Heavy-hitting marksman rifle with extra crit (AO Perennium Sniper)'},
  beamer:{n:'Sempervyre Beamer',wt:'smg',ic:'🔫',k:1.3,bon:[['aspd',4]],d:'Rapid twin pistols (AO Perennium Beamer)'}};
const PER_STEP=['','Barrels & muzzles','Hack the frame','Half-finished weapon','Finish the weapon'];
const PERC={rec:'pb_d'};
const perReq=q=>Math.round(4+q*0.9);// same curve as Fabrication's fabReq
const perStacks=mt=>bag().filter(o=>o.kind==='mat'&&o.mt===mt&&o.n>0).sort((a,b)=>b.ql-a.ql);
const perOutName=r=>r.wpn?PER_WPN[r.wpn].n:MATS[r.out].n;
// picks the best main stack that has a partner, and the lowest partner that qualifies
function perCheck(r){const out={r,lines:[],ok:true};const line=(ok,t)=>{out.lines.push([ok,t]);if(!ok)out.ok=false;};
  const mains=perStacks(r.main);let main=null,w=null;
  for(const m of mains){const need=r.anyq?1:Math.ceil(m.ql*0.8);const p=perStacks(r.with).filter(o=>o.ql>=need&&o!==m).sort((a,b)=>a.ql-b.ql)[0];if(p){main=m;w=p;break;}}
  if(!main)main=mains[0]||null;out.main=main;out.w=w;
  line(!!main,'1× '+MATS[r.main].n+(main?' <span style="opacity:.75">(using QL '+main.ql+')</span>':' <span style="opacity:.75">(you have none)</span>'));
  const need=main?(r.anyq?1:Math.ceil(main.ql*0.8)):0;
  line(!!w,'1× '+MATS[r.with].n+(r.anyq?'':main?' QL '+need+'+':' (80% of its QL)')+' <span style="opacity:.75">'+(w?'(using QL '+w.ql+')':'(you have: '+(perStacks(r.with).map(o=>'QL '+o.ql+' ×'+o.n).join(', ')||'none')+')')+'</span>');
  if(main){const q=clamp(main.ql,PER_QMIN,PER_QMAX);out.q=q;if(main.ql<PER_QMIN)line(false,'Parts must be QL '+PER_QMIN+'+');
    const R=perReq(q),h=eff(r.sk),sn=r.sk==='bne'?'Breaking & Entry':'Fabrication';out.R=R;
    line(h>=R,sn+' '+R+' <span style="opacity:.75">(you have '+h+')</span>'+(h<R?' · <b>need '+(R-h)+' more</b>':''));
    if(r.wpn&&P.inv.length>=24)line(false,'Room in your pack for the weapon');}
  else out.ok=false;
  return out;}
function perWeapon(kind,q){const W=PER_WPN[kind],lv=Math.max(1,Math.round(q/5));const it=genItem(lv,'weapon',3,{wt:W.wt});
  it.dmg=Math.round(it.dmg*W.k);it.name=W.n;it.per=kind;it.ql=q;it.crafted=P.name;
  for(const [s,v] of W.bon){const x=it.bonus.find(b=>b.s===s);if(x)x.v+=v;else it.bonus.push({s,v});}
  it.value=Math.round(it.value*1.5);return it;}
function perCraft(){const r=PER_REC.find(x=>x.id===PERC.rec)||PER_REC[0];const c=perCheck(r);if(!c.ok){warn('Requirements not met');return false;}
  bagTake(c.main.id,1);bagTake(c.w.id,1);let msg;
  if(r.wpn){const it=perWeapon(r.wpn,c.q);P.inv.push(it);msg=it.name+' (QL '+c.q+')';}
  else{bagAdd({kind:'mat',mt:r.out,ql:c.q},1);msg=MATS[r.out].n+' (QL '+c.q+')';}
  try{qSkillUp&&qSkillUp('forge',Math.round(c.q/5)-5);}catch(e){}
  SFX.loot();toast('🛠 Made '+msg);log('🛠 Sempervyre: made <b>'+esc(msg)+'</b>');save();return true;}
function perHtml(){const r=PER_REC.find(x=>x.id===PERC.rec)||PER_REC[0];const c=perCheck(r);
  let left='';for(let s=1;s<=4;s++){left+=`<div class="h4">${s} · ${PER_STEP[s]}</div>`+PER_REC.filter(x=>x.step===s).map(x=>{const n=perStacks(x.main).reduce((a,o)=>a+o.n,0);
    return `<button class="item${x.id===r.id?' sel':''}" data-act="perrec" data-r="${x.id}"><span class="ico">${x.wpn?PER_WPN[x.wpn].ic:MATS[x.out].ic}</span><span><div class="nm">${esc(perOutName(x))}</div><div class="st">${MATS[x.main].n}${n?' ×'+n:''} + ${MATS[x.with].n}</div></span></button>`;}).join('');}
  left+=`<div class="stats" style="opacity:.8;margin-top:6px">AO's Perennium weapons. Sheets and Rivets drop from wild enemies Lv ${PER_LV}+, Echo Apparatus from dungeon bosses Lv ${PER_LV}+, Charge frames from 📟 contracts at Lv ${PER_LV}+, and the trader sells Override Spikes. The frame sets the weapon's QL (50-200); the other parts must be at least 80% of it.</div>`;
  let right=`<div class="mis"><b>${r.wpn?PER_WPN[r.wpn].ic:MATS[r.out].ic} ${esc(perOutName(r))}</b>${r.wpn?`<p>${PER_WPN[r.wpn].d}. Epic, about 30% more damage than an Epic of its QL.</p>`:''}<div class="h4" style="margin-top:8px">Requirements</div>${c.lines.map(l=>rqLine(l[0],l[1])).join('')}`;
  if(c.q&&r.wpn){const it=perWeapon(r.wpn,c.q);right+=`<div style="margin-top:6px;color:#9fd8ff">Result: QL ${c.q} ${esc(it.name)} · ${it.dmg} Damage · ${it.bonus.map(fmtBonus).join(' · ')}</div>`;}
  else if(c.q)right+=`<div style="margin-top:6px;color:#9fd8ff">Result: QL ${c.q} ${esc(MATS[r.out].n)}</div>`;
  return `<div class="cols"><div>${left}</div><div>${right}</div></div>`;}
function perBar(){const r=PER_REC.find(x=>x.id===PERC.rec)||PER_REC[0];const c=perCheck(r);
  return `<div class="craftbar" id="craftBar"><span class="cbi">${r.wpn?PER_WPN[r.wpn].ic:MATS[r.out].ic}</span><span class="cbn"><b>${esc(perOutName(r))}</b>${c.q?`<small>QL ${c.q}</small>`:''}</span><button class="sbtn${c.ok?'':' locked'}" data-act="percraft" id="craftGo">${c.ok?'Make':'Requirements not met'}</button></div>`;}
// tab in 🛠 Tradeskills (before the rank read-out on the right)
function perTabBtn(t,on){const h='<button data-act="ctab" data-t="per"'+(on?' class="on"':'')+'>🟪 Sempervyre</button>';const rk=t.querySelector('.ctabr');if(rk)rk.insertAdjacentHTML('beforebegin',h);else t.insertAdjacentHTML('beforeend',h);}
{const _oc=openCraft;openCraft=function(tab){if(tab)CR.tab=tab;if(CR.tab!=='per'){_oc.apply(this,arguments);const t=pbody.querySelector('.ctabs');if(t&&!t.querySelector('[data-t="per"]'))perTabBtn(t,false);return;}
  CR.tab='bag';_oc();CR.tab='per';CR.lastTab='per';const t=pbody.querySelector('.ctabs');if(t){t.querySelectorAll('button').forEach(b=>b.classList.remove('on'));perTabBtn(t,true);
    t.insertAdjacentHTML('beforebegin',perBar());while(t.nextSibling)t.nextSibling.remove();t.insertAdjacentHTML('afterend',perHtml());}};}
{const _s3=stage3Act;stage3Act=function(a,b){if(a==='perrec'){PERC.rec=b.dataset.r;openCraft('per');return true;}if(a==='percraft'){perCraft();openCraft('per');return true;}return _s3(a,b);};}
// drops
function perOnKill(e){if(SIMP||SIMST||!e||!P||!e.lv||e.lv<PER_LV||e.ally||e.vg||e.guard||e.isShard||e.pocket)return;const q=clamp(Math.round(e.lv*5),1,IMPQL_MAX());
  const inDun=typeof DUN!=='undefined'&&DUN;const got=[];
  if(!inDun){if(Math.random()<0.04){bagAdd({kind:'mat',mt:'psheet',ql:q},1);got.push('psheet');}if(Math.random()<0.04){bagAdd({kind:'mat',mt:'privet',ql:q},1);got.push('privet');}}
  else if(Math.random()<(e.boss?0.35:0.01)){const mt=pick(['app_d','app_l','app_s']);bagAdd({kind:'mat',mt,ql:q},1);got.push(mt);}
  for(const mt of got)log(MATS[mt].ic+' <b>'+esc(MATS[mt].n)+'</b> (QL '+q+') · 🛠 Tradeskills › 🟪 Sempervyre');
  if(got.length)save();}
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;_ke(e);if(e&&!was&&e.dead)try{perOnKill(e);}catch(x){}};}
// contracts: a Charge frame with some turn-ins
{const _ti=turnIn;turnIn=function(id){const n=contracts().filter(m=>m.stage==='return'&&(!id||m.id===id)).length;const r=_ti.apply(this,arguments);
  try{if(!SIMST&&P.level>=PER_LV)for(let i=0;i<n;i++)if(Math.random()<0.25){const mt=Math.random()<0.5?'frame_a':'frame_r',q=clamp(P.level*5+randi(0,10),1,IMPQL_MAX());
    bagAdd({kind:'mat',mt,ql:q},1);log('🔧 Contract bonus: <b>'+MATS[mt].n+'</b> (QL '+q+') · 🛠 Tradeskills › 🟪 Sempervyre');save();}}catch(e){}return r;};}
// trader: Override Spikes
{const _tv=tsVendorHtml;tsVendorHtml=function(){const h=_tv.apply(this,arguments);if(P.level>=PER_LV&&!tsStock.some(x=>x.o.mt==='spike')){tsStock.push({o:{kind:'mat',mt:'spike',ql:1},pr:250});return _tv.apply(this,arguments);}return h;};}
function perExports(){return {PER_REC,PER_WPN,PERC,perCheck,perCraft,perWeapon,perOnKill,perHtml};}
