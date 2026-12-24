import base64
import hashlib
import json

audio = {}
for i in range(10):
    audio[str(i)] = base64.b64encode(open("assets/d%d.mp3" % i, "rb").read()).decode()

css = open("assets/site.css", encoding="utf-8").read()
ver = hashlib.sha1(css.encode()).hexdigest()[:8]

src = open("src/index.js", encoding="utf-8").read()
out = src.replace("__AUDIO__", json.dumps(audio, separators=(",", ":")))
out = out.replace("__CSS__", json.dumps(css, ensure_ascii=False))
out = out.replace("__CSS_VER__", ver)
open("build/index.js", "w", encoding="utf-8").write(out)
print("built", len(out), "bytes, css ver", ver)
