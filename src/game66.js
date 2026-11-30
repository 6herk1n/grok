/* ================= Build CV (2026-11-30): tabbed Skills window =================
   The Skills panel had grown to ~8 screens (attributes + ~40 skills + suggestions + summary). AO grouped its skills window into
   sections; here each section is a tab, so there's no long scroll:
   ⭐ Overview (suggestions, summary, stance, buffs, reset) · Attributes · then one tab per SK_GROUPS group from game65
   (Body & Defence, Weapons & Weaves, Special Attacks, Stealth & Exploring, Healing & Trade) · Other (any skill not in a group).
   Done as a DOM pass after every other openSkills wrapper has rendered, so their rows, notes and cards keep working.
   Rows sit in two columns on wide screens, with each description on one line (full text on hover). A tab shows ⭐ when it holds a
   suggested skill. The chosen tab is remembered (SKT.tab) while the game runs. Tab clicks just switch panes, nothing re-renders. */
const SKT={tab:'over'};
function sktKey(n){return n.toLowerCase().replace(/[^a-z]+/g,'');}
{const _os=openSkills;openSkills=function(){_os.apply(this,arguments);try{sktBuild();}catch(e){}};}
function sktBuild(){const body=pbody;const cols=body.querySelector(':scope > .cols');if(!cols||cols.children.length<2)return;
  const attrCol=cols.children[0],skCol=cols.children[1];
  const panes=[],mk=(key,label)=>{const d=document.createElement('div');d.className='skpane';d.dataset.t=key;panes.push({key,label,el:d});return d;};
  const over=mk('over','⭐ Overview');
  // overview: suggestions, then summary/stance/reset (everything after .cols), then active buffs
  const reco=body.querySelector(':scope > .reco');if(reco)over.appendChild(reco);
  let n=cols.nextSibling;const after=[];while(n){after.push(n);n=n.nextSibling;}after.forEach(x=>over.appendChild(x));
  const attr=mk('attr','Attributes');attr.classList.add('skgrid');[...attrCol.children].forEach(x=>{if(!(x.classList&&x.classList.contains('h4')))attr.appendChild(x);});
  // skill groups (game65 .skgrp); the weapon-style note (game55) goes with Weapons & Weaves
  const note=[...skCol.children].find(x=>x.classList&&x.classList.contains('stats')&&!x.closest('.skgrp'));
  for(const g of skCol.querySelectorAll(':scope > .skgrp')){const h=g.querySelector('.h4');const label=h?h.textContent.trim():'Skills';const p=mk(sktKey(label),label);p.classList.add('skgrp');
    const extra=[...g.children].filter(x=>!x.classList.contains('sk')&&x!==h);extra.forEach(x=>p.appendChild(x));
    if(note&&/weapon/i.test(label)){p.insertBefore(note,p.firstChild);}
    const grid=document.createElement('div');grid.className='skgrid';[...g.querySelectorAll(':scope > .sk')].forEach(r=>grid.appendChild(r));p.appendChild(grid);}
  const left=[...skCol.querySelectorAll(':scope > .sk')];if(left.length){const p=mk('other','Other');const grid=document.createElement('div');grid.className='skgrid';left.forEach(r=>grid.appendChild(r));p.appendChild(grid);}
  // active buffs (from the skills column) to Overview
  const bh=[...skCol.children].find(x=>x.classList&&x.classList.contains('h4')&&/Active buffs/.test(x.textContent));if(bh){let x=bh;const L=[];while(x){L.push(x);x=x.nextSibling;}L.forEach(y=>over.appendChild(y));}
  // ⭐ on tabs that hold a suggested skill
  let sug=new Set();try{sug=new Set(recoSkills().map(x=>x.s));}catch(e){}
  const tabHas=p=>[...p.el.querySelectorAll('[data-act="raise"]')].some(b=>sug.has(b.dataset.s));
  if(!panes.some(p=>p.key===SKT.tab))SKT.tab='over';
  const bar=document.createElement('div');bar.className='tabs sktabs';
  bar.innerHTML=panes.map(p=>`<button data-act="sktab" data-t="${p.key}" class="${p.key===SKT.tab?'on':''}">${esc(p.label)}${p.key!=='over'&&tabHas(p)?' <span class="sktstar">⭐</span>':''}</button>`).join('');
  cols.replaceWith(bar);let at=bar;for(const p of panes){p.el.style.display=p.key===SKT.tab?'':'none';at.insertAdjacentElement('afterend',p.el);at=p.el;}
  // one-line descriptions, full text on hover
  body.querySelectorAll('.skpane .sk').forEach(r=>{const d=[...r.querySelectorAll('.skn .st')].pop();if(d&&/opacity/.test(d.getAttribute('style')||'')){d.classList.add('skdesc');r.title=d.textContent;}});
  // the long "how points work" text moves to Overview; the header keeps just the points
  const sp=body.querySelector(':scope > .sphead');if(sp&&sp.children.length>1){const ex=sp.children[sp.children.length-1];const d=document.createElement('div');d.className='stats';d.style.marginTop='8px';d.appendChild(ex);over.appendChild(d);}}
function sktShow(t){SKT.tab=t;pbody.querySelectorAll('.sktabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));pbody.querySelectorAll('.skpane').forEach(p=>{p.style.display=p.dataset.t===t?'':'none';});}
{const _s3=stage3Act;stage3Act=function(a,b){if(a==='sktab'){sktShow(b.dataset.t);return true;}return _s3(a,b);};}
(function(){if(document.getElementById('sktcss'))return;const st=document.createElement('style');st.id='sktcss';st.textContent=`
.sktabs{flex-wrap:wrap;gap:6px;margin:8px 0 10px;position:sticky;top:-14px;z-index:2;background:rgba(28,16,10,.97);padding:6px 0}
.sktabs button{padding:8px 12px;font-size:13px}.sktstar{font-size:11px}
.skgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
@media (max-width:760px){.skgrid{grid-template-columns:minmax(0,1fr)}}
.skpane .sk{margin:0;padding:6px 8px}.skpane .skv{font-size:19px;min-width:40px}
.skpane .skdesc{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px}
.skpane .sk .sbtn{padding:6px 8px;min-width:38px;min-height:36px}
`;document.head.appendChild(st);})();
function sktExports(){return {SKT,sktShow};}
