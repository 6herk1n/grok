/* ================= Build CT (2026-11-30): Deckcraft, the Fluxwright's Weave Deck perk line (AO's Nano Deck perks) =================
   A second Fluxwright perk line whose perks only work while a Weave Deck (game63) is equipped, like AO's deck-only NT perks:
   - Deck Attunement (5 ranks): +2% power and +3 Weave Init per rank.
   - Pattern Cascade (3 ranks, needs 2 points in the line): +1% crit and +(4 + level/2) max energy per rank.
   - Deck Overload (active, needs 4 points in the line): +25% power and +30 Weave Init for 10 s, 60 s cooldown.
   The line opens at DECK_LVL (30), when decks start to drop (perkCan wrapper). Without a deck equipped the mods give nothing and the
   active refuses (useAbility wrapper); the perk text is filled as if a deck were equipped and says so. */
PERK_LINES.deckcraft={n:'Deckcraft',ic:'🎴',prof:'flux',d:'Fluxwright: Weave Deck mastery. These perks only work while a Weave Deck is equipped (decks drop from level 30).'};
const hasDeck=c=>!!(c&&c.eq&&c.eq.weapon&&c.eq.weapon.wt==='deck');
(function(){const L=c=>(c&&c.level)||1,R=Math.round;
  const def=(id,tier,name,icon,ranks,mods,txt,ab)=>{PERKS[id]={id,line:'deckcraft',tier,name,icon,ranks,mods:(r,c)=>hasDeck(c)?mods(r,c):{},deckOnly:1,txt,ab:ab?'pk_'+id:null};
    if(ab){ab.id='pk_'+id;ab.name=name;ab.icon=icon;ab.perk=id;ab.prof='perk';ab.line='pk_'+id;ab.tier=1;ab.req=[];PERK_AB[ab.id]=ab;}};
  def('deckattune',1,'Deck Attunement','🎴',5,r=>({power:2*r,winit:3*r}),'+{power}% power, +{winit} Weave Init');
  def('deckcascade',2,'Pattern Cascade','🔮',3,(r,c)=>({crit:r,en:R(r*(4+L(c)/2))}),'+{crit}% crit, +{en} max energy');
  def('deckoverload',3,'Deck Overload','💥',1,()=>({}),'Active: +25% power and +30 Weave Init for 10s.',{buff:{dur:10,mods:()=>({power:25,winit:30})},cost:25,cd:60,range:0,needTarget:false,desc:'Perk: +25% power, +30 Weave Init for 10s (Weave Deck only).'});
})();
{const _pc=perkCan;perkCan=function(id,c){c=c||P;const p=PERKS[id];if(p&&p.deckOnly&&(c.level|0)<DECK_LVL)return 'Needs level '+DECK_LVL+' (Weave Decks)';return _pc(id,c);};}
{const _pf=perkFill;perkFill=function(p,r,c){if(!p||!p.deckOnly)return _pf(p,r,c);c=c||P;const fake=Object.assign({},c,{eq:Object.assign({},c.eq,{weapon:{wt:'deck'}})});
  return _pf(p,r,fake)+(hasDeck(c)?'':' <span style="color:#c77dff">(with a Weave Deck equipped)</span>');};}
{const _ua=useAbility;useAbility=function(i){if(i>=0){try{const ab=abDef(barIds()[i]);if(ab&&ab.perk&&PERKS[ab.perk]&&PERKS[ab.perk].deckOnly&&!hasDeck(P)){warn('🎴 '+ab.name+' needs a Weave Deck equipped');return false;}}catch(e){}}return _ua.apply(this,arguments);};}
function deckPerkExports(){return {hasDeck};}
