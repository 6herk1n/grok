/* ================= Build DM (2026-12-03): AO Wear window, the missing armour and implant slots, AO Skills window =================
   Dan's reference: AO's Wear window (Weap / Cloth / Impl / Social tabs, a 3x5 slot grid each) and AO's Skills window
   ("Available Improvement Points", category buttons, "Suggested IP distribution", Save Changes / Close).
   1. Gear slots (plain P.eq keys, so equip/unequip/statsFor/save work unchanged; GSLOTS gets them so loading keeps them):
      Cloth tab: neck, back, r/l shoulder, r/l arm, r/l wrist, r/l finger (the old head/armor/hands/legs/feet stay).
      Weap tab: hud1-3, util1-3, lhand (off-hand). Right Hand = the weapon, Belt = game78's Matrix Belt, Chip 1-6 = its chips.
      genX makes them: small armour weights (XSL.w), jewellery/HUD/utility pieces carry bonuses at XS_BK of normal value.
      Random gear drops (genItem slot undefined/'gear' rolling armour) become a new-slot piece XS_DROP of the time; traders stock three.
   2. Implant slots: ear, waist, r/l wrist, left arm, left hand (old 'arms'/'hands' are the right ones). New slots roll XIMP_K bonuses.
   3. Character window: game56's Gear/Implants dolls become one AO Wear grid with Weap / Cloth / Impl / Social tabs (WEAR.tab).
   4. Skills window: a DOM pass after every other openSkills wrapper. AO category buttons (IPC) down the left, the rows on the right,
      "Suggested distribution" (ipSuggest: Weave/upgrade requirements first, then spread by profession weights ipWeights), and
      Save Changes / Close. Raises are staged in SKW.pend (applied to P so stats preview them); closing with unsaved changes asks
      to keep or undo them. Overview (name, tier, suggestions, summary, buffs, reset) is its own button. */
const XS_BK=0.5,XS_DROP=0.4,XIMP_K=0.6;
const XSF=(l,m,h)=>({light:l,medium:m,heavy:h});
const XSL={
  neck:{n:'Neck',sh:'Neck',ic:'📿',tab:'cloth',w:0,j:1,req:'psy',nm:['Pendant','Amulet','Torc','Choker'],pool:['hp','en','int','psy','sen','pool','crit']},
  back:{n:'Back',sh:'Back',ic:'🎒',tab:'cloth',w:0.12,nmF:XSF(['Cloak','Mantle'],['Pack','Rucksack'],['Backplate','Carrier'])},
  rshoulder:{n:'Right Shoulder',sh:'R Shoulder',ic:'🔰',tab:'cloth',w:0.08,side:'Right',nmF:XSF(['Epaulette','Shoulderwrap'],['Spaulder','Shoulder Guard'],['Pauldron','Shoulderplate'])},
  lshoulder:{n:'Left Shoulder',sh:'L Shoulder',ic:'🔰',tab:'cloth',w:0.08,side:'Left',nmF:XSF(['Epaulette','Shoulderwrap'],['Spaulder','Shoulder Guard'],['Pauldron','Shoulderplate'])},
  rarm:{n:'Right Arm',sh:'R Arm',ic:'🦾',tab:'cloth',w:0.06,side:'Right',nmF:XSF(['Sleeve','Armwrap'],['Vambrace','Armguard'],['Rerebrace','Armplate'])},
  larm:{n:'Left Arm',sh:'L Arm',ic:'🦾',tab:'cloth',w:0.06,side:'Left',nmF:XSF(['Sleeve','Armwrap'],['Vambrace','Armguard'],['Rerebrace','Armplate'])},
  rwrist:{n:'Right Wrist',sh:'R Wrist',ic:'⌚',tab:'cloth',w:0.04,side:'Right',nmF:XSF(['Wristwrap','Bangle'],['Wristband','Cuff'],['Wristguard','Manacle'])},
  lwrist:{n:'Left Wrist',sh:'L Wrist',ic:'⌚',tab:'cloth',w:0.04,side:'Left',nmF:XSF(['Wristwrap','Bangle'],['Wristband','Cuff'],['Wristguard','Manacle'])},
  rfinger:{n:'Right Finger',sh:'R Finger',ic:'💍',tab:'cloth',w:0,j:1,side:'Right',req:'int',nm:['Ring','Band','Signet','Loop'],pool:['hp','en','crit','power','str','agi','sta','int','psy','sen']},
  lfinger:{n:'Left Finger',sh:'L Finger',ic:'💍',tab:'cloth',w:0,j:1,side:'Left',req:'int',nm:['Ring','Band','Signet','Loop'],pool:['hp','en','crit','power','str','agi','sta','int','psy','sen']},
  hud1:{n:'HUD 1',sh:'Hud 1',ic:'🥽',tab:'weap',w:0,j:1,req:'sen',nm:['Targeting HUD','Tactical Lens','Rangefinder'],pool:['crit','sen','percep','aimed','ranged']},
  hud2:{n:'HUD 2',sh:'Hud 2',ic:'🖥️',tab:'weap',w:0,j:1,req:'int',nm:['Scanner HUD','Threat Display','Overlay Visor'],pool:['power','int','winit','rinit','minit']},
  hud3:{n:'HUD 3',sh:'Hud 3',ic:'🎧',tab:'weap',w:0,j:1,req:'psy',nm:['Comms Earpiece','Uplink HUD','Signal Rig'],pool:['en','psy','pool','mapnav','weave']},
  util1:{n:'Utils 1',sh:'Utils 1',ic:'🧰',tab:'weap',w:0,j:1,req:'int',nm:['Field Kit','Medi-Rig','Tool Harness'],pool:['treat','faid','agi','fab','ia']},
  util2:{n:'Utils 2',sh:'Utils 2',ic:'🔦',tab:'weap',w:0,j:1,req:'agi',nm:['Grav Spur','Stride Unit','Lure Kit'],pool:['run','vehic','evade','conceal','agi']},
  util3:{n:'Utils 3',sh:'Utils 3',ic:'🔋',tab:'weap',w:0,j:1,req:'sta',nm:['Power Cell','Ward Generator','Lockpick Set'],pool:['body','nres','sta','trapd','bne']},
  lhand:{n:'Left Hand',sh:'Left Hand',ic:'🛡️',tab:'weap',w:0.1,j:1,req:'body',nm:['Buckler','Ward Plate','Off-hand Guard','Parry Blade'],pool:['body','parry','evade','hp','sta']}
};
const XS_KEYS=Object.keys(XSL);
for(const k of XS_KEYS){SLOTN[k]=XSL[k].n;SLOTICON[k]=XSL[k].ic;SLOTW[k]=XSL[k].w;if(!GSLOTS.includes(k))GSLOTS.push(k);}
function xName(it){const D=XSL[it.slot];const parts=[];if(Math.random()<0.45)parts.push(pick(PRE));
  if(D.nmF){const F=AFAM[it.fam]||AFAM.medium;parts.push(pick(F.pre));parts.push(pick(D.nmF[it.fam]||D.nmF.medium));}else parts.push(pick(D.nm));
  if((it.r||0)>=2&&Math.random()<0.5)parts.push(pick(SUF));return parts.join(' ')+(D.side?' ('+D.side+')':'');}
function genX(lvl,slot,rIdx,opt){opt=opt||{};const D=XSL[slot];if(!D)return genItem(lvl,'gear',rIdx,opt);
  if(rIdx==null)rIdx=rollRarity();if(rIdx!==ASC&&rIdx!==8)rIdx=clamp(rIdx,0,3);const rk=rRank(rIdx),r=RAR[rIdx],v=rand(0.88,1.12);
  const pk=P.prof||'vanguard';const fam=opt.fam&&AFAM[opt.fam]?opt.fam:(Math.random()<0.6?PROF_FAM[pk]:pick(Object.keys(AFAM)));const F=AFAM[fam];
  const it={id:uid(),kind:'gear',slot,lvl,r:rIdx,fam,bonus:[],req:[]};
  if(D.w){it.armor=Math.max(1,Math.round((4+lvl*3.5)*D.w*F.m*r.m*v));}
  if(D.j)it.req.push({s:D.req,v:Math.round((D.req==='body'?(2+lvl*2.5)*0.7:4+lvl*1.6)*(1+0.08*rk))});
  else{it.req.push({s:'body',v:Math.round((2+lvl*2.5)*(0.6+0.4*F.m)*0.7*(1+0.08*rk))});if(lvl>=3)it.req.push({s:F.attr,v:Math.round(4+lvl*1.4)});}
  const pool=D.pool||F.lean;const nb=D.j?Math.max(1,rBon(rIdx)):(rIdx===ASC||rIdx===8?2:rIdx>=1?1:0);
  for(let i=0;i<nb;i++){let s=pick(pool),g=0;while(it.bonus.some(x=>x.s===s)&&g++<8)s=pick(pool);it.bonus.push({s,v:Math.max(1,Math.round(bonusVal(s,lvl,v)*XS_BK))});}
  const mg={};it.bonus=it.bonus.filter(b=>{if(mg[b.s]){mg[b.s].v+=b.v;return false;}mg[b.s]=b;return true;});
  it.name=xName(it);it.value=Math.round((6+lvl*5)*r.m*r.m*0.45);return it;}
{const _g=gearName;gearName=function(it){return it&&XSL[it.slot]?xName(it):_g.apply(this,arguments);};}
{const _n=nameFits;nameFits=function(it){return it&&XSL[it.slot]?true:_n.apply(this,arguments);};}
{const _it=itemType;itemType=function(it){if(it&&it.kind==='gear'&&XSL[it.slot]){const D=XSL[it.slot];
    return D.j?D.ic+' '+D.n+(it.slot==='lhand'?' · off-hand':D.tab==='weap'?' · Weap tab':' · jewellery'):(AFAM[it.fam]||AFAM.medium).n+' armour · '+D.n;}
  if(it&&isImp(it)&&IMPL[it.slot])return 'Implant · '+IMPL[it.slot];return _it.apply(this,arguments);};}
// random gear drops sometimes become one of the new slots; explicit slots (sets, uniques, forges) are left alone
{const _gi=genItem;genItem=function(lvl,slot,rIdx,opt){const it=_gi.apply(this,arguments);
  try{if((slot==null||slot==='gear')&&it&&it.kind==='gear'&&ASLOTS.includes(it.slot)&&!it.uniq&&!it.set&&Math.random()<XS_DROP)return genX(lvl,pick(XS_KEYS),it.r,{fam:(opt&&opt.fam)||it.fam});}catch(e){}return it;};}
{const _hs=hubStock;hubStock=function(list,L){_hs.apply(this,arguments);const C=XS_KEYS.filter(k=>XSL[k].tab==='cloth'),W=XS_KEYS.filter(k=>XSL[k].tab==='weap');
  list.push(genX(L,pick(C),rollRarity(10),{fam:PROF_FAM[P.prof]}),genX(L,pick(C),rollRarity(10)),genX(L,pick(W),rollRarity(10)));};}
/* ---- implant slots: AO's 13 ---- */
const XIMP={ear:{n:'Auditory',ic:'👂',req:'int',pool:['int','sen','percep','nres']},waist:{n:'Abdominal',ic:'🔘',req:'sta',pool:['sta','body','pool','str']},
  rwrist:{n:'Right Carpal',ic:'⌚',req:'agi',pool:['agi','str','treat','minit']},lwrist:{n:'Left Carpal',ic:'⌚',req:'agi',pool:['agi','psy','rinit','winit']},
  larm:{n:'Left Brachial',ic:'💪',req:'str',pool:['str','sta','melee','ranged','body']},lhand:{n:'Left Digital',ic:'🤚',req:'agi',pool:['agi','melee','ranged','treat','weave']}};
for(const k in XIMP){IMPDEF[k]=XIMP[k];if(!IMPSLOTS.includes(k))IMPSLOTS.push(k);}
const IMPL={eyes:'Eye',head:'Head',ear:'Ear',arms:'Right Arm',chest:'Chest',larm:'Left Arm',rwrist:'Right Wrist',waist:'Waist',lwrist:'Left Wrist',hands:'Right Hand',legs:'Legs',lhand:'Left Hand',feet:'Feet'};
{const _gm=genImplant;genImplant=function(ql,slot,rIdx){const it=_gm.apply(this,arguments);if(it&&XIMP[it.slot])it.bonus.forEach(b=>{b.v=Math.max(1,Math.round(b.v*XIMP_K));});return it;};}
/* ---- Character window: AO Wear grid with Weap / Cloth / Impl / Social tabs ---- */
const WEAR={tab:'cloth',auto:null};
const WEAR_T=[['weap','Weap'],['cloth','Cloth'],['impl','Impl'],['social','Social']];
const WEAR_G={weap:[['hud1','hud2','hud3'],['util1','util2','util3'],['weapon','belt','lhand'],['chip0','chip1','chip2'],['chip3','chip4','chip5']],
  cloth:[['neck','head','back'],['rshoulder','armor','lshoulder'],['rarm','hands','larm'],['rwrist','legs','lwrist'],['rfinger','feet','lfinger']],
  impl:[['eyes','head','ear'],['arms','chest','larm'],['rwrist','waist','lwrist'],['hands','legs','lhand'],[null,'feet',null]],
  social:[[null,'hat',null],['visor',null,'shirt'],[null,'jacket',null]]};
const WLBL=sl=>sl==='weapon'?'Right Hand':sl==='armor'?'Chest':XSL[sl]?XSL[sl].sh:SLOTN[sl]||sl;
function wearTabOf(it){if(!it)return null;if(it.kind==='cloth')return 'social';if(isImp(it))return 'impl';if(it.kind==='belt'||it.kind==='chip'||it.slot==='weapon')return 'weap';
  if(it.kind==='gear')return XSL[it.slot]?XSL[it.slot].tab:'cloth';return null;}
const wearEmpty=(ic,l,t,x)=>`<div class="ivt empty${x||''}" title="${esc(t||'Empty '+l+' slot')}"><span class="ii">${ic}</span><span class="il">${esc(l)}</span></div>`;
function wearCell(tab,sl){if(!sl)return '<span></span>';
  if(tab==='impl'){const it=P.imps[sl],l=IMPL[sl]||sl;return it?invcTile(it,{lbl:l}):wearEmpty(IMPDEF[sl].ic,l);}
  if(tab==='social'){const C=cl(),id=C.wear&&C.wear[sl],c=id&&CLOTH[id];
    return c?`<button class="ivt" data-act="wropen" style="--rc:#c86bff" title="${esc(c.n)} · open the wardrobe"><span class="ii">${c.ic}</span><span class="il">${CSLOTN[sl]}</span></button>`:wearEmpty('👕',CSLOTN[sl],'Nothing worn: open the wardrobe');}
  if(sl==='belt'){const b=P.mbelt;return b?invcTile(b,{lbl:'Belt'}):wearEmpty('🎗️','Belt','Belt slot: wear a Matrix Belt for more Matrix');}
  if(sl.startsWith('chip')){const i=+sl.slice(4),b=P.mbelt,n=b?b.sockets:0,c=b&&b.chips[i];
    return c?invcTile(c,{lbl:'Chip '+(i+1)}):wearEmpty(i<n?'💾':'🔒','Chip '+(i+1),i<n?'Empty chip socket':b?'A higher-QL belt has more sockets':'Wear a Matrix Belt',i<n?'':' lockd');}
  const it=P.eq[sl],l=WLBL(sl);return it?invcTile(it,{lbl:l}):wearEmpty(SLOTICON[sl]||'▫️',l);}
function wearHtml(){const note={weap:()=>{const b=P.mbelt;return '🎗️ '+(b?'+'+beltMx(P)+' Matrix from the belt and chips':'No Matrix Belt worn')+' · ◇ cap '+mxCap();},
    cloth:()=>'Armour '+S.armor,impl:()=>'Treatment '+eff('treat')+' · '+IMPSLOTS.filter(s=>P.imps[s]).length+'/'+IMPSLOTS.length+' installed',
    social:()=>'Cosmetic only. <button class="sbtn alt" data-act="wropen" style="padding:3px 8px;min-height:0">👕 Wardrobe</button>'};
  return `<div class="wear"><div class="wtabs">${WEAR_T.map(([t,n])=>`<button data-act="wrtab" data-t="${t}" class="${WEAR.tab===t?'on':''}">${n}</button>`).join('')}</div>`+
    WEAR_T.map(([t])=>`<div class="wpane" data-t="${t}"${WEAR.tab===t?'':' style="display:none"'}><div class="doll wdoll">${WEAR_G[t].map(r=>r.map(sl=>wearCell(t,sl)).join('')).join('')}</div><div class="wnote">${note[t]()}</div></div>`).join('')+'</div>';}
beltStrip=function(){return '';};
invcHtml=function(){const sel=findItem(invSel);let base=null;try{base=statsFor(P);}catch(e){}
  if(sel&&WEAR.auto!==sel.id){WEAR.auto=sel.id;const t=wearTabOf(sel);if(t)WEAR.tab=t;}
  const F=[['all','All'],['gear','Gear'],['imps','Implants'],['other','Other']];
  const pick=it=>invF==='all'||(invF==='gear'?it.kind==='gear':invF==='imps'?isImp(it):!(it.kind==='gear'||isImp(it)));
  const L=P.inv.filter(pick);let cells=L.map(it=>invcTile(it,{base})).join('');if(invF==='all')for(let i=L.length;i<24;i++)cells+='<div class="ivt empty"></div>';
  const ups=P.inv.filter(it=>invcCmpable(it)&&reqMet(it)&&invcVerdict(invcDiff(it,base))==='up').length;
  return invcTabs()+`<div class="ivc"><div>${wearHtml()}${invcStrip()}</div>
  <div><div class="ichips">${F.map(([k,n])=>`<button class="ltchip${invF===k?' on':''}" data-act="ifilt" data-f="${k}">${n}</button>`).join('')}${ups?`<span class="ivups">▲ ${ups} upgrade${ups>1?'s':''} in your pack</span>`:''}</div>
  <div class="pack">${cells||'<div style="opacity:.6;grid-column:1/-1">Nothing here.</div>'}</div>${invcDetail(sel,base)}${lootFChips()}</div></div>`;};
function wearShow(t){WEAR.tab=t;pbody.querySelectorAll('.wtabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));pbody.querySelectorAll('.wpane').forEach(p=>{p.style.display=p.dataset.t===t?'':'none';});}
/* ---- Skills window: AO layout ---- */
const IPC=[['abil','Abilities',ATTRS],['body','Body',['body','pool','brawl','dimach']],['melee','Melee',['melee','parry','fast','sneak']],
  ['ranged','Ranged',['ranged','aimed','fling','burst','fauto']],['speed','Speed',['evade','run','minit','rinit','pinit','winit']],['trade','Trade & Repair',['fab','ia','bne']],
  ['nano','Nano & Aiding',['weave','treat','faid','nres']],['spy','Spying',['conceal','percep','trapd']],['nav','Navigation',['mapnav','vehic']]];
const SKW={cat:'over',pend:{},rep:null};
const ipTb=s=>ATTRS.includes(s)?P.ab:P.sb,ipCap=s=>ATTRS.includes(s)?attrCap(s):skillCap(s);
const ipPendN=()=>Object.values(SKW.pend).reduce((a,n)=>a+n,0),ipPendSp=()=>Object.keys(SKW.pend).reduce((a,s)=>a+SKW.pend[s]*costOf(s),0);
{const _r=raise;raise=function(s,n){const k=_r.apply(this,arguments);if(k&&panelOpen==='skills'){SKW.pend[s]=(SKW.pend[s]||0)+k;SKW.rep=null;}return k;};}
function ipDown(s){const n=SKW.pend[s]|0,tb=ipTb(s);if(!n||!(tb[s]>0))return false;tb[s]--;if(!tb[s])delete tb[s];P.sp+=costOf(s);
  if(n>1)SKW.pend[s]=n-1;else delete SKW.pend[s];if(SKW.rep){if(SKW.rep[s]>1)SKW.rep[s]--;else delete SKW.rep[s];}calcStats();save();return true;}
function ipUndo(quiet){let n=0;for(const s in SKW.pend){const tb=ipTb(s),k=Math.min(SKW.pend[s],tb[s]||0);tb[s]=(tb[s]||0)-k;if(!tb[s])delete tb[s];P.sp+=k*costOf(s);n+=k;}
  SKW.pend={};SKW.rep=null;if(n){calcStats();save();if(!quiet)toast('Skill changes undone ('+n+' point'+(n>1?'s':'')+' back)');}return n;}
function ipCommit(){const n=ipPendN();SKW.pend={};SKW.rep=null;save();if(n)toast('✔ Skill changes saved');return n;}
function ipResolve(){if(!ipPendN())return;let keep=true;try{keep=confirm('Keep the skill point changes you made?\n\nOK saves them. Cancel undoes them.');}catch(e){}if(keep)ipCommit();else ipUndo();}
{const _cp=closePanel;closePanel=function(){if(panelOpen==='skills')ipResolve();return _cp.apply(this,arguments);};}
{const _op=openPanel;openPanel=function(t,h,k){if(panelOpen==='skills'&&k!=='skills')ipResolve();return _op.apply(this,arguments);};}
{const _rs=respec;respec=function(){SKW.pend={};SKW.rep=null;return _rs.apply(this,arguments);};}
{const _sg=startGame;startGame=function(){SKW.pend={};SKW.rep=null;return _sg.apply(this,arguments);};}
// what a sensible player of this profession trains, as relative weights (cheap skills for the profession get more)
function ipWeights(){const W={},ok=s=>SKILLS.includes(s)||ATTRS.includes(s);const add=(s,w)=>{if(s&&ok(s))W[s]=(W[s]||0)+w;};
  const main=recoMain(),role=ROLE[P.prof]||'dps',wt=P.eq.weapon&&P.eq.weapon.wt,WT=WTYPES[wt];add(main,10);
  const tr=TRICKLE[main]||TRICKLE.wpn;if(tr)for(const a in tr)add(a,6*tr[a]);
  add('body',role==='tank'?7:4);add('evade',role==='tank'?2:3);add('treat',role==='healer'?6:2);add('pool',role==='dps'&&main!=='weave'?2:4);if(main!=='weave')add('weave',0.6);
  add('sta',2);const F=AFAM[PROF_FAM[P.prof]];if(F)add(F.attr,1.5);
  add(main==='weave'?'winit':WT&&WT.melee?'minit':'rinit',2);add('pinit',0.6);
  try{for(const s of specList())add(s,2);}catch(e){}
  add('nres',1.2);if(WT&&WT.melee)add('parry',1.5);add('run',1.2);add('faid',1);
  for(const s of ['conceal','percep','trapd','bne','mapnav','vehic','sneak'])add(s,0.4);add('fab',0.3);add('ia',0.3);
  for(const s in W)W[s]/=Math.sqrt(costOf(s));return W;}
// AO's "Suggested IP distribution": meet Weave and pack-upgrade requirements first, then spread the rest by weight. Staged, not saved.
function ipSuggest(){const sp0=P.sp,got={};const bump=(s,n)=>{const tb=ipTb(s),c=costOf(s);let k=0;while(k<n&&P.sp>=c&&(tb[s]||0)<ipCap(s)){tb[s]=(tb[s]||0)+1;P.sp-=c;k++;}if(k)got[s]=(got[s]||0)+k;return k;};
  const need={},want=(s,v)=>{if((SKILLS.includes(s)||ATTRS.includes(s))&&v>(need[s]||0))need[s]=v;};
  for(const id of P.known||[]){const w=WEAVES[id];if(w&&(w.lvl||1)<=P.level)for(const r of (w.req||[]))want(r.s,r.v);}
  let base=null;try{base=statsFor(P);}catch(e){}
  for(const it of P.inv){if(!invcCmpable(it)||reqMet(it))continue;const v=invcVerdict(invcDiff(it,base));if(v!=='up'&&v!=='mix')continue;for(const r of (it.req||[]))if(r.v-eff(r.s)<=40)want(r.s,r.v);}
  const reqBudget=Math.floor(sp0*0.6);
  for(let pass=0;pass<3;pass++){calcStats();let any=false;for(const s in need){const d=need[s]-eff(s);if(d<=0)continue;if(sp0-P.sp>=reqBudget)break;if(bump(s,d))any=true;}if(!any)break;}
  const W=ipWeights(),added={};let g=0;
  while(g++<30000){let best=null,bv=1e9;for(const s in W){if(costOf(s)>P.sp||(ipTb(s)[s]||0)>=ipCap(s))continue;const v=((added[s]||0)+1)/W[s];if(v<bv){bv=v;best=s;}}
    if(!best)break;bump(best,1);added[best]=(added[best]||0)+1;}
  calcStats();save();for(const s in got)SKW.pend[s]=(SKW.pend[s]||0)+got[s];SKW.rep=got;SKW.cat='rep';return got;}
function ipOrder(){const L=[];for(const [,,list] of IPC)for(const s of list)if(!L.includes(s))L.push(s);for(const s of SKILLS)if(!L.includes(s))L.push(s);return L;}
function ipRepHtml(){const R=SKW.rep||{},L=ipOrder().filter(s=>R[s]);
  return `<div class="aorep"><p>The automatic skill point distribution has now completed.</p><p>You are welcome to make adjustments to better fit your wishes.</p><p>You have to save changes before closing this window to keep them.</p><p>The following skills have been modified:</p>
    ${L.length?`<div class="aorepg">${L.map(s=>`<div><span>${esc(STATN[s]||s)}</span><b>${R[s]}</b></div>`).join('')}</div>`:'<p style="opacity:.7">Nothing: every useful skill is at its cap, or you have no points left.</p>'}</div>`;}
function ipBuild(){const body=pbody;if(body.querySelector('.aosk'))return;
  const rows={};body.querySelectorAll('.sk').forEach(r=>{const b=r.querySelector('[data-act="raise"]');if(b&&!rows[b.dataset.s])rows[b.dataset.s]=r;});if(!Object.keys(rows).length)return;
  // overview: name bar, tier bar, then the Build CV overview pane (suggestions, summary, buffs, reset), then anything else left over
  const over=document.createElement('div');const nb=body.querySelector(':scope > .namebar'),tbar=body.querySelector(':scope > .tierbar');if(nb)over.appendChild(nb);if(tbar)over.appendChild(tbar);
  const ov=body.querySelector('.skpane[data-t="over"]');if(ov){ov.style.display='';over.appendChild(ov);}
  const wnote=[...body.querySelectorAll('.stats')].find(x=>/weapon style/.test(x.textContent));
  let sug=new Set();try{sug=new Set(recoSkills().map(x=>x.s));}catch(e){}
  const used=new Set(),cats=[];
  for(const [k,n,list] of IPC){const have=list.filter(s=>rows[s]&&!used.has(s));have.forEach(s=>used.add(s));if(have.length)cats.push({k,n,list:have});}
  const rest=Object.keys(rows).filter(s=>!used.has(s));if(rest.length)cats.push({k:'other',n:'Other',list:rest});
  if(SKW.cat!=='rep'&&SKW.cat!=='over'&&!cats.some(c=>c.k===SKW.cat))SKW.cat=cats[0].k;if(SKW.cat==='rep'&&!SKW.rep)SKW.cat=cats[0].k;
  const pn=ipPendN();
  const wrap=document.createElement('div');wrap.className='aosk';
  wrap.innerHTML=`<div class="aohead"><span>Available Skill Points:</span><b>${P.sp}</b></div><div class="aobody"><div class="aoleft"><button class="aopill aosug" data-act="ipsug">Suggested distribution</button>`+
    cats.map(c=>`<button class="aopill aocat${SKW.cat===c.k?' on':''}" data-act="ipcat" data-t="${c.k}">${esc(c.n)}${c.list.some(s=>sug.has(s))?' <span class="sktstar">⭐</span>':''}${c.list.some(s=>SKW.pend[s])?' <span class="ipp">●</span>':''}</button>`).join('')+
    `<button class="aopill aocat${SKW.cat==='over'?' on':''}" data-act="ipcat" data-t="over">⭐ Overview</button></div><div class="aoright"><div class="aoinfo"></div><div class="aomain"></div></div></div>
    <div class="aofoot"><span class="aopend">${pn?'<b class="ipp">'+pn+' point'+(pn>1?'s':'')+' not saved</b> ('+ipPendSp()+' SP)':'No unsaved changes'}</span>${pn?'<button class="sbtn alt" data-act="ipundo">Undo</button>':''}<button class="sbtn${pn?'':' locked'}" data-act="ipsave"${pn?'':' disabled'}>Save Changes</button><button class="sbtn alt" data-act="ipclose">Close</button></div>`;
  const main=wrap.querySelector('.aomain'),panes=[];
  const mkPane=(k,info)=>{const p=document.createElement('div');p.className='aopane';p.dataset.t=k;p.dataset.info=info;main.appendChild(p);panes.push(p);return p;};
  for(const c of cats){const p=mkPane(c.k,c.n+' · '+c.list.length+' skill'+(c.list.length>1?'s':'')+'. +1 / +5 stage points; − takes back unsaved ones.');
    if(wnote&&(c.k==='melee'||c.k==='ranged'))p.appendChild(c.k==='melee'?wnote:wnote.cloneNode(true));
    const g=document.createElement('div');g.className='skgrid';
    for(const s of c.list){const r=rows[s];const n=SKW.pend[s]|0;if(n){r.classList.add('pend');const v=r.querySelector('.skv');if(v)v.insertAdjacentHTML('afterbegin',`<span class="ipp">+${n}</span> `);
        const b=r.querySelector('[data-act="raise"]');if(b)b.insertAdjacentHTML('beforebegin',`<button class="sbtn alt" data-act="ipdown" data-s="${s}" title="Take back one unsaved point">−</button>`);}
      g.appendChild(r);}
    p.appendChild(g);}
  const po=mkPane('over','Overview: your name, tier, suggestions, summary, active buffs and the full reset.');po.appendChild(over);
  if(SKW.rep){const pr=mkPane('rep','Suggested distribution');pr.innerHTML=ipRepHtml();}
  body.innerHTML='';body.appendChild(wrap);ipShow(SKW.cat);}
function ipShow(t){SKW.cat=t;let info='';pbody.querySelectorAll('.aopane').forEach(p=>{const on=p.dataset.t===t;p.style.display=on?'':'none';if(on)info=p.dataset.info;});
  pbody.querySelectorAll('.aocat').forEach(b=>b.classList.toggle('on',b.dataset.t===t));const i=pbody.querySelector('.aoinfo');if(i)i.textContent=info;}
{const _os=openSkills;openSkills=function(){_os.apply(this,arguments);try{ipBuild();}catch(e){console.error(e);}};}
{const _s3=stage3Act;stage3Act=function(a,b){
  if(a==='wrtab'){wearShow(b.dataset.t);return true;}
  if(a==='wropen'){openWardrobe(false);return true;}
  if(a==='ipcat'){ipShow(b.dataset.t);return true;}
  if(a==='ipsug'){if(P.sp<=0){warn('No skill points to distribute');return true;}const g=ipSuggest();if(!Object.keys(g).length)warn('Nothing to raise: your useful skills are at their caps');openSkills();return true;}
  if(a==='ipdown'){ipDown(b.dataset.s);openSkills();return true;}
  if(a==='ipundo'){ipUndo();openSkills();return true;}
  if(a==='ipsave'){ipCommit();openSkills();return true;}
  if(a==='ipclose'){closePanel();return true;}
  return _s3(a,b);};}
(function(){if(document.getElementById('dmcss'))return;const st=document.createElement('style');st.id='dmcss';st.textContent=`
.wear{display:flex;flex-direction:column;gap:0}
.wtabs{display:flex;gap:2px;padding:0 6px}
.wtabs button{flex:1;padding:5px 4px;font-size:12px;font-weight:800;border-radius:9px 9px 0 0;background:rgba(255,255,255,.05);border:1px solid rgba(255,190,110,.2);border-bottom:0;color:#d8c8b4;min-height:30px}
.wtabs button.on{background:rgba(255,190,110,.18);color:#fff;border-color:rgba(255,190,110,.45)}
.wdoll{grid-template-rows:repeat(5,60px);justify-content:center}
.wpane .wdoll{border-top-left-radius:4px;border-top-right-radius:4px}
.wnote{font-size:11.5px;opacity:.8;margin:5px 2px 8px;max-width:200px}
.doll .ivt .il{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 2px}
.aosk{display:flex;flex-direction:column;gap:8px}
.aohead{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:21px;font-weight:800;letter-spacing:.02em}
.aohead b{color:#ffc85a;font-size:25px}
.aobody{display:grid;grid-template-columns:180px minmax(0,1fr);gap:10px;align-items:start}
.aoleft{display:flex;flex-direction:column;gap:6px;padding:9px;border:1px solid rgba(255,190,110,.25);border-radius:10px;background:rgba(0,0,0,.25);position:sticky;top:0}
.aopill{border-radius:999px;padding:7px 10px;font-size:13px;font-weight:700;background:linear-gradient(#3a2a1c,#22170f);border:1px solid rgba(255,190,110,.35);color:#f3e6d3;text-align:center;min-height:34px}
.aopill.on{background:linear-gradient(#6a4a22,#3a2810);border-color:#ffc85a;color:#fff}
.aosug{margin-bottom:6px;border-color:#5ff2ff;color:#bff8ff}
.aoright{display:flex;flex-direction:column;gap:8px;min-width:0}
.aoinfo{padding:7px 10px;border:1px solid rgba(255,190,110,.25);border-radius:10px;background:rgba(0,0,0,.25);font-size:13px;min-height:20px}
.aomain{padding:10px;border:1px solid rgba(255,190,110,.25);border-radius:10px;background:rgba(0,0,0,.2);min-height:260px}
.aofoot{display:flex;gap:8px;justify-content:flex-end;align-items:center;flex-wrap:wrap;position:sticky;bottom:-14px;background:rgba(28,16,10,.97);padding:8px 0}
.aofoot .aopend{margin-right:auto;font-size:13px;opacity:.9}
.aorep p{margin:0 0 6px}.aorepg{columns:2;column-gap:28px;margin-top:12px}.aorepg div{display:flex;justify-content:space-between;gap:10px;break-inside:avoid;padding:1px 0}
.aopane .sk{margin:0;padding:6px 8px}.aopane .skv{font-size:19px;min-width:40px}
.aopane .sk .sbtn{padding:6px 8px;min-width:36px;min-height:36px}
.aopane .sk .st[style*="opacity"]{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px}
.sk.pend{box-shadow:inset 3px 0 0 #5ff2ff}.ipp{color:#5ff2ff;font-size:12px;font-weight:800}
@media (max-width:760px){.aobody{grid-template-columns:minmax(0,1fr)}.aoleft{flex-direction:row;flex-wrap:nowrap;overflow-x:auto;position:static;padding:6px}.aopill{padding:5px 9px;font-size:12px;min-height:30px;white-space:nowrap;flex:0 0 auto}.aosug{margin-bottom:0}.aohead{font-size:16px}.aohead b{font-size:19px}.aorepg{columns:1}.aomain{min-height:0}}
`;document.head.appendChild(st);})();
function dmExports(){return {XSL,XS_KEYS,XIMP,IMPL,WEAR,WEAR_G,IPC,SKW,genX,ipWeights,ipSuggest,ipDown,ipUndo,ipCommit,wearHtml,wearShow,ipShow};}
