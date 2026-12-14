/* ================= Build EQ (2026-12-14, game93): AO-style Quality Levels =================
   Every item now shows a QL on AO's scale: QL = item level up to 200, then QL 200-300 across levels 200-220 (AO's QL 300 is the
   top of the Shadowlands range). Weapons and armour show QL instead of "Level", and implants, symbiants, Matrix belts/chips,
   clusters and materials use the same scale.
   Display only: items keep their internal quality (item level x 5, as before), so stats, requirements, crafting and saves are
   unchanged. All game code keeps writing the internal number into "QL n" text; the DOM writers below convert any "QL n" /
   "QLn" on the way to the screen (innerHTML, outerHTML, insertAdjacentHTML, textContent). Never write an already converted QL
   into the DOM through game text, or it would be converted twice. */
const qlLv=lv=>{lv=Math.max(1,+lv||1);return Math.round(lv<=200?lv:Math.min(300,200+(lv-200)*5));};
const qlOf=q=>qlLv((+q||5)/5);
const QL_RX=/\bQL( ?)(\d+)/g;
const qlText=s=>(typeof s==='string'&&s.indexOf('QL')>=0)?s.replace(QL_RX,(m,sp,n)=>'QL'+sp+qlOf(n)):s;
(function(){
  const hook=(proto,prop)=>{const d=Object.getOwnPropertyDescriptor(proto,prop);if(!d||!d.set)return;
    Object.defineProperty(proto,prop,{configurable:true,enumerable:d.enumerable,get:d.get,set(v){d.set.call(this,qlText(v));}});};
  hook(Element.prototype,'innerHTML');hook(Element.prototype,'outerHTML');hook(Node.prototype,'textContent');
  const iah=Element.prototype.insertAdjacentHTML;Element.prototype.insertAdjacentHTML=function(pos,html){return iah.call(this,pos,qlText(html));};
})();
function eqExports(){return {qlLv,qlOf,qlText};}
