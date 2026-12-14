/* ================= Build FB (2026-12-14, Claude): jewellery, Weave Disk programming, backpacks, mail =================
   - Jewellery (AO Jewelry Creation): 🧪 Upgrades › Jeweller makes a Rare ring or necklace at your level with the two stats you
     pick, from Vyre Shards, ore and an Emberheart Core.
   - Weave Disk programming (AO nanocrystal creation): 🧪 Upgrades › Program a Weave Disk: a disk for YOUR profession near your
     level (Implant Assembly skill), from shards, circuits and a core. Never the rare/exclusive Weaves.
   - Backpacks (AO backpacks): ⋯ menu › 🎒 Backpacks. Up to three backpacks per character (trader, credits), 20 items each,
     carried anywhere; move items between your pack and a backpack. Saved per character in P.bpk.
   - Mail (AO mail): ⋯ menu › ✉️ Mail. Send a note, credits and up to 3 items to another character in your roster; it is
     waiting in their mailbox next time you play them (written straight into their roster sheet). P.mail via futureFields. */
const BP_MAX=3,BP_SIZE=20,BP_COST=[0,2000,12000,60000];
const JW_STATS=['hp','en','crit','power','str','agi','sta','int','psy','sen'];
const JWC={slot:'rfinger',s:['crit','power']};
UPR.push(
  {id:'jewel',n:'Jeweller: ring or necklace',ic:'💍',d:'A Rare ring or necklace at your level with the two stats you pick (AO jewellery).',
    make:true,lv:10,mats:[['shard',2],['ore',2],['core',1]],sk:'fab',req:()=>Math.max(1,fabReq(P.level*5)-100),
    apply:()=>{const it=genX(P.level,JWC.slot,2);it.name=(JWC.slot==='neck'?'Jeweller\'s Pendant':'Jeweller\'s Ring')+' of '+JWC.s.map(s=>STATN[s]).join(' & ');it.crafted=P.name;
      it.bonus=JWC.s.map(s=>({s,v:Math.max(1,bonusVal(s,P.level,1.15))}));P.inv.push(it);return it.name;}},
  {id:'disk',n:'Program a Weave Disk',ic:'💿',d:'A Weave Disk for your profession near your level (AO nanocrystal creation). Learn it from the 📖 Weave Book as usual.',
    make:true,lv:5,mats:[['shard',3],['circuit',2],['core',1]],sk:'ia',req:()=>Math.max(1,iaReq(P.level*5)-60),
    apply:()=>{const L=P.level;const pool=Object.values(WEAVES).filter(w=>(w.prof===P.prof||w.prof==='any')&&!w.starter&&!w.mab&&!w.excl&&!w.rare&&w.lvl<=L+2&&w.lvl>=L-8);
      const w=pool.length?pick(pool):null;if(!w)return 'Nothing to program at your level';const d=genDisk(w.id);P.inv.push(d);return d.name;}});
// skill label in the Upgrades requirements (Fabrication or Implant Assembly)
{const _uc=upCheck;upCheck=function(){const c=_uc.apply(this,arguments);if(c.r&&c.r.sk==='ia')c.lines=c.lines.map(l=>[l[0],l[1].replace(/^Fabrication /,'Implant Assembly ')]);return c;};}
{const _uh=upHtml;upHtml=function(){let h=_uh.apply(this,arguments);if(UPC.rec!=='jewel')return h;
  const p=`<div class="h4">Piece</div><div class="chips">${[['rfinger','Ring'],['neck','Necklace']].map(([s,n])=>`<button class="chip${JWC.slot===s?' on':''}" data-act="jwslot" data-s="${s}">${n}</button>`).join('')}</div>`+
    `<div class="h4">Stats (pick two)</div><div class="chips">${JW_STATS.map(s=>`<button class="chip${JWC.s.includes(s)?' on':''}" data-act="jwstat" data-s="${s}">${STATN[s]}</button>`).join('')}</div>`;
  return h.replace('<div class="h4" style="margin-top:8px">Requirements</div>',p+'<div class="h4" style="margin-top:8px">Requirements</div>');};}
// ---------- backpacks ----------
function normBpk(o){return (Array.isArray(o)?o:[]).slice(0,BP_MAX).map(b=>(Array.isArray(b)?b:[]).map(migrateItem).filter(Boolean).slice(0,BP_SIZE));}
function normMail(o){return (Array.isArray(o)?o:[]).slice(0,30).map(m=>m&&typeof m==='object'?{from:String(m.from||'?').slice(0,40),t:+m.t||0,msg:String(m.msg||'').slice(0,300),cr:Math.max(0,m.cr|0),items:(Array.isArray(m.items)?m.items:[]).map(migrateItem).filter(Boolean).slice(0,3)}:null).filter(Boolean);}
{const _ff=futureFields;futureFields=function(s){s=s||{};return Object.assign(_ff.apply(this,arguments),{bpk:normBpk(s.bpk),mail:normMail(s.mail)});};}
const bpk=()=>P.bpk||(P.bpk=[]);
const BPC={i:0};
function bpBuy(){const B=bpk(),n=B.length+1;if(n>BP_MAX){warn('You have every backpack');return false;}const c=BP_COST[n];if(P.credits<c){warn('Needs '+c+'¢');return false;}P.credits-=c;B.push([]);SFX.coin();toast('🎒 Backpack '+n);save();return true;}
function bpPut(id){const B=bpk()[BPC.i];if(!B)return false;const it=P.inv.find(x=>x.id===id);if(!it)return false;if(B.length>=BP_SIZE){warn('That backpack is full');return false;}P.inv.splice(P.inv.indexOf(it),1);B.push(it);save();return true;}
function bpTake(id){const B=bpk()[BPC.i];if(!B)return false;const i=B.findIndex(x=>x.id===id);if(i<0)return false;if(P.inv.length>=24){warn('Your pack is full');return false;}P.inv.push(B.splice(i,1)[0]);save();return true;}
function openBackpacks(){const B=bpk();let h=`<div class="stats">Backpacks carry ${BP_SIZE} more items each, anywhere (AO backpacks). You have ${B.length}/${BP_MAX}.${B.length<BP_MAX?` Next one: <b>${BP_COST[B.length+1].toLocaleString()}¢</b>.`:''}</div>`;
  if(B.length<BP_MAX)h+=`<button class="sbtn" data-act="bpbuy">🎒 Buy backpack ${B.length+1} · ${BP_COST[B.length+1].toLocaleString()}¢</button>`;
  if(B.length){BPC.i=clamp(BPC.i,0,B.length-1);const cur=B[BPC.i];h+=`<div class="tabs" style="margin-top:8px">${B.map((b,i)=>`<button data-act="bptab" data-i="${i}" class="${i===BPC.i?'on':''}">🎒 Backpack ${i+1} (${b.length}/${BP_SIZE})</button>`).join('')}</div>`;
    h+=`<div class="cols"><div><div class="h4">Your pack (${P.inv.length}/24)</div>${P.inv.filter(it=>!isEquipped(it)).map(it=>itemRow(it,'<span class="pr">→</span>',false,'bpput')).join('')||'<div style="opacity:.6">Empty</div>'}</div>`+
      `<div><div class="h4">Backpack ${BPC.i+1}</div>${cur.map(it=>itemRow(it,'<span class="pr">←</span>',false,'bptake')).join('')||'<div style="opacity:.6">Empty</div>'}</div></div>`;}
  openPanel('🎒 BACKPACKS',h,'bp');}
// ---------- mail ----------
const MLC={to:null,cr:0,items:[],msg:''};
function mailSend(){const to=roster.chars.find(c=>c.id===MLC.to);if(!to||to.id===activeId){warn('Pick another character');return false;}
  const cr=Math.max(0,Math.min(P.credits,MLC.cr|0));const its=MLC.items.map(id=>P.inv.find(x=>x.id===id)).filter(Boolean).slice(0,3);if(!cr&&!its.length&&!MLC.msg.trim()){warn('Nothing to send');return false;}
  save();const sh=roster.chars.find(c=>c.id===to.id);sh.mail=normMail(sh.mail);if(sh.mail.length>=30){warn(to.name+'\'s mailbox is full');return false;}
  P.credits-=cr;for(const it of its)P.inv.splice(P.inv.indexOf(it),1);sh.mail.push({from:P.name,t:Date.now(),msg:MLC.msg.trim().slice(0,300),cr,items:its});
  writeRoster(roster);save();MLC.cr=0;MLC.items=[];MLC.msg='';SFX.coin();toast('✉️ Sent to '+to.name);return true;}
function mailTake(i){const M=P.mail||[];const m=M[i];if(!m)return false;if(P.inv.length+m.items.length>24){warn('Make room in your pack first');return false;}
  P.credits+=m.cr;for(const it of m.items)P.inv.push(it);M.splice(i,1);SFX.coin();toast('✉️ Collected');save();return true;}
function openMail(tab){const M=P.mail||(P.mail=[]);const t=tab||'in';let h=`<div class="tabs"><button data-act="mltab" data-t="in" class="${t==='in'?'on':''}">📥 Inbox (${M.length})</button><button data-act="mltab" data-t="out" class="${t==='out'?'on':''}">📤 Send</button></div>`;
  if(t==='in')h+=M.length?M.map((m,i)=>`<div class="mis"><b>From ${esc(m.from)}</b> <small style="opacity:.7">${new Date(m.t).toLocaleString()}</small>${m.msg?`<p>${esc(m.msg)}</p>`:''}<p>${m.cr?m.cr.toLocaleString()+'¢ ':''}${m.items.map(it=>esc(it.name)).join(', ')}</p><button class="sbtn" data-act="mltake" data-i="${i}">Collect${m.cr||m.items.length?'':' & delete'}</button></div>`).join(''):'<div class="stats">No mail.</div>';
  else{const others=roster.chars.filter(c=>c.id!==activeId);if(!others.length)h+='<div class="stats">Make another character to send them mail.</div>';
    else{if(!others.some(c=>c.id===MLC.to))MLC.to=others[0].id;
      h+=`<div class="h4">To</div><div class="chips">${others.map(c=>`<button class="chip${c.id===MLC.to?' on':''}" data-act="mlto" data-id="${c.id}">${esc(c.name)} (${c.level})</button>`).join('')}</div>`+
        `<div class="h4">Message</div><input id="mlMsg" maxlength="300" value="${esc(MLC.msg)}" placeholder="Optional note" style="width:100%;box-sizing:border-box;padding:8px;font-size:15px">`+
        `<div class="h4">Credits (you have ${P.credits.toLocaleString()}¢)</div><input id="mlCr" type="number" min="0" max="${P.credits}" value="${MLC.cr||0}" style="width:160px;padding:8px;font-size:15px">`+
        `<div class="h4">Items (up to 3)</div>${P.inv.filter(it=>!isEquipped(it)).map(it=>itemRow(it,MLC.items.includes(it.id)?'<span class="pr">✔</span>':'',MLC.items.includes(it.id),'mlitem')).join('')||'<div style="opacity:.6">Nothing in your pack</div>'}`+
        `<button class="sbtn" data-act="mlsend" style="margin-top:8px">✉️ Send</button>`;}}
  openPanel('✉️ MAIL',h,'mail');}
const mlRead=()=>{const m=document.getElementById('mlMsg'),c=document.getElementById('mlCr');if(m)MLC.msg=m.value;if(c)MLC.cr=Math.max(0,parseInt(c.value,10)||0);};
{const _s3=stage3Act;stage3Act=function(a,b){const D=b.dataset;
  if(a==='jwslot'){JWC.slot=D.s;openCraft('up');return true;}if(a==='jwstat'){const s=D.s;if(JWC.s.includes(s))JWC.s=JWC.s.filter(x=>x!==s);else{JWC.s.push(s);if(JWC.s.length>2)JWC.s.shift();}if(!JWC.s.length)JWC.s=['crit'];openCraft('up');return true;}
  if(a==='bpbuy'){bpBuy();openBackpacks();return true;}if(a==='bptab'){BPC.i=+D.i;openBackpacks();return true;}if(a==='bpput'){bpPut(D.id);openBackpacks();return true;}if(a==='bptake'){bpTake(D.id);openBackpacks();return true;}
  if(a==='mltab'){mlRead();openMail(D.t);return true;}if(a==='mlto'){mlRead();MLC.to=D.id;openMail('out');return true;}
  if(a==='mlitem'){mlRead();const id=D.id;if(MLC.items.includes(id))MLC.items=MLC.items.filter(x=>x!==id);else if(MLC.items.length<3)MLC.items.push(id);else warn('Up to 3 items');openMail('out');return true;}
  if(a==='mlsend'){mlRead();if(mailSend())openMail('in');else openMail('out');return true;}if(a==='mltake'){mailTake(+D.i);openMail('in');return true;}
  return _s3(a,b);};}
menuAdd('#bBackpacks','🎒 Backpacks',()=>openBackpacks());
menuAdd('#bMail','✉️ Mail',()=>openMail('in'));
{const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);try{const n=(P.mail||[]).length;if(n)setTimeout(()=>{try{toast('✉️ You have '+n+' letter'+(n>1?'s':'')+' · ⋯ menu › Mail');}catch(e){}},3500);}catch(e){}return r;};}
function fbExports(){return {BP_COST,bpk,bpBuy,bpPut,bpTake,openBackpacks,openMail,mailSend,mailTake,MLC,JWC};}
