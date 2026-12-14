/* ================= Build FC (2026-12-14, Claude): the Arena (PvP-lite for a solo game: AO duels, Backyards, PvP titles) =================
   ⋯ menu › ⚔️ Arena: duel a champion built from one of your other characters (their name, profession colours and level) or a
   random challenger at your level. The champion appears next to you (outside towns and dungeons); you have 3 minutes.
   Win: arena rating up, credits and ✦ writs. Lose (you fall or time runs out): rating down; arena deaths cost no XP.
   Rating starts at 1000; titles at 1100/1250/1400/1600/1800 (AO PvP titles) join your 🏅 Titles. State P.arena via futureFields. */
const AR_TITLES=[[1100,'Pit Brawler'],[1250,'Duellist'],[1400,'Gladiator'],[1600,'Arena Champion'],[1800,'Warlord of the Pit']];
const AR={on:null};
function normArena(o){o=o&&typeof o==='object'?o:{};return {v:1,r:clamp(+o.r||1000,0,5000),w:Math.max(0,o.w|0),l:Math.max(0,o.l|0)};}
{const _ff=futureFields;futureFields=function(s){return Object.assign(_ff.apply(this,arguments),{arena:normArena((s||{}).arena)});};}
const ari=()=>P.arena||(P.arena=normArena(null));
function arWhere(){if(DUN||FLAT)return 'Not inside dungeons or instances';const g=regionAt(P.pos.x,P.pos.z);if(g.id==='town'||OUTPOSTS.some(o=>o.id===g.id))return 'Step outside the town or outpost first';if(AR.on)return 'Finish the current duel first';if(P.dead)return 'You are dead';return null;}
function arStart(id){const why=arWhere();if(why){warn(why);return false;}let name,prof,lv;
  if(id==='rand'){prof=pick(Object.keys(PROFS));lv=P.level;name=pick(['Kade','Vessa','Orin','Tarq','Mirelle','Joss','Quill','Rook','Sable','Ivo'])+' the '+PROFS[prof].name;}
  else{const c=roster.chars.find(x=>x.id===id);if(!c||c.id===activeId){warn('Pick another character');return false;}name=c.name;prof=c.prof;lv=c.level;}
  const pr=PROFS[prof]||PROFS.vanguard,a=P.rotY||0,x=P.pos.x+Math.sin(a)*9,z=P.pos.z+Math.cos(a)*9;
  const e=makeElite('raider',x,z,clamp(lv,1,MAXLVL),'⚔️ '+name,pr.color,{hp:4,dmg:1.35,scale:1.1,glow:pr.visor||0xffd25a,xp:0.01});
  e.arena=1;e.leash=60;e.state='chase';e.nextAtk=T+2;AR.on={e,id,name,lv,t0:T,until:T+180};closePanel();ringFx(x,z,0xffd25a,3,1);
  banner('⚔️ DUEL','vs '+name+' (Lv '+lv+') · 3 minutes');return true;}
function arEnd(won,why){const D=AR.on;if(!D)return;AR.on=null;const A=ari(),diff=(D.lv-P.level);
  if(D.e&&!D.e.dead&&enemies.includes(D.e))removeEnemy(D.e);
  if(won){const g=Math.round(clamp(25+diff*2,8,45));A.r+=g;A.w++;const cr=50+P.level*10;P.credits+=cr;rmi().writs+=2;SFX.level();banner('⚔️ VICTORY','+'+g+' rating · '+A.r);log('⚔️ Beat <b>'+esc(D.name)+'</b> · +'+g+' rating ('+A.r+') · +'+cr+'¢ · +2 ✦');}
  else{const l=Math.round(clamp(15-diff,5,25));A.r=Math.max(0,A.r-l);A.l++;banner('⚔️ DEFEAT',(why||'')+' -'+l+' rating · '+A.r);log('⚔️ Lost to <b>'+esc(D.name)+'</b>'+(why?' ('+esc(why)+')':'')+' · -'+l+' rating ('+A.r+')');}
  P.titles=P.titles||[];for(const [r,n] of AR_TITLES)if(A.r>=r&&!P.titles.includes(n)){P.titles.push(n);toast('🏅 New title «'+n+'»');}save();}
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;_ke(e);try{if(e&&!was&&e.dead&&e.arena&&AR.on&&AR.on.e===e)arEnd(true);}catch(x){}};}
{const _pd=playerDie;playerDie=function(){const inDuel=!!AR.on;const r=_pd.apply(this,arguments);try{if(inDuel)arEnd(false,'you fell');}catch(e){}return r;};}
{const _xl=applyXpLoss;applyXpLoss=function(){if(AR._noLoss&&T-AR._noLoss<5)return {unsaved:0,lost:0};return _xl.apply(this,arguments);};}
{const _pd2=playerDie;playerDie=function(){if(AR.on)AR._noLoss=T;return _pd2.apply(this,arguments);};}
{const _up=updProfK;updProfK=function(dt){const r=_up.apply(this,arguments);try{const D=AR.on;if(D){if(T>D.until)arEnd(false,'time ran out');else if(D.e.dead===false&&!enemies.includes(D.e))arEnd(false,'your challenger left');}}catch(e){}return r;};}
function openArena(){const A=ari();const nx=AR_TITLES.find(([r])=>A.r<r);let h=`<div class="stats">Rating <b>${A.r}</b> · ${A.w} wins, ${A.l} losses${nx?' · next title «'+nx[1]+'» at '+nx[0]:''}. Duels happen where you stand (outside towns and dungeons), 3 minutes, and losing costs no XP.${AR.on?'<br><b>Duel in progress vs '+esc(AR.on.name)+'</b>':''}</div>`;
  const why=arWhere();if(why&&!AR.on)h+=`<div class="stats"><b>${esc(why)}</b></div>`;
  const others=roster.chars.filter(c=>c.id!==activeId);
  h+=`<div class="h4">Challengers</div>`+others.map(c=>`<div class="item" style="display:flex;justify-content:space-between;align-items:center;cursor:default"><div>⚔️ <b>${esc(c.name)}</b> <small>Lv ${c.level} ${esc(PROFS[c.prof]?PROFS[c.prof].name:'')}</small></div><button class="sbtn${why?' locked':''}" data-act="arfight" data-id="${c.id}">Duel</button></div>`).join('')+
    `<div class="item" style="display:flex;justify-content:space-between;align-items:center;cursor:default"><div>🎲 <b>Random challenger</b> <small>Lv ${P.level}, any profession</small></div><button class="sbtn${why?' locked':''}" data-act="arfight" data-id="rand">Duel</button></div>`;
  h+=`<div class="h4" style="margin-top:8px">Titles</div>`+AR_TITLES.map(([r,n])=>`<div class="jrow${A.r>=r?' done':''}"><span class="jn">${A.r>=r?'🏅':'🔒'}</span><span style="flex:1">«${esc(n)}» <span style="opacity:.7">· rating ${r}</span></span></div>`).join('');
  if(AR.on)h+=`<button class="sbtn alt" data-act="arquit" style="margin-top:8px">Concede the duel</button>`;
  openPanel('⚔️ ARENA',h,'arena');}
{const _s3=stage3Act;stage3Act=function(a,b){if(a==='arfight'){arStart(b.dataset.id);return true;}if(a==='arquit'){arEnd(false,'conceded');openArena();return true;}return _s3(a,b);};}
menuAdd('#bArena','⚔️ Arena',()=>openArena());
function arExports(){return {AR,AR_TITLES,ari,arStart,arEnd,openArena};}
