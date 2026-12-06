#!/usr/bin/env python3
"""
Offline-deterministic Desktop + Mobile Playwright WebGL2 visual & gameplay QA script
for 야인시대 RPG (wild-rpg).
Serves `_site/` over a local ephemeral HTTP server and runs SwiftShader-safe checks.
"""

import argparse
import functools
import http.server
import math
import os
import socketserver
import sys
import threading
from pathlib import Path

from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright

SWIFTSHADER_ARGS = [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-webgl",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_static_server(site_dir: Path):
    handler = functools.partial(QuietHandler, directory=str(site_dir))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def assert_non_blank_png(path: Path, min_stddev: float = 12.0):
    img = Image.open(path).convert("RGB")
    stat = ImageStat.Stat(img)
    stddevs = [round(v, 2) for v in stat.stddev]
    print(f"  [IMG] {path.name}: size={img.size}, RGB stddev={stddevs}")
    for ch, val in zip(("R", "G", "B"), stddevs):
        if val <= min_stddev:
            raise AssertionError(
                f"Screenshot {path.name} failed non-blank check on channel {ch}: stddev={val} <= {min_stddev}"
            )
    return stddevs


def wait_rafs(page, count: int = 3):
    page.evaluate(
        """(n) => new Promise(resolve => {
            let i = 0;
            const tick = () => {
                if (++i >= n) resolve(true);
                else requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
        })""",
        count,
    )


def run_desktop_qa(browser, base_url: str, out_dir: Path):
    print("\n=== Desktop QA (1280x720) ===")
    context = browser.new_context(viewport={"width": 1280, "height": 720})
    page = context.new_page()
    page.set_default_timeout(60000)

    console_errors = []
    page_errors = []
    failed_requests = []

    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda err: page_errors.append(str(err)))
    page.on(
        "requestfailed",
        lambda req: failed_requests.append(f"{req.url} ({req.failure})")
        if req.url.startswith(base_url)
        else None,
    )

    page.goto(f"{base_url}/?qa=1", wait_until="domcontentloaded", timeout=60000)
    page.wait_for_function("() => window.__GAME_QA__ && window.__GAME_QA__.getState().ready === true", timeout=60000)
    page.evaluate("() => window.__GAME_QA__.renderNow()")
    wait_rafs(page, 3)

    state = page.evaluate("() => window.__GAME_QA__.getState()")
    assert state["gameId"] == "wild-rpg", f"Unexpected gameId: {state['gameId']}"
    assert state["mode"] == "title", f"Expected title mode, got {state['mode']}"
    assert state["render"]["drawCalls"] > 0, f"Expected drawCalls > 0, got {state['render']}"
    assert state["render"]["celShaded"] is True, "Expected celShaded === true"
    assert state["render"]["outlineCount"] > 0, f"Expected outlineCount > 0, got {state['render']}"
    print(
        f"  [BOOT] ready=True, drawCalls={state['render']['drawCalls']}, "
        f"tris={state['render']['triangles']}, outlines={state['render']['outlineCount']}, "
        f"renderer={state['render']['renderer']}"
    )

    # Check canvas fills viewport
    canvas_box = page.locator('[data-testid="game-canvas"]').bounding_box()
    assert canvas_box and canvas_box["width"] >= 1270 and canvas_box["height"] >= 710, f"Bad canvas box: {canvas_box}"

    # Verify title screen visible & capture 01-title-desktop.png
    assert page.locator('[data-testid="title-screen"]').is_visible()
    shot_title = out_dir / "01-title-desktop.png"
    page.screenshot(path=str(shot_title), timeout=60000)
    assert_non_blank_png(shot_title)

    # Click Start -> gameplay mode
    page.locator('[data-testid="btn-start"]').click()
    page.wait_for_function("() => window.__GAME_QA__.getState().mode === 'play'", timeout=60000)
    assert page.locator('[data-testid="hud-root"]').is_visible()
    assert not page.locator('[data-testid="title-screen"]').is_visible()
    wait_rafs(page, 4)

    shot_world = out_dir / "02-world-desktop.png"
    page.screenshot(path=str(shot_world), animations="disabled", timeout=60000)
    assert_non_blank_png(shot_world)

    # Desktop real keyboard movement (WASD) + zero post-release drift
    start_pos = page.evaluate("() => window.__GAME_QA__.getState().player")
    page.keyboard.down("KeyW")
    page.keyboard.down("KeyD")
    page.wait_for_function(
        """(p0) => {
            const p = window.__GAME_QA__.getState().player;
            return Math.hypot(p.x - p0.x, p.z - p0.z) > 0.6;
        }""",
        arg=start_pos,
        timeout=60000,
    )
    page.keyboard.up("KeyW")
    page.keyboard.up("KeyD")
    wait_rafs(page, 2)
    stop_pos = page.evaluate("() => window.__GAME_QA__.getState().player")
    moved = math.hypot(stop_pos["x"] - start_pos["x"], stop_pos["z"] - start_pos["z"])
    wait_rafs(page, 3)
    after_pos = page.evaluate("() => window.__GAME_QA__.getState().player")
    drift = math.hypot(after_pos["x"] - stop_pos["x"], after_pos["z"] - stop_pos["z"])
    print(f"  [MOVE] desktop moved={moved:.2f}m, post-release drift={drift:.4f}m")
    assert moved > 0.5, f"Expected movement > 0.5, got {moved}"
    assert drift < 0.05, f"Expected post-release drift < 0.05, got {drift}"

    # Punch (KeyJ) + 사딸라! special (KeyK) -> verify onomatopoeia
    page.keyboard.press("KeyJ")
    wait_rafs(page, 2)
    page.keyboard.press("KeyK")
    page.wait_for_function("() => window.__GAME_QA__.getState().onomatopoeiaCount > 0", timeout=60000)
    wait_rafs(page, 2)
    callout_count = page.locator('[data-testid="onomatopoeia-layer"] .comic-callout').count()
    action_state = page.evaluate("() => window.__GAME_QA__.getState()")
    print(f"  [ACTION] onomatopoeiaCount={action_state['onomatopoeiaCount']}, DOM callouts={callout_count}")
    assert action_state["onomatopoeiaCount"] > 0 and callout_count > 0

    shot_action = out_dir / "03-action-comic-desktop.png"
    page.screenshot(path=str(shot_action), animations="disabled", timeout=60000)
    assert_non_blank_png(shot_action)

    # Audio mute toggle + localStorage persistence
    muted_before = action_state["audio"]["muted"]
    page.locator('[data-testid="btn-audio-toggle"]').click()
    wait_rafs(page, 2)
    muted_after = page.evaluate("() => window.__GAME_QA__.getState().audio.muted")
    stored_audio = page.evaluate("() => localStorage.getItem('wild-rpg:audio')")
    print(f"  [AUDIO] muted {muted_before} -> {muted_after}, localStorage={stored_audio}")
    assert muted_after is (not muted_before), "Audio mute toggle did not flip!"
    assert stored_audio is not None and '"muted":true' in stored_audio

    # Zero horizontal overflow check
    overflow = page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth")
    assert not overflow, "Desktop viewport has horizontal overflow!"

    assert not console_errors, f"Desktop console errors: {console_errors}"
    assert not page_errors, f"Desktop page errors: {page_errors}"
    assert not failed_requests, f"Desktop failed requests: {failed_requests}"
    context.close()
    print("  [PASS] Desktop QA passed cleanly!")


def run_mobile_qa(browser, base_url: str, out_dir: Path):
    print("\n=== Mobile QA (390x844, touch=True, dpr=2) ===")
    context = browser.new_context(
        viewport={"width": 390, "height": 844},
        has_touch=True,
        is_mobile=True,
        device_scale_factor=2,
    )
    page = context.new_page()
    page.set_default_timeout(60000)

    console_errors = []
    page_errors = []
    failed_requests = []

    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda err: page_errors.append(str(err)))
    page.on(
        "requestfailed",
        lambda req: failed_requests.append(f"{req.url} ({req.failure})")
        if req.url.startswith(base_url)
        else None,
    )

    page.goto(f"{base_url}/?qa=1", wait_until="domcontentloaded", timeout=60000)
    page.wait_for_function("() => window.__GAME_QA__ && window.__GAME_QA__.getState().ready === true", timeout=60000)

    # Tap Start button
    page.locator('[data-testid="btn-start"]').tap()
    page.wait_for_function("() => window.__GAME_QA__.getState().mode === 'play'", timeout=60000)
    wait_rafs(page, 3)

    # Check mobile controls visible & zero horizontal overflow
    state = page.evaluate("() => window.__GAME_QA__.getState()")
    assert state["controls"]["mobileVisible"] is True, f"Expected mobileVisible=True, got {state['controls']}"
    assert page.locator('[data-testid="touch-controls"]').is_visible()
    assert page.locator('[data-testid="touch-joystick"]').is_visible()
    overflow = page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth")
    assert not overflow, "Mobile viewport has horizontal overflow!"

    # Verify elementFromPoint hits joystick (knob has pointer-events: none)
    joy_box = page.locator('[data-testid="touch-joystick"]').bounding_box()
    assert joy_box is not None
    jx = joy_box["x"] + joy_box["width"] / 2
    jy = joy_box["y"] + joy_box["height"] / 2
    hit_testid = page.evaluate(
        "([x, y]) => document.elementFromPoint(x, y)?.getAttribute('data-testid')",
        [jx, jy],
    )
    print(f"  [TOUCH] joystick center hit testid={hit_testid}")
    assert hit_testid == "touch-joystick", f"Joystick center obscured by: {hit_testid}"

    # Dispatch real Chromium CDP touch drag on joystick -> verify Δpos > 0.5 & zero post-release drift
    cdp = context.new_cdp_session(page)
    start_pos = page.evaluate("() => window.__GAME_QA__.getState().player")

    cdp.send(
        "Input.dispatchTouchEvent",
        {"type": "touchStart", "touchPoints": [{"x": jx, "y": jy, "id": 1}]},
    )
    cdp.send(
        "Input.dispatchTouchEvent",
        {"type": "touchMove", "touchPoints": [{"x": jx + 36, "y": jy - 36, "id": 1}]},
    )
    page.wait_for_function(
        """(p0) => {
            const p = window.__GAME_QA__.getState().player;
            return Math.hypot(p.x - p0.x, p.z - p0.z) > 0.55;
        }""",
        arg=start_pos,
        timeout=60000,
    )
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    wait_rafs(page, 2)

    after_release = page.evaluate("() => window.__GAME_QA__.getState()")
    moved = math.hypot(
        after_release["player"]["x"] - start_pos["x"],
        after_release["player"]["z"] - start_pos["z"],
    )
    assert after_release["controls"]["moveX"] == 0 and after_release["controls"]["moveY"] == 0, (
        f"Joystick did not reset to 0: {after_release['controls']}"
    )
    wait_rafs(page, 3)
    settled = page.evaluate("() => window.__GAME_QA__.getState().player")
    drift = math.hypot(
        settled["x"] - after_release["player"]["x"],
        settled["z"] - after_release["player"]["z"],
    )
    print(f"  [TOUCH MOVE] mobile moved={moved:.2f}m, post-release drift={drift:.4f}m")
    assert moved > 0.5
    assert drift < 0.05

    # Tap mobile special button ("사딸라!") -> verify comic onomatopoeia
    page.locator('[data-testid="touch-btn-special"]').tap()
    page.wait_for_function("() => window.__GAME_QA__.getState().onomatopoeiaCount > 0", timeout=60000)
    wait_rafs(page, 2)

    shot_mobile = out_dir / "04-world-mobile.png"
    page.screenshot(path=str(shot_mobile), animations="disabled", timeout=60000)
    assert_non_blank_png(shot_mobile)

    assert not console_errors, f"Mobile console errors: {console_errors}"
    assert not page_errors, f"Mobile page errors: {page_errors}"
    assert not failed_requests, f"Mobile failed requests: {failed_requests}"
    context.close()
    print("  [PASS] Mobile QA passed cleanly!")


def main():
    parser = argparse.ArgumentParser(description="Playwright WebGL2 QA for wild-rpg")
    parser.add_argument("--site-dir", default="_site", help="Built static site directory")
    parser.add_argument("--out-dir", default=".qa-screenshots", help="Output directory for PNG screenshots")
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parent.parent
    site_dir = (repo_root / args.site_dir).resolve() if not Path(args.site_dir).is_absolute() else Path(args.site_dir)
    out_dir = (repo_root / args.out_dir).resolve() if not Path(args.out_dir).is_absolute() else Path(args.out_dir)

    if not (site_dir / "index.html").exists():
        print(f"ERROR: {site_dir / 'index.html'} not found. Run `npm run build` first.", file=sys.stderr)
        sys.exit(1)

    out_dir.mkdir(parents=True, exist_ok=True)
    httpd, port = start_static_server(site_dir)
    base_url = f"http://127.0.0.1:{port}"
    print(f"Serving {site_dir} at {base_url}")

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, args=SWIFTSHADER_ARGS)
            try:
                run_desktop_qa(browser, base_url, out_dir)
                run_mobile_qa(browser, base_url, out_dir)
            finally:
                browser.close()
    finally:
        httpd.shutdown()

    print(f"\nALL DESKTOP + MOBILE QA CHECKS PASSED! Screenshots saved to {out_dir}")


if __name__ == "__main__":
    main()
