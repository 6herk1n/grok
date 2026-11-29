/* ================= Build CS (2026-11-30): Weave Deck, the Fluxwright's own weapon (AO's Nano-Technician Nano Deck) =================
   Fluxwright is the AO Nano-Technician (pure nuker), so it gets an equivalent of the NT-only Nano Deck:
   - WTYPES.deck: a Weave weapon (requirement Weave Craft) with a weaker basic attack (dm 0.75), but every deck rolls Weave-boosting
     bonuses on top of its normal ones: % Power (all damage, Weaves included), Weave Craft, and often Weave Init (winit, game62)
     and Vyre Pool. Basic attacks with a deck use Weave Init for speed.
   - Fluxwright only (equip refuses others), from level DECK_LVL (30) up: lower-level rolls and other professions' random weapon rolls
     are re-rolled as another type. Fluxwright weapon drops at 30+ are a deck about a third of the time (the normal profession-weapon roll, which now picks between emitter and deck).
   - HD look: uses the emitter's model (HD_WPN.deck). Classic look: a small glowing plate (mesh). */
const DECK_LVL=30;
WTYPES.deck={n:'Weave Deck',ic:'🎴',sk:'weave',aff:['flux'],dm:0.75,cd:1.0,rng:22,proj:0xc77dff,deck:1,
  pre:['Lattice','Resonant','Vyre-etched','Overclocked','Pattern-bound'],names:['Weave Deck','Vyre Deck','Lattice Deck','Pattern Deck','Flux Deck'],mesh:{l:0.3,w:0.24,c:0x3a2a5a,glow:1}};
if(typeof HD_WPN==='object'&&HD_WPN.emitter&&!HD_WPN.deck)HD_WPN.deck=Object.assign({},HD_WPN.emitter,{L:0.35});
function deckBonus(it){const lv=it.lvl|0,v=1,has=s=>it.bonus.some(b=>b.s===s);
  if(!has('power'))it.bonus.push({s:'power',v:bonusVal('power',lv,v)+2});
  if(!has('weave'))it.bonus.push({s:'weave',v:bonusVal('weave',lv,v)});
  if(!has('winit')&&Math.random()<0.6)it.bonus.push({s:'winit',v:3+Math.floor(lv/4)});
  if(!has('pool')&&Math.random()<0.5)it.bonus.push({s:'pool',v:bonusVal('pool',lv,v)});
  it.value=Math.round((it.value||10)*1.25);}
{const _gi=genItem;genItem=function(lvl,slot,rIdx,opt){opt=opt||{};let o=opt;
  const flux=(P&&P.prof)==='flux';
  let it=_gi(lvl,slot,rIdx,o);
  if(it&&it.kind==='gear'&&it.wt==='deck'&&(lvl<DECK_LVL||!flux)&&!(opt.wt==='deck'&&lvl>=DECK_LVL)){
    const alt=flux?'emitter':pick(Object.keys(WTYPES).filter(k=>k!=='deck'));it=_gi(lvl,slot,rIdx,Object.assign({},opt,{wt:alt}));}
  else if(it&&it.kind==='gear'&&it.wt==='deck')deckBonus(it);
  return it;};}
{const _eq=equip;equip=function(id){const it=P.inv.find(x=>x.id===id);if(it&&it.wt==='deck'&&P.prof!=='flux'){warn('🎴 Weave Decks are Fluxwright-only');return false;}return _eq(id);};}
{const _isk=initSkFor;initSkFor=function(wt){return wt==='deck'?'winit':_isk(wt);};}
{const _tn=typeNote;typeNote=function(it){const h=_tn(it);return it&&it.wt==='deck'?h+'<div style="font-size:12px;color:#c77dff">🎴 Fluxwright only. A weaker basic attack, built for Weaves: always rolls Power and Weave Craft, often Weave Init and Vyre Pool. Basic attacks use Weave Init.</div>':h;};}
function deckExports(){return {DECK_LVL,deckBonus};}
