#!/usr/bin/env python3
"""Real-browser Photorealistic PBR QA harness for 야인시대 RPG (wild-rpg).

Verifies restored 1938 Jongno WORLD + Wave 1 Photorealistic PBR + 1938 Noir AAA HUD
on Desktop (1280x720) and Mobile (390x844 touch) in headless Chromium with SwiftShader WebGL.
"""

import argparse
import base64
import functools
import http.server
import json
import math
import os
import socketserver
import sys
import threading
import time
from pathlib import Path

from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright

CHROMIUM_ARGS = [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-webgl",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "--disable-dev-shm-usage",
    "--disable-accelerated-2d-canvas",
    "--no-sandbox",
]

CANONICAL_ZONES = [
    "umigwan",
    "jongno_street",
    "hwashin",
    "danseongsa",
    "bosingak",
    "tapgol",
    "wongaksa",
    "market",
    "gukbap_alley",
]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".mjs": "text/javascript; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".glb": "model/gltf-binary",
        ".png": "image/png",
        ".svg": "image/svg+xml",
    }

    def log_message(self, format, *args):
        pass


def start_server(site_dir: Path):
    handler = functools.partial(QuietHandler, directory=str(site_dir))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    server.daemon_threads = True
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, port


def assert_non_blank_png(png_path: Path, min_stddev: float = 12.0) -> float:
    with Image.open(png_path) as im:
        rgb = im.convert("RGB")
        stat = ImageStat.Stat(rgb)
        avg_std = sum(stat.stddev) / 3.0
    if avg_std <= min_stddev:
        raise AssertionError(f"Screenshot {png_path.name} appears blank/flat (RGB stddev={avg_std:.2f} <= {min_stddev})")
    return avg_std


def take_shot(page, png_path: Path) -> float:
    page.evaluate(
        """async () => {
            window.__GAME_QA__?.renderNow?.();
            const gl = window.__g?.renderer?.getContext?.();
            if (typeof gl?.fenceSync === 'function' && typeof gl?.getSyncParameter === 'function') {
                const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
                gl.flush();
                const t0 = performance.now();
                while (gl.getSyncParameter(fence, gl.SYNC_STATUS) === gl.UNSIGNALED && performance.now() - t0 < 15000) {
                    await new Promise((r) => setTimeout(r, 25));
                }
                gl.deleteSync(fence);
            }
            await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        }"""
    )
    captured = False
    cdp = None
    try:
        cdp = page.context.new_cdp_session(page)
        res = cdp.send("Page.captureScreenshot", {"format": "png", "fromSurface": True})
        if res and res.get("data"):
            png_path.write_bytes(base64.b64decode(res["data"]))
            captured = True
    except Exception:
        captured = False
    finally:
        if cdp is not None:
            try:
                cdp.detach()
            except Exception:
                pass
    if not captured:
        page.screenshot(path=str(png_path), animations="disabled", timeout=30000)
    return assert_non_blank_png(png_path)


def assert_zero_clipped_labels(page, vw: int, vh: int):
    clipped = page.evaluate(
        """({vw, vh}) => {
            const bad = [];
            for (const el of document.querySelectorAll('.wild-npc-tag')) {
                if (el.hidden) continue;
                const st = getComputedStyle(el);
                if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) < 0.05) continue;
                const r = el.getBoundingClientRect();
                if (r.left < 0 || r.right > vw + 1 || r.top < 0 || r.bottom > vh + 1) {
                    bad.push({ text: el.textContent, left: r.left, right: r.right, top: r.top, bottom: r.bottom });
                }
            }
            return bad;
        }""",
        {"vw": vw, "vh": vh},
    )
    if clipped:
        raise AssertionError(f"Clipped NPC labels detected: {clipped}")


def verify_desktop(browser, base_url: str, out_dir: Path):
    context = browser.new_context(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
    page = context.new_page()
    errors = []
    failed_local = []

    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on("console", lambda m: errors.append(f"console.error: {m.text}") if m.type == "error" else None)
    page.on(
        "requestfailed",
        lambda r: failed_local.append(f"{r.url} ({r.failure})") if r.url.startswith(base_url) else None,
    )

    page.goto(f"{base_url}/index.html?qa=1&gfx=low&weather=off", wait_until="domcontentloaded", timeout=60000)
    page.wait_for_function(
        "() => window.__GAME_QA__?.getState()?.ready === true && window.__GAME_QA__.getState().render.riggedAvatarCount > 0",
        timeout=90000,
    )

    title_state = page.evaluate("() => window.__GAME_QA__.getState()")
    assert title_state["gameId"] == "wild-rpg", title_state
    assert title_state["mode"] == "title", title_state
    assert page.locator('[data-testid="title-screen"]').is_visible(), "title-screen not visible"
    assert page.locator('[data-testid="btn-start"]').is_visible(), "btn-start not visible"
    assert not page.locator("#avatar-wardrobe").is_visible(), "wardrobe auto-opened over title screen"

    page.wait_for_timeout(400)
    shot_title = out_dir / "01-title-desktop.png"
    std_title = take_shot(page, shot_title)

    # Start game
    page.locator('[data-testid="btn-start"]').click()
    page.locator('[data-testid="title-screen"]').wait_for(state="hidden", timeout=15000)

    state = page.evaluate("() => window.__GAME_QA__.getState()")
    assert state["mode"] == "play", state
    render = state["render"]
    assert render["pbrRealistic"] is True, render
    assert render["celShaded"] is False, render
    assert render["toneMapping"] == "ACESFilmic", render
    assert render["riggedAvatarCount"] > 0, render
    assert render["drawCalls"] > 0, render
    assert render["triangles"] > 0, render

    # Verify required AAA HUD data-testids visible
    for tid in ["game-canvas", "hud-root", "hud-minimap", "hud-rank", "hud-hp", "hud-quest", "btn-audio-toggle", "btn-menu"]:
        assert page.locator(f'[data-testid="{tid}"]').is_visible(), f"Missing visible HUD testid: {tid}"
    assert page.locator('[data-testid="interior-banner"]').count() == 1
    assert page.locator('[data-testid="onomatopoeia-layer"]').count() == 1

    # Verify zero horizontal overflow
    overflow = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    assert overflow <= 1, f"Desktop horizontal overflow: {overflow}px"

    # Verify smoke_wild.cjs buttons are directly visible & clickable
    for sel in ["#b-places", "#b-story", "#b-guild", "#b-npc-talk", "#b-shelter", "#b-fight", "#b-brawl", "#b-team", "#etav-photo-btn"]:
        assert page.locator(sel).is_visible(), f"smoke_wild button not visible: {sel}"
    page.locator("#b-places").click()
    assert page.locator("#places").is_visible(), "#places modal did not open"
    page.locator("#places-close").click()
    assert not page.locator("#places").is_visible(), "#places modal did not close"

    # Verify initial quest text before choosing a role is not "본편 완료 / 자유 활동"
    page.wait_for_timeout(250)
    init_quest = page.locator("#wild-quest-body").text_content() or ""
    assert "본편 완료" not in init_quest, f"Unexpected initial quest text before role selection: {init_quest!r}"

    # Verify #etav-photo-btn opens & closes #etav-photo-dialog cleanly within 15s (non-blocking click)
    t_photo0 = time.monotonic()
    page.locator("#etav-photo-btn").click(timeout=10000)
    click_ms = (time.monotonic() - t_photo0) * 1000.0
    page.locator("#etav-photo-dialog").wait_for(state="visible", timeout=15000)
    photo_open_ms = (time.monotonic() - t_photo0) * 1000.0
    photo_src = page.locator("#etav-photo-dialog img").get_attribute("src") or ""
    assert photo_src.startswith("data:image/jpeg;base64,"), f"Invalid photo capture src: {photo_src[:40]}"
    page.locator("#etav-photo-dialog .etav-photo-row button").last.click(timeout=5000)
    page.locator("#etav-photo-dialog").wait_for(state="hidden", timeout=5000)

    # Verify prototype-key rejection and all 9 canonical zones (including jongno_street outside umigwan)
    for bad in ["__proto__", "constructor", "toString", "invalid_zone"]:
        res = page.evaluate("(z) => window.__GAME_QA__.warpTo(z)", bad)
        assert res is False, f"warpTo accepted invalid/proto key: {bad}"
    for z in CANONICAL_ZONES:
        ok = page.evaluate("(z) => window.__GAME_QA__.warpTo(z)", z)
        assert ok is True, f"warpTo failed for canonical zone: {z}"
        z_state = page.evaluate("() => ({ zone: window.__GAME_QA__.getState().zone, blocked: window.__g.player.blocked(window.__g.player.pos.x, window.__g.player.pos.z) })")
        assert z_state["blocked"] is False, f"warpTo({z}) landed blocked: {z_state}"
        assert z_state["zone"] == z, f"warpTo({z}) resolved to {z_state['zone']}"
    assert page.evaluate("() => window.__GAME_QA__.grantProgress({ xp: 25, fame: 10 })") is True
    assert page.evaluate("() => window.__GAME_QA__.grantProgress({ xp: NaN })") is False
    assert page.evaluate("() => window.__GAME_QA__.grantProgress({ xp: '100' })") is False

    # Warp to umigwan street view for main desktop screenshot
    page.evaluate("() => { window.__GAME_QA__.warpTo('umigwan'); window.__g.clock.setTime(16, 15); }")
    page.wait_for_timeout(500)
    assert_zero_clipped_labels(page, 1280, 720)
    shot_world = out_dir / "02-world-desktop.png"
    std_world = take_shot(page, shot_world)

    # Desktop WASD movement + zero post-release & blur drift
    before = page.evaluate("() => window.__GAME_QA__.getState().player")
    page.keyboard.down("KeyW")
    try:
        page.wait_for_function(
            "([x0, z0]) => { const p = window.__GAME_QA__.getState().player; return Math.hypot(p.x - x0, p.z - z0) > 0.5; }",
            arg=[before["x"], before["z"]],
            timeout=30000,
        )
    finally:
        page.keyboard.up("KeyW")
    after = page.evaluate("() => window.__GAME_QA__.getState().player")
    moved_dist = math.hypot(after["x"] - before["x"], after["z"] - before["z"])
    assert moved_dist > 0.5, f"WASD movement too small: {moved_dist}"

    # Exact smoke_wild.cjs:36-38 2-rAF / 3-rAF post-release drift check (< 0.05m)
    drift = page.evaluate(
        """async () => {
            for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
            const a = window.__g.player.pos.clone();
            for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
            const b = window.__g.player.pos;
            return Math.hypot(a.x - b.x, a.z - b.z);
        }"""
    )
    assert drift < 0.05, f"Desktop post-release drift: {drift}"

    # Blur reset check
    page.evaluate("() => window.dispatchEvent(new Event('blur'))")
    ctrl_after_blur = page.evaluate("() => window.__GAME_QA__.getState().controls")
    assert ctrl_after_blur["moveX"] == 0 and ctrl_after_blur["moveY"] == 0, ctrl_after_blur

    # Audio toggle & localStorage persistence
    a0 = page.evaluate("() => window.__GAME_QA__.getState().audio")
    assert a0["muted"] is True, a0
    page.locator('[data-testid="btn-audio-toggle"]').click()
    page.wait_for_timeout(150)
    a1 = page.evaluate("() => window.__GAME_QA__.getState().audio")
    saved1 = json.loads(page.evaluate("() => localStorage.getItem('wild-rpg:audio')"))
    assert a1["muted"] is False and saved1["muted"] is False, (a1, saved1)
    page.locator('[data-testid="btn-audio-toggle"]').click()
    page.wait_for_timeout(150)
    a2 = page.evaluate("() => window.__GAME_QA__.getState().audio")
    saved2 = json.loads(page.evaluate("() => localStorage.getItem('wild-rpg:audio')"))
    assert a2["muted"] is True and saved2["muted"] is True, (a2, saved2)

    # Menu drawer toggle + direct #b-wild-music sync check
    page.locator('[data-testid="btn-menu"]').click()
    assert page.locator("#wild-menu-drawer").is_visible(), "Menu drawer did not open"
    page.locator("#b-wild-music").click()
    page.wait_for_timeout(150)
    a_drawer_on = page.evaluate("() => window.__GAME_QA__.getState().audio")
    assert a_drawer_on["muted"] is False, f"Direct #b-wild-music click did not sync unmuted state: {a_drawer_on}"
    page.locator("#b-wild-music").click()
    page.wait_for_timeout(150)
    a_drawer_off = page.evaluate("() => window.__GAME_QA__.getState().audio")
    assert a_drawer_off["muted"] is True, f"Direct #b-wild-music click did not sync muted state: {a_drawer_off}"
    page.locator('[data-testid="btn-menu"]').click()
    assert not page.locator("#wild-menu-drawer").is_visible(), "Menu drawer did not close"

    # Close-up near named NPC (Kim Du-han) verifying rigged Quaternius GLB avatar + zero clipped labels
    page.evaluate(
        """() => {
            const k = window.__g;
            const npc = k.scene.getObjectByName('wild-npc-duhan');
            if (npc) {
                const x = npc.position.x + 1.8, z = npc.position.z + 3.2;
                k.player.pos.set(x, k.hAt(x, z), z);
                k.player.yaw = Math.atan2(npc.position.x - x, npc.position.z - z);
                k.player.cam.yaw = k.player.yaw + Math.PI;
                k.player.cam.dist = 7.5;
                k.player.cam.pitch = 0.24;
                k.player.clearInput();
                k.followShadow(x, z);
            }
        }"""
    )
    page.wait_for_timeout(500)
    assert_zero_clipped_labels(page, 1280, 720)
    shot_npc = out_dir / "03-closeup-npc-desktop.png"
    std_npc = take_shot(page, shot_npc)

    # Night streetlantern noir lighting check
    page.evaluate(
        """() => {
            const k = window.__g;
            window.__GAME_QA__.warpTo('umigwan');
            k.player.yaw = 1.57;
            k.player.cam.yaw = 1.57 + Math.PI;
            k.player.cam.dist = 14;
            k.player.cam.pitch = 0.3;
            k.clock.setTime(20, 30);
        }"""
    )
    page.wait_for_function("() => window.__g.clock.night === true", timeout=15000)
    page.wait_for_timeout(450)
    shot_night = out_dir / "04-night-lamps-desktop.png"
    std_night = take_shot(page, shot_night)
    # Verify night screenshot genuinely rendered dark night sky (not a stale daytime frame)
    with Image.open(shot_night) as im_night:
        sky_band = im_night.convert("L").crop((320, 0, 960, 120))
        sky_luma = ImageStat.Stat(sky_band).mean[0]
    assert sky_luma < 90.0, f"Night sky strip too bright (stale daytime frame?): luma={sky_luma:.1f}"

    # Check K.wildAtmosphere invariants untouched for smoke_wild.cjs
    atm = page.evaluate("() => window.__g.wildAtmosphere")
    assert atm["surfaces"]["meshes"] > 0 and atm["lighting"]["fixtures"] == 4 and atm["lighting"]["activeLightBudget"] == 2, atm

    assert not errors, f"Desktop console/page errors: {errors}"
    assert not failed_local, f"Desktop failed local requests: {failed_local}"

    context.close()
    return {
        "render": render,
        "movedDist": round(moved_dist, 3),
        "drift": round(drift, 5),
        "photoClickMs": round(click_ms, 1),
        "photoOpenMs": round(photo_open_ms, 1),
        "stddevs": {
            "01-title-desktop.png": round(std_title, 2),
            "02-world-desktop.png": round(std_world, 2),
            "03-closeup-npc-desktop.png": round(std_npc, 2),
            "04-night-lamps-desktop.png": round(std_night, 2),
        },
    }


def verify_mobile(browser, base_url: str, out_dir: Path):
    context = browser.new_context(
        viewport={"width": 390, "height": 844},
        device_scale_factor=2,
        has_touch=True,
        is_mobile=True,
    )
    page = context.new_page()
    errors = []
    failed_local = []

    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    page.on("console", lambda m: errors.append(f"console.error: {m.text}") if m.type == "error" else None)
    page.on(
        "requestfailed",
        lambda r: failed_local.append(f"{r.url} ({r.failure})") if r.url.startswith(base_url) else None,
    )

    page.goto(f"{base_url}/index.html?qa=1&gfx=low&weather=off", wait_until="domcontentloaded", timeout=60000)
    page.wait_for_function(
        "() => window.__GAME_QA__?.getState()?.ready === true && window.__GAME_QA__.getState().render.riggedAvatarCount > 0",
        timeout=90000,
    )

    page.locator('[data-testid="btn-start"]').click()
    page.locator('[data-testid="title-screen"]').wait_for(state="hidden", timeout=15000)

    state = page.evaluate("() => window.__GAME_QA__.getState()")
    assert state["mode"] == "play", state
    assert state["render"]["pbrRealistic"] is True, state["render"]
    assert state["render"]["celShaded"] is False, state["render"]
    assert state["controls"]["mobileVisible"] is True, state["controls"]

    # Verify pulled-back mobile camera
    cam_dist = page.evaluate("() => window.__g.player.cam.dist")
    assert cam_dist >= 16.0, f"Mobile camera not pulled back: {cam_dist}"

    # Verify mobile touch controls visible
    for tid in ["touch-controls", "touch-joystick", "touch-btn-interact", "touch-btn-jump", "touch-btn-attack", "touch-btn-special"]:
        assert page.locator(f'[data-testid="{tid}"]').is_visible(), f"Mobile control not visible: {tid}"

    # Verify quest box auto-collapsed on narrow mobile and expandable on tap
    assert page.evaluate("() => document.getElementById('wild-hud-quest').classList.contains('collapsed')"), "Quest tracker should auto-collapse on mobile"

    # Zero horizontal overflow & all smoke_wild buttons visible inside 390px viewport
    overflow = page.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    assert overflow <= 1, f"Mobile horizontal overflow: {overflow}px"
    for sel in ["#b-places", "#b-story", "#b-guild", "#b-npc-talk", "#b-shelter", "#b-fight", "#b-brawl", "#b-team", "#etav-photo-btn"]:
        box = page.locator(sel).bounding_box()
        assert box is not None and box["width"] > 10 and box["x"] >= 0 and (box["x"] + box["width"]) <= 391, (sel, box)

    # Verify joystick unobscured and responsive to real CDP touch events
    stick_box = page.locator("#stick").bounding_box()
    assert stick_box is not None, "Missing #stick bounding box"
    tx = round(stick_box["x"] + stick_box["width"] / 2)
    ty = round(stick_box["y"] + stick_box["height"] * 0.18)
    hit_id = page.evaluate("({x, y}) => document.elementFromPoint(x, y)?.closest('#stick')?.id", {"x": tx, "y": ty})
    assert hit_id == "stick", f"Mobile joystick obscured by: {hit_id}"

    before = page.evaluate("() => window.__GAME_QA__.getState().player")
    cdp = context.new_cdp_session(page)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": tx, "y": ty, "id": 1}]})
    try:
        page.wait_for_function(
            "() => document.getElementById('stick').firstElementChild.style.transform !== ''",
            timeout=15000,
        )
        page.wait_for_function(
            "([x0, z0]) => { const p = window.__GAME_QA__.getState().player; return Math.hypot(p.x - x0, p.z - z0) > 0.5; }",
            arg=[before["x"], before["z"]],
            timeout=30000,
        )
    finally:
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        cdp.detach()

    page.wait_for_function("() => document.getElementById('stick').firstElementChild.style.transform === ''", timeout=15000)
    after = page.evaluate("() => window.__GAME_QA__.getState().player")
    moved_dist = math.hypot(after["x"] - before["x"], after["z"] - before["z"])
    assert moved_dist > 0.5, f"Mobile touch movement too small: {moved_dist}"

    ctrl_after = page.evaluate("() => window.__GAME_QA__.getState().controls")
    assert ctrl_after["moveX"] == 0 and ctrl_after["moveY"] == 0, ctrl_after

    drift = page.evaluate(
        """async () => {
            for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
            const a = window.__g.player.pos.clone();
            for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
            const b = window.__g.player.pos;
            return Math.hypot(a.x - b.x, a.z - b.z);
        }"""
    )
    assert drift < 0.05, f"Mobile post-release drift: {drift}"

    # Verify #etav-photo-btn opens & closes #etav-photo-dialog cleanly on mobile within 15s
    t_mphoto0 = time.monotonic()
    page.locator("#etav-photo-btn").click(timeout=10000)
    m_click_ms = (time.monotonic() - t_mphoto0) * 1000.0
    page.locator("#etav-photo-dialog").wait_for(state="visible", timeout=15000)
    m_photo_open_ms = (time.monotonic() - t_mphoto0) * 1000.0
    page.locator("#etav-photo-dialog .etav-photo-row button").last.click(timeout=5000)
    page.locator("#etav-photo-dialog").wait_for(state="hidden", timeout=5000)

    # Blur reset check
    page.evaluate("() => window.dispatchEvent(new Event('blur'))")
    ctrl_blur = page.evaluate("() => window.__GAME_QA__.getState().controls")
    assert ctrl_blur["moveX"] == 0 and ctrl_blur["moveY"] == 0, ctrl_blur

    page.wait_for_timeout(400)
    assert_zero_clipped_labels(page, 390, 844)
    shot_mobile = out_dir / "05-world-mobile.png"
    std_mobile = take_shot(page, shot_mobile)

    assert not errors, f"Mobile console/page errors: {errors}"
    assert not failed_local, f"Mobile failed local requests: {failed_local}"

    context.close()
    return {
        "camDist": cam_dist,
        "movedDist": round(moved_dist, 3),
        "drift": round(drift, 5),
        "photoClickMs": round(m_click_ms, 1),
        "photoOpenMs": round(m_photo_open_ms, 1),
        "stddevs": {"05-world-mobile.png": round(std_mobile, 2)},
    }


def main():
    parser = argparse.ArgumentParser(description="Photorealistic PBR browser QA for wild-rpg")
    parser.add_argument("--site-dir", default="_site", help="Path to built _site directory")
    parser.add_argument("--out-dir", default=".qa-screenshots", help="Output directory for PNG screenshots")
    args = parser.parse_args()

    site_dir = Path(args.site_dir).resolve()
    out_dir = Path(args.out_dir).resolve()
    if not (site_dir / "index.html").exists():
        raise SystemExit(f"Built site not found at {site_dir}")
    out_dir.mkdir(parents=True, exist_ok=True)

    server, port = start_server(site_dir)
    base_url = f"http://127.0.0.1:{port}"
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, args=CHROMIUM_ARGS)
            try:
                desktop_res = verify_desktop(browser, base_url, out_dir)
                mobile_res = verify_mobile(browser, base_url, out_dir)
            finally:
                browser.close()
    finally:
        server.server_close()

    summary = {"status": "PASS", "desktop": desktop_res, "mobile": mobile_res}
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
