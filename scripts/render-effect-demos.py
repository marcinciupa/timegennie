#!/usr/bin/env python3
"""Render demo clips for every effect in apps/app/src/lib/effects.ts via deAPI v2 (API v2 only).

Usage:  set -a; . ./.env; set +a; python3 scripts/render-effect-demos.py [effect-id ...]
        DEMOS=1 ... renders only demo 1 (try a new template cheaply); SEED=20 ... re-rolls (delete the clip first).

Writes examples/effects/<id>.mp4 and <id>-2..5.mp4 (skips files that exist).
Text effects: LTX-2.5 Fast, 9:16, 5 s. Photo effects: a FLUX input photo is generated first
(examples/effects/inputs/<id>-<n>.png) and fed to MiniMax H3 as <Picture 1>.
"""
import json, os, re, sys, time, uuid, urllib.request, urllib.error

BASE = "https://api.deapi.ai/api/v2"
KEY = os.environ["DEAPI_API_KEY"]
UA = "timegennie-scripts/1.0"  # deAPI rejects Python's default User-Agent with 403
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "examples", "effects")
INP = os.path.join(OUT, "inputs")
BATCH = int(os.environ.get("BATCH", "8"))
DEMOS = [int(n) for n in os.environ.get("DEMOS", "1,2,3,4,5").split(",")]
SEED = int(os.environ.get("SEED", "7"))

def call(method, path, body=None, ctype="application/json"):
    headers = {"Authorization": f"Bearer {KEY}", "Accept": "application/json", "User-Agent": UA}
    if body is not None: headers["Content-Type"] = ctype
    req = urllib.request.Request(BASE + path, method=method, data=body, headers=headers)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if (e.code == 429 or e.code >= 500) and attempt < 3: time.sleep(10); continue
            raise RuntimeError(f"{e.code} {e.read()[:300]!r}")

def download(url, dst):
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=120) as src:
                data = src.read()
            break
        except urllib.error.HTTPError as e:
            if e.code < 500 or attempt == 3: raise
            time.sleep(10)
    with open(dst, "wb") as f: f.write(data)

def wait(rid):
    while True:
        d = call("GET", f"/jobs/{rid}")["data"]
        if d["status"] == "done": return d["result_url"]
        if d["status"] == "error": raise RuntimeError(d.get("error_reason") or "failed")
        time.sleep(4)

def multipart(fields, files):
    b = uuid.uuid4().hex; out = b""
    for k, v in fields: out += f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    for k, fn, data in files:
        out += f'--{b}\r\nContent-Disposition: form-data; name="{k}"; filename="{fn}"\r\nContent-Type: image/png\r\n\r\n'.encode() + data + b"\r\n"
    return out + f"--{b}--\r\n".encode(), f"multipart/form-data; boundary={b}"

def flux(prompt, w, h, seed, dst):
    """FLUX.2 Klein now and then returns pure noise. Noise barely compresses (PNG > 75% of raw, photos stay under 65%): retry."""
    for attempt in range(3):
        r = call("POST", "/images/generations", json.dumps({"prompt": prompt, "model": "Flux_2_Klein_4B_BF16",
                 "width": w, "height": h, "steps": 4, "seed": seed + 1000 * attempt}).encode())
        download(wait(r["data"]["request_id"]), dst)
        if os.path.getsize(dst) < 0.75 * w * h * 3: return
        print("noise from FLUX, retrying", os.path.basename(dst), flush=True)
    os.remove(dst)
    raise RuntimeError("FLUX returned noise three times")

def str_list(block, key):
    m = re.search(key + r":\s*\[(.*?)\]", block, re.S)
    return re.findall(r'"((?:[^"\\]|\\.)*)"', m.group(1)) if m else []

def effects():
    src = open(os.path.join(ROOT, "apps/app/src/lib/effects.ts")).read()
    body = src.split("export const EFFECTS: Effect[] = [", 1)[1]
    for block in body.split("\n  {\n")[1:]:
        eid = re.search(r'id: "([^"]+)"', block).group(1)
        template = re.search(r'template:\s*"((?:[^"\\]|\\.)*)"', block, re.S).group(1)
        demo = re.search(r'demoSubject: "([^"]*)"', block).group(1)
        yield {"id": eid, "template": template, "subjects": [demo] + str_list(block, "moreSubjects"),
               "photo": "photo:" in block, "demoImages": str_list(block, "demoImages"),
               "square": 'role: "product"' in block or 'role: "logo"' in block,
               "premium": "premium: true" in block, "firstFrame": "firstFrame: true" in block}

def one(fx, n):
    """Submit one demo; returns (dst, request_id)."""
    dst = os.path.join(OUT, f"{fx['id']}.mp4" if n == 1 else f"{fx['id']}-{n}.mp4")
    if os.path.exists(dst): return None
    if not fx["photo"]:
        prompt = fx["template"].replace("{subject}", fx["subjects"][n - 1])
        shape = ({"model": "MiniMaxH3_33B_Turbo_INT8", "width": 736, "height": 1312, "frames": 120} if fx["premium"]
                 else {"model": "Ltx2_5_22B_Dist_INT8", "width": 704, "height": 1280, "frames": 121})
        r = call("POST", "/videos/generations", json.dumps({"prompt": prompt, **shape, "fps": 24, "seed": SEED + n}).encode())
        return dst, r["data"]["request_id"]
    inp = os.path.join(INP, f"{fx['id']}-{n}.png")
    if not os.path.exists(inp):
        w, h = (1024, 1024) if fx["square"] else (768, 1344)
        flux(fx["demoImages"][n - 1], w, h, 100 + n, inp)
    # Photo effects: {subject} (e.g. the animal) comes from the demo subjects; first-frame effects start from the photo.
    prompt = fx["template"].replace("{subject}", fx["subjects"][n - 1] or "")
    field = "first_frame_image" if fx["firstFrame"] else "ref_images[0]"
    body, ct = multipart([("prompt", prompt), ("model", "MiniMaxH3_33B_Turbo_INT8"), ("width", "736"), ("height", "1312"),
                          ("frames", "120"), ("fps", "24"), ("seed", str(SEED + n))], [(field, "ref.png", open(inp, "rb").read())])
    r = call("POST", "/videos/animations", body, ct)
    return dst, r["data"]["request_id"]

def main(only):
    os.makedirs(INP, exist_ok=True)
    todo = [(fx, n) for fx in effects() if not only or fx["id"] in only for n in DEMOS]
    pending = {}
    while todo or pending:
        while todo and len(pending) < BATCH:
            fx, n = todo.pop(0)
            try:
                res = one(fx, n)
            except Exception as e:
                print("FAILED submit", fx["id"], n, e, flush=True); continue
            if res: pending[res[1]] = res[0]; print("submitted", os.path.basename(res[0]), flush=True)
        time.sleep(5)
        for rid, dst in list(pending.items()):
            d = call("GET", f"/jobs/{rid}")["data"]
            if d["status"] == "done":
                download(d["result_url"], dst); print("saved", os.path.basename(dst), flush=True); del pending[rid]
            elif d["status"] == "error":
                print("FAILED", os.path.basename(dst), d.get("error_reason"), flush=True); del pending[rid]

if __name__ == "__main__":
    main(set(sys.argv[1:]))
