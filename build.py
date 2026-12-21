import base64
import json

audio = {}
for i in range(10):
    audio[str(i)] = base64.b64encode(open("assets/d%d.mp3" % i, "rb").read()).decode()

src = open("src/index.js", encoding="utf-8").read()
out = src.replace("__AUDIO__", json.dumps(audio, separators=(",", ":")))
open("build/index.js", "w", encoding="utf-8").write(out)
print("built", len(out), "bytes")
