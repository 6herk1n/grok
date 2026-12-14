/* ================= Build EZ (2026-12-14, Claude): Alien Invasion extras: Legion armour, viral weapons, Clinique Plastique =================
   - Legion armour (AO Kyr'Ozch alien armour): Legion enemies (invasions, Legion levels, breaches) drop Legion Bio-Material.
     🧪 Upgrades › Analyse it with a Structural Analyzer (trader, Lv 30+) into one of six types, then build an Epic armour
     piece of that type: Strong, Supple, Enduring, Observant, Arithmetic or Spiritual (AO's six alien armour types).
   - Viral weapons (AO viral weapon upgrades): Legion bosses drop Viral Serum; two of them upgrade any weapon once:
     +10% damage, +4% power, +2% crit.
   - Clinique Plastique (AO's appearance clinic): ⋯ menu › 💉 Clinique Plastique in Halden's Rest: skin tone, height and build
     (looks only; stats untouched), saved in P.clothing (cp). */
Object.assign(MATS,{biomat:{n:'Legion Bio-Material',ic:'🧫'},analyzer:{n:'Structural Analyzer',ic:'🔬'},viral:{n:'Viral Serum',ic:'🦠'},
  bio_str:{n:'Bio-Material: Strong',ic:'🧬'},bio_sup:{n:'Bio-Material: Supple',ic:'🧬'},bio_end:{n:'Bio-Material: Enduring',ic:'🧬'},
  bio_obs:{n:'Bio-Material: Observant',ic:'🧬'},bio_ari:{n:'Bio-Material: Arithmetic',ic:'🧬'},bio_spi:{n:'Bio-Material: Spiritual',ic:'🧬'}});
const AI_TYPES={bio_str:{n:'Strong',b:['str','sta','body']},bio_sup:{n:'Supple',b:['agi','evade','run']},bio_end:{n:'Enduring',b:['sta','hp','body']},
  bio_obs:{n:'Observant',b:['sen','crit','percep']},bio_ari:{n:'Arithmetic',b:['int','weave','fab']},bio_spi:{n:'Spiritual',b:['psy','en','pool']}};
const AIC={type:'bio_str'};
UPR.push(
  {id:'analyse',n:'Analyse Legion Bio-Material',ic:'🔬',d:'A Structural Analyzer reads one Bio-Material into one of six armour types (random, like AO).',
    make:false,mats:[['biomat',1],['analyzer',1]],sk:'fab',req:()=>Math.max(1,fabReq(P.level*5)-120),
    apply:()=>{const k=pick(Object.keys(AI_TYPES));bagAdd({kind:'mat',mt:k,ql:clamp(P.level*5,1,IMPQL_MAX())},1);return 'Bio-Material: '+AI_TYPES[k].n;}},
  {id:'alienarm',n:'Legion armour piece',ic:'🧬',d:'An Epic armour piece at your level built from analysed Bio-Material: pick the type and the slot below (AO alien armour).',
    make:true,lv:30,mats:()=>[[AIC.type,1],['scrap',2]],sk:'fab',req:()=>fabReq(P.level*5)-60,
    apply:()=>{const A=AI_TYPES[AIC.type],s=UPC.slot;const it=genItem(P.level,s,3,{fam:PROF_FAM[P.prof]});it.alien=AIC.type;it.name=A.n+' Legion '+SLOTN[s];
      it.bonus=A.b.map(st=>({s:st,v:Math.max(1,bonusVal(st,P.level,1.25))}));P.inv.push(it);return it.name;}},
  {id:'viral',n:'Viral weapon upgrade',ic:'🦠',d:'Two Viral Serums upgrade any weapon once: +10% damage, +4% power, +2% crit (AO viral weapons).',
    tgt:it=>it.kind==='gear'&&it.slot==='weapon'&&!it.viral,mats:[['viral',2]],sk:'fab',req:it=>fabReq(itemQL(it))-40,
    apply:it=>{it.viral=1;it.dmg=Math.round(it.dmg*1.1);for(const [s,v] of [['power',4],['crit',2]]){const x=it.bonus.find(b=>b.s===s);if(x)x.v+=v;else it.bonus.push({s,v});}it.name='Viral '+it.name;return it.name;}});
// type + slot pickers for the Legion armour recipe
{const _uh=upHtml;upHtml=function(){let h=_uh.apply(this,arguments);if(UPC.rec!=='alienarm')return h;
  const pick_=`<div class="h4">Type</div><div class="chips">${Object.keys(AI_TYPES).map(k=>`<button class="chip${k===AIC.type?' on':''}" data-act="aitype" data-k="${k}">${AI_TYPES[k].n} (${bag().filter(o=>o.kind==='mat'&&o.mt===k).reduce((a,o)=>a+o.n,0)})</button>`).join('')}</div>`+
    `<div class="h4">Slot</div><div class="chips">${UP_VEIL.map(s=>`<button class="chip${s===UPC.slot?' on':''}" data-act="upslot" data-s="${s}">${SLOTN[s]}</button>`).join('')}</div>`;
  return h.replace('<div class="h4" style="margin-top:8px">Requirements</div>',pick_+'<div class="h4" style="margin-top:8px">Requirements</div>');};}
// drops + trader
function aiOnKill(e){if(SIMP||SIMST||!e||e.ally||e.guard||!isLegion(e))return;const q=clamp((e.lv||P.level)*5,1,IMPQL_MAX());
  if(Math.random()<(e.boss?0.8:0.06)){bagAdd({kind:'mat',mt:'biomat',ql:q},1);log('🧫 <b>Legion Bio-Material</b> · 🛠 Tradeskills › 🧪 Upgrades');}
  if(e.boss&&Math.random()<0.5){bagAdd({kind:'mat',mt:'viral',ql:q},1);log('🦠 <b>Viral Serum</b> · 🛠 Tradeskills › 🧪 Upgrades');}}
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;_ke(e);if(e&&!was&&e.dead)try{aiOnKill(e);}catch(x){}};}
{const _tv=tsVendorHtml;tsVendorHtml=function(){const h=_tv.apply(this,arguments);if(P.level>=30&&!tsStock.some(x=>x.o.mt==='analyzer')){tsStock.push({o:{kind:'mat',mt:'analyzer',ql:1},pr:60+P.level*2});return _tv.apply(this,arguments);}return h;};}
{const _s3=stage3Act;stage3Act=function(a,b){if(a==='aitype'){AIC.type=b.dataset.k;openCraft('up');return true;}return _s3(a,b);};}
// ---------- Clinique Plastique ----------
const CP_SKIN=[null,0xf1d1b5,0xe0b28e,0xc68e63,0xa87a58,0x8a5a3a,0x6b4a32,0x4a3020,0x9aa0b8,0x7ab0a0,0xb08ac0];
const CP_H=[0.9,0.95,1,1.05,1.1],CP_W=[0.9,0.95,1,1.07,1.15];
{const _nc=normCloth;normCloth=function(c){const o=_nc.apply(this,arguments);const p=c&&c.cp;if(p&&typeof p==='object')o.cp={s:clamp(p.s|0,0,CP_SKIN.length-1),h:clamp(p.h??2,0,4)|0,w:clamp(p.w??2,0,4)|0};return o;};}
const cpOf=()=>{const CL=P.clothing||(P.clothing={});return CL.cp||(CL.cp={s:0,h:2,w:2});};
{const _bp=buildPlayerModel;buildPlayerModel=function(){const r=_bp.apply(this,arguments);try{cpApply();}catch(e){}return r;};}
function cpApply(){if(!PM||!PM.g)return;const c=cpOf(),br=breedOf(P);const h=CP_H[c.h]||1,w=CP_W[c.w]||1;PM.g.scale.set(br.w*w,br.h*h,br.w*w);
  const sk=CP_SKIN[c.s];if(sk==null)return;PM.g.traverse(m=>{if(m.isMesh&&m.material&&m.material.color&&m.material.color.getHex()===br.skin){m.material=m.material.clone();m.material.color.setHex(sk);}});}
function cpCanUse(){const g=regionAt(P.pos.x,P.pos.z);return g.id==='town'&&!DUN;}
function openClinique(){const c=cpOf();const hex=n=>'#'+n.toString(16).padStart(6,'0');let h=`<div class="stats">Clinique Plastique (AO's appearance clinic): change how you look. Looks only, your breed's stats don't change. ${cpCanUse()?'':'<b>Visit the clinic in Halden\'s Rest to make changes.</b>'}</div>`;
  h+=`<div class="h4">Skin tone</div><div class="chips">${CP_SKIN.map((s,i)=>`<button class="chip${c.s===i?' on':''}" data-act="cpset" data-k="s" data-v="${i}">${s==null?'Breed default':`<span style="display:inline-block;width:16px;height:16px;border-radius:50%;background:${hex(s)};vertical-align:middle"></span>`}</button>`).join('')}</div>`;
  h+=`<div class="h4">Height</div><div class="chips">${['Short','Shorter','Normal','Taller','Tall'].map((n,i)=>`<button class="chip${c.h===i?' on':''}" data-act="cpset" data-k="h" data-v="${i}">${n}</button>`).join('')}</div>`;
  h+=`<div class="h4">Build</div><div class="chips">${['Slim','Lean','Normal','Broad','Heavy'].map((n,i)=>`<button class="chip${c.w===i?' on':''}" data-act="cpset" data-k="w" data-v="${i}">${n}</button>`).join('')}</div>`;
  h+=`<div class="stats" style="opacity:.8">Face, hair and body type are at your apartment mirror.</div>`;openPanel('💉 CLINIQUE PLASTIQUE',h,'cp');}
{const _s3=stage3Act;stage3Act=function(a,b){if(a==='cpset'){if(!cpCanUse()){warn('Visit the clinic in Halden\'s Rest');return true;}const c=cpOf();c[b.dataset.k]=+b.dataset.v;buildPlayerModel();save();openClinique();return true;}return _s3(a,b);};}
menuAdd('#bClinic','💉 Clinique Plastique',()=>openClinique());
function aiExports(){return {AI_TYPES,AIC,aiOnKill,openClinique,cpApply,cpOf};}
