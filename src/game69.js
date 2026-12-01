/* ================= Build DC (2026-12-01, Claude): procs (AO's Lost-Eden research procs) =================
   Every profession has six procs (`PROCS`): three Type 1 and three Type 2. You slot one of each in the 🔬 Research panel
   (`openResearch` wrapper, actions `procsel`). The Type 1 slot opens at Lv `PROC_SLOT[1]` (20), Type 2 at `PROC_SLOT[2]` (30); each proc
   has its own unlock level. The first proc of a slot is slotted for you when the slot opens (`procAuto`), you can change it any time.
   Triggers: 'hit' procs roll when your attack or Weave damages an enemy (dmgEnemy wrapper; only your own typed damage from Build DA,
   so DoT ticks and pets never trigger), 'hurt' procs roll when an enemy hit lands on you (dmgPlayer wrapper). Each slot has a chance
   (`PR_CH`) and an internal cooldown (`PR_ICD`) so a proc fires about every 10-20 s in a fight.
   Effects (`PR_FX`): burst (k × your hit, with its own damage type), dot, heal (% max health), energy (% max energy), buff (timed mods
   through addBuff: power/dr/crit/aspd/evade), stun (not bosses), amp/weak (the hex fields; never weaker than a hex already running),
   cdr (cuts every running Weave cooldown), absorb (adds to the Build DB absorb pool).
   Saved: P.procs v1 {a,b} via a futureFields wrapper (`procFields`). Sim characters have no procs, so balance sims are unchanged.
   Exports `procExports`. */
const PROC_SLOT={1:20,2:30},PR_CH={1:0.10,2:0.08,hurt:0.14},PR_ICD={1:9,2:13};
// [prof, slot, key, name, icon, trig ('hit'|'hurt'), unlock level, effect, params]
const PROC_ROWS=[
 ['vanguard',1,'shrapround','Shrapnel Round','💥','hit',20,'burst',{k:1.2,dt:'proj'}],['vanguard',1,'adrenal','Adrenal Surge','💉','hit',45,'buff',{power:8,dur:8}],['vanguard',1,'fortstance','Fortified Stance','🧱','hurt',70,'buff',{dr:10,dur:6}],
 ['vanguard',2,'suppress','Suppressing Fire','🎯','hit',30,'weak',{w:0.8,dur:6}],['vanguard',2,'reactplate','Reactive Plating','🛡️','hurt',55,'absorb',{pct:0.08}],['vanguard',2,'lockload','Lock and Load','🔄','hit',80,'cdr',{s:3}],
 ['weaver',1,'voidlash','Laser Aim','🔴','hit',20,'burst',{k:1.3,dt:'proj'}],['weaver',1,'hexground','Exposed Flank','🎯','hit',45,'amp',{a:1.12,dur:6}],['weaver',1,'latdrain','Steady Breath','🫁','hit',70,'energy',{pct:0.06}],
 ['weaver',2,'glassecho','Smoke Screen','🌫️','hurt',30,'absorb',{pct:0.07}],['weaver',2,'mindsnare','Nerve Shot','💉','hit',55,'stun',{dur:1.5}],['weaver',2,'spellsurge','Quick Reload','🔄','hit',80,'cdr',{s:3}],
 ['mender',1,'triage','Field Triage','🩹','hurt',20,'heal',{pct:0.06}],['mender',1,'toxneedle','Toxin Needle','💉','hit',45,'dot',{k:1.5,dur:6,dt:'poison'}],['mender',1,'steadyhand','Steady Hands','🎯','hit',70,'buff',{crit:5,dur:8}],
 ['mender',2,'secondwind','Second Wind','🌬️','hurt',30,'heal',{pct:0.10}],['mender',2,'clarity','Clarity','💠','hit',55,'energy',{pct:0.08}],['mender',2,'immshell','Immuno Shell','🥚','hurt',80,'absorb',{pct:0.08}],
 ['flux',1,'thermfeed','Thermal Feedback','🔥','hit',20,'burst',{k:1.5,dt:'fire'}],['flux',1,'overcharge','Overcharge','⚡','hit',45,'buff',{power:10,dur:8}],['flux',1,'arcfork','Arc Fork','🌩️','hit',70,'burst',{k:1.1,dt:'energy'}],
 ['flux',2,'coolloop','Cooling Loop','❄️','hit',30,'cdr',{s:3}],['flux',2,'vyresiphon','Vyre Siphon','🔋','hit',55,'energy',{pct:0.10}],['flux',2,'ignition','Ignition','🔥','hit',80,'dot',{k:2.0,dur:6,dt:'fire'}],
 ['runner',1,'ricochet','Ricochet','🔹','hit',20,'burst',{k:1.1,dt:'proj'}],['runner',1,'slipstream','Slipstream','💨','hit',45,'buff',{aspd:15,dur:8}],['runner',1,'quickfing','Quick Fingers','🤞','hit',70,'cdr',{s:2}],
 ['runner',2,'phasestep','Phase Step','👣','hurt',30,'buff',{evade:1,dur:6}],['runner',2,'joltdart','Jolt Dart','⚡','hit',55,'stun',{dur:1.2}],['runner',2,'adrenaline','Adrenaline','❤️','hurt',80,'heal',{pct:0.05}],
 ['wright',1,'ovburst','Overclock Burst','🔆','hit',20,'burst',{k:1.2,dt:'energy'}],['wright',1,'shockcoil','Shock Coil','🌀','hit',45,'stun',{dur:1.2}],['wright',1,'repswarm','Repair Swarm','🔧','hurt',70,'heal',{pct:0.05}],
 ['wright',2,'deflpulse','Deflector Pulse','🔋','hurt',30,'absorb',{pct:0.09}],['wright',2,'capdump','Capacitor Dump','🔌','hit',55,'energy',{pct:0.08}],['wright',2,'uplink','Targeting Uplink','📡','hit',80,'amp',{a:1.12,dur:6}],
 ['wild',1,'barbstrike','Barbed Strike','🌵','hit',20,'dot',{k:1.6,dur:6,dt:'poison'}],['wild',1,'packinst','Pack Instinct','🐺','hit',45,'buff',{power:8,dur:8}],['wild',1,'thornburst','Thorn Burst','🌿','hit',70,'burst',{k:1.2,dt:'poison'}],
 ['wild',2,'regrowth','Regrowth','🌱','hurt',30,'heal',{pct:0.06}],['wild',2,'hardhide','Hardened Hide','🐢','hurt',55,'buff',{dr:10,dur:6}],['wild',2,'huntfocus','Hunter\'s Focus','🏹','hit',80,'buff',{crit:6,dur:8}],
 ['binder',1,'riftspark','Rift Spark','🔷','hit',20,'burst',{k:1.3,dt:'rad'}],['binder',1,'boundpain','Bound Pain','⛓️','hit',45,'amp',{a:1.12,dur:6}],['binder',1,'constecho','Construct Echo','🗿','hit',70,'burst',{k:1.1,dt:'energy'}],
 ['binder',2,'wardrune','Warding Rune','🔰','hurt',30,'absorb',{pct:0.08}],['binder',2,'pactsiphon','Pact Siphon','🔋','hit',55,'energy',{pct:0.08}],['binder',2,'rifttether','Rift Tether','🪢','hit',80,'stun',{dur:1.5}],
 ['mind',1,'nightspike','Nightmare Spike','🌑','hit',20,'burst',{k:1.3,dt:'rad'}],['mind',1,'dread','Dread','😱','hit',45,'weak',{w:0.8,dur:6}],['mind',1,'lucidflow','Lucid Flow','💭','hit',70,'energy',{pct:0.06}],
 ['mind',2,'dreamshell','Dream Shell','🫧','hurt',30,'absorb',{pct:0.08}],['mind',2,'stupor','Stupor','💤','hit',55,'stun',{dur:1.5}],['mind',2,'recall','Recall','🔄','hit',80,'cdr',{s:3}],
 ['harm',1,'crescendo','Righteous Fury','🔥','hit',20,'buff',{power:8,dur:8}],['harm',1,'sharpnote','Hallowed Edge','✨','hit',45,'burst',{k:1.1,dt:'energy'}],['harm',1,'rally','Vow of Mending','🙏','hurt',70,'heal',{pct:0.05}],
 ['harm',2,'refrain','Zeal','⚡','hit',30,'cdr',{s:3}],['harm',2,'dissonance','Humble the Wicked','⚖️','hit',55,'weak',{w:0.8,dur:6}],['harm',2,'sustain','Devotion','🕯️','hit',80,'energy',{pct:0.08}],
 ['exact',1,'levy','Levy','🧾','hit',20,'burst',{k:1.2,dt:'chem'}],['exact',1,'garnish','Garnish','💰','hit',45,'energy',{pct:0.06}],['exact',1,'audit','Audit','📋','hit',70,'amp',{a:1.12,dur:6}],
 ['exact',2,'collateral','Collateral','🏦','hurt',30,'absorb',{pct:0.08}],['exact',2,'seizure','Seizure','✋','hit',55,'stun',{dur:1.5}],['exact',2,'penalty','Penalty','⚖️','hit',80,'weak',{w:0.8,dur:6}],
 ['fist',1,'flowstrike','Flowing Strike','👊','hit',20,'burst',{k:1.4,dt:'melee'}],['fist',1,'ironfocus','Iron Focus','🧘','hit',45,'buff',{aspd:15,dur:8}],['fist',1,'pressure','Pressure Point','👉','hit',70,'stun',{dur:1.2}],
 ['fist',2,'innercalm','Inner Calm','☯️','hurt',30,'heal',{pct:0.06}],['fist',2,'stoneskin','Stone Skin','🪨','hurt',55,'buff',{dr:10,dur:6}],['fist',2,'kisurge','Ki Surge','🌟','hit',80,'energy',{pct:0.08}],
 ['shade',1,'hiddenblade','Hidden Blade','🗡️','hit',20,'burst',{k:1.5,dt:'melee'}],['shade',1,'venomedge','Venom Edge','🐍','hit',45,'dot',{k:1.8,dur:6,dt:'poison'}],['shade',1,'bloodlust','Bloodlust','🩸','hit',70,'buff',{crit:8,dur:8}],
 ['shade',2,'shadowstep','Shadow Step','👤','hurt',30,'buff',{evade:1,dur:6}],['shade',2,'siphonlife','Siphon Life','🫀','hit',55,'heal',{pct:0.05}],['shade',2,'fade','Fade','🌫️','hit',80,'cdr',{s:3}],
 ['siege',1,'blastwave','Brutal Swing','🪓','hit',20,'burst',{k:1.3,dt:'melee'}],['siege',1,'armshred','Armour Shred','🔨','hit',45,'amp',{a:1.12,dur:6}],['siege',1,'siegemode','Bloodrage','😡','hit',70,'buff',{power:8,dur:8}],
 ['siege',2,'reactarmour','Reactive Armour','🛡️','hurt',30,'absorb',{pct:0.10}],['siege',2,'concshell','Bash','💫','hit',55,'stun',{dur:1.2}],['siege',2,'bulreflex','Bulwark Reflex','🧱','hurt',80,'buff',{dr:10,dur:6}]];
const PROCS={};PROC_ROWS.forEach(([prof,slot,key,n,ic,trig,lv,fx,p])=>{PROCS[key]={key,prof,slot,n,ic,trig,lv,fx,p};});
const PR_ST={cd:{1:0,2:0}};
function procsOf(prof,slot){return PROC_ROWS.filter(r=>r[0]===prof&&r[1]===slot).map(r=>PROCS[r[2]]);}
function normProcs(o){o=o&&typeof o==='object'?o:{};return {v:1,a:PROCS[o.a]?o.a:null,b:PROCS[o.b]?o.b:null};}
function procFields(s){return {procs:normProcs(s.procs)};}
{const _ff=futureFields;futureFields=function(s){return Object.assign(_ff.apply(this,arguments),procFields(s||{}));};}
function procI(){if(!P.procs||P.procs.v!==1)P.procs=normProcs(P.procs);return P.procs;}
function procOk(pr,c){c=c||P;return pr&&pr.prof===c.prof&&(c.level||1)>=pr.lv&&(c.level||1)>=PROC_SLOT[pr.slot];}
function procSlotted(slot){const R=procI(),k=slot===1?R.a:R.b,pr=PROCS[k];return procOk(pr)?pr:null;}
// a slot that has just opened gets its first proc
function procAuto(){if(!P.prof||SIMST)return;const R=procI();let ch=false;
  for(const s of [1,2]){const key=s===1?'a':'b';if(R[key]&&PROCS[R[key]]&&PROCS[R[key]].prof===P.prof)continue;const f=procsOf(P.prof,s).find(pr=>procOk(pr));
    if(f){R[key]=f.key;ch=true;toast('⚡ Proc slot '+s+' open: '+f.n+' (change it in 🔬 Research)');}}if(ch)try{save();}catch(e){}}
function procDesc(pr){const p=pr.p,t=pr.trig==='hurt'?'When you are hit':'When you hit';const d={burst:`deal ${Math.round(p.k*100)}% of a hit as ${DT[p.dt]?DT[p.dt].ic+' '+DT[p.dt].n:''} damage`,
  dot:`${Math.round(p.k*100)}% of a hit as ${DT[p.dt]?DT[p.dt].n:''} damage over ${p.dur}s`,heal:`heal ${Math.round(p.pct*100)}% of your max health`,energy:`restore ${Math.round(p.pct*100)}% of your max energy`,
  buff:'gain '+Object.keys(p).filter(k=>k!=='dur').map(k=>k==='evade'?'a burst of Evade':k==='aspd'?'+'+p[k]+'% attack speed':k==='dr'?'+'+p[k]+'% damage reduction':k==='crit'?'+'+p[k]+'% crit':'+'+p[k]+'% power').join(', ')+' for '+p.dur+'s',
  stun:`stun the target for ${p.dur}s (not bosses)`,amp:`the target takes ${Math.round((p.a-1)*100)}% more damage for ${p.dur}s`,weak:`the target deals ${Math.round((1-p.w)*100)}% less damage for ${p.dur}s`,
  cdr:`cut your running Weave recharges by ${p.s}s`,absorb:`a ${Math.round(p.pct*100)}% max-health absorb shield`}[pr.fx]||'';return t+': '+d+'.';}
function procFire(pr,e){const p=pr.p;const at=e&&e.pos?entChest(e,tmpV):tmpV.set(P.pos.x,P.pos.y+2.6,P.pos.z);if(!SIMP)floatText(at,pr.ic+' '+pr.n,'info');
  switch(pr.fx){
    case 'burst':if(e&&!e.dead){const o=DA.out;DA.out=p.dt;PR_ST.inProc=1;try{dmgEnemy(e,p.k);}finally{DA.out=o;PR_ST.inProc=0;}}break;
    case 'dot':if(e&&!e.dead){const per=p.k/p.dur;for(let i=1;i<=p.dur;i++)later(i,()=>{if(!e.dead&&enemies.includes(e)){const o=DA.out;DA.out=p.dt;PR_ST.inProc=1;try{dmgEnemy(e,per,true);}finally{DA.out=o;PR_ST.inProc=0;}}});}break;
    case 'heal':healPlayer(S.maxHp*p.pct);break;
    case 'energy':P.en=Math.min(S.maxEn,P.en+S.maxEn*p.pct);break;
    case 'buff':{const m={};for(const k in p)if(k!=='dur')m[k]=k==='evade'?20+2*P.level:p[k];addBuff('proc_'+pr.key,pr.n,pr.ic,p.dur,m);break;}
    case 'stun':if(e&&!e.dead&&!ccImmune(e))e.stunUntil=Math.max(e.stunUntil||0,T+p.dur);break;
    case 'amp':case 'weak':if(e&&!e.dead){if(T>=(e.hexUntil||0)){e.hexAmp=1;e.hexWeak=1;}e.hexUntil=Math.max(e.hexUntil||0,T+p.dur);
      if(pr.fx==='amp')e.hexAmp=Math.max(e.hexAmp||1,p.a);else e.hexWeak=Math.min(e.hexWeak||1,p.w);}break;
    case 'cdr':for(const k in P.cds)if(k!=='basic'&&P.cds[k]>T)P.cds[k]=Math.max(T,P.cds[k]-p.s);break;
    case 'absorb':{const v=Math.round(S.maxHp*p.pct);if(P.abs&&T<P.abs.until&&P.abs.v>0){P.abs.v+=v;P.abs.until=Math.max(P.abs.until,T+12);}else P.abs={v,max:v,until:T+12,id:'proc'};
      addBuff('sh_abs',pr.n,pr.ic,12,{});shieldFx(true);break;}}
  if(SIMST)SIMST.procs=(SIMST.procs||0)+1;}
function procRoll(trig,e){if(P.dead||!P.procs)return;for(const s of [1,2]){const pr=procSlotted(s);if(!pr||pr.trig!==trig||T<PR_ST.cd[s])continue;
  if(Math.random()<(trig==='hurt'?PR_CH.hurt:PR_CH[s])){PR_ST.cd[s]=T+PR_ICD[s];try{procFire(pr,e);}catch(err){}}}}
{const _de=dmgEnemy;dmgEnemy=function(e,mult,silent){const alive=e&&!e.dead;const r=_de.apply(this,arguments);
  if(alive&&DA.out&&!PR_ST.inProc&&!PR_ST.busy){PR_ST.busy=1;try{procRoll('hit',e);}finally{PR_ST.busy=0;}}return r;};}
{const _dp=dmgPlayer;dmgPlayer=function(amt,src){const h0=P.hp,a0=P.abs?P.abs.v:0;const r=_dp.apply(this,arguments);
  if(src&&src.T&&!P.dead&&(P.hp<h0||(P.abs?P.abs.v:0)<a0))procRoll('hurt',src);return r;};}
{const _gx=gainXp;gainXp=function(){const L0=P.level;const r=_gx.apply(this,arguments);if(P.level!==L0)procAuto();return r;};}
{const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);try{PR_ST.cd={1:0,2:0};procAuto();}catch(e){}return r;};}
// 🔬 Research panel: the proc slots
function procHtml(){if(!P.prof)return '';const R=procI();let h=`<div class="h4" style="margin-top:12px">⚡ Procs</div><div class="stats" style="margin-bottom:6px">Slot one proc of each type. Procs fire on their own during a fight (Type 1: ${Math.round(PR_CH[1]*100)}% of hits, at most every ${PR_ICD[1]}s; Type 2: ${Math.round(PR_CH[2]*100)}%, every ${PR_ICD[2]}s; "when you are hit" procs ${Math.round(PR_CH.hurt*100)}%).</div>`;
  for(const s of [1,2]){const open=P.level>=PROC_SLOT[s];const cur=s===1?R.a:R.b;
    h+=`<div style="font-weight:600;margin:6px 0 2px">Type ${s} ${open?'':'<small style="opacity:.7">· opens at level '+PROC_SLOT[s]+'</small>'}</div>`;
    for(const pr of procsOf(P.prof,s)){const ok=procOk(pr),on=cur===pr.key&&ok;
      h+=`<div class="item" style="display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:default${on?';border-color:#ffd25a':''}"><div>${pr.ic} <b>${esc(pr.n)}</b><br><small style="opacity:.8">${esc(procDesc(pr))}</small></div>
        ${on?'<span class="chip on" style="min-height:0">Slotted</span>':ok?`<button class="sbtn alt" data-act="procsel" data-s="${s}" data-k="${pr.key}">Slot</button>`:`<small style="opacity:.6;white-space:nowrap">Lv ${Math.max(pr.lv,PROC_SLOT[s])}</small>`}</div>`;}}
  return h;}
{const _or=openResearch;openResearch=function(){const r=_or.apply(this,arguments);try{const b=pbody;if(b)b.insertAdjacentHTML('beforeend',procHtml());}catch(e){}return r;};}
{const _sa=stage3Act;stage3Act=function(a,b){if(a==='procsel'){const D=b.dataset,pr=PROCS[D.k];if(pr&&procOk(pr)){const R=procI();if(pr.slot===1)R.a=pr.key;else R.b=pr.key;save();toast('⚡ '+pr.n+' slotted');}openResearch();return true;}return _sa.apply(this,arguments);};}
function procExports(){return {PROCS,PROC_ROWS,PROC_SLOT,PR_CH,PR_ICD,PR_ST,procsOf,procI,procOk,procSlotted,procFire,procRoll,procAuto,procDesc,procHtml};}
