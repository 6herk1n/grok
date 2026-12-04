/* ================= Build CX (2026-12-04): a busier open world (AO-style populated playfields) =================
   AO playfields were full of static spawns; here the open world had ~40 core mobs near Halden's Rest plus camps that sleep when far,
   so outside a camp you could walk for minutes without a fight. Two changes:
   1. Roamers: the game keeps ROAM_N (14; 9 on Low graphics) temporary wandering mobs alive 45-100 m around you in the open world.
      Each takes the level range and enemy mix of the nearest open camp (CAMPS, so story gates and region levels are respected),
      never spawns in towns/outposts (inTown), near a camp (its own pack) or off the map, and leaves again past ROAM_FAR (170 m)
      unless it's fighting. Killed roamers are replaced elsewhere after 6-12 s (temp mobs are removed on death by game3).
      Nothing runs in dungeons, raids or the apartment (updCamps returns early there), and nothing is saved.
   2. Camps respawn twice as fast (c.resp halved, at least 30 s).
   Normal XP, loot and mission credit apply to roamers. */
const ROAM_NEAR=40,ROAM_SPAWN=95,ROAM_FAR=170,ROAM_CAMP_R=700;
const ROAM={next:0,list:[]};
function roamN(){try{return cqLow()?9:14;}catch(e){return 14;}}
function roamCampNear(x,z){let best=null,bd=1e9;for(const c of CAMPS){if(!campOpen(c)||!c.mix||!c.lv)continue;const d=Math.hypot(c.x-x,c.z-z);if(d<bd){bd=d;best=c;}}return bd<=ROAM_CAMP_R?{c:best,d:bd}:null;}
function roamSpot(){for(let k=0;k<14;k++){const a=Math.random()*6.283,r=ROAM_NEAR+Math.random()*(ROAM_SPAWN-ROAM_NEAR);const x=P.pos.x+Math.cos(a)*r,z=P.pos.z+Math.sin(a)*r;
    if(Math.max(Math.abs(x),Math.abs(z))>HALF-60)continue;const p={x,z};if(inTown(p))continue;const nc=roamCampNear(x,z);if(!nc||nc.d<28)continue;return {x,z,c:nc.c};}return null;}
function roamTick(){ROAM.list=ROAM.list.filter(e=>enemies.includes(e)&&!e.dead);
  for(const e of ROAM.list.slice()){if(e.state==='idle'&&dist2D(e.pos,P.pos)>ROAM_FAR){removeEnemy(e);ROAM.list.splice(ROAM.list.indexOf(e),1);}}
  if(P.dead||T<ROAM.next)return;
  // fill fast up to half (several per tick), then trickle in replacements every 6-12 s
  const burst=ROAM.list.length<roamN()/2?3:1;
  for(let i=0;i<burst&&ROAM.list.length<roamN();i++){const s=roamSpot();if(!s){ROAM.next=T+3;return;}const c=s.c;
    const lv=clamp(c.lv[0]+Math.floor(Math.random()*(c.lv[1]-c.lv[0]+1)),1,MAXLVL);const type=c.mix[Math.floor(Math.random()*c.mix.length)];
    if(!ETYPES[type])continue;const e=makeEnemy(type,s.x,s.z,lv,true);e.roam=1;ROAM.list.push(e);}
  ROAM.next=T+(ROAM.list.length<roamN()/2?0.5:randi(6,12));}
{const _uc=updCamps;updCamps=function(dt){_uc(dt);if(DUN||state!=='play')return;try{roamTick();}catch(e){}};}
for(const c of CAMPS)if(c.resp)c.resp=Math.max(30,Math.round(c.resp/2));
{const _cr=campReset;campReset=function(){_cr();for(const e of ROAM.list)if(enemies.includes(e))removeEnemy(e);ROAM.list=[];ROAM.next=0;};}
function roamExports(){return {ROAM,roamTick,roamSpot,roamCampNear};}
