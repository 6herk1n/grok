/* ================= Build CP (2026-11-29): AO-style team XP =================
   Closer to Anarchy Online's team XP, replacing the game29 share rules (teamShareXp) and adding a team bonus:
   - Range: a roster companion shares XP anywhere in the same dungeon, or in the open world in the same region as you (regionAt)
     or within TX_NEAR m. It used to be 45 m, so a healer standing back or a knocked-away tank could miss a kill.
   - Level window: within ±TX_RANGE (8) of the enemy's level (a team dungeon's content level inside one). It used to be ±5. Team dungeon
     entry still counts members at ±TD_RANGE (5). The "someone is far above this content" cut now starts past ±8 too.
   - Team bonus: +TX_BONUS (10%) kill XP per counted companion, for you and for their shares. A full team (you + 3) earns +30%.
   - Share: each counted companion still gets TD_SHARE (50%) of your kill XP on their own sheet. Band caps and the XP lock still apply.
   Mercenaries never count or receive XP. Raids are unchanged (no sharing). */
const TX_RANGE=8,TX_NEAR=80,TX_BONUS=0.1;
function txSameZone(a){if(DUN)return true;if(dist2D(a.pos,P.pos)<=TX_NEAR)return true;try{const r1=regionAt(P.pos.x,P.pos.z),r2=regionAt(a.pos.x,a.pos.z);return !!(r1&&r2&&r1.id===r2.id);}catch(e){return false;}}
function txCounted(e){if(!teamActive()||inRaid())return [];const ref=tdActive()?tdActive().content:e.lv;const out=[];
  for(const a of comps()){if(a.merc)continue;const c=roster.chars.find(x=>x.id===a.snapId);if(!c||Math.abs(c.level-ref)>TX_RANGE||!txSameZone(a))continue;out.push({a,c});}return out;}
// replaces game29's teamXpAdj: the "someone is far above this content" cut now starts past the same ±TX_RANGE window, then the team bonus
teamXpAdj=function(xp,e){if(!teamActive()||inRaid()||!comps().length)return xp;const ref=tdActive()?tdActive().content:e.lv;const over=teamTrueTop()-ref-TX_RANGE;let x=xp;
  if(over>0){const m=Math.max(0.1,1-0.2*over);x=Math.max(1,Math.round(xp*m));if(T-TDS.xpT>30){TDS.xpT=T;log('📉 Team XP reduced to '+Math.round(m*100)+'%: someone on your team is far above this content (level '+teamTrueTop()+').');}}
  const n=txCounted(e).length;return n?Math.max(1,Math.round(x*(1+TX_BONUS*n))):x;};
teamShareXp=function(xp,e){const L=txCounted(e);if(!L.length)return;let ch=false;
  for(const {a,c} of L){const up=sheetGainXp(c,Math.round(xp*TD_SHARE));ch=true;
    if(up){log('👥 <b>'+esc(c.name)+'</b> reached level '+c.level+'!');floatText(tmpV.set(a.pos.x,a.pos.y+a.h+0.6,a.pos.z),'LEVEL '+c.level,'info');removeAlly(a);TDS.sync=-1;}}
  if(ch)TDS.dirty=true;};
function txExports(){return {txCounted,txSameZone,TX_RANGE,TX_BONUS};}
