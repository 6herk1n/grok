/* ================= Build CY (2026-12-04): AO-style hate (threat) lists and taunts =================
   Before, each enemy had one target pointer (e.foe; null = you) that hits flipped at random (25% per hit from you, by a.threat from
   allies), so a tank couldn't hold anything and packs scattered across the team. Now every enemy keeps a hate list, like AO:
   - Damage adds hate to whoever dealt it: you (dmgEnemy) and companions, pets and constructs (allyHit). Tanks (Vanguard, Siegebreaker,
     and tank-role companions) make HATE_TANK (x1.8) hate per point of damage.
   - Healing you cast (healPlayer / allyHeal during your own cast) adds HATE_HEAL (half) of the amount healed to you, split across every
     enemy already fighting within 40 m. That's AO's healer aggro.
   - Taunts: while e.tauntUntil is running the taunter is held (Rampage, Provoke, a construct's roar, a companion tank's taunt), and their
     hate is kept at the top of the list plus 15%, so the enemy stays on them after the taunt ends. Provoke is a new Siegebreaker
     single-target taunt line (game31): Provoke, Insult, Scorn, Ridicule, Mongo's Contempt; the later ranks also taunt enemies near the target.
   - Target choice (foeOf wrapper): the highest hate among you and allies within 40 m; no random flips. An enemy that evades back home
     or respawns starts a fresh list.
   - The target frame says who the enemy is on ("⚔ on you" / "⚔ on Ilsa"), so a tank can see what's slipping.
   Runtime only, nothing saved. */
const HATE_TANK=1.8,HATE_HEAL=0.5,HATE_TAUNT=1.15;
const HT={cast:0};
const hateMul=who=>who===P?(ROLE[P.prof]==='tank'?HATE_TANK:1):(who&&who.role==='tank'?HATE_TANK:1);
function hateMap(e){if(!e.hate)e.hate=new Map();return e.hate;}
function addHate(e,who,v){if(!e||e.dead||!who||!(v>0))return;const m=hateMap(e);m.set(who,(m.get(who)||0)+v*hateMul(who));}
function hateTop(e,skip){let best=null,bv=-1;if(!e.hate)return {who:null,v:0};for(const [w,v] of e.hate){if(w===skip)continue;if(w!==P&&(w.dead||!allies.includes(w)))continue;if(v>bv){bv=v;best=w;}}return {who:best,v:Math.max(0,bv)};}
function hateTaunt(e,who){const top=hateTop(e,who);const m=hateMap(e);m.set(who,Math.max(m.get(who)||0,top.v*HATE_TAUNT+10));}
// damage from you
{const _de=dmgEnemy;dmgEnemy=function(e){const h0=e&&!e.dead?e.hp:0;const r=_de.apply(this,arguments);try{if(e&&h0>0)addHate(e,P,Math.max(0,h0-Math.max(0,e.hp)));}catch(x){}return r;};}
// damage from allies (companions, pets, constructs)
{const _ah=allyHit;allyHit=function(e,v,a){const h0=e&&!e.dead?e.hp:0;const r=_ah.apply(this,arguments);try{if(e&&a&&h0>0)addHate(e,a,Math.max(0,h0-Math.max(0,e.hp)));}catch(x){}return r;};}
// healer aggro: only heals you cast yourself
function healHate(n){if(!(n>0))return;const L=enemies.filter(e=>!e.dead&&e.state==='chase'&&e.hate&&e.hate.has(P)&&dist2D(e.pos,P.pos)<40);if(!L.length)return;const each=n*HATE_HEAL/L.length;for(const e of L)addHate(e,P,each/hateMul(P));}
{const _ua=useAbility;useAbility=function(){HT.cast++;try{return _ua.apply(this,arguments);}finally{HT.cast--;}};}
{const _hp=healPlayer;healPlayer=function(v){const h0=P.hp;const r=_hp.apply(this,arguments);try{if(HT.cast)healHate(P.hp-h0);}catch(x){}return r;};}
{const _al=allyHeal;allyHeal=function(a,v){const h0=a&&!a.dead?a.hp:0;const r=_al.apply(this,arguments);try{if(HT.cast&&a)healHate(a.hp-h0);}catch(x){}return r;};}
// target choice
{const _fo=foeOf;foeOf=function(e){if(!e||e.dead)return _fo(e);
  if(e.state==='return'||e.state==='idle'){e.hate=null;return _fo(e);}
  if(T<(e.tauntUntil||0)){const w=_fo(e);try{hateTaunt(e,w);}catch(x){}return w;}
  const top=hateTop(e);if(!top.who)return _fo(e);
  if(top.who===P){e.foe=null;}else if(dist2D(top.who.pos,e.pos)<40){e.foe=top.who;}else{e.hate.delete(top.who);return foeOf(e);}
  return _fo(e);};}
{const _rs=respawnEnemy;respawnEnemy=function(e){e.hate=null;return _rs.apply(this,arguments);};}
{const _ra=removeAlly;removeAlly=function(a){for(const e of enemies)if(e.hate)e.hate.delete(a);return _ra.apply(this,arguments);};}
// Rampage and other area taunts (game76 sets foe/tauntUntil): put you on top of their lists too
{const _as=KIND.aoeSelf;KIND.aoeSelf=function(t,a){const r=_as.apply(this,arguments);try{if(a&&a.taunt)for(const e of enemies)if(!e.dead&&T<(e.tauntUntil||0)&&!e.foe)hateTaunt(e,P);}catch(x){}return r;};}
// Provoke: single-target taunt with a light hit
KIND.provoke=(t,a)=>{if(!t||t.dead)return;if(a.mult)dmgEnemy(t,a.mult);if(t.dead)return;t.foe=null;t.tauntUntil=T+(a.taunt||6);if(t.state!=='chase')aggro(t);hateTaunt(t,P);
  if(a.radius)for(const e of enemies)if(e!==t&&!e.dead&&!e.guard&&dist2D(e.pos,t.pos)<a.radius){e.foe=null;e.tauntUntil=T+(a.taunt||6)*0.6;if(e.state!=='chase')aggro(e);hateTaunt(e,P);}
  fireProj(entChest(P,new V3()),t,a.color||0xff5a3a,40,()=>{});if(!SIMP)floatText(entChest(t,tmpV),'Taunted','info');SFX.hit();};
// target frame: who it's on
function hateLine(t){if(!t||t.dead||t.state!=='chase')return '';const w=foeOf(t);return w===P?' · ⚔ on you':' · ⚔ on '+(w&&w.name?w.name.replace(' (contract)',''):'ally');}
setInterval(()=>{try{const f=document.getElementById('tframe');if(!f)return;let el=document.getElementById('thate');if(!el){el=document.createElement('div');el.id='thate';el.style.cssText='font-size:12px;font-weight:800;margin-top:2px';f.appendChild(el);}
  const s=state==='play'&&P.target?hateLine(P.target).replace(/^ · /,''):'';el.textContent=s;el.style.color=/on you/.test(s)?'#ffc85a':'#ff7a6a';}catch(x){}},250);
function hateExports(){return {addHate,hateTop,hateTaunt,hateLine,HATE_TANK,allyHit,foeOf};}
