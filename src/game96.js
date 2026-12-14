/* ================= Build ET (2026-12-14, Claude): Reach depth: Specialisations, Umbral Chips (DOJA chips), allegiance ranks =================
   The Reach (game71) already has AO's Sanctuaries, Gardens + keys, Spirits, Redeemed/Unredeemed (Lightbound/Hollowsworn) and the
   Shadowbreed (Umbral Familiar). This adds the rest of AO's Shadowlands progression:
   - Umbral Chips (AO DOJA chips): drop from Reach enemies (more from elites, dynas and Keyguardians). Hand them in from the
     Reach panel while you stand in the Reach with an allegiance; they raise your allegiance rank 0-10 (AO's faction titles).
     Each rank makes your Garden blessing 10% stronger.
   - Specialisations 1-4 (AO's Professor Dedlock specialisation quests): Lv 160/175/190/205, a number of Garden Keys and
     Umbral Marks. Each one: +3% power, +2% max health, Umbral gear bought or dropped is 5% stronger, the Familiar hits 25% harder.
   Character state P.rxs {v,spec,writs,pts} via a futureFields wrapper. Panel: two extra tabs in openReach. */
const RXS_VER=1,RXS_RANK=[0,10,25,50,90,140,200,280,380,500,650];
const RXS_TITLE={light:['Unsworn','Lightbound Initiate','Acolyte of Light','Lightkeeper','Dawnwarden','Radiant Adept','Sunward Knight','Keeper of the Flame','High Luminant','Dawnlord','Light Incarnate'],
  hollow:['Unsworn','Hollow Initiate','Shade-touched','Duskwalker','Gloomwarden','Umbral Adept','Voidward Knight','Keeper of the Dark','High Hollow','Nightlord','Hollow Incarnate']};
const RXS_SPEC=[null,{lv:160,keys:1,marks:120,n:'Specialisation I'},{lv:175,keys:2,marks:220,n:'Specialisation II'},{lv:190,keys:4,marks:360,n:'Specialisation III'},{lv:205,keys:6,marks:520,n:'Specialisation IV'}];
function normRxs(o){o=o&&typeof o==='object'?o:{};return {v:RXS_VER,spec:clamp(o.spec|0,0,4),writs:Math.max(0,o.writs|0),pts:Math.max(0,o.pts|0)};}
function rxs(c){c=c||P;if(!c.rxs||c.rxs.v!==RXS_VER)c.rxs=normRxs(c.rxs);return c.rxs;}
{const _ff=futureFields;futureFields=function(s){return Object.assign(_ff.apply(this,arguments),{rxs:normRxs((s||{}).rxs)});};}
const rxsRank=c=>{const p=rxs(c).pts;let r=0;for(let i=0;i<RXS_RANK.length;i++)if(p>=RXS_RANK[i])r=i;return r;};
const rxsTitle=c=>{const R=rxi(c);return R.al?RXS_TITLE[R.al][rxsRank(c)]:'Unsworn';};
const rxsInReach=()=>!!(typeof DUN!=='undefined'&&DUN&&(DUN.reach||(DUN.D&&DUN.D.reach)));
// stats: specialisations
{const _sf=statsFor;statsFor=function(c){const s=_sf.apply(this,arguments);const n=c&&c.rxs?c.rxs.spec|0:0;if(!n)return s;
  s.power=(s.power||0)+3*n;s.maxHp=Math.round(s.maxHp*(1+0.02*n));return s;};}
// stronger blessing per rank
for(const k in RX_AL){const A=RX_AL[k],_b=A.bless;A.bless=function(L){const m=_b.apply(this,arguments),f=1+0.1*rxsRank();const o={};for(const s in m)o[s]=Math.round(m[s]*f*10)/10;return o;};}
// Umbral gear +5% per specialisation
{const _ui=umbralItem;umbralItem=function(slot,lvl){const it=_ui.apply(this,arguments);const n=rxs().spec|0;if(it&&n){const f=1+0.05*n;if(it.dmg)it.dmg=Math.round(it.dmg*f);if(it.armor)it.armor=Math.round(it.armor*f);}return it;};}
// Familiar hits harder per specialisation
{const _fk=KIND.familiar;KIND.familiar=function(t,a){const n=rxs().spec|0;return _fk.call(this,t,n?Object.assign({},a,{k:a.k*(1+0.25*n)}):a);};}
// writ drops
function rxsOnKill(e){if(SIMP||SIMST||!e||e.ally||e.guard||!rxsInReach())return;let n=0;
  if(e.rxKind==='keyg')n=2;else if(e.rxKind)n=3;else if(e.boss)n=2;else if((e.elite||e.rare)&&Math.random()<0.25)n=1;else if(Math.random()<0.06)n=1;
  if(!n)return;rxs().writs+=n;floatText(tmpV.set(P.pos.x,P.pos.y+3.2,P.pos.z),'+'+n+' 🔘','xp');log('🔘 <b>+'+n+' Umbral Chip'+(n>1?'s':'')+'</b> · hand them in from 🌑 Reach › 🔘 Chips');}
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;_ke(e);if(e&&!was&&e.dead)try{rxsOnKill(e);}catch(x){}};}
function rxsHandIn(){const X=rxs(),R=rxi();if(!R.al){warn('Choose an allegiance with the Arbiter first');return false;}if(!rxsInReach()){warn('Hand Chips in while you are in the Reach');return false;}
  if(!X.writs){warn('You have no Umbral Chips');return false;}const r0=rxsRank();X.pts+=X.writs;const n=X.writs;X.writs=0;const r1=rxsRank();SFX.quest();
  log('📜 Handed in <b>'+n+' Umbral Chip'+(n>1?'s':'')+'</b> · '+X.pts+' allegiance points');if(r1>r0)banner(RX_AL[R.al].ic+' '+rxsTitle().toUpperCase(),'Allegiance rank '+r1+' · Garden blessing +'+(r1*10)+'%');save();return true;}
function rxsSpecCheck(){const X=rxs(),R=rxi(),n=X.spec+1,S0=RXS_SPEC[n];if(!S0)return null;const keys=Object.keys(R.keys).length;
  const L=[[P.level>=S0.lv,'Level '+S0.lv+' (you are '+P.level+')'],[keys>=S0.keys,S0.keys+' Garden Key'+(S0.keys>1?'s':'')+' (you hold '+keys+')'],[R.marks>=S0.marks,S0.marks+' ◐ Umbral Marks (you hold '+R.marks+')'],[!!R.al,'An allegiance']];
  return {n,S0,L,ok:L.every(x=>x[0])};}
function rxsSpecDo(){const c=rxsSpecCheck();if(!c||!c.ok){warn('Requirements not met');return false;}rxi().marks-=c.S0.marks;rxs().spec=c.n;calcStats();SFX.level();
  banner('🎓 '+c.S0.n.toUpperCase(),'+3% power · +2% health · stronger Umbral gear and Familiar');log('🎓 <b>'+c.S0.n+'</b> complete.');save();return true;}
function rxsHtml(t){const X=rxs(),R=rxi();let h='';
  if(t==='writ'){const r=rxsRank(),nx=RXS_RANK[r+1];h+=`<div class="stats">Umbral Chips drop from the Reach's enemies (more from elites, dynas and Keyguardians). Hand them in while you're in the Reach to rise in your allegiance. Each rank makes your Garden blessing 10% stronger.</div>`+
    `<div class="item" style="display:block;cursor:default">${R.al?RX_AL[R.al].ic:'⚖️'} <b>${esc(rxsTitle())}</b> · rank ${r}/10<br><small>${X.pts} points${nx!=null?' · next rank at '+nx:' · top rank'} · 🔘 ${X.writs} Chip${X.writs===1?'':'s'} held · blessing +${r*10}%</small></div>`+
    `<button class="sbtn${X.writs&&R.al&&rxsInReach()?'':' locked'}" data-act="rxswrit">🔘 Hand in ${X.writs} Chip${X.writs===1?'':'s'}</button>`+(R.al?'':'<div class="stats" style="margin-top:6px">Choose an allegiance with the Arbiter at the Threshold Sanctuary first.</div>');}
  else{h+=`<div class="stats">Specialisations deepen what the Reach has taught you. Each one: +3% power, +2% max health, Umbral gear 5% stronger, your Umbral Familiar 25% stronger.</div>`;
    for(let n=1;n<=4;n++){const S0=RXS_SPEC[n],done=X.spec>=n;h+=`<div class="jrow${done?' done':''}"><span class="jn">${done?'✔':n===X.spec+1?'•':'🔒'}</span><span style="flex:1"><b>${S0.n}</b> <span style="opacity:.7">· Lv ${S0.lv} · ${S0.keys} key${S0.keys>1?'s':''} · ${S0.marks} ◐</span></span></div>`;}
    const c=rxsSpecCheck();if(c){h+=`<div class="h4" style="margin-top:8px">${c.S0.n}</div>`+c.L.map(([ok,t])=>`<div class="${ok?'up':'down'}">${ok?'✔':'✖'} ${esc(t)}</div>`).join('')+`<button class="sbtn${c.ok?'':' locked'}" data-act="rxsspec" style="margin-top:6px">🎓 Complete ${c.S0.n}</button>`;}
    else h+='<div class="stats">All four specialisations complete.</div>';}
  return h;}
{const _or=openReach;openReach=function(tab){if(tab)RXP.tab=tab;const t=RXP.tab;_or.apply(this,arguments);const tb=pbody.querySelector('.tabs');
  if(tb)for(const [k,n] of [['writ','🔘 Chips'],['spec','🎓 Specialisation']])tb.insertAdjacentHTML('beforeend',`<button data-act="rxtab" data-t="${k}" class="${t===k?'on':''}">${n}</button>`);
  if(t==='writ'||t==='spec')pbody.insertAdjacentHTML('beforeend',rxsHtml(t));};}
{const _s3=stage3Act;stage3Act=function(a,b){if(a==='rxswrit'){rxsHandIn();openReach('writ');return true;}if(a==='rxsspec'){rxsSpecDo();openReach('spec');return true;}return _s3(a,b);};}
function rxsExports(){return {RXS_RANK,RXS_SPEC,rxs,rxsRank,rxsTitle,rxsHandIn,rxsSpecCheck,rxsSpecDo,rxsOnKill};}
