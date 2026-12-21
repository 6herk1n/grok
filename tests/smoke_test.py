"""DUSTREACH smoke test - runs on every push before GitHub Pages publishes.

For every profession: start a fresh game, make a character, play a few
seconds, open each panel. Then check a save survives a reload. Then a phone
pass at short landscape sizes (750x342, iPhone SE 667x375): make a character
by tapping, show a region banner and a tip, and fail if HUD elements overlap
(tracker/minimap/banner/tip vs the action buttons, banner vs tip, tip text vs
tracker and frames). Any page error or console error fails the run, so a
broken build never goes live.

Run locally:  pip install playwright && playwright install chromium
              python tests/smoke_test.py          (from the repo root)
"""
import asyncio
import functools
import http.server
import os
import sys
import threading

from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8765
URL = f"http://localhost:{PORT}/index.html"
PANEL_KEYS = ["KeyI", "KeyK", "KeyL", "KeyB", "KeyJ", "KeyH"]  # pack, skills, journal, weave book, craft, help
# Messages that aren't game bugs: headless Chrome's software WebGL warns about these.
# Phone landscape sizes checked for HUD overlaps (CSS width x height, touch, mobile).
PHONE_VIEWS = [(750, 342), (667, 375)]
PHONE_UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 "
            "(KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")
# Measures the HUD the way the game shows it (game3.js banner()/toast()) and returns the overlapping pairs.
HUD_OVERLAP_JS = r"""() => {
  const b = document.querySelector('#banner'); b.innerHTML = 'Mirelight Fen<small>Lv 11-20</small>'; b.classList.add('on');
  const t = document.querySelector('#toast'); t.textContent = 'Tip: tap the map button to see your next story step'; t.classList.add('on');
  const TEXT = ['#banner', '#toast', '#log'];
  const textRect = el => { let L = 1e9, T = 1e9, R = -1e9, B = -1e9; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(n);
      for (const q of r.getClientRects()) { L = Math.min(L, q.left); T = Math.min(T, q.top); R = Math.max(R, q.right); B = Math.max(B, q.bottom); } }
    return { left: L, top: T, width: Math.max(0, R - L), height: Math.max(0, B - T) }; };
  const vis = el => { if (!el || el.closest('.hidden')) return false;
    for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return false; }
    const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const box = sel => { const el = document.querySelector(sel); if (!vis(el)) return null; const tx = TEXT.includes(sel);
    if (tx && !el.textContent.trim()) return null; const r = tx ? textRect(el) : el.getBoundingClientRect();
    return { sel, x: r.left, y: r.top, w: r.width, h: r.height }; };
  const hit = (p, q) => { const ox = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x), oy = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
    return ox > 1 && oy > 1 ? Math.round(ox) + 'x' + Math.round(oy) : null; };
  const BTN = ['#bAtk', '#b0', '#b1', '#b2', '#b3', '#b4', '#b5', '#bQuick', '#quick', '#bMount'];
  const pairs = [];
  for (const a of ['#mtrack', '#topright', '#banner', '#toast']) for (const c of BTN) pairs.push([a, c]);
  pairs.push(['#banner', '#toast'], ['#log', '#banner'], ['#log', '#toast']);
  for (const a of ['#banner', '#toast']) for (const c of ['#mtrack', '#topbtns', '#pframe', '#tframe']) pairs.push([a, c]);
  pairs.push(['#mtrack', '#topbtns']);
  const out = [];
  for (const [a, c] of pairs) { const p = box(a), q = box(c); if (p && q) { const h = hit(p, q); if (h) out.push(a + ' overlaps ' + c + ' (' + h + ' px)'); } }
  return out;
}"""
IGNORE = ("GPU stall", "WebGL", "GL_", "swiftshader", "Automatic fallback to software WebGL")


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve():
    handler = functools.partial(QuietHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(("localhost", PORT), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


async def main():
    problems = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader",
                                                "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        where = ["loading"]

        def bad(kind, text):
            if not any(s in text for s in IGNORE):
                problems.append(f"[{where[0]}] {kind}: {text[:400]}")

        async def fresh():
            """A brand-new browser profile (empty storage) with the game loaded on the title screen."""
            ctx = await browser.new_context(viewport={"width": 1180, "height": 820}, has_touch=True)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: bad("page error", str(e)))
            pg.on("console", lambda m: bad("console error", m.text) if m.type == "error" else None)
            pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
            await pg.goto(URL)
            await pg.wait_for_selector("#bNew", timeout=30000)
            return ctx, pg

        ctx, page = await fresh()
        build = await page.evaluate("window.DR_BUILD || ''")
        profs = await page.evaluate("Object.keys((window.__dr && window.__dr.PROFS) || {})")
        print(f"build {build}, {len(profs)} professions")
        if not profs:
            problems.append("window.__dr.PROFS is empty - the game script didn't finish loading")

        for k in profs:
            where[0] = k
            await ctx.close()
            ctx, page = await fresh()
            await page.click("#bNew")
            await page.click(f'#profCards .card[data-p="{k}"]')
            await page.fill("#nameIn", "Smoke " + k[:8])
            await page.click("#bDeploy")
            try:
                await page.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            except Exception:
                problems.append(f"[{k}] never reached the game screen")
                continue
            await page.wait_for_timeout(2500)
            await page.keyboard.down("KeyW"); await page.wait_for_timeout(1500); await page.keyboard.up("KeyW")
            for _ in range(3):
                await page.keyboard.press("Tab"); await page.keyboard.press("Space"); await page.wait_for_timeout(300)
            for key in PANEL_KEYS:
                await page.keyboard.press(key); await page.wait_for_timeout(250)
                await page.keyboard.press("Escape"); await page.wait_for_timeout(150)
            await page.keyboard.press("KeyM"); await page.wait_for_timeout(300); await page.keyboard.press("KeyM")
            print(f"  ok  {k}")

        # Build Q crafting: gather a world node, then craft Field Stims through the Tradeskills panel's own buttons
        where[0] = "crafting"
        got = await page.evaluate("""() => { const d = window.__dr, P = d.P; let n = null;
            for (let r = 1; r < 14 && !n; r++) for (let ix = -r; ix <= r && !n; ix++) for (let iz = -r; iz <= r; iz++) { const m = d.nodeAt(ix, iz); if (m) { n = m; break; } }
            if (!n) return 'no node';
            const before = d.bag().reduce((a, o) => a + o.n, 0); P.pos.set(n.x + 1.6, 0, n.z); d.qRefresh();
            const g = d.gatherInteract(P.pos); if (!g) return 'no gather prompt';
            d.gatherNode(g.n); const after = d.bag().reduce((a, o) => a + o.n, 0);
            d.bagAdd({kind: 'mat', mt: 'bloom', ql: 5}, 2); return after > before ? 'ok' : 'gather gave nothing'; }""")
        if got != "ok":
            problems.append(f"[crafting] gathering failed: {got}")
        await page.keyboard.press("KeyJ"); await page.wait_for_timeout(300)
        stims0 = await page.evaluate("window.__dr.P.stims")
        try:
            await page.click('#pbody [data-act="ctab"][data-t="rec"]'); await page.wait_for_timeout(200)
            await page.click('#pbody [data-act="qrec"][data-r="d_stims"]'); await page.wait_for_timeout(200)
            await page.click("#craftGo"); await page.wait_for_timeout(300)
            stims1 = await page.evaluate("window.__dr.P.stims")
            if stims1 != stims0 + 2:
                problems.append(f"[crafting] Field Stims craft didn't add 2 stims ({stims0} -> {stims1})")
        except Exception as e:
            problems.append(f"[crafting] Tradeskills panel buttons missing: {str(e)[:200]}")
        await page.keyboard.press("Escape"); await page.wait_for_timeout(150)
        print("  ok  crafting" if not any(x.startswith("[crafting]") for x in problems) else "  FAIL crafting")

        # Build R random missions: open the 🎲 board (N), accept a supply run with its own button, deliver, claim at the terminal
        where[0] = "missions"
        try:
            await page.evaluate("() => { const d = window.__dr; d.rmFill(); const o = d.rmi().offers[0]; o.type = 'gather'; o.mt = 'ore'; }")
            await page.keyboard.press("KeyN"); await page.wait_for_timeout(300)
            oid = await page.evaluate("window.__dr.rmi().offers[0].oid")
            await page.click(f'#pbody [data-act="rmacc"][data-o="{oid}"]'); await page.wait_for_timeout(300)
            st = await page.evaluate("""() => { const d = window.__dr; const q = d.rmList()[0]; if (!q) return 'not accepted';
                const s = d.curStep(q); d.bagAdd({kind: 'mat', mt: 'ore', ql: 500}, s.n); return 'ok'; }""")
            if st != "ok":
                problems.append(f"[missions] {st}")
            await page.wait_for_timeout(1200)
            res = await page.evaluate("""() => { const d = window.__dr, q = d.rmList()[0]; if (!q || q.stage !== 'return') return 'supply run did not complete: ' + (q && d.objText(q));
                d.P.pos.set(-7, 0, -7); d.closePanel(); d.openTerminal(); const w0 = d.rmi().writs;
                const b = document.querySelector('#pbody [data-act="rmclaim"]'); if (!b) return 'no Claim button at the terminal'; b.click(); d.closePanel();
                return d.rmList().length === 0 && d.rmi().writs > w0 ? 'ok' : 'claim paid no writs'; }""")
            if res != "ok":
                problems.append(f"[missions] {res}")
        except Exception as e:
            problems.append(f"[missions] mission board buttons missing: {str(e)[:200]}")
        print("  ok  missions" if not any(x.startswith("[missions]") for x in problems) else "  FAIL missions")

        # Build S hard modes: after one Normal clear, pick Hard on the Hollowvein Mine door with its own button, enter with the
        # door's Enter button, check the run is scaled, has a timer and shows in the tracker, then leave. Polls (slow CI: dt capped).
        where[0] = "hard modes"
        try:
            await page.evaluate("""() => { const d = window.__dr, P = d.P; P.level = Math.max(P.level, 6);
                P.story.done = [...new Set([...(P.story.done || []), 's1', 's2', 's3', 's4'])]; P.dunClears.mine = 1; d.closePanel(); d.openDoor('mine'); }""")
            await page.click('#pbody [data-act="hmsel"][data-k="d:mine"][data-t="1"]', timeout=8000)
            await page.wait_for_function("() => { const h = window.__dr.P.hm; return !!h && h.sel['d:mine'] === 1; }", timeout=8000)
            await page.click('#pbody [data-act="denter"][data-id="mine"]', timeout=8000)
            await page.wait_for_function("""() => { const d = window.__dr; return !!(d.DUN && d.DUN.mode.hm && d.DUN.mode.hm.tier === 1
                && document.querySelector('#hmTrack')); }""", timeout=20000)
            res = await page.evaluate("""() => { const d = window.__dr, D = d.DUN, h = D.mode.hm;
                if (!(h.par > 0)) return 'no timer'; if (!(D.mode.hp > 1.2 && D.mode.dmg > 1.05)) return 'enemies not scaled';
                d.exitDungeon(true); return d.DUN ? 'could not leave' : 'ok'; }""")
            if res != "ok":
                problems.append(f"[hard modes] {res}")
        except Exception as e:
            problems.append(f"[hard modes] difficulty picker / hard run failed: {str(e)[:200]}")
        await page.evaluate("() => { const d = window.__dr; if (d.DUN) d.exitDungeon(true); d.closePanel(); }")
        print("  ok  hard modes" if not any(x.startswith("[hard modes]") for x in problems) else "  FAIL hard modes")

        # Build T apartment: go home, buy a rug and place it in slot A with the Home panel's own buttons, then check
        # rested XP shows on the XP bar. Polls for every state change (slow CI: dt capped at 0.05 s).
        where[0] = "apartment"
        try:
            await page.evaluate("() => { const d = window.__dr; if (d.DUN) d.exitDungeon(true); d.closePanel(); d.P.credits = Math.max(d.P.credits, 2000); d.enterApartment(); }")
            await page.wait_for_function("() => { const d = window.__dr; return !!(d.DUN && d.DUN.apt); }", timeout=15000)
            await page.evaluate("() => window.__dr.openHome('shop')")
            await page.click('#pbody [data-act="hbuy"][data-k="rug"]', timeout=8000)
            await page.wait_for_function("() => (window.__dr.aptLoad().own.rug | 0) >= 1", timeout=8000)
            await page.click('#pbody [data-act="htab"][data-t="furnish"]', timeout=8000)
            await page.click('#pbody [data-act="hslot"][data-s="A"]', timeout=8000)
            await page.click('#pbody [data-act="hput"][data-s="A"][data-k="rug"]', timeout=8000)
            await page.wait_for_function("() => window.__dr.aptLoad().slots.A === 'rug'", timeout=8000)
            await page.evaluate("() => { const d = window.__dr, h = d.homi(); h.t = Date.now() - 2 * 3600e3; h.at = 1; d.restTick(true); }")
            await page.wait_for_function("""() => { const d = window.__dr, el = document.querySelector('.bar.xp .rbar');
                return d.homi().pool > 0 && !!el && el.style.display !== 'none' && parseFloat(el.style.width) > 0; }""", timeout=10000)
        except Exception as e:
            problems.append(f"[apartment] Home panel / rested XP failed: {str(e)[:200]}")
        await page.evaluate("() => { const d = window.__dr; d.closePanel(); if (d.DUN) d.exitDungeon(true); }")
        print("  ok  apartment" if not any(x.startswith("[apartment]") for x in problems) else "  FAIL apartment")

        # Build U achievements: open the 🏅 panel with O, earn "Thousand Cuts" (1,000 kills) and check its popup, then open the
        # Collection (boss drop grid) and Wardrobe tabs with their own buttons. Polls (slow CI; achievements are checked every ~2 s).
        where[0] = "achievements"
        try:
            await page.evaluate("() => { const d = window.__dr; if (d.DUN) d.exitDungeon(true); d.closePanel(); }")
            await page.keyboard.press("o")
            await page.wait_for_selector('#pbody [data-act="atab"][data-t="coll"]', timeout=10000)
            await page.evaluate("() => { window.__dr.P.kills = Math.max(window.__dr.P.kills | 0, 1000); }")
            await page.wait_for_function("""() => { const d = window.__dr, el = document.getElementById('achPop');
                return !!(d.P.ach && d.P.ach.got.k1k) && !!el && /Thousand Cuts/.test(el.textContent); }""", timeout=20000)
            await page.click('#pbody [data-act="atab"][data-t="coll"]', timeout=8000)
            await page.click('#pbody [data-act="asub"][data-s="boss"]', timeout=8000)
            await page.wait_for_selector('#pbody [data-act="acell"]', timeout=8000)
            await page.click('#pbody [data-act="atab"][data-t="ward"]', timeout=8000)
            await page.wait_for_selector('#pbody [data-act="aslot"][data-s="weapon"]', timeout=8000)
            if await page.evaluate("() => window.__dr.achPts() < 10"):
                problems.append("[achievements] no points after earning Thousand Cuts")
        except Exception as e:
            problems.append(f"[achievements] achievements panel / popup failed: {str(e)[:200]}")
        await page.evaluate("() => window.__dr.closePanel()")
        print("  ok  achievements" if not any(x.startswith("[achievements]") for x in problems) else "  FAIL achievements")

        # Build V Vigil Stair: press U, start at floor 1 with the panel's button, clear the floor's waves, pick a boon with the
        # boon panel's own button, check floor 2 begins, then leave and check the record and marks. Polls (slow CI).
        where[0] = "vigil stair"
        try:
            await page.evaluate("() => { const d = window.__dr; if (d.DUN) d.exitDungeon(true); d.closePanel(); if (d.P.level < 10) d.P.level = 10; }")
            await page.keyboard.press("u")
            await page.click('#pbody [data-act="vgstart"][data-f="1"]', timeout=10000)
            await page.wait_for_function("() => { const d = window.__dr, r = d.vgRun; return !!r && r.phase === 'fight' && d.enemies.some(e => !e.dead); }", timeout=30000)
            for _ in range(60):
                ph = await page.evaluate("""() => { const d = window.__dr, r = d.vgRun; if (!r) return 'gone'; if (r.phase === 'pick') return 'pick';
                    for (const e of d.enemies) if (!e.dead) { e.hp = 0; d.killEnemy(e); } return r.phase; }""")
                if ph in ("pick", "gone"):
                    break
                await page.wait_for_timeout(500)
            await page.wait_for_selector('#pbody [data-act="vgpick"]', timeout=15000)
            await page.click('#pbody [data-act="vgpick"]', timeout=8000)
            await page.wait_for_function("() => { const r = window.__dr.vgRun; return !!r && r.f === 2 && (r.phase === 'count' || r.phase === 'fight'); }", timeout=15000)
            res = await page.evaluate("""() => { const d = window.__dr; if ((d.P.vg.best | 0) < 1) return 'floor 1 not recorded'; if (!(d.P.vg.mk > 0)) return 'no Vigil Marks';
                d.vgLeave(false); return d.DUN ? 'could not leave' : 'ok'; }""")
            if res != "ok":
                problems.append(f"[vigil stair] {res}")
        except Exception as e:
            problems.append(f"[vigil stair] tower run failed: {str(e)[:200]}")
        await page.evaluate("() => { const d = window.__dr; d.closePanel(); if (d.vgRun) d.vgLeave(false); else if (d.DUN) d.exitDungeon(true); }")
        print("  ok  vigil stair" if not any(x.startswith("[vigil stair]") for x in problems) else "  FAIL vigil stair")

        # Build W1 Weave loadouts: open the HUD loadout list, switch to Attack with one tap, flip the bar to page 2 and back
        # with the page chip, and open the Weave Book with B and filter it by family.
        where[0] = "weave loadouts"
        try:
            await page.evaluate("() => { const d = window.__dr; if (d.DUN) d.exitDungeon(true); d.closePanel(); }")
            await page.click("#bLo", timeout=8000)
            await page.click('#loPop [data-lo="1"]', timeout=8000)
            await page.wait_for_function("() => { const d = window.__dr; return d.P.wv.cur === 1 && d.P.slots.some(Boolean); }", timeout=8000)
            await page.click("#bPg", timeout=8000)
            await page.wait_for_function("() => window.__dr.P.wv.pg === 1", timeout=5000)
            await page.click("#bPg", timeout=8000)
            await page.wait_for_function("() => window.__dr.P.wv.pg === 0", timeout=5000)
            await page.keyboard.press("b")
            await page.click('#pbody [data-act="wvfam"][data-f="nuke"]', timeout=8000)
            res = await page.evaluate("""() => { const d = window.__dr; const rows = [...document.querySelectorAll('#pbody [data-act="bsel"]')];
                if (!rows.length) return 'no nukes listed'; if (!rows.every(e => d.wvFam(d.WEAVES[e.dataset.w]) === 'nuke')) return 'filter shows other families';
                if (!document.querySelector('#pbody .wvmx')) return 'no Matrix bar'; return 'ok'; }""")
            if res != "ok":
                problems.append(f"[weave loadouts] {res}")
        except Exception as e:
            problems.append(f"[weave loadouts] failed: {str(e)[:200]}")
        await page.evaluate("() => { const d = window.__dr; d.closePanel(); d.wvFilt = 'all'; }")
        print("  ok  weave loadouts" if not any(x.startswith("[weave loadouts]") for x in problems) else "  FAIL weave loadouts")

        # Build W2/W3 Weave library + spell effects (W4 AO nano-line pack, game106, has its own w4 flag and is checked separately): the first 7 professions have 40-60 Weaves each, the other 7 have 50-65 (W3; raised from 60 for Siegebreaker's Provoke line, Build CZ)
        # and top-rank discs show a tough-content source, and a top-rank AoE effect
        # plays (pooled pieces appear) and clears again.
        where[0] = "spell effects"
        try:
            res = await page.evaluate("""() => { const d = window.__dr; const P = d.P;
                if (!(d.WV4_IDS && d.WV4_IDS.length >= 200)) return 'W4 nano-line pack missing';
                const w4 = p => d.WV4_IDS.filter(id => d.WEAVES[id].prof === p).length;
                for (const p of ['vanguard','weaver','mender','flux','runner','wright','wild']) { const n = d.wv2Count(p) - w4(p); if (n < 40 || n > 60) return p + ' has ' + n + ' Weaves'; }
                for (const p of ['binder','mind','harm','exact','fist','shade','siege']) { const n = d.wv3Count(p) - w4(p); if (n < 50 || n > 65) return p + ' has ' + n + ' Weaves (W3)'; }
                if (d.WEAVES.skyhammer3.src3 !== 'elite' || !/hard-mode/.test(d.WEAVES.skyhammer3.src)) return 'top-rank disc source missing';
                d.fx2Demo('pyre4', P.pos.x, P.pos.z + 8); return d.fx2Live() > 0 ? 'ok' : 'no effect pieces spawned'; }""")
            if res != "ok":
                problems.append(f"[spell effects] {res}")
            else:
                await page.wait_for_function("() => window.__dr.fx2Live() === 0", timeout=15000)
        except Exception as e:
            problems.append(f"[spell effects] failed: {str(e)[:200]}")
        print("  ok  spell effects" if not any(x.startswith("[spell effects]") for x in problems) else "  FAIL spell effects")

        # Build X gear & implant depth: the Loadout Planner opens on every tab, a preset saves and re-applies, over-equip
        # scales a weapon to 75%/50% below 80%/60% of its requirement (full power at 80%+, none while grandfathered), and
        # an Alloy Glyph etches onto the weapon (bonus applied, old glyph lifted back on overwrite).
        where[0] = "loadout planner"
        try:
            res = await page.evaluate("""() => { const d = window.__dr, P = d.P; const bx = d.bxi();
                for (const t of ['pre','gap','glyph','help']) { d.openPlanner(t); if (!document.querySelector('#panel') || !/LOADOUT PLANNER/.test(document.body.innerHTML)) return 'planner tab ' + t + ' did not open'; }
                const n0 = bx.pre.length; const i = d.bxSave(null, 'Smoke'); if (i < 0 || bx.pre.length !== n0 + 1) return 'preset not saved';
                const r = d.bxApply(i); if (!r || r.miss.length || r.req.length) return 'preset apply reported problems';
                const w = P.eq.weapon; if (!w) return 'no weapon';
                const E = d.statsFor(P).E.wpn; const mk = k => Object.assign({}, P, { eq: Object.assign({}, P.eq, { weapon: Object.assign({}, w, { id: 'oe_smoke', req: [{ s: 'wpn', v: Math.ceil(E / k) }] }) }) });
                const f = k => { const o = d.statsFor(mk(k)).oe.weapon; return o ? o.f : 1; };
                if (f(0.9) !== 1 || f(0.7) !== 0.75 || f(0.5) !== 0.5) return 'OE factors wrong: ' + [f(0.9), f(0.7), f(0.5)];
                const g = Object.assign({}, mk(0.5)); g.bx = Object.assign({}, bx, { gf: ['oe_smoke'] }); if (d.statsFor(g).oe.weapon) return 'grandfathered gear got OE';
                const lv = w.lvl; w.lvl = Math.max(w.lvl || 1, 1); const h0 = d.statsFor(P).E.weave;
                const b1 = d.glyGive('vyre', 1); if (!d.glyApply(w.id, b1.id)) return 'glyph not applied';
                if (d.statsFor(P).E.weave < h0 + 5) return 'glyph bonus missing';
                const b2 = d.glyGive('steady', 1); d.glyApply(w.id, b2.id);
                if (!P.bag.some(o => o.kind === 'gly' && o.s === 'weave')) return 'overwritten glyph not returned';
                if ((w.bonus || []).filter(b => b.gl).length !== 1) return 'more than one glyph bonus';
                d.glyLift(w.id); bx.pre.splice(i, 1); return 'ok'; }""")
            if res != "ok":
                problems.append(f"[loadout planner] {res}")
        except Exception as e:
            problems.append(f"[loadout planner] failed: {str(e)[:200]}")
        await page.evaluate("() => { const d = window.__dr; d.closePanel(); d.P.credits = Math.max(d.P.credits, 0); }")
        print("  ok  loadout planner" if not any(x.startswith("[loadout planner]") for x in problems) else "  FAIL loadout planner")

        # Build Z (game55): Melee / Ranged split of Weapon Handling; old sheets keep both skills; Classic OE / wpn still work
        where[0] = "melee/ranged skills"
        try:
            z = await page.evaluate("""()=>{const d=window.__dr;
              const sk=d.SKILLS, fist=d.PROFS.fist, run=d.PROFS.runner, men=d.PROFS.mender, vag=d.PROFS.vanguard;
              const W=d.WTYPES;
              const old=d.normalizeChar?null:null;
              const c=d.zNorm({prof:'vanguard',level:10,sb:{wpn:20,body:4},ab:{}});
              const P=d.P,save={prof:P.prof,level:P.level,sb:Object.assign({},P.sb),ab:Object.assign({},P.ab),zWpn:P.zWpn,zBorn:P.zBorn};
              /* stats on the migrated sheet without mutating the smoke character's flags permanently */
              const E=d.statsFor(Object.assign({},P,{prof:'vanguard',level:10,sb:c.sb,ab:{},eq:{weapon:{id:'z',kind:'gear',slot:'weapon',wt:'rifle',dmg:10,req:[{s:'wpn',v:10}],bonus:[]}},imps:{},buffs:[],bx:P.bx})).E;
              const born=d.zNorm({prof:'fist',level:10,sb:{},ab:{},zBorn:1});
              const En=d.statsFor(Object.assign({},P,{prof:'fist',level:10,sb:{},ab:{},eq:{weapon:{id:'z2',kind:'gear',slot:'weapon',wt:'fist',dmg:8,req:[],bonus:[]}},imps:{},buffs:[],zWpn:born.zWpn})).E;
              const tip=d.Z_TIP&&d.Z_TIP[d.zAff('fist')];
              d.openSkills();
              const html=document.getElementById('pbody')?document.getElementById('pbody').textContent:'';/* textContent: Build CV puts the Skills panel in tabs, so other tabs are hidden */
              d.closePanel();
              return {sk,fist:{cm:fist.cost.melee,cr:fist.cost.ranged,capm:fist.meleeCap,capr:fist.rangedCap},
                run:{cm:run.cost.melee,cr:run.cost.ranged},men:{cm:men.cost.melee,cr:men.cost.ranged},
                wt:{blade:W.blade.sk,rifle:W.rifle.sk,rod:W.rod.sk},zWpn:c.zWpn&&c.zWpn.v,Em:E.melee,Er:E.ranged,Ew:E.wpn,
                born:!!(born.zWpn&&born.zWpn.born),nMelee:En.melee,nRanged:En.ranged,tip:!!tip,
                ui:html.includes('Melee')&&html.includes('Ranged')&&html.includes('weapon style')&&/Melee-strong|Ranged-strong|Balanced:/.test(html)};
            }""")
            bad=[]
            if 'melee' not in z['sk'] or 'ranged' not in z['sk'] or 'wpn' in z['sk']:
                bad.append('skills '+str(z['sk']))
            if z['fist']['cm']!=1 or z['fist']['cr']!=3 or z['run']['cr']!=1 or z['run']['cm']!=3 or z['men']['cm']!=2 or z['men']['cr']!=2:
                bad.append('costs '+str({k:z[k] for k in ('fist','run','men')}))
            if z['wt']['blade']!='melee' or z['wt']['rifle']!='ranged' or z['wt']['rod']!='weave':
                bad.append('weapons '+str(z['wt']))
            if not z['zWpn'] or z['Em']<20 or z['Er']<20 or z['Ew']!=max(z['Em'],z['Er']):
                bad.append('migrate '+str({k:z[k] for k in ('zWpn','Em','Er','Ew')}))
            if not z['born'] or z['nRanged']>=z['nMelee']:
                bad.append('new fist '+str({k:z[k] for k in ('born','nMelee','nRanged')}))
            if not z['tip'] or not z['ui']:
                bad.append('ui '+str({k:z[k] for k in ('tip','ui')}))
            if bad:
                problems.append("[melee/ranged skills] "+"; ".join(bad))
        except Exception as e:
            problems.append(f"[melee/ranged skills] {str(e)[:200]}")
        print("  ok  melee/ranged skills" if not any(x.startswith("[melee/ranged skills]") for x in problems) else "  FAIL melee/ranged skills")



        where[0] = "save/reload"
        await page.evaluate("window.__drSave && window.__drSave()")
        await page.goto(URL)
        try:
            await page.wait_for_selector("#bContinue", timeout=20000)
            label = await page.text_content("#bContinue")
            if "Smoke" not in (label or ""):
                problems.append(f"[save/reload] Continue button doesn't show the saved character: {label!r}")
        except Exception:
            problems.append("[save/reload] no Continue button after reload - the save didn't stick")
        await ctx.close()

        # HD look (game44.js): models load from hd/, the player and nearby NPCs get skinned bodies, Classic restores the rigs
        where[0] = "hd look"
        ctx = await browser.new_context(viewport={"width": 1180, "height": 820}, has_touch=True)
        await ctx.add_init_script("try{localStorage.setItem('dustreach_look_v1','hd')}catch(e){}")
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: bad("page error", str(e)))
        pg.on("console", lambda m: bad("console error", m.text) if m.type == "error" else None)
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.goto(URL)
        await pg.wait_for_selector("#bNew", timeout=30000)
        await pg.click("#bNew")
        await pg.click('#profCards .card[data-p="shade"]')
        await pg.click('#bodyRow [data-bs="f"]')
        await pg.fill("#nameIn", "Smoke hd")
        await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            await pg.wait_for_function("window.__dr && window.__dr.HD && (window.__dr.HD.state==='ready'||window.__dr.HD.state==='error') && window.__dr.hdPlayer", timeout=60000)
            await pg.keyboard.down("KeyW"); await pg.wait_for_timeout(1200); await pg.keyboard.up("KeyW")
            await pg.evaluate("window.__dr.P.atkAnim=0.35")
            # the weapon model attaches on the next animated frame; CI frames are slow, so poll for it
            try:
                await pg.wait_for_function("(()=>{const H=window.__dr.hdPlayer;return !!(H&&H.gun&&H.gun.userData.wt)})()", timeout=30000)
            except Exception:
                pass
            st = await pg.evaluate("""(()=>{const d=window.__dr,H=d.hdPlayer;return {state:d.HD.state,err:d.HD.err,sex:H&&H.sex,
              gun:!!(H&&H.gun&&H.gun.userData.wt==='blade'),npcs:d.HD_NPCS.filter(R=>R.hd).length};})()""")
            if st["state"] != "ready" or st["sex"] != "f" or not st["gun"]:
                problems.append(f"[hd look] HD player not set up: {st}")
            elif st["npcs"] < 1:
                problems.append(f"[hd look] no NPC near Halden's Rest got an HD body: {st}")
            # HD enemies: a raider next to the player gets an HD body with a rifle, and dies with the Death01 clip
            await pg.evaluate("(()=>{const d=window.__dr;window.__hdE=d.makeEnemy('raider',d.P.pos.x+4,d.P.pos.z+4,5,true);})()")
            try:
                await pg.wait_for_function("(()=>{const e=window.__hdE;return !!(e.R.hd&&e.R.hd.gun)})()", timeout=30000)
                await pg.evaluate("(()=>{const d=window.__dr,e=window.__hdE;e.hp=1;d.killEnemy(e);})()")
                await pg.wait_for_function("(()=>{const H=window.__hdE.R.hd;return H&&H.dead&&H.cur.U==='Death01'})()", timeout=20000)
            except Exception as e:
                st2 = await pg.evaluate("(()=>{const e=window.__hdE;return {reg:!!e.R.hdSeed,hd:!!e.R.hd,dead:e.dead}})()")
                problems.append(f"[hd look] HD enemy not built/animated: {st2} {str(e)[:120]}")
            # HD robots and hounds: a Combine Sentry (mech) and an Ash Hound (wolf) get their models at a sane size; the hound dies with its Death clip
            await pg.evaluate("(()=>{const d=window.__dr;window.__hdB=[d.makeEnemy('sentry',d.P.pos.x-4,d.P.pos.z+4,5,true),d.makeEnemy('ashhound',d.P.pos.x+3,d.P.pos.z-4,5,true)];})()")
            try:
                await pg.wait_for_function("window.__hdB.every(e=>e.R.hd&&e.R.hd.beast)", timeout=30000)
                # posed height (measured from the skinned vertices) times the applied scale must land on the type's target height
                hs = await pg.evaluate("window.__hdB.map(e=>{const B=e.R.hdB,D=window.__dr.HD_BEAST_DIM[B.n];return D?+(D.h*e.R.hd.o.scale.y/B.h).toFixed(2):0;})")
                if not all(0.9 < h < 1.1 for h in hs):
                    problems.append(f"[hd look] HD robot/hound size off (height / target {hs})")
                await pg.evaluate("(()=>{const d=window.__dr,e=window.__hdB[1];e.hp=1;d.killEnemy(e);})()")
                await pg.wait_for_function("(()=>{const H=window.__hdB[1].R.hd;return H&&H.dead&&H.cur==='Death'})()", timeout=20000)
            except Exception as e:
                st3 = await pg.evaluate("window.__hdB.map(e=>({reg:!!e.R.hdB,hd:!!e.R.hd,dead:e.dead,cur:e.R.hd&&e.R.hd.cur}))")
                problems.append(f"[hd look] HD robot/hound not built/animated: {st3} {str(e)[:120]}")
            # HD monsters (Bestiary): a Dune Mauler (Lycan) and an Ash Spawn (Imp) borrow the humans' clips; every clip must keep
            # most of its tracks (bone names in the shared file carry loader suffixes) and the size must land on target
            await pg.evaluate("(()=>{const d=window.__dr;window.__hdM=[d.makeEnemy('mauler',d.P.pos.x-5,d.P.pos.z-3,5,true),d.makeEnemy('ashspawn',d.P.pos.x+5,d.P.pos.z+2,5,true)];})()")
            try:
                await pg.wait_for_function("window.__hdM.every(e=>e.R.hd&&e.R.hd.beast)", timeout=30000)
                ms = await pg.evaluate("window.__hdM.map(e=>{const H=e.R.hd,B=e.R.hdB,D=window.__dr.HD_BEAST_DIM[B.n];return {n:B.n,h:D?+(D.h*H.o.scale.y/B.h).toFixed(2):0,tr:Math.min(...Object.values(H.clips).map(c=>c.tracks.length))};})")
                if not all(0.9 < m["h"] < 1.1 and m["tr"] >= 40 for m in ms):
                    problems.append(f"[hd look] HD monster size or clips off: {ms}")
                await pg.evaluate("(()=>{const d=window.__dr,e=window.__hdM[0];e.hp=1;d.killEnemy(e);})()")
                await pg.wait_for_function("(()=>{const H=window.__hdM[0].R.hd;return H&&H.dead&&H.cur==='Death01'})()", timeout=20000)
            except Exception as e:
                st4 = await pg.evaluate("window.__hdM.map(e=>({reg:!!e.R.hdB,hd:!!e.R.hd,dead:e.dead,cur:e.R.hd&&e.R.hd.cur}))")
                problems.append(f"[hd look] HD monster not built/animated: {st4} {str(e)[:120]}")
            # HD sci-fi dungeons: Vault Theta-9 (a steel-panel theme) gets the MegaKit dressing merged into a few meshes per area.
            # Level/story are restored afterwards.
            try:
                kit = await pg.evaluate("""(()=>{const d=window.__dr,P=d.P,D=d.DUNGEONS.vault;window.__kitSave={lv:P.level,sd:(P.story.done||[]).slice()};
                  for(const e of d.enemies.slice())d.removeEnemy(e);P.level=D.lvl[0]+1;P.story.done=[...new Set([...(P.story.done||[]),'vault'].concat(Array.from({length:40},(_,i)=>'s'+(i+1))))];return d.enterDungeon('vault',{});})()""")
                if not kit:
                    problems.append("[hd look] could not enter Vault Theta-9 for the HD kit check")
                else:
                    await pg.wait_for_function("!!(window.__dr.DUN&&window.__dr.DUN.hdKit)", timeout=90000)
                    hk = await pg.evaluate("(()=>{const D=window.__dr.DUN;let m=0;for(const a of D.areas)a.g.traverse(o=>{if(o.userData.hdKit)m++;});return {m,k:D.hdKit};})()")
                    if hk["m"] < 40 or hk["k"]["pieces"] < 300:
                        problems.append(f"[hd look] HD sci-fi dungeon dressing too thin: {hk}")
            except Exception as e:
                st5 = await pg.evaluate("(()=>{const d=window.__dr;return {dun:!!d.DUN,st:d.HDK.state,err:d.HDK.err}})()")
                problems.append(f"[hd look] HD sci-fi dungeon not dressed: {st5} {str(e)[:120]}")
            finally:
                await pg.evaluate("(()=>{const d=window.__dr;if(d.DUN)d.exitDungeon(true);const s=window.__kitSave;if(s){d.P.level=s.lv;d.P.story.done=s.sd;}})()")
            # Build Y (game54): HD critters (bugs/grubs/golems), Space Kit hubs and HD mount craft, lazily loaded
            try:
                await pg.evaluate("""(()=>{const d=window.__dr,P=d.P;for(const e of d.enemies.slice())d.removeEnemy(e);
                  window.__hdY=['shardgolem','skitter','burrower','shardling'].map((t,i)=>{const e=d.makeEnemy(t,P.pos.x+4+i*3,P.pos.z+7,20,true);e.state='idle';return e;});})()""")
                await pg.wait_for_function("window.__hdY.every(e=>e.R.hd)&&window.__dr.HDY.hub", timeout=60000)
                P0 = await pg.evaluate("(()=>{const d=window.__dr;d.P.vehicles=[...new Set([...(d.P.vehicles||[]),'skiff'])];d.mountUp('skiff');return 1;})()")
                await pg.wait_for_function("(()=>{const b=window.__dr.bikes.skiff;return b&&b.hdy&&b.hdy.visible&&!b.body.visible})()", timeout=30000)
                hy = await pg.evaluate("(()=>{const d=window.__dr,H=d.HDY.hub;return {n:H.g.children.length,hid:H.hidden.length,cr:d.HDY.cr.state,kw:d.HDY.kw.state,keep:!!d.bikes.skiff.hdy.userData.keepHd}})()")
                if hy["n"] < 20 or hy["hid"] < 6 or not hy["keep"]:
                    problems.append(f"[hd look] Build Y hubs/mount thin: {hy}")
            except Exception as e:
                st6 = await pg.evaluate("(()=>{const d=window.__dr;return {hdy:{cr:d.HDY.cr.state,kw:d.HDY.kw.state,hub:!!d.HDY.hub},en:(window.__hdY||[]).map(e=>!!e.R.hd)}})()")
                problems.append(f"[hd look] Build Y HD critters/hub/mount not built: {st6} {str(e)[:120]}")
            # Shimmerveil on the HD body: the lattice must be skinned copies on the HD skeleton (not a rest-pose blob) and the ring visible
            await pg.evaluate("(()=>{const d=window.__dr;d.P.buffs=d.P.buffs.filter(b=>b.id!=='veil1');d.addBuff('veil1','Shimmerveil','💠',60,{evade:80,dr:10});})()")
            try:
                await pg.wait_for_function("(()=>{const P=window.__dr.PM;return P.veil&&P.veilHd})()", timeout=10000)
                vs = await pg.evaluate("(()=>{const PM=window.__dr.PM;const sk=PM.veil.filter(m=>m.isSkinnedMesh);return {sk:sk.length,bad:sk.filter(m=>m.skeleton!==m.parent.skeleton).length,ring:PM.veilRing.visible,dr:window.__dr.S.dr}})()")
                if not vs["sk"] or vs["bad"] or not vs["ring"]:
                    problems.append(f"[hd look] Shimmerveil not wrapped on the HD body: {vs}")
            except Exception as e:
                problems.append(f"[hd look] Shimmerveil never built on the HD body: {str(e)[:120]}")
            await pg.evaluate("(()=>{const d=window.__dr;d.P.buffs=d.P.buffs.filter(b=>b.id!=='veil1');d.calcStats();})()")
            await pg.evaluate("window.__dr.setLook('classic')")
            try:
                await pg.wait_for_function("!window.__dr.hdPlayer && !window.__dr.HD_NPCS.some(R=>R.hd)", timeout=15000)
            except Exception:
                pass
            if await pg.evaluate("!!window.__dr.hdPlayer || window.__dr.HD_NPCS.some(R=>R.hd)"):
                problems.append("[hd look] switching to Classic left HD bodies behind")
            cy = await pg.evaluate("(()=>{const d=window.__dr,b=d.bikes.skiff,H=d.HDY.hub;return {hub:!!H&&H.g.visible,body:!b||b.body.visible,craft:!!(b&&b.hdy&&b.hdy.visible)}})()")
            if cy["hub"] or not cy["body"] or cy["craft"]:
                problems.append(f"[hd look] switching to Classic left Build Y hubs/mount craft behind: {cy}")
            await pg.evaluate("(()=>{const d=window.__dr;if(d.P.mount)d.dismount();for(const e of (window.__hdY||[]))if(!e.dead)d.removeEnemy(e);})()")
        except Exception as e:
            problems.append(f"[hd look] {str(e)[:200]}")
        print("  ok  hd look" if not any(x.startswith("[hd look]") for x in problems) else "  FAIL hd look")
        await ctx.close()

        # symbiants (game45): pieces drop, assemble in the panel, summon at the Cinderwell shrine, the pocket boss drops a symbiant
        where[0] = "symbiants"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke sym"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            await pg.evaluate("""(()=>{const d=window.__dr;const c=d.simChar('vanguard',12,2,undefined,'Smoke sym');d.startGame(c);
              for(let i=0;i<300;i++)d.symOnKill({lv:12,boss:true});d.openSym('pat');})()""")
            await pg.click('#pbody [data-act="symasm"][data-id="hesk"]')
            await pg.evaluate("""(()=>{const d=window.__dr;d.closePanel();const s=d.SYM.shrines.find(q=>q.id==='hesk');d.P.pos.set(s.x+1.5,d.P.pos.y,s.z);d.openSym('pat','hesk');})()""")
            await pg.click('#symSum')
            await pg.wait_for_function("window.__dr.SYM.live && window.__dr.SYM.live.e", timeout=10000)
            await pg.evaluate("(()=>{const d=window.__dr,e=d.SYM.live.e;d.P.pos.set(e.pos.x+4,d.P.pos.y,e.pos.z);e.hp=1;d.killEnemy(e);})()")
            await pg.wait_for_function("(window.__dr.P.sym.kills.hesk|0)>=1 && (window.__dr.loots||[]).some(l=>l.item&&l.item.sym)", timeout=30000)
            # Collection log page: hold the dropped symbiant, scan, the sym sub-tab shows the boss and the symbiant as collected
            await pg.evaluate("(()=>{const d=window.__dr;const l=d.loots.find(l=>l.item&&l.item.sym);d.P.inv.push(l.item);d.colScan(false);d.openAch('coll');})()")
            await pg.click('#pbody [data-act="asub"][data-s="sym"]')
            got = await pg.evaluate("(()=>{const t=document.querySelector('#pbody').innerText;return /POCKET BOSSES 1\\/\\d+/i.test(t)&&Object.keys(window.__dr.P.sym.got).length===1;})()")
            if not got:
                problems.append("[symbiants] Collection log page doesn't show the kill / collected symbiant")
        except Exception as e:
            problems.append(f"[symbiants] {str(e)[:200]}")
        print("  ok  symbiants" if not any(x.startswith("[symbiants]") for x in problems) else "  FAIL symbiants")
        await ctx.close()

        # invasions (game46): force one at Cinderwell, clear 3 waves and the General, check it pays out
        where[0] = "invasions"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke inv"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr;d.startGame(d.simChar('vanguard',12,2,undefined,'Smoke inv'));
              if(!d.invStart('cinderwell'))return 'did not start';const E=d.INV.ev;d.P.pos.set(E.x+20,d.P.pos.y,E.z);
              for(let k=0;k<400&&d.INV.ev;k++){d.invTick();const V=d.INV.ev;if(!V)break;for(const e of V.live.concat(V.gen?[V.gen]:[]))if(!e.dead){e.hp=1;d.killEnemy(e);}d.simStep(0.5);}
              return d.INV.ev?'still running':(d.P.inva.won===1?'ok':'not won');})()""")
            if r != "ok":
                problems.append(f"[invasions] {r}")
        except Exception as e:
            problems.append(f"[invasions] {str(e)[:200]}")
        print("  ok  invasions" if not any(x.startswith("[invasions]") for x in problems) else "  FAIL invasions")
        await ctx.close()

        # research (game47): at a level cap the research % still turns XP into ranks and the rest is banked (Build DG2); the panel's XP split buttons work
        where[0] = "research"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke rs"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr;d.startGame(d.simChar('weaver',100,2,undefined,'Smoke rs'));const hp0=d.S.maxHp;
              d.rschi().sel='hp';d.rschi().pct=100;d.gainXp(d.rschCost(1)+5);const o={rank:d.rschRank('hp'),grew:d.S.maxHp>hp0,capped:d.xbBandCapped()};
              d.rschi().pct=0;d.P.xp=d.xpTo(d.P.level)-1;const b0=d.P.xpBank|0;d.gainXp(1000);o.banked=(d.P.xpBank|0)-b0;return o;})()""")
            if r["rank"] != 1 or not r["grew"]:
                problems.append(f"[research] level-cap XP did not become a Constitution rank: {r}")
            if r["capped"] and r["banked"] < 900:
                problems.append(f"[research] level-cap XP was not banked: {r}")
            await pg.evaluate("window.__dr.startGame(window.__dr.simChar('mender',30,2,undefined,'Smoke rs2'));window.__dr.openResearch()")
            await pg.click('#pbody [data-act="rspct"][data-p="50"]')
            if await pg.evaluate("window.__dr.rschi().pct") != 50:
                problems.append("[research] the 50% button did not set the XP split")
        except Exception as e:
            problems.append(f"[research] {str(e)[:200]}")
        print("  ok  research" if not any(x.startswith("[research]") for x in problems) else "  FAIL research")
        await ctx.close()

        # init & aggdef (game48): the stance buttons in the Skills summary change Init and damage reduction
        where[0] = "aggdef"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke agg"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            await pg.keyboard.press("KeyK")
            await pg.click('#pbody [data-act="aggdef"][data-v="2"]')
            r = await pg.evaluate("({ag:window.__dr.P.aggdef,init:window.__dr.S.init,dr:window.__dr.S.dr})")
            if r["ag"] != 2 or not (r["init"] >= 12) or r["dr"] != -8:
                problems.append(f"[aggdef] Aggressive++ not applied: {r}")
        except Exception as e:
            problems.append(f"[aggdef] {str(e)[:200]}")
        print("  ok  aggdef" if not any(x.startswith("[aggdef]") for x in problems) else "  FAIL aggdef")
        await ctx.close()

        # AO skills (game65): weapon specials fire during auto-attack, Sneak + Sneak Attack, Weave Resist, Parry, First Aid,
        # the quick-menu buttons, the Skills panel groups, and in the Hollowvein Mine: strongboxes (B&E), trap spotting + disarm
        where[0] = "ao skills"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke ao"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={};d.startGame(d.simChar('vanguard',30,2,undefined,'Smoke ao'));const P=d.P;
              for(const e of d.enemies.slice())d.removeEnemy(e);P.pos.set(60,P.pos.y,60);o.sk=d.SKU_NEW.every(s=>d.SKILLS.includes(s));
              const e=d.makeEnemy('brute',P.pos.x+6,P.pos.z,30,true);e.maxHp=e.hp=1e6;P.target=e;P.scd={};P.cds={};P.specN=0;
              o.basic=d.useAbility(-1);o.spec=P.specN===1&&!!P.scd.aimed;d.removeEnemy(e);
              P.lastCombat=-100;P.sneak=false;o.sneakOn=d.sneakToggle();const e2=d.makeEnemy('brute',P.pos.x+6,P.pos.z,30,true);e2.maxHp=e2.hp=1e6;
              o.aggK=d.sneakAggroK(e2)<0.75;P.target=e2;P.cds={};o.sneakAtk=d.useAbility(-1)&&!P.sneak;d.removeEnemy(e2);
              P.sb.nres=400;d.calcStats();P.resists=0;for(let i=0;i<200;i++){P.slowUntil=0;d.applySlow(0.5,2,'Test');}o.resist=P.resists>20&&P.resists<180;
              d.startGame(d.simChar('shade',30,2,undefined,'Smoke ao2'));const Q=d.P;for(const x of d.enemies.slice())d.removeEnemy(x);
              const e3=d.makeEnemy('brute',Q.pos.x+2,Q.pos.z,30,true);Q.sb.parry=400;d.calcStats();Q.parries=0;for(let i=0;i<200;i++){Q.hp=d.S.maxHp;d.dmgPlayer(5,e3);}
              o.parry=Q.parries>5;d.removeEnemy(e3);
              Q.hp=10;Q.lastCombat=-100;Q.scd={};o.aid=d.firstAid()&&!!Q.cast;if(Q.cast)Q.cast.done();o.aidHeal=Q.hp>50&&Q.scd.faid>d.T;d.cancelCast();
              o.btns=!!document.querySelector('#quick #bAid')&&!!document.querySelector('#quick #bSneak');
              d.openSkills();o.grp=document.querySelectorAll('#pbody .aocat').length>=9;d.closePanel();
              return o;})()""")
            bad = [k for k, v in r.items() if v is not True]
            if bad:
                problems.append(f"[ao skills] failed: {bad} {r}")
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={};d.startGame(d.simChar('runner',d.DUNGEONS.mine.lvl[0]+1,2,undefined,'Smoke ao3'));const P=d.P;
              P.story.done=[...new Set([...(P.story.done||[]),'mine'].concat(Array.from({length:40},(_,i)=>'s'+(i+1))))];
              o.enter=d.enterDungeon('mine',{});const U=d.DUN;if(!U)return o;for(const e of d.enemies.slice())d.removeEnemy(e);
              const b=U.chests.find(c=>c.kind==='locked');o.box=!!b;P.sb.bne=400;P.sb.percep=400;P.sb.trapd=400;d.calcStats();
              if(b){let n=null;for(const [dx,dz] of [[1.5,0],[-1.5,0],[0,1.5],[0,-1.5],[1.1,1.1],[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1]]){P.pos.set(b.x+dx,b.y,b.z+dz);n=d.dunFeatInteract(P.pos);if(n&&/Pick the lock/.test(n.label))break;}o.boxLabel=!!(n&&/Pick the lock/.test(n.label));const l0=d.loots.length;
                for(let k=0;k<30&&!b.opened;k++){b.jam=0;P.hp=d.S.maxHp;d.dunFeatDo(n);}o.opened=b.opened&&d.loots.length>l0;}
              const q=U.plates[0];o.plate=!!q;if(q){P.pos.set(q.x+1.8,P.pos.y,q.z);d.skuDunTick();const n=d.dunFeatInteract(P.pos);o.spot=!!(q.spot&&n&&n.t==='trap');
                for(let k=0;k<30&&n&&!q.dis;k++){q.armed=true;d.dunFeatDo(n);}o.disarm=!!q.dis&&q.re===Infinity;}
              d.exitDungeon(true);return o;})()""")
            bad = [k for k, v in r.items() if v is not True]
            if bad:
                problems.append(f"[ao skills] dungeon: {bad} {r}")
        except Exception as e:
            problems.append(f"[ao skills] {str(e)[:200]}")
        print("  ok  ao skills" if not any(x.startswith("[ao skills]") for x in problems) else "  FAIL ao skills")
        await ctx.close()

        # conduit splice (game50): Glintrunner Weaves open the Conduit map from anywhere; picking a node starts a still cast;
        # the emergency one works in combat and isn't broken by damage; cancelling spends nothing
        where[0] = "conduit splice"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke splice"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,P=d.P,o={};for(const e of d.enemies.slice())d.removeEnemy(e);
              o.w=['splice','splice2','jackin','jackin2'].every(id=>d.WEAVES[id]&&d.WEAVES[id].prof==='runner');
              P.pos.set(60,P.pos.y,60);const bar=d.barIds();bar[0]='splice';P.lastCombat=-100;P.en=d.S.maxEn;
              o.open=d.useAbility(0)&&d.panelOpen==='conduit';d.closePanel();d.conduitTravel('town');o.cast=!!(P.cast&&P.cast.still&&P.cast.fragile&&/Splicing/.test(P.cast.label));
              d.cancelCast();o.free=!P.cds.splice;P.lastCombat=d.T;o.blocked=!d.useAbility(0);
              bar[0]='jackin';o.em=d.useAbility(0);d.closePanel();d.conduitTravel('town');o.emCast=!!(P.cast&&!P.cast.fragile);d.cancelCast();return o;})()""")
            if not all(r.values()):
                problems.append(f"[conduit splice] {r}")
        except Exception as e:
            problems.append(f"[conduit splice] {str(e)[:200]}")
        print("  ok  conduit splice" if not any(x.startswith("[conduit splice]") for x in problems) else "  FAIL conduit splice")
        await ctx.close()

        # damage types + armour classes (game67), absorb / damage shields (game68), procs (game69)
        where[0] = "damage types"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke dt"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={};d.startGame(d.simChar('vanguard',60,2,undefined,'Smoke dt'));const P=d.P;
              for(const e of d.enemies.slice())d.removeEnemy(e);P.pos.set(60,P.pos.y,60);
              const ac=d.statsFor(P).ac;o.ac=!!ac&&d.DTK.every(t=>ac[t]>0)&&ac.melee>ac.rad;
              const f=d.makeEnemy('frostcaller',P.pos.x+5,P.pos.z,30,true);o.cold=d.incomingDt(f)==='cold'&&d.resK(f,'fire')>1&&d.resK(f,'cold')<1;
              const k=d.makeEnemy('skitter',P.pos.x+2,P.pos.z,30,true);d.hitFoe(P,1,k);o.melee=d.DA.last&&d.DA.last.dt==='melee';
              d.openDoor('mine');o.door=!!document.getElementById('dunDt');d.closePanel();
              d.KIND.absorb(null,d.WEAVES.sh_kinbarrier);const a0=d.shAbsLeft(),h0=P.hp;d.dmgPlayer(5,k,true);o.absorb=a0>0&&P.hp===h0&&d.shAbsLeft()<a0;
              d.KIND.dshield(null,d.WEAVES.sh_spikeplate);k.maxHp=k.hp=1e6;P.abs=null;d.dmgPlayer(5,k,true);o.ds=k.hp<1e6;
              P.level=85;d.procAuto();o.procs=!!(P.procs.a&&P.procs.b);d.openResearch();o.procUi=document.querySelectorAll('#pbody [data-act="procsel"]').length>0;d.closePanel();
              const c1=d.PR_CH[1];d.PR_CH[1]=1;d.PR_ST.cd[1]=0;d.DA.out='proj';d.dmgEnemy(k,1);d.DA.out=null;d.PR_CH[1]=c1;o.procFired=d.PR_ST.cd[1]>d.T;
              for(const e of d.enemies.slice())d.removeEnemy(e);return o;})()""")
            if not all(v is True for v in r.values()):
                problems.append(f"[damage types] {r}")
        except Exception as e:
            problems.append(f"[damage types] {str(e)[:200]}")
        print("  ok  damage types, shields, procs" if not any(x.startswith("[damage types]") for x in problems) else "  FAIL damage types")
        await ctx.close()

        # level cap 200 (game70): the second outer shell, its hubs, region names, contracts and team gates
        where[0] = "level 200"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke cap"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={};o.cap=d.MAXLVL>=200&&d.TIERS.length>=12;
              o.regions=d.XN.regions.every((R,b)=>{const [x,z]=d.xnAt(b*36+18,1400);return d.BIOMES[d.XNB+b]&&d.regionAt(x,z).name===d.BIOMES[d.XNB+b].name&&d.xnLv(x,z)>=R.lv[0]&&d.xnLv(x,z)<=R.lv[1];});
              o.dungeons=d.XNBD().every(B=>d.DUNGEONS[B.dun.id]&&d.BOSSES[B.boss[1].k]);o.types=d.xrTypes(155).length>=3;const s=d.xnSpot(175);o.spot=d.inXN(s.x,s.z);
              o.team=d.TD_BANDS[d.TD_BANDS.length-1]===200;o.gates=[[49,50],[60,100],[100,100],[120,150],[170,200],[201,999]].every(([lv,cap])=>d.bandCapOf({level:lv,tg:{b1:0}})===cap);d.startGame(d.simChar('vanguard',146,2,undefined,'Smoke cap'));const P=d.P;const R=d.XN.regions[4];P.pos.set(R.hx+3,d.heightAt(R.hx+3,R.hz+3),R.hz+3);
              o.enter=d.enterDungeon(d.XNBD()[4].dun.id,{});o.boss=!!d.enemies.find(e=>e.boss&&!e.dead);d.exitDungeon(true);return o;})()""")
            if not all(v is True for v in r.values()):
                problems.append(f"[level 200] {r}")
        except Exception as e:
            problems.append(f"[level 200] {str(e)[:200]}")
        print("  ok  level 200" if not any(x.startswith("[level 200]") for x in problems) else "  FAIL level 200")
        await ctx.close()

        # the Umbral Reach (game71): enter a zone, Keyguardian -> Garden Key, spirit, contract, Umbral gear, zone dungeon and back, leave
        where[0] = "umbral reach"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke reach"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={};d.startGame(d.simChar('vanguard',156,2,undefined,'Smoke reach'));const P=d.P;
              o.cap=d.MAXLVL===220;o.enter=d.rxEnter('threshold')&&d.DUN&&d.DUN.reach==='threshold';o.camps=d.DUN.rxCamps.length>=85&&d.enemies.length>10&&d.enemies.length<120;
              const kg=d.DUN.bosses.find(e=>e.rxKind==='keyg');kg.hp=1;d.killEnemy(kg);const R=d.rxi();o.key=!!R.keys.threshold&&!!R.sig.threshold&&R.marks>0;
              const sp=d.genSpirit(156,'head',2);P.inv.push(sp);const h0=d.statsFor(P).maxHp;o.spirit=d.spiritEquip(sp.id)&&!!R.spirits.head;
              P.pos.set(0,0,495);d.openReach('task');const tb=document.querySelector('#pbody [data-act="rxtake"]');if(tb)tb.click();o.task=!!R.task;
              R.marks=100;d.openReach('gear');const gb=document.querySelector('#pbody [data-act="rxbuy"][data-s="weapon"]');if(gb)gb.click();o.gear=P.inv.some(x=>x.umbral);d.closePanel();
              // Build FS: the zone map, waystones, streamed camps, alien XP and the longer curve
              const w=d.RX_LAY.way[1];P.pos.set(w.x,0,w.z+5);d.RX.acc=1;d.rxTick(0.1);o.way=(R.way.threshold&2)===2;o.warp=d.rxWarp(-1)&&Math.abs(P.pos.z-504)<1;
              const c=d.DUN.rxCamps.find(q=>!q.on&&!q.pat);P.pos.set(c.x,0,c.z+30);d.rxStream(d.DUN);o.stream=c.on===1&&c.mobs.length===c.n;d.rxWarp(-1);o.unstream=c.on===0&&c.mobs.length===0;
              d.openReachMap();o.map=!!document.querySelector('#rxMapC');d.closePanel();
              const lg=d.legi();lg.lv=0;lg.xp=0;const lc=d.legCap();d.legGain(1600);d.axpHud();o.axp=lg.lv===1&&lg.xp===100&&lc===21&&/1\\/30/.test(document.querySelector('#axpBar').textContent);
              const old={level:156,xp:Math.round(d.xpNeed(156)/2)};d.xpMig(old);o.mig=Math.abs(old.xp/d.xpTo(156)-0.5)<0.01&&d.xpTo(156)>1.9*d.xpNeed(156)&&d.xpTo(40)===d.xpNeed(40);
              const x0=P.xp;d.gainXp(1000);const q1=P.xp-x0;d.XPSRC.kill=1;d.gainXp(1000);d.XPSRC.kill=0;o.killx=q1===1000&&P.xp-x0===3000;
              o.dun=d.enterDungeon('umbravault',{})&&d.DUN&&d.DUN.D.id==='umbravault';return o;})()""")
            await pg.evaluate("window.__dr.exitDungeon()")
            await pg.wait_for_function("window.__dr.DUN && window.__dr.DUN.reach==='threshold'", timeout=10000)
            r2 = await pg.evaluate("(()=>{const d=window.__dr;d.rxLeave();return !d.DUN;})()")
            r['back'] = True; r['left'] = r2
            if not all(v is True for v in r.values()):
                problems.append(f"[umbral reach] {r}")
        except Exception as e:
            problems.append(f"[umbral reach] {str(e)[:200]}")
        print("  ok  umbral reach" if not any(x.startswith("[umbral reach]") for x in problems) else "  FAIL umbral reach")
        await ctx.close()

        # The Maw (game72): its gate in the Pyre of Ends opens the raid panel; entering from the zone and leaving brings you back to the gate
        where[0] = "the maw"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke maw"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={};d.startGame(d.simChar('vanguard',220,2,undefined,'Smoke maw'));o.zone=d.rxEnter('pyre');o.gate=d.DUN.rxObjs.some(q=>q.k==='rxraid');
              d.rxDo({k:'rxraid'});o.panel=/The Maw/.test(document.querySelector('#pbody').innerText);d.closePanel();o.enter=d.simRaidEnter('maw',[])&&d.DUN&&d.DUN.D.id==='maw';
              o.boss=d.enemies.some(e=>e.boss&&e.T.name==='The Hunger Below');return o;})()""")
            await pg.evaluate("window.__dr.exitDungeon()")
            await pg.wait_for_function("window.__dr.DUN && window.__dr.DUN.reach==='pyre'", timeout=10000)
            r['back'] = True
            if not all(v is True for v in r.values()):
                problems.append(f"[the maw] {r}")
        except Exception as e:
            problems.append(f"[the maw] {str(e)[:200]}")
        print("  ok  the maw" if not any(x.startswith("[the maw]") for x in problems) else "  FAIL the maw")
        await ctx.close()

        # AO quest lines (game108-111): every quest's steps, givers, rewards and objective text resolve; a Reach giver stands in its Sanctuary;
        # a Reach quest runs to its quest-only item; the passage ring lets you into the next zone early; a world quest spawns its enemies
        where[0] = "ao quests"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke aoq"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={},bad=[];d.startGame(d.simChar('vanguard',156,2,undefined,'Smoke aoq'));const P=d.P;
              for(const q of d.AOQ){for(const s of q.steps){for(const t of [].concat(s.t||[]))if(!d.ETYPES[t])bad.push(q.id+' '+t);if((s.k==='talk'||s.k==='deliver')&&!d.GV[s.to])bad.push(q.id+' '+s.to);}
                for(const id of [].concat(q.rew.qi||[]))if(!d.QI[id])bad.push(q.id+' qi '+id);
                for(let i=0;i<=q.steps.length;i++){const Q={id:'t',src:'side',qid:q.id,giver:q.g,lv:d.qLevel(q),step:i,stage:i<q.steps.length?'active':'return',s:{have:0,got:0,done:(q.steps[i]&&q.steps[i].pts||[]).map(()=>0)},path:[]};
                  try{const t=d.objText(Q);if(!t||/undefined|NaN/.test(t))bad.push(q.id+' text '+i);d.qTarget(Q);}catch(e){bad.push(q.id+' '+e.message);}}}
              o.count=d.AOQ.length>=300;o.valid=bad.length===0||bad.slice(0,5).join(' | ');
              o.zone=d.rxEnter('threshold');o.giver=d.DUN.rxObjs.some(x=>x.k==='aoqg'&&x.gid==='th_falk');
              const q=d.acceptQuest('ao_th_start');const f=t=>({type:t,pos:{x:0,y:0,z:0},h:1,T:{name:t}});for(let i=0;i<10;i++)d.questOnKill(f('wanderingshade'));for(let i=0;i<10;i++)d.questOnKill(f('voidcrawler'));
              o.done=q.stage==='return';const n0=P.inv.length;d.claimQuest(q.id);o.item=P.inv.slice(n0).some(x=>x.qi==='falkcoil');
              d.aoqi().pass.threshold=1;P.level=152;o.pass=d.rxCanEnter(d.RXZ.lumen)==='';d.rxLeave();
              d.startGame(d.simChar('vanguard',125,2,undefined,'Smoke aoq2'));const Q=d.P;Q.faction={side:'ashborn',rep:{combine:0,ashborn:0},changes:0};
              const w=d.acceptQuest('ao_field');const st=d.curStep(w);Q.pos.set(st.at[0],d.heightAt(st.at[0],st.at[1]),st.at[1]);for(let i=0;i<10;i++)d.updQuests(0.5);o.spawn=(d.QRT[w.id]&&d.QRT[w.id].mobs||[]).length>0;
              return o;})()""")
            if not all(v is True for v in r.values()):
                problems.append(f"[ao quests] {r}")
        except Exception as e:
            problems.append(f"[ao quests] {str(e)[:200]}")
        print("  ok  ao quests" if not any(x.startswith("[ao quests]") for x in problems) else "  FAIL ao quests")
        await ctx.close()

        # Map search (game112): the Find box lists quests you can take, a search finds a dungeon, tapping a result sets the waypoint, Show filters map layers
        where[0] = "map search"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke find"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            await pg.evaluate("(()=>{const d=window.__dr;d.startGame(d.simChar('vanguard',130,2,undefined,'Smoke find'));d.P.pos.x=1300;d.P.pos.z=0;d.openMap();})()")
            await pg.dispatch_event("#mapFind", "pointerdown"); await pg.wait_for_timeout(200)
            r = {"list": await pg.evaluate("document.querySelectorAll('#mfdBox .r').length>5")}
            await pg.click('#msF b[data-f="dun"]'); await pg.fill("#msIn", "heartwood"); await pg.wait_for_timeout(100)
            r["found"] = await pg.evaluate("/Heartwood Hollow/.test((document.querySelector('#mfdBox .r .n')||{}).textContent||'')")
            await pg.click("#mfdBox .r >> nth=0"); await pg.wait_for_timeout(200)
            r["wp"] = await pg.evaluate("(()=>{const d=window.__dr,w=d.P.uwp,h=d.MFD.hi;return !!w&&!!h&&Math.hypot(w.x-h.x,w.z-h.z)<5&&Math.abs(w.x-1400)<5&&document.getElementById('mfdBox').classList.contains('hidden');})()")
            await pg.dispatch_event("#mapShow", "pointerdown"); await pg.wait_for_timeout(100); await pg.click('#mfdLy b[data-k="*dun"]')
            r["layers"] = await pg.evaluate("(()=>{const L=window.__dr.MAPLY;return !L.dun&&!!L.quest&&!!L.camp;})()")
            await pg.click('#mfdLy b[data-k="*all"]')
            r["layersAll"] = await pg.evaluate("Object.keys(window.__dr.MAPLY).length===0")
            if not all(v is True for v in r.values()):
                problems.append(f"[map search] {r}")
        except Exception as e:
            problems.append(f"[map search] {str(e)[:200]}")
        print("  ok  map search" if not any(x.startswith("[map search]") for x in problems) else "  FAIL map search")
        await ctx.close()

        # Stat Finder + "How to get it" (game115): pick a stat, see owned boosts and items to get; tapped Database rows explain the source
        where[0] = "stat finder"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke stat"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={};d.startGame(d.simChar('flux',130,2,undefined,'Smoke stat'));d.openPlanner('gap');
              o.tab=!!document.querySelector('#pbody .tabs [data-t="stat"]');d.SF.stat='int';d.openPlanner('stat');o.rows=document.querySelectorAll('#sfList .idbr').length>0;
              document.querySelector('#sfList .idbr').click();o.how=!!document.querySelector('#sfList .idbhow');
              d.IDB.src='quest';d.IDB.open='';d.openPlanner('db');document.querySelector('#idbList .idbr').click();const h=document.querySelector('#idbList .idbhow');o.quest=!!h&&/Quest «/.test(h.textContent)&&!!h.querySelector('[data-act="idbmap"]');
              d.IDB.src='pit';d.openPlanner('db');document.querySelector('#idbList .idbr').click();const p=document.querySelector('#idbList .idbhow');o.pit=!!p&&/Price at your level/.test(p.textContent);d.IDB.src='';return o;})()""")
            if not all(v is True for v in r.values()):
                problems.append(f"[stat finder] {r}")
        except Exception as e:
            problems.append(f"[stat finder] {str(e)[:200]}")
        print("  ok  stat finder" if not any(x.startswith("[stat finder]") for x in problems) else "  FAIL stat finder")
        await ctx.close()

        # Legion levels (game73): Legion kills level the Legion bar, Generals give Breach Keys, perks, the Breach Forge, boarding a Breachship and leaving it
        where[0] = "legion"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke legion"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={};d.startGame(d.simChar('vanguard',120,2,undefined,'Smoke legion'));const P=d.P,L=d.legi();
              for(let i=0;i<30;i++){const e=d.makeEnemy('raider',P.pos.x+5,P.pos.z,120,true);e.inv=true;if(i%10===0)e.elite=true;e.hp=1;d.killEnemy(e);}
              o.level=L.lv>0&&L.keys>=1;L.lv=12;L.cores=100;d.openLegion('perk');const u=document.querySelector('#pbody [data-act="lgup"]');if(u)u.click();o.perk=d.LEG_PERKS&&Object.values(L.up).some(v=>v>0);
              d.openLegion('forge');const f=document.querySelector('#pbody [data-act="lgforge"]');if(f)f.click();o.forge=P.inv.some(x=>x.hollow);d.closePanel();
              const x0=P.pos.x,z0=P.pos.z;o.board=d.legBoard()&&d.DUN&&d.DUN.D.breach===true;d.exitDungeon();o.back=!d.DUN&&Math.hypot(P.pos.x-x0,P.pos.z-z0)<2;return o;})()""")
            if not all(v is True for v in r.values()):
                problems.append(f"[legion] {r}")
        except Exception as e:
            problems.append(f"[legion] {str(e)[:200]}")
        print("  ok  legion" if not any(x.startswith("[legion]") for x in problems) else "  FAIL legion")
        await ctx.close()

        # tower fields (game74 + game1 TSITES): a field in every outer region, planting one raises the tower bonus, assaults skip far fields
        where[0] = "tower fields"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke tower"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={};d.startGame(d.simChar('vanguard',150,2,undefined,'Smoke tower'));const P=d.P;P.faction={side:'combine',rep:{combine:0,ashborn:0},changes:0};
              o.fields=d.TSITES.filter(s=>s.field).length===19&&d.TSITES.filter(s=>s.field).every(s=>d.regionAt(s.x,s.z).name===d.regionAt(s.x+5,s.z+5).name);
              const S=d.SITES.f_xn4;P.pos.set(S.x+3,d.heightAt(S.x+3,S.z),S.z);const n0=d.towersHeld('combine');o.plant=d.plantTower('f_xn4')!==false&&d.towersHeld('combine')===n0+1;
              o.bonus=d.towerBonus(15).power===24;P.pos.set(0,0,0);if(d.ASSAULT)d.endAssault('silent');o.far=d.startAssault('f_xn4')===null;d.TW.f_xn4.owner=null;return o;})()""")
            if not all(v is True for v in r.values()):
                problems.append(f"[tower fields] {r}")
        except Exception as e:
            problems.append(f"[tower fields] {str(e)[:200]}")
        print("  ok  tower fields" if not any(x.startswith("[tower fields]") for x in problems) else "  FAIL tower fields")
        await ctx.close()

        # org city (game75): found an org, build, enter the city (blessing), depot, a Legion city raid to the end
        where[0] = "org city"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke org"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={};d.startGame(d.simChar('vanguard',80,2,undefined,'Smoke org'));const P=d.P;P.credits=1e6;
              d.openOrg();document.getElementById('orgName').value='Smoke Kings';document.querySelector('#pbody [data-act="orgfound"]').click();o.found=d.orgLoad().name==='Smoke Kings';
              for(const k of ['ctrl','hall','depot','def']){d.openOrg();const b=document.querySelector('#pbody [data-act="orgup"][data-k="'+k+'"]');if(b)b.click();}const t=d.orgLoad().t;o.built=t.ctrl===2&&t.hall===1&&t.def===1;
              d.openOrg('hall');const a=document.querySelector('#pbody [data-act="orgadv"][data-a="power"]');if(a)a.click();o.adv=d.orgLoad().adv.includes('power');
              o.city=d.orgEnter()&&d.DUN&&d.DUN.org===true&&P.buffs.some(b=>b.id==='orgbless');d.openOrg('depot');const s0=P.stims;const dp=document.querySelector('#pbody [data-act="orgdepot"]');if(dp)dp.click();o.depot=P.stims>s0;
              o.raid=d.orgRaidStart();return o;})()""")
            # the raid moves on one stage per game tick; slow CI frames need more than a few seconds, and the player is kept alive
            for _ in range(45):
                done = await pg.evaluate("(()=>{const d=window.__dr;if(!d.ORG.raid)return true;d.P.hp=d.S.maxHp;for(const e of d.ORG.raid.live.slice()){e.hp=1;d.killEnemy(e);}d.ORG.raid.t=0;return false;})()")
                if done: break
                await pg.wait_for_timeout(600)
            r['won'] = await pg.evaluate("window.__dr.orgLoad().won===1")
            r['left'] = await pg.evaluate("(()=>{const d=window.__dr;d.exitDungeon();return !d.DUN;})()")
            if not all(v is True for v in r.values()):
                problems.append(f"[org city] {r}")
        except Exception as e:
            problems.append(f"[org city] {str(e)[:200]}")
        print("  ok  org city" if not any(x.startswith("[org city]") for x in problems) else "  FAIL org city")
        await ctx.close()

        # AO professions (game76): Infiltrator False Profession, Oathkeeper heal-on-hit, Siegebreaker Rampage taunt, old-character migration
        where[0] = "AO professions"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke ao prof"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={};o.names=d.PROFS.weaver.name==='Infiltrator'&&d.PROFS.harm.name==='Oathkeeper'&&d.PROF_WT.weaver==='rifle'&&d.PROF_WT.harm==='blade'&&d.PROF_WT.siege==='blade';
              d.startGame(d.simChar('weaver',30,2,undefined,'Smoke fp'));const P=d.P;o.fpKnown=P.known.includes('falseprof');d.openFp();const b=document.querySelector('#pbody [data-act="fpset"][data-p="mender"]');if(b)b.click();
              o.fp=P.fp==='mender'&&P.known.includes('mend');const disk=d.genDisk('mend2');P.inv.push(disk);o.learn=d.learnDisk(disk.id)===true&&P.fpk.includes('mend2');
              P.slots[5]='mend2';P.cds={};o.cast=d.useAbility(5)===true;P.fp='flux';P.cds={};o.blocked=d.useAbility(5)===false;
              const ws=d.weaveState({prof:'weaver',fpk:['mend2'],known:['mend2'],slots:['mend2',null,null,null,null,null]});o.keep=ws.known.includes('mend2')&&ws.slots[0]==='mend2';
              d.startGame(d.simChar('harm',40,2,undefined,'Smoke keeper'));const Q=d.P;Q.slots[0]='vigour3';Q.wv=Q.wv||{};Q.wv.gf=(Q.wv.gf||[]).concat('vigour3');Q.cds={};Q.en=d.S.maxEn;Q.dead=false;Q.mount=null;const vu=d.useAbility(0);o.vigour=(vu===true&&d.djLsOn())||('vigour: cast '+vu+' ls '+d.djLsOn()+' en '+Q.en+'/'+(d.WEAVES.vigour3||{}).cost+' state '+d.state+' lvl '+Q.level+' toast '+((document.getElementById('toast')||{}).textContent||'').slice(0,80));
              const c=d.simChar('siege',38,2,undefined,'Smoke enf');d.startGame(c);d.enterDungeon('foundry',{});const R=d.P;const boss=d.enemies.filter(e=>e.boss&&!e.dead).pop();d.simStage(boss,true);
              for(const e of d.enemies)if(!e.dead){e.pos.x=R.pos.x+0.5;e.pos.z=R.pos.z+0.5;e.hp=e.maxHp;}d.KIND.aoeSelf(null,d.WEAVES.shellburst3);
              o.taunt=d.enemies.some(e=>!e.dead&&e.tauntUntil>d.T)||('no taunt: '+JSON.stringify(d.enemies.filter(e=>!e.dead).map(e=>[e.tauntUntil,d.T,e.state])).slice(0,160)+' state '+d.state);d.exitDungeon(true);
              const h=d.simChar('harm',30,2,undefined,'Smoke old');h.id='old_smoke';h.eq.weapon=d.genItem(30,'weapon',2,{wt:'pistol'});d.startGame(h);d.djMigrate();o.migrate=d.P.eq.weapon.wt==='blade'&&d.P.inv.some(x=>x.wt==='pistol')&&JSON.stringify(d.P.ab)==='{}';
              o.models=d.dkOathblade().children.length>8&&d.dkCleaver().children.length>8&&d.DK_HDW.harm.blade==='oathblade'&&d.DK_HDW.siege.blade==='cleaver';
              return o;})()""")
            if not all(v is True for v in r.values()):
                problems.append(f"[AO professions] {r}")
        except Exception as e:
            problems.append(f"[AO professions] {str(e)[:200]}")
        print("  ok  AO professions" if not any(x.startswith("[AO professions]") for x in problems) else "  FAIL AO professions")
        await ctx.close()

        # Disc Library + bank grid + Matrix Belt (game78)
        where[0] = "Disc Library"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke disc lib"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={};d.startGame(d.simChar('vanguard',40,2,undefined,'Smoke dl'));const P=d.P;
              const B=d.loadBank();const a=d.genDisk('mend2');a.n=3;B.items.push(a,d.genDisk('mend2'),d.genItem(10,'weapon',1));const m=d.genDisk('mend2');m.mythic=true;B.items.push(m);d.writeBank(B);
              d.openBank('items');const C=d.loadBank();o.migrate=C.disc.mend2===4&&C.items.length===2&&C.items.some(x=>x.mythic);
              o.grid=document.querySelectorAll('#pbody .bkgrid .ivt[data-act="bksel"]').length===2;
              P.inv.push(d.genDisk('mend2'));d.dlStore(false);o.store=d.loadBank().disc.mend2===5&&!P.inv.some(x=>x.wid==='mend2');
              o.take=d.dlTake('mend2',2)===true&&d.loadBank().disc.mend2===3&&P.inv.some(x=>x.wid==='mend2'&&x.n===2);
              d.openBank('disc');o.discTab=document.querySelectorAll('#pbody .ivt[data-act="dlsel"]').length>=1;d.closePanel();
              const c0=d.S.mxCap;const bt=d.genBelt(200,1),ch=d.genChip(200,1);P.inv.push(bt,ch);o.belt=d.equip(bt.id)===true&&d.equip(ch.id)===true&&d.S.mxCap===c0+d.beltMx(P)&&d.beltMx(P)>0&&P.mbelt.chips.length===1;
              d.invTab='char';d.openInventory();o.doll=document.querySelectorAll('#pbody .wpane[data-t="weap"] .ivt:not(.empty)').length>=3;d.closePanel();
              return o;})()""")
            if not all(v is True for v in r.values()):
                problems.append(f"[Disc Library] {r}")
        except Exception as e:
            problems.append(f"[Disc Library] {str(e)[:200]}")
        print("  ok  Disc Library" if not any(x.startswith("[Disc Library]") for x in problems) else "  FAIL Disc Library")
        await ctx.close()

        # AO Wear window + new gear/implant slots + AO Skills window with Suggested distribution (game79)
        where[0] = "AO wear + skills"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke wear"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={};d.startGame(d.simChar('mender',50,2,undefined,'Smoke wear'));const P=d.P;
              const a0=d.S.armor;let n=0;for(const k of d.XS_KEYS){const it=d.genX(50,k,1);it.req=[];P.inv.push(it);if(d.equip(it.id))n++;}o.gear=n===d.XS_KEYS.length&&d.S.armor>a0;
              o.imps=Object.keys(d.XIMP).every(k=>!!P.imps[k]);
              d.invTab='char';d.openInventory();o.tabs=document.querySelectorAll('#pbody .wpane').length===4&&document.querySelectorAll('#pbody .wpane[data-t="cloth"] .ivt:not(.empty)').length===15
                &&document.querySelectorAll('#pbody .wpane[data-t="impl"] .ivt:not(.empty)').length===13;d.closePanel();
              P.ab={};P.sb={};P.sp=d.spTotal(P.level);d.calcStats();const sp0=P.sp;d.openSkills();o.cats=document.querySelectorAll('#pbody .aocat').length>=9;
              const g=d.ipSuggest();o.sug=P.sp<sp0*0.05&&Object.keys(g).length>=8&&g.treat>0;d.ipUndo(true);o.undo=P.sp===sp0&&!Object.keys(P.sb).length;
              d.ipSuggest();d.ipCommit();o.commit=!Object.keys(d.SKW.pend).length&&P.sp<sp0;d.closePanel();
              return o;})()""")
            if not all(v is True for v in r.values()):
                problems.append(f"[AO wear + skills] {r}")
        except Exception as e:
            problems.append(f"[AO wear + skills] {str(e)[:200]}")
        print("  ok  AO wear + skills" if not any(x.startswith("[AO wear + skills]") for x in problems) else "  FAIL AO wear + skills")
        await ctx.close()

        # Build DN: the 🧰 Tools (AO fan tools) with per-tool on/off switches (game80)
        where[0] = "tools"
        ctx, pg = await fresh()
        await pg.click("#bNew"); await pg.fill("#nameIn", "Smoke tools"); await pg.click("#bDeploy")
        try:
            await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            r = await pg.evaluate("""(()=>{const d=window.__dr,o={};d.startGame(d.simChar('weaver',40,2,undefined,'Smoke tools'));const P=d.P;
              const keys=d.TL.map(t=>t.k);const btn=()=>getComputedStyle(document.getElementById('bTools')).display!=='none';
              keys.forEach(k=>d.tlSet(k,false));o.allOff=!btn();keys.forEach(k=>d.tlSet(k,true));o.on=btn();
              d.openMenu();o.menu=document.querySelectorAll('#pbody .tlset').length===keys.length+1;d.closePanel();
              let ok=0;for(const k of keys){d.openTools(k);if(d.panelOpen==='tools'&&document.querySelector('#pbody .tltabs')&&!/hit an error/.test(document.getElementById('pbody').innerHTML))ok++;}o.tabs=ok===keys.length;
              const rows=d.ifCollect();d.openTools('items');o.items=rows.length>5&&document.querySelectorAll('#pbody .ifr').length===rows.length;d.IFX.q=rows[0].nm;const n=d.ifFilter();o.filter=n>=1&&n<rows.length;d.IFX.q='';
              P.credits=1e7;d.TOOLS.ms.types=['hunt'];d.TOOLS.ms.item=false;d.TOOLS.ms.rolls=50;const ms=d.msSearch();o.ms=ms.found&&d.P.rmis.offers.some(x=>x.type==='hunt');d.TOOLS.ms.types=[];d.TOOLS.ms.item=true;d.TOOLS.ms.rolls=10;
              const e=d.enemies.find(x=>!x.dead);d.dmgEnemy(e,1);o.meter=!!d.DMX.cur&&d.DMX.cur.tot>0;
              const x0=d.SESX.xp;d.gainXp(500);o.ses=d.SESX.xp>=500-1+x0-x0&&d.SESX.xp>x0;
              d.IPLX.pri=['treat','sta','agi'];const pl=d.iplPlan();o.ipl=pl.length===13&&pl.some(p=>p.clu.length>=2)&&pl.every(p=>p.req.length===2);
              o.mw=d.mwList(P.prof).length>5;o.lvl=d.lcToLevel(P.level+2)>0;d.closePanel();
              return o;})()""")
            if not all(v is True for v in r.values()):
                problems.append(f"[tools] {r}")
        except Exception as e:
            problems.append(f"[tools] {str(e)[:200]}")
        print("  ok  tools" if not any(x.startswith("[tools]") for x in problems) else "  FAIL tools")
        await ctx.close()

        for (w, h) in PHONE_VIEWS:
            where[0] = f"phone {w}x{h}"
            ctx = await browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=2,
                                            has_touch=True, is_mobile=True, user_agent=PHONE_UA)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: bad("page error", str(e)))
            pg.on("console", lambda m: bad("console error", m.text) if m.type == "error" else None)
            pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
            await pg.goto(URL)
            await pg.wait_for_selector("#bNew", timeout=30000)
            await pg.tap("#bNew")
            await pg.wait_for_timeout(300)
            card = pg.locator('#profCards .card[data-p="vanguard"]')
            await card.scroll_into_view_if_needed(); await card.tap()
            await pg.fill("#nameIn", "Smoke phone")
            deploy = pg.locator("#bDeploy")
            await deploy.scroll_into_view_if_needed(); await deploy.tap()
            try:
                await pg.wait_for_selector("#hud:not(.hidden)", timeout=20000)
            except Exception:
                problems.append(f"[phone {w}x{h}] never reached the game screen")
                await ctx.close()
                continue
            await pg.wait_for_timeout(2000)
            overlaps = await pg.evaluate(HUD_OVERLAP_JS)
            if overlaps:
                problems.append(f"[phone {w}x{h}] HUD elements overlap: " + "; ".join(overlaps))
                if os.environ.get("SMOKE_SHOT_DIR"):
                    await pg.screenshot(path=os.path.join(os.environ["SMOKE_SHOT_DIR"], f"phone_{w}x{h}.png"))
            else:
                print(f"  ok  phone {w}x{h}: HUD has no overlaps")
            await ctx.close()
        await browser.close()
    return problems


if __name__ == "__main__":
    srv = serve()
    try:
        problems = asyncio.run(main())
    finally:
        srv.shutdown()
    if problems:
        print(f"\nFAILED - {len(problems)} problem(s):")
        for pr in problems[:50]:
            print(" -", pr)
        sys.exit(1)
    print("\nPASSED")
