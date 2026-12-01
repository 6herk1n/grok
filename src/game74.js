/* ================= Build DH (2026-12-01, Claude): TOWER FIELDS (AO's Notum Wars land control, on the game7 tower war) =================
   The faction tower war (game7: Combine vs Ashborn, three sites in the desert) now has a tower field in every region from the Duskcrown outwards:
   19 more `TSITES` (game1, `field:true`, levels 16-196). They use the same rules as the old towers: as a faction member, clear a hostile or unclaimed
   site's guards, destroy its core, plant your tower; the other side launches timed assaults on towers you hold.
   - Guards and assault waves no longer grow past 8/9 at high levels (game7 caps).
   - Bonus for holding towers (`towerBonus`, used by statsFor in game2): the first three +4% power / +2% damage reduction each as before, then
     +1% power / +0.5% damage reduction per further tower, up to 12 more (max +24% power, +12% damage reduction with 15 towers).
   - Assaults only hit towers within `TF_NEAR` (700 m) of you, so a field you can't reach in time isn't lost while you're far away (a
     `startAssault` wrapper postpones the others).
   - Planting a tower on a field pays credits and faction reputation scaled to its level (`plantTower` wrapper).
   Nothing new is saved: ownership lives in the shared tower record (`dustreach_towers_v1`). Exports `tfExports`. */
const TF_NEAR=700;
function towerBonus(n){n=n|0;return {power:4*Math.min(n,3)+Math.min(12,Math.max(0,n-3)),dr:2*Math.min(n,3)+0.5*Math.min(12,Math.max(0,n-3))};}
function towerBonusTxt(n){const b=towerBonus(n);return '+'+b.power+'% power, +'+b.dr+'% damage reduction';}
{const _sa=startAssault;startAssault=function(id){const S=SITES[id];if(S&&dist2D(S,P.pos)>TF_NEAR){nextAssault=T+rand(120,240);return null;}return _sa.apply(this,arguments);};}
{const _pt=plantTower;plantTower=function(id){const S=SITES[id];const r=_pt.apply(this,arguments);try{if(r!==false&&S&&S.field){const c=Math.round(60+S.lv*9);P.credits+=c;
  const me=fac().side;if(isMember(me)&&typeof gainRep==='function')gainRep(me,Math.round(10+S.lv/4));log('⚑ <b>'+esc(S.name)+'</b> is yours: +'+c+'¢. Tower network: '+towerBonusTxt(towersHeld(me))+'.');save();}}catch(e){}return r;};}
{const _tl=towerListHtml;towerListHtml=function(){let h=_tl.apply(this,arguments);
  h=h.replace(/Each one gives every ([^.<]+?) member \+4% power and \+2% damage reduction\./,'The first three each give every $1 member +4% power and +2% damage reduction; every further tower +1% power and +0.5% damage reduction (up to 12 more). Now: '+towerBonusTxt(towersHeld(fac().side))+'. Assaults only hit towers within '+TF_NEAR+' m of you.');
  return h.split('yours: +4% power, +2% damage reduction').join('yours');};}
{const _sc=stage2Chips;stage2Chips=function(){const h=_sc.apply(this,arguments);const n=towersHeld(fac().side);return n?h.replace(/title="Tower network: [^"]*"/,'title="Tower network: '+towerBonusTxt(n)+'"'):h;};}
function tfExports(){return {towerBonus,towerBonusTxt,TF_NEAR};}
