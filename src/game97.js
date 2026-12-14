/* ================= Build EU (2026-12-14, Claude): Daily missions + Token Boards (AO daily missions, mission tokens, token boards) =================
   - Daily missions: three orders a day at every 📟 terminal (new tab "☀ Daily missions" beside the mission board):
     Cull (kill enemies near your level), Elite hunt (elites/rares/dyna) and Boss (any dungeon or dyna boss). Each pays XP,
     credits and ✦ writs (the mission board's tokens); all three in a day add a bonus. They reset at 00:00 like the daily bonus.
   - Token Boards: AO's back-slot token boards. The ✦ Writ exchange sells the next tier (1-10); each is a Back item at your
     level with power, crit, health and evade growing with the tier. Buying tier n needs tier n-1 first (P.dly.tb remembers it).
   State P.dly {v,day,have[3],done[3],bonus,tb} via a futureFields wrapper. */
const DLY_VER=1,DLY_DEF=[
  {k:'cull',n:'Cull the wilds',ic:'⚔️',need:20,d:'Defeat 20 enemies no more than 8 levels below you'},
  {k:'elite',n:'Elite hunt',ic:'⭐',need:3,d:'Defeat 3 elites, rares or dyna bosses'},
  {k:'boss',n:'Bring down a boss',ic:'💀',need:1,d:'Defeat any dungeon, raid or dyna boss near your level'}];
const TB_COST=[0,8,12,18,25,35,48,64,85,110,140],TB_MAX=10;
function normDly(o){o=o&&typeof o==='object'?o:{};const a=x=>[0,1,2].map(i=>Math.max(0,(Array.isArray(x)?x[i]:0)|0));
  return {v:DLY_VER,day:Math.max(0,+o.day||0),have:a(o.have),done:a(o.done).map(x=>x?1:0),bonus:o.bonus?1:0,tb:clamp(o.tb|0,0,TB_MAX)};}
{const _ff=futureFields;futureFields=function(s){return Object.assign(_ff.apply(this,arguments),{dly:normDly((s||{}).dly)});};}
function dly(){if(!P.dly||P.dly.v!==DLY_VER)P.dly=normDly(P.dly);const d=periodStart(Date.now(),'day').getTime();const D=P.dly;
  if(D.day!==d){D.day=d;D.have=[0,0,0];D.done=[0,0,0];D.bonus=0;}return D;}
function dlyReward(){const L=P.level;return {xp:Math.round(xpNeed(L)*0.12),cr:20+L*15,w:4};}
function dlyStep(i){const D=dly();if(D.done[i])return;D.have[i]=Math.min(DLY_DEF[i].need,D.have[i]+1);
  if(D.have[i]>=DLY_DEF[i].need){D.done[i]=1;const r=dlyReward();gainXp(r.xp);P.credits+=r.cr;rmi().writs+=r.w;SFX.quest();
    banner('☀ DAILY MISSION',DLY_DEF[i].n+' · +'+r.xp.toLocaleString()+' XP · +'+r.cr+'¢ · +'+r.w+' ✦');log('☀ Daily mission <b>'+DLY_DEF[i].n+'</b> done · +'+r.xp+' XP, +'+r.cr+'¢, +'+r.w+' ✦');
    if(!D.bonus&&D.done.every(Boolean)){D.bonus=1;rmi().writs+=6;gainXp(r.xp);toast('☀ All three daily missions: +6 ✦ and bonus XP');}}
  save();}
function dlyOnKill(e){if(SIMP||SIMST||!e||e.ally||e.guard||e.vg||e.isShard||!P||P.dead)return;const lv=e.lv||1;
  if(lv>=P.level-8)dlyStep(0);
  if(e.elite||e.rare||(e.boss&&!DUN))dlyStep(1);
  if(e.boss&&lv>=P.level-10)dlyStep(2);}
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;_ke(e);if(e&&!was&&e.dead)try{dlyOnKill(e);}catch(x){}};}
function dlyHtml(){const D=dly(),r=dlyReward();let h=`<div class="stats">Three daily missions, new every day at 00:00. Each pays ${r.xp.toLocaleString()} XP, ${r.cr}¢ and ${r.w} ✦; finish all three for +6 ✦ and bonus XP${D.bonus?' (✔ claimed today)':''}.</div>`;
  DLY_DEF.forEach((m,i)=>{h+=`<div class="mis rmo"><span class="obadge${D.done[i]?' rmb':''}">${D.done[i]?'Done':'Daily'}</span> <b>${m.ic} ${m.n}</b><p>${m.d} · <b>${D.have[i]}/${m.need}</b></p></div>`;});
  return h;}
// terminal tab
{const _rh=rmHead;rmHead=function(){const h=_rh.apply(this,arguments);return h.replace('<span class="rmw">',rmChip(RM.tab==='daily','rmtab','data-t="daily"','☀ Daily missions')+'<span class="rmw">');};}
{const _ot=openTerminal;openTerminal=function(){if(RM.tab!=='daily')return _ot.apply(this,arguments);RM.remote=RM._rem||(panelOpen==='term'&&RM.remote);RM._rem=false;
  openPanel(RM.remote?'🎲 MISSION BOARD':'COMBINE CONTRACT TERMINAL',rmHead()+dlyHtml(),'term');};}
// token boards in the writ exchange
function tbItem(t){const L=clamp(P.level,1,MAXLVL);const it=genX(L,'back',2);it.name='Contract Token Board · Tier '+t;it.tboard=t;
  it.bonus=[{s:'power',v:t},{s:'crit',v:Math.ceil(t/2)},{s:'hp',v:Math.round(t*(6+L*0.6))},{s:'evade',v:Math.round(t*(2+L*0.4))}];it.value=10*t;return it;}
RM_SHOP.push({id:'tboard',ic:'🎒',get n(){const t=Math.min(TB_MAX,dly().tb+1);return dly().tb>=TB_MAX?'Token Board (all tiers bought)':'Token Board · Tier '+t;},
  get d(){return dly().tb>=TB_MAX?'You have bought every tier.':'A Back-slot board at your level: +power, +crit, +health, +evade, growing with the tier (AO token boards).';},
  get w(){return dly().tb>=TB_MAX?9999:TB_COST[dly().tb+1];}});
{const _rb=rmBuy;rmBuy=function(id){if(id!=='tboard')return _rb.apply(this,arguments);const D=dly(),r=rmi();if(D.tb>=TB_MAX){warn('You have every tier');return false;}
  const t=D.tb+1,w=TB_COST[t];if(r.writs<w){warn('Need '+w+' ✦ writs');return false;}if(P.inv.length>=24){warn('Pack full');return false;}
  r.writs-=w;D.tb=t;P.inv.push(tbItem(t));SFX.loot();toast('🎒 Token Board · Tier '+t);log('🎒 Bought <b>Contract Token Board · Tier '+t+'</b> (wear it in the Back slot)');save();return true;};}
function dlyExports(){return {DLY_DEF,TB_COST,dly,dlyStep,dlyOnKill,dlyHtml,tbItem};}
