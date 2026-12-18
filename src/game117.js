/* ================= Build FQ (2026-12-18, Claude): per-character banks =================
   The bank used to be one account-wide store (dustreach_bank_v1) that every character shared. Now each character has
   their own bank, like AO: items, parts bag, Disc Library, tabs and stored credits. Apartment decor (deco/decoStore)
   stays shared, because the apartment itself is shared (dustreach_apt_v1).
   Storage: still the one localStorage record dustreach_bank_v1 (so export/import and EXP_KEYS are unchanged), now
     {v:2, chars:{<charId>:{items,bag,credits,tabs,disc}}, deco, decoStore, legacy?}
   An old v1 record becomes `legacy`; the first character whose bank is read in play (any character you load after the
   update) inherits it whole and a toast says so. Import of an old export goes through the same path.
   game8 bankRawGet/bankRawSet are replaced here; loadBank/writeBank and game78's disc wrapper go through them.
   bankOf(id) reads another character's bank (read-only, normalised like loadBank); bankOthers() lists [{c,B}] for the
   rest of the roster; Item Finder (game80) and the Item Database (game114) use them to search every character's bank.
   Moving things between characters: ✉️ Mail (game104). */
const CB_PER=['items','bag','credits','tabs','disc'];
function cbStore(){let r=null;try{r=JSON.parse(localStorage.getItem(BANK_KEY)||'null');}catch(e){}
  if(!r||typeof r!=='object')r={};
  if(r.v!==2){const old=r;r={v:2,chars:{},deco:Array.isArray(old.deco)?old.deco:[],decoStore:Array.isArray(old.decoStore)?old.decoStore:[]};
    if((old.items&&old.items.length)||(old.bag&&old.bag.length)||(+old.credits>0)||(old.disc&&Object.keys(old.disc).length)||(old.tabs&&old.tabs.length)){
      const lg={};for(const k of CB_PER)if(old[k]!=null)lg[k]=old[k];r.legacy=lg;}}
  if(!r.chars||typeof r.chars!=='object')r.chars={};return r;}
function cbWrite(r){return lsSet(BANK_KEY,JSON.stringify(r));}
const CB={claimed:null};
function cbCharId(){return typeof activeId!=='undefined'&&activeId&&typeof state!=='undefined'&&state==='play'&&!(typeof SIMP!=='undefined'&&SIMP)?activeId:null;}
bankRawGet=function(){const r=cbStore(),id=cbCharId();let mine=id?r.chars[id]:null;
  if(id&&!mine&&r.legacy){// first character to open a bank after the update inherits the old shared one
    mine=r.chars[id]=r.legacy;delete r.legacy;cbWrite(r);CB.claimed=id;
    setTimeout(()=>{try{toast('🏦 Banks are now per character. The old shared bank is now '+(P&&P.name?P.name:'this character')+'\'s bank; send things to alts with ✉️ Mail.');}catch(e){}},300);}
  return Object.assign({},mine||{},{deco:r.deco,decoStore:r.decoStore});};
bankRawSet=function(b){const r=cbStore(),id=cbCharId();b=b||{};
  if(Array.isArray(b.deco))r.deco=b.deco;if(Array.isArray(b.decoStore))r.decoStore=b.decoStore;
  if(id){const o={};for(const k of CB_PER)if(b[k]!=null)o[k]=b[k];r.chars[id]=o;}
  return cbWrite(r);};
// Another character's bank, normalised the same way loadBank does (read-only: never written back).
function bankOf(id){const r=cbStore();const b=(r.chars&&r.chars[id])||{};
  return {items:(Array.isArray(b.items)?b.items:[]).map(x=>{try{return migrateItem(x);}catch(e){return x;}}).filter(Boolean),
    bag:normBag(b.bag),credits:Math.max(0,Math.floor(+b.credits||0)),tabs:normBankTabs(b.tabs),disc:typeof normDisc==='function'?normDisc(b.disc):{}};}
function bankOthers(){const out=[];try{for(const c of (roster.chars||[]))if(c&&c.id&&c.id!==activeId){const B=bankOf(c.id);if(B.items.length||B.bag.length||Object.keys(B.disc||{}).length)out.push({c,B});}}catch(e){}return out;}
// Deleting a character also deletes their bank (their mail goes with them already).
if(typeof deleteChar==='function'){const _dc=deleteChar;deleteChar=function(id){const r=_dc.apply(this,arguments);
  try{if(!(roster.chars||[]).some(c=>c.id===id)){const s=cbStore();if(s.chars[id]){delete s.chars[id];cbWrite(s);}}}catch(e){}return r;};}
const cbExports=()=>({cbStore,bankOf,bankOthers,CB,bankRawGet,bankRawSet});
