// 龙龙无障碍导航站 — Cloudflare Worker
// 路由：/ 公共库  /me 个人页  /s/<token> 分享页  /register /login /logout
//      /admin 后台  /api/vcode 验证码  /a/<seg>.mp3 音频  /api/search 搜索  /api/click 点击统计

const AUDIO = {"0":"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","1":"SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAAEgAACA8AIyMjIyMwMDAwMDA9PT09PUpKSkpKSldXV1dXZGRkZGRkcXFxcXF+fn5+fn6Li4uLi5iYmJiYmKWlpaWlpbKysrKyv7+/v7+/zMzMzMzZ2dnZ2dnm5ubm5vLy8vLy8v//////AAAAAExhdmM1OC4xMwAAAAAAAAAAAAAAACQCTQAAAAAAAAgPliRIRgAAAAAAAAAAAAAAAAD/80DEAAzYNpj/SRAABO+UgFuBGjFaPVBQFAQA2CYrRn4J8ThjgN/DHAb+c/7P1gg7/qd/y/nP/6wff/B8Hw+CCoki5J9///v+EUAyIk05pyuKL3EXQhbOkSpovBC24Vm45pnXxFFQ5P/zQsQnHfI2xl+YQABP0GmEhBwtPnRcqTGfLyP2ZlldOvdI/+XGfOIZgz5tQIXUGdOlb75Vv7aWJTCa/dl77+7pOFzP9MyDYDqGfctgef3gmxSiHPo3H/8wO/yosJpIFS621ABqMfMGK//zQMQLFvLS1l3POAIId6r1i+WEllI9PYuyzrOPCbwDyfOKMmrAICR3mlRpzVHH+36v9Xo5poPCH36REIKea5U/+Z/32zdDLt/0odop6Nuzf1/+pV2yGIHDkGmH0a6QCdYVnpANSNun//NCxAoWmhbifFvKerC81CfzwFUUiFrEfyIXmHuEuzeTVtf/Cv3v553BepbX3DOUCN0ERf/9X+RvMIj/MduY4AEbiRz6oZvQw/oh0J1KL4KhzF+HkKJf8WfU/FT9dVUBSXpobsApuCmS//NAxAsUuObzHkPWblRYYDPz9WlYIQjWrGxdUefb1FQzLCq6/gMQba3a4Fl6/o3HRVv2gkiDP192WObNJyoPaH1Aw6SD+S1O+Gj8Xff/29fc9ZPu0FQASIl3bMA3wxnDmuCfz4V6fUD/80LEExhiyuscW8p+2quJgRUCcOlPU5eiBCB2z90ovP8Z+Wo6lR/81RMf135eq/U3zX+NDjeZfqIi8koRUON5rXUgqMa2Y/dHZ8iP//um8hH//T8Tbuyjg7b+mlMASFlnWoAWxFpN76j/80DEDRcTIuMceoUyY2/8/QfaqBBtmv5Camhp+dB4r5Jpvi9LFEm9euEslqmPTK3lRO+ift2SFvvm66iwXWXdTRP4+2YT9m21FdZyN9P5m5S/r21/b/+jfBv25SqMCdYRziALMCBz6v/zQsQLFAnS3nwbyj4e41v8+wnI6E1PA+W4eZlVfru1Err/6qPefV65X9Q/9GN+2v/OASnSp/4GZ1OgoAW3Qe6u0RHHRPa9jf5+Wf/1fqdk+/RVVAFJaXhewDVlZ8/dEytf5118iQlLOv/zQMQWEtHG7xx5lQJ3XqZUGmVWcRZEPjZxdmFW1o0HPlQkE1qkQh3+b//In+35x/y/5v4uOZ3KaSP/u/9H6NbtupVnEkh5eY8QajgRYxNUEsHyP81mIRtlTYqIUjOVceJwR33Lj4Gl//NCxCUTWcb3HltU4g2ZBEMUdGOKTOcoU3/6v9RFHP7/nflr9DW6GB63/u18PVl3unf5L/3KjAeV1htQC1hoig6jMMIp62k0IzsrE0M0GMjrE8OL4hRQJi3SWPwpP5Ui3SKyA2pwoSfK//NAxDMT6crafGtKfoHW+ob+T40W24P9F64U+R7cj2ZbktP9bv6Le5FNdAXv32pAKhk+kwoZIq/869S0WHuPRHhlyRbMMRIir1bHg+GjGz8ImWqhWRTXWeKG8SjHsrCCb4xFP5b4vf7/80LEPhPpytJcM9Q6VHfp+pbkf0/t1B9lP7V/7/9KkAWaGh/mUpIGr8UkRQv8/BGln+MkZz+JRt5oJ+eDomGMtiodbVhGReegmNrEZnpUiLegqhF85vlX+VL25T9SXp78j3ZKgKG2U6n/80DEShQ5yuJ+W9Sm21f1abftI3AHr9/2gn4WlSYexqEM1dzEGpS3RSChHASsuGpxwpvUPpR3VLoevMQMuV3OYEW9P1bzkBU/q31f9/of80cT/9/u/7dqp0dCYWff1dpP8Rf96mwFpv/zQsRUFBpu0lxqFULfaMttwQc1tBRRQDW/P4xHya8RRis6GwCTDXeoprFYgod3SyCpH2K3200fNuMHSTn0FSM0dCTwo/DoLxqM7UEXWh3uKHUvf/ru+s7/YmoA92j9gApUY394V4AAMf/zQMRfFBE6yl56xFaFqUXupd3RAdNM692FGrMpVEt/9Soy0R0VOZ/9TU+UTpo7GNYMh4SDywiY6lT3dnpBoFYaJNxciZnrdxX//UZI5SCtDSUlQCnCMSfGWadQwLQ4Ihm8rkNNdeJ8//NCxGkUKW6RvtPETMdzRFGiQi8/y0r2u9NyTI1m6N9b6r9kAxgZUfMKMGfX0wsArQYEx57SurRzvYSEWMb6aKUyvrVA5II4mr4OGeA1IGBZNOsqcZ2n6NmX+MzBlVVVVVWZj//ZmZmZ//NAxHQToZZ5HNDElJVVVVV/qrqpfhgI41bwwqhTqioKhoUPKBosIgah2Gv/nuWBmoGvDsNKTEFNRTMuMTAwqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqr/80LEgBNZYkwIZgYoqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqo=","2":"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","3":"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","4":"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","5":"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","6":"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","7":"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","8":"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","9":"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"};

const MAX_CODE_AGE = 600; // 秒

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      await loadSettings(env);
      GLOBAL_UI = await uiOf(env, await adminUidOf(env));
      if (p.startsWith("/admin")) GLOBAL_UI = Object.assign({}, GLOBAL_UI, { bgh: "", bgv: "", bgon: 0 });
      GLOBAL_DL = Object.assign(await dlMetaOf(env, await adminUidOf(env)), { href: "/download" });
      GLOBAL_PAGES = await dlLinksOf(env, "admin", await adminUidOf(env));
      if (p === "/") return await pageHome(req, env);
      if (p === "/me") return await pageMe(req, env);
      if (p === "/me/add" && req.method === "POST") return await meAdd(req, env);
      if (p === "/me/cat" && req.method === "POST") return await meCat(req, env);
      if (p === "/me/share" && req.method === "POST") return await meShare(req, env);
      if (p === "/me/hide" && req.method === "POST") return await meHide(req, env);
      if (p === "/me/delpriv" && req.method === "POST") return await meDelPriv(req, env);
      if (p === "/me/edpriv" && req.method === "POST") return await meEditPriv(req, env);
      if (p === "/me/newcat" && req.method === "POST") return await meNewCat(req, env);
      if (p === "/me/catedit" && req.method === "POST") return await meCatEdit(req, env);
      if (p === "/me/submit" && req.method === "POST") return await meSubmit(req, env);
      if (p === "/me/pick") return await mePick(req, env);
      if (p === "/me/pickadd" && req.method === "POST") return await mePickAdd(req, env);

      if (p === "/download") return await serveDlPage(req, env, "admin", null, "download");
      if (p === "/register") return await pageRegister(req, env, ctx);
      if (p === "/site.css") return new Response(SITE_CSS, { headers: { "content-type": "text/css; charset=utf-8", "cache-control": "public, max-age=31536000, immutable" } });
      if (p === "/login") return await pageLogin(req, env);
      if (p === "/find") return await pageFind(req, env);
      if (p === "/settings") return await pageSettings(req, env);
      if (p === "/mysite/dlmenu") return await pageDlMenu(req, env);
      if (p === "/mysite") return await pageMySite(req, env);
      if (p === "/settings/export") return await settingsExport(req, env);
      if (p === "/logout") return await doLogout(req, env);
      if (p === "/api/vcode") return await apiVcode(req, env);
      if (p === "/api/regcode") return await apiRegCode(req, env);
      if (p.startsWith("/a/")) return await serveAudio(req, env, p.slice(3).replace(".mp3", ""));
      if (p === "/api/search") return await apiSearch(req, env);
      if (p === "/api/click") return await apiClick(req, env);
      if (p.startsWith("/admin")) return await pageAdmin(req, env, url);
      if (p === "/s" || p.startsWith("/s/")) return notFound();
      if (p === "/u" || p.startsWith("/u/")) return await pageUserPage(req, env, decodeURIComponent(p.slice(3)));
      if (p.length > 1 && p.slice(1).includes("/") && !p.slice(1, -1).includes("/") && p !== "/site.css") {
        const m2 = p.match(/^\/([^/]+)\/([^/]+)$/);
        if (m2) {
          const sl2 = decodeURIComponent(m2[1]), ps2 = decodeURIComponent(m2[2]);
          if (sl2 !== "api" && sl2 !== "a" && sl2 !== "mysite" && sl2 !== "settings" && sl2 !== "admin") {
            const u2 = await env.DB.prepare("SELECT id,slug,username FROM users WHERE slug=? OR username=?").bind(sl2, sl2).first();
            if (!u2) return notFound();
            await dlEnsure(env);
            const pg2 = await env.DB.prepare("SELECT id,slug FROM dl_pages WHERE owner=? AND slug=?").bind("u" + u2.id, ps2).first();
            const ap2 = await env.DB.prepare("SELECT id,slug FROM dl_pages WHERE owner='admin' AND slug=?").bind(ps2).first();
            if (pg2 || ap2) return await serveDlPage(req, env, "u" + u2.id, u2.id, ps2);
          }
        }
      }
      if (p.length > 1 && !p.slice(1).includes("/")) {
        await dlEnsure(env);
        const ps3 = decodeURIComponent(p.slice(1));
        const pg3 = await env.DB.prepare("SELECT id,slug FROM dl_pages WHERE owner='admin' AND slug=?").bind(ps3).first();
        if (pg3 && ps3 !== "download") return await serveDlPage(req, env, "admin", null, ps3);
        return await pageUserPage(req, env, ps3);
      }
      return notFound();
    } catch (e) {
      return new Response("服务器出错了：" + (e && e.message ? e.message : e), { status: 500, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
    }
  },
  async scheduled(event, env, ctx) {
    const c = String(event.cron || "");
    if (c === "0 */6 * * *") { ctx.waitUntil(healthRetry(env).catch(() => null)); return; }
    if (c === "17 21 * * *") {
      ctx.waitUntil((async () => {
        await dlRefresh(env).catch(() => null);
        await ghBackup(env).catch(() => null);
      })());
      return;
    }
    if (c === "5 3 1 * *") {
      ctx.waitUntil((async () => {
        await healthRun(env, "all", 0).catch(() => null);
        const m = new Date().getUTCMonth();
        if (m % 3 === 0) await backupNow(env).catch(() => null);
      })());
      return;
    }
    ctx.waitUntil(dlRefresh(env).catch(() => null));
  },
};

/* ---------- 工具 ---------- */
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// 纯文字显示；http/https 网址自动变成链接
function textLink(v) {
  const safe = esc(v);
  return safe.replace(/(https?:\/\/[^\s<>"']+)/gi, (m) => `<a href="${m}" target="_blank" rel="noopener">${m}</a>`);
}

function hex(buf) { return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join(""); }
function rnd(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); return hex(a.buffer); }
function bufFromHex(h) { const a = new Uint8Array(h.length / 2); for (let i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16); return a; }

function nowCN() {
  const d = new Date(Date.now() + 8 * 3600 * 1000);
  const p2 = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`;
}

async function ensureGroups(env) {
  try {
    const ready = await env.NAVKV.get("g:ready");
    if (ready) return;
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS groups(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, sort INTEGER DEFAULT 100)").run();
    await env.DB.prepare("INSERT OR IGNORE INTO groups(name,sort) SELECT cat, MIN(sort) FROM sites GROUP BY cat").run();
    await env.NAVKV.put("g:ready", "1");
  } catch (e) {}
}

async function hashPw(pw, saltHex) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: bufFromHex(saltHex), iterations: 100000 }, key, 256);
  return hex(bits);
}

function getCookie(req, name) {
  const c = req.headers.get("cookie") || "";
  const m = c.split(";").map((x) => x.trim()).find((x) => x.startsWith(name + "="));
  return m ? decodeURIComponent(m.slice(name.length + 1)) : null;
}

async function session(req, env, name) {
  const t = getCookie(req, name);
  if (!t) return null;
  const raw = await env.NAVKV.get((name === "sid" ? "s:" : "a:") + t);
  return raw ? JSON.parse(raw) : null;
}

function isHttps(req) {
  if (!req) return true;
  try { return new URL(req.url).protocol === "https:"; } catch (e) { return true; }
}
function setCookie(name, val, maxAge, req) {
  const sec = isHttps(req) ? "; Secure" : "";
  return `${name}=${encodeURIComponent(val)}; Path=/; HttpOnly${sec}; SameSite=Lax; Max-Age=${maxAge}`;
}
function clearCookie(name) { return `${name}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`; }

const IC = {
  mail: '<svg viewBox="0 0 512 512" aria-hidden="true"><path d="M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4L236.8 313.6c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4c0-26.5-21.5-48-48-48H48zM0 176V384c0 35.3 28.7 64 64 64H448c35.3 0 64-28.7 64-64V176L294.4 339.2c-22.8 17.1-54 17.1-76.8 0L0 176z"/></svg>',
  wechat: '<svg viewBox="0 0 576 512" aria-hidden="true"><path d="M385.2 167.6c6.4 0 12.6.3 18.8 1.1C387.4 90.3 303.3 32 207.7 32 100.5 32 13 104.8 13 197.4c0 53.4 29.3 97.5 77.9 131.6l-19.3 58.6 68-34.1c24.4 4.8 43.8 9.7 68.2 9.7 6.2 0 12.1-.3 18.3-.8-4-12.9-6.2-26.6-6.2-40.8-.1-84.9 72.9-154 165.3-154zm-104.5-52.9c14.5 0 24.2 9.7 24.2 24.4 0 14.5-9.7 24.2-24.2 24.2-14.8 0-29.3-9.7-29.3-24.2.1-14.7 14.6-24.4 29.3-24.4zm-136.4 48.6c-14.5 0-29.3-9.7-29.3-24.2 0-14.8 14.8-24.4 29.3-24.4 14.8 0 24.4 9.7 24.4 24.4 0 14.6-9.6 24.2-24.4 24.2zM563 319.4c0-77.9-77.9-141.3-165.4-141.3-92.7 0-165.4 63.4-165.4 141.3S305 460.7 397.6 460.7c19.3 0 38.9-5.1 58.6-9.9l53.4 29.3-14.8-48.6C534 402.1 563 363.2 563 319.4zm-219.1-24.5c-9.7 0-19.3-9.7-19.3-19.6 0-9.7 9.7-19.3 19.3-19.3 14.8 0 24.4 9.7 24.4 19.3 0 10-9.7 19.6-24.4 19.6zm107.1 0c-9.7 0-19.3-9.7-19.3-19.6 0-9.7 9.7-19.3 19.3-19.3 14.5 0 24.4 9.7 24.4 19.3.1 10-9.9 19.6-24.4 19.6z"/></svg>',
  qq: '<svg viewBox="0 0 448 512" aria-hidden="true"><path d="M433.754 420.445c-11.526 1.393-44.86-52.741-44.86-52.741 0 31.345-16.136 72.247-51.051 101.786 16.842 5.192 54.843 19.167 45.803 34.421-7.316 12.343-125.51 7.881-159.632 4.037-34.122 3.844-152.316 8.306-159.632-4.037-9.045-15.25 28.918-29.214 45.783-34.415-34.92-29.539-51.059-70.445-51.059-101.792 0 0-33.334 54.134-44.859 52.741-5.37-.65-12.424-29.644 9.347-99.704 10.261-33.024 21.995-60.478 40.144-105.779C60.683 98.063 108.982.006 224 0c113.737.006 163.156 96.133 160.264 214.963 18.118 45.223 29.912 72.85 40.144 105.778 21.768 70.06 14.716 99.053 9.346 99.704z"/></svg>',
  github: '<svg viewBox="0 0 496 512" aria-hidden="true"><path d="M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48-33.6 69-27 13.7 34.6 5.2 61.4 2.6 67.9 16.1 17.6 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8z"/></svg>',
  douyin: '<svg viewBox="0 0 448 512" aria-hidden="true"><path d="M448,209.91a210.06,210.06,0,0,1-122.77-39.25V349.38A162.55,162.55,0,1,1,185,188.31V278.2a74.62,74.62,0,1,0,52.23,71.18V0l88,0a121.18,121.18,0,0,0,1.86,22.17h0A122.18,122.18,0,0,0,381,102.39a121.43,121.43,0,0,0,67,20.14Z"/></svg>',
};

const QUOTES = [
  '花有重开日，人无再少年',
  '山重水复疑无路，柳暗花明又一村',
  '长风破浪会有时，直挂云帆济沧海',
  '沉舟侧畔千帆过，病树前头万木春',
  '莫听穿林打叶声，何妨吟啸且徐行',
  '此心安处是吾乡',
  '竹杖芒鞋轻胜马，谁怕',
  '春有百花秋有月，夏有凉风冬有雪',
  '人生天地间，忽如远行客',
  '海内存知己，天涯若比邻',
  '但行好事，莫问前程',
  '日拱一卒，功不唐捐',
  '不积跬步，无以至千里',
  '纸上得来终觉浅，绝知此事要躬行',
  '岁月不居，时节如流',
  '心之所向，素履以往',
  '万物皆有裂痕，那是光照进来的地方',
  '心里有光，脚下有路',
  '生活明朗，万物可爱',
  '星光不问赶路人，时光不负有心人',
  '慢一点没关系，别停就好',
  '今天也要好好吃饭',
  '风物长宜放眼量',
  '一蓑烟雨任平生',
];

const today = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);

const DEF_SETTINGS = {
  site_name: "龙龙导航", site_icon: "", icp: "", footer_html: "",
  mail_url: "jilong1991@qq.com",
  wechat_url: "https://jilong.de5.net/img/wechat-qr.png",
  qq_num: "81993567",
  douyin_url: "https://www.douyin.com/user/MS4wLjABAAAA6enmuEf7d81WgvbbRw5DT2wds3AHFWU7YHB4EtudD68",
  douyin_text: "视障龙龙",
  github_url: "https://github.com/jilong1991",
  contact_line: "联系 QQ、微信：81993567",
  copyright: "© 2022 - {year} 龙龙 版权所有",
  quotes: ""
};
let SITE = { ...DEF_SETTINGS };
async function loadSettings(env) {
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY, v TEXT)").run();
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS user_settings(user_id INTEGER, k TEXT, v TEXT, PRIMARY KEY(user_id,k))").run();
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS mail_log(id INTEGER PRIMARY KEY AUTOINCREMENT, ts TEXT, kind TEXT, to_addr TEXT, subject TEXT, ok INTEGER, err TEXT)").run();
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS slug_alias(old TEXT PRIMARY KEY, cur TEXT, ts TEXT)").run();
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS rate_code(key TEXT PRIMARY KEY, day TEXT, n INTEGER)").run();
    const r = await env.DB.prepare("SELECT k,v FROM settings").all();
    const o = { ...DEF_SETTINGS };
    for (const row of (r.results || [])) { if (Object.prototype.hasOwnProperty.call(o, row.k)) o[row.k] = row.v; }
    SITE = o;
  } catch (e) { SITE = { ...DEF_SETTINGS }; }
}

/* ---------- 邮件发信（Resend） ---------- */
async function mailCfg(env) {
  try {
    const r = await env.DB.prepare("SELECT k,v FROM settings WHERE k IN ('resend_key','mail_from','reg_mailcode')").all();
    const o = {};
    for (const row of (r.results || [])) o[row.k] = row.v;
    return { key: o.resend_key || "", from: o.mail_from || "", code: o.reg_mailcode === "on" ? "on" : "off" };
  } catch (e) { return { key: "", from: "", code: "off" }; }
}

async function logMail(env, kind, to, subject, okFlag, errMsg) {
  try {
    await env.DB.prepare("INSERT INTO mail_log(ts,kind,to_addr,subject,ok,err) VALUES(?,?,?,?,?,?)")
      .bind(new Date().toISOString(), kind || "", to || "", subject || "", okFlag ? 1 : 0, errMsg || null).run();
    const cnt = ((await env.DB.prepare("SELECT count(*) c FROM mail_log").first()) || {}).c || 0;
    if (cnt > 50) await env.DB.prepare("DELETE FROM mail_log WHERE id IN (SELECT id FROM mail_log ORDER BY id ASC LIMIT ?)").bind(cnt - 50).run();
  } catch (e) {}
}

async function sendMail(env, to, subject, body, kind = "") {
  const c = await mailCfg(env);
  const log = (okFlag, errMsg) => logMail(env, kind, to, subject, okFlag, errMsg);
  if (!c.key) { await log(false, "还没填 Resend 的 API Key"); return { ok: false, err: "还没填 Resend 的 API Key。" }; }
  if (!to || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) { await log(false, "收件邮箱格式不对"); return { ok: false, err: "收件邮箱格式不对。" }; }
  const from = c.from || "龙龙导航 <noreply@de5.net>";
  const escH = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const htmlBody = /<\w+[^>]*>/.test(String(body)) ? String(body)
    : '<div style="font-family:system-ui,\'Microsoft YaHei\',sans-serif;font-size:16px;line-height:1.75;color:#222">' + escH(body).replace(/\n/g, "<br>") + "</div>";
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "authorization": "Bearer " + c.key, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, html: htmlBody })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const m = (j && (j.message || j.error)) || ("HTTP " + r.status); await log(false, m); return { ok: false, err: m }; }
    await log(true, null);
    return { ok: true, id: (j && j.id) || "" };
  } catch (e) { const m = (e && e.message) || String(e); await log(false, m); return { ok: false, err: m }; }
}

/* ---------- 外观设置 ---------- */
const CSS_VER = "2178ec75";
const SITE_CSS = "\n:root{\n  --bg:#121212; --fg:#ffffff; --dim:#b3b3b3; --card:#1d1d1d; --line:#3a3a3a;\n  --accent:#ffffff; --accent-fg:#111111; --focus:#ffd166; --hoverc:#2f2f2f;\n  --title-c:#7fd1a8; --btn-c:#ffd166; --btn-fg:#111111;\n  --base-font:18px; --cm:4; --cd:5; --wrapmax:1340px;\n}\nbody.light{\n  --bg:#ffffff; --fg:#111111; --dim:#555555; --card:#ffffff; --line:#c8c8c8;\n  --accent:#111111; --accent-fg:#ffffff; --focus:#0a58ca; --hoverc:#e6ecf5;\n  --title-c:#1d6f4a; --btn-c:#7a5200; --btn-fg:#ffffff;\n}\n*{box-sizing:border-box}\nhtml{-webkit-text-size-adjust:100%;touch-action:pan-x pan-y;-ms-touch-action:pan-x pan-y}\nbody{margin:0;background:var(--bg);color:var(--fg);font-family:\"Microsoft YaHei\",\"PingFang SC\",\"Noto Sans CJK SC\",sans-serif;font-size:var(--base-font);line-height:1.7}\n.wrap{max-width:900px;margin:0 auto;padding:10px 6px}\n@media (min-width:900px){\n  .wrap{max-width:var(--wrapmax);padding:12px 8px}\n  ul.list{grid-template-columns:repeat(var(--cd),minmax(0,1fr))}\n  ul.list li a{font-size:var(--item-size-d,17px);padding:16px 8px;min-height:60px}\n  section.cat{padding:24px 20px}\n  section.cat h2{font-size:22px}\n  .hdtitle{font-size:17px}\n  .hdrnav a,#themeBtn{font-size:16px;padding:8px 12px}\n  .hint,p.plead{font-size:17px}\n  h1.ptitle{font-size:27px}\n  .searchbar input,.searchbar select,.searchbar button{font-size:17px}\n  table{font-size:17px}\n  body footer.site{font-size:20px}\n  body footer.site .footer-custom{font-size:20px}\n  body footer.site .footer-icp{font-size:19px}\n  body .contact-line{font-size:20px}\n  body .footer-quote{font-size:19px}\n  body .footer-info{font-size:20px}\n  body .social-container svg{width:28px;height:28px}\n  body .social-container a{padding:0 14px}\n}\n@media (min-width:1440px){\n  .wrap{max-width:var(--wrapmax)}\n}\na{color:var(--accent);text-decoration:underline;text-underline-offset:3px}\na:focus,button:focus,input:focus,h2:focus,textarea:focus,select:focus{outline:none}\nheader{display:block;padding:8px 6px;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:20;background:var(--bg)}\n.hdtop{display:flex;justify-content:space-between;align-items:center;gap:8px}\n.hdtitle{font-size:15px;font-weight:bold;margin:0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.hdtitle a{color:var(--fg);text-decoration:none}\n.hdrnav{display:flex;gap:6px;align-items:center;flex-wrap:nowrap;flex:0 0 auto}\n.hdrnav a{display:inline-block;padding:6px 9px;border:1px solid var(--line);border-radius:8px;font-size:14px;text-align:center;text-decoration:none;white-space:nowrap;line-height:1.5}\n.hdrow2{margin-top:8px;overflow-x:auto}\n#themeBtn{min-width:2.6em;padding:6px 10px;font-size:14px}\nbutton,.btn{font:inherit;background:var(--btn-c);color:var(--btn-fg);border:none;border-radius:6px;padding:8px 14px;cursor:pointer}\nbutton.ghost,.btn.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}\n#themeBtn{min-width:2.6em;padding:8px 10px}\n.btn{display:inline-block;text-decoration:none}\nsection.cat{margin:30px 0;background:var(--card);border-radius:12px;padding:20px 14px}\n.blk{background:var(--card);border-radius:12px;padding:16px 14px;margin:18px 0}\n.blk h2{font-size:18px;margin:0 0 10px;color:var(--title-c)}\nsection.cat h2{font-size:19px;margin:0 0 16px;color:var(--title-c);text-align:var(--h2-align,left)}\nsection.cat.sub{margin:14px 0 0 16px}\nsection.cat.sub h3{font-size:17px;margin:0 0 12px;color:var(--title-c);text-align:var(--h2-align,left)}\nul.list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(var(--cm),minmax(0,1fr));gap:10px}\nul.list li{position:relative;display:block}\nul.list li a{color:var(--fg);display:block;padding:14px 6px;background:var(--bg);border:1px solid var(--line);border-radius:8px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:var(--item-size-m,14px);line-height:1.45;min-height:52px;box-sizing:border-box}\nul.list li a:hover,ul.list li a:focus{background:var(--hoverc)}\nul.list li a span{display:inline-block;white-space:nowrap}\nul.list li a.marq span{animation:mq var(--dur,4s) ease-in-out infinite alternate}\n@keyframes mq{from{transform:translateX(var(--half,0px))}to{transform:translateX(calc(var(--half,0px) * -1))}}\nul.list li button{position:absolute;top:1px;right:1px;font-size:12px;padding:1px 5px;border-radius:4px;opacity:.8;line-height:1.4}\nform.card{background:var(--card);border-radius:10px;padding:16px;margin:18px 0}\n.tabs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}\n.tabs a{padding:8px 16px;border-radius:8px;background:var(--card);color:var(--fg);text-decoration:none;font-size:16px;border:1px solid var(--line)}\n.tabs a[aria-current=page]{background:var(--btn-c);color:var(--btn-fg);border-color:var(--btn-c)}\n.dlrow{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}\n.dlrow input[type=text],.dlrow input:not([type]),.dlrow select{flex:1 1 120px;min-width:90px}\n.dlrow input[type=number]{flex:0 0 90px;width:90px}\n.dlrow .cchk{display:flex;align-items:center;gap:6px;flex:0 0 auto}\n.colrow{display:flex;gap:10px;align-items:center;flex-wrap:wrap}\n.colrow input[type=color]{width:64px;height:42px;padding:2px;flex:0 0 auto}\n.colrow input[type=text],.colrow input:not([type]){flex:1 1 120px}\n.presets{display:flex;flex-wrap:wrap;gap:14px;margin:8px 0 14px}\n.dang{background:var(--line)!important;color:var(--fg)!important}\nform.card label{display:block;margin:12px 0 4px;font-weight:bold}\nform.card input{width:100%;font:inherit;padding:10px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--fg)}\nform.card textarea{width:100%;font:inherit;padding:10px;border-radius:6px;border:1px solid var(--line);background:var(--bg);color:var(--fg);resize:vertical}\n.pghd{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:26px 0 10px;padding-top:14px;border-top:1px solid var(--line)}\n.pghd h2{margin:0;font-size:18px}\n.btn{display:inline-block;padding:9px 14px;border-radius:8px;background:var(--btn-c);color:var(--btn-fg);text-decoration:none;font-size:16px}\n.adminnav{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:0 0 18px}\n.adminnav a{display:inline-block;padding:9px 14px;border-radius:10px;background:var(--card);border:1px solid var(--line);text-decoration:none;color:var(--fg);font-size:16px}\n.adminnav a[aria-current=\"true\"]{background:var(--accent);color:var(--accent-fg);border-color:var(--accent)}\n.hint{color:var(--dim);font-size:15px}\n.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}\nfooter.site .footer-custom{margin:10px 0 0;font-size:19px;line-height:1.8;text-align:center}\nfooter.site .footer-icp{margin:10px 0 0;text-align:center;font-size:18px}\nfooter.site .footer-icp a{color:var(--dim)}\nfooter.site{margin-top:36px;padding-top:14px;border-top:1px solid var(--line);color:var(--dim);font-size:18px;text-align:center}\n.social-container{display:flex;justify-content:center;align-items:center;margin:0;padding-bottom:12px}\n.social-container a{display:inline-flex;align-items:center;justify-content:center;padding:0 12px;color:var(--dim);text-decoration:none}\n.social-container a:hover,.social-container a:focus{color:var(--accent)}\n.social-container svg{width:24px;height:24px;fill:currentColor;display:block}\n.contact-line{font-size:18px;margin:0;text-align:center;color:var(--dim);line-height:1.8}\n.footer-quote{font-size:17px;margin:0;line-height:1.9;text-align:center}\n.footer-quote .q{color:var(--accent)}\n.footer-info{font-size:18px;margin:10px 0 0;text-align:center;color:var(--dim);line-height:1.8}\n.searchbar{display:flex;gap:8px;margin:12px 0}\n.searchbar input{flex:1 1 auto;font:inherit;padding:10px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--fg);min-width:0}\n.searchbar select{font:inherit;font-size:15px;padding:10px 6px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--fg);flex:0 0 auto}\n.searchbar button{padding:10px 14px;flex:0 0 auto}\n.msg{padding:12px 14px;border-radius:8px;margin:14px 0;border:1px solid var(--line)}\n.err{border-color:#c0392b}\n.ok{border-color:var(--accent)}\n.vcode{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0}\ntable{width:100%;border-collapse:collapse}\ntd,th{border-bottom:1px solid var(--line);padding:8px;text-align:left;vertical-align:top}\n#live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}\nh1.ptitle{font-size:23px;margin:18px 0 6px}\np.plead{margin:0 0 14px;font-size:15px;color:var(--dim)}\n\n/* 亮色主题：站点格子也纯透明，和背景图融在一起（暗色保持深色底） */\nbody.light ul.list li a{background:transparent}\nbody.light ul.list li a:hover,body.light ul.list li a:focus{background:var(--hoverc)}\n";

const DEF_UI = { title_c: "", btn_c: "", font: 18, cm: 4, cd: 5, wrapmax: 1340, h2a: "left", iszm: 14, iszd: 17, bgh: "", bgv: "", bghl: "", bgvl: "", bgon: 0, bgop: 40, carda: 100 };
const URL_OK = (v) => /^https?:\/\/[^\s"'<>]+$/i.test(String(v || ""));
const bgSafe = (v) => String(v || "").replace(/["'\\()<>;]/g, "").slice(0, 300);
let GLOBAL_UI = { ...DEF_UI };
let ADMIN_UID = 0;

const HEX_OK = (v) => /^#[0-9a-fA-F]{6}$/.test(v);
function lumOf(hex) {
  const n = parseInt(String(hex).slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}
function dimHex(hex, f) {
  const n = parseInt(String(hex).slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => Math.round(x * f));
  return "#" + ch.map((x) => x.toString(16).padStart(2, "0")).join("");
}

async function adminUidOf(env) {
  if (ADMIN_UID) return ADMIN_UID;
  try {
    const r = await env.DB.prepare("SELECT id FROM users WHERE username=?").bind("jilong1991").first();
    if (r) ADMIN_UID = r.id;
  } catch (e) {}
  return ADMIN_UID;
}

async function uiOf(env, uid) {
  const out = { ...DEF_UI };
  if (!uid) return out;
  try {
    const rows = (await env.DB.prepare("SELECT k,v FROM user_settings WHERE user_id=? AND k LIKE 'ui\_%'").bind(uid).all()).results || [];
    for (const r of rows) {
      const k = String(r.k).slice(3), v = String(r.v || "").trim();
      if (k === "font") out.font = [16, 18, 20, 22].includes(Number(v)) ? Number(v) : 18;
      else if (k === "cm") out.cm = [3, 4, 5].includes(Number(v)) ? Number(v) : 4;
      else if (k === "cd") out.cd = [4, 5, 6].includes(Number(v)) ? Number(v) : 5;
      else if (k === "w") out.wrapmax = [900, 1340, 1640].includes(Number(v)) ? Number(v) : 1340;
      else if (k === "title_c") out.title_c = HEX_OK(v) ? v : "";
      else if (k === "btn_c") out.btn_c = HEX_OK(v) ? v : "";
      else if (k === "h2a") out.h2a = ["left", "center", "right"].includes(v) ? v : "left";
      else if (k === "iszm") { const n = Number(v); if (Number.isFinite(n) && n >= 12 && n <= 20) out.iszm = Math.round(n); }
      else if (k === "iszd") { const n = Number(v); if (Number.isFinite(n) && n >= 12 && n <= 20) out.iszd = Math.round(n); }
      else if (k === "bgh") out.bgh = URL_OK(v) ? v.slice(0, 300) : "";
      else if (k === "bgv") out.bgv = URL_OK(v) ? v.slice(0, 300) : "";
      else if (k === "bghl") out.bghl = URL_OK(v) ? v.slice(0, 300) : "";
      else if (k === "bgvl") out.bgvl = URL_OK(v) ? v.slice(0, 300) : "";
      else if (k === "bgon") out.bgon = v === "1" ? 1 : 0;
      else if (k === "bgop") { const n = Number(v); if (Number.isFinite(n) && n >= 0 && n <= 100) out.bgop = Math.round(n); else out.bgop = 0; }
      else if (k === "carda") { const n = Number(v); if (Number.isFinite(n) && n >= 0 && n <= 100) out.carda = Math.round(n); }
    }
  } catch (e) {}
  return out;
}

function bgOf(ui) {
  if (!ui) return null;
  const h = bgSafe(ui.bgh), v = bgSafe(ui.bgv);
  const hl = bgSafe(ui.bghl), vl = bgSafe(ui.bgvl);
  if (!h && !v && !hl && !vl) return { h: "", v: "", hl: "", vl: "", op: 0 };
  let op = Number(ui.bgop);
  if (!Number.isFinite(op)) op = 40;
  op = Number(ui.bgon) ? Math.min(100, Math.max(0, op)) / 100 : 0;
  return { h, v, hl, vl, op };
}

function bgStyle(bg) {
  if (!bg) return "";
  const op = bg.op || 0;
  const grad = (rgb) => (op > 0 ? `linear-gradient(rgba(${rgb},${op}),rgba(${rgb},${op})),` : "");
  const fill = "background-size:cover;background-position:center center;background-attachment:fixed;background-repeat:no-repeat;background-color:var(--bg);";
  const darkRule = (sel, u) => `${sel}{background-image:${grad("0,0,0")}url("${u}");${fill}}`;
  const liteRule = (sel, u) => `${sel}{background-image:url("${u}");${fill}}`;
  let out = "";
  if (bg.h || bg.v) {
    if (bg.h && bg.v) out += darkRule("body", bg.h) + `@media (max-width:767px){${darkRule("body", bg.v)}}`;
    else out += darkRule("body", bg.h || bg.v);
  }
  if (bg.hl || bg.vl) {
    if (bg.hl && bg.vl) out += liteRule("body.light", bg.hl) + `@media (max-width:767px){${liteRule("body.light", bg.vl)}}`;
    else out += liteRule("body.light", bg.hl || bg.vl);
  } else {
    out += "body.light{background-image:none;}";
  }
  return out;
}

function uiStyle(ui) {
  if (!ui) ui = DEF_UI;
  const p = [];
  if (ui.title_c) p.push("--title-c:" + ui.title_c + ";");
  if (ui.btn_c) { p.push("--btn-c:" + ui.btn_c + ";"); p.push("--btn-fg:" + (lumOf(ui.btn_c) > 0.6 ? "#111111" : "#ffffff") + ";"); }
  if (ui.font) p.push("--base-font:" + ui.font + "px;");
  if (ui.cm) p.push("--cm:" + ui.cm + ";");
  if (ui.cd) p.push("--cd:" + ui.cd + ";");
  if (ui.wrapmax) p.push("--wrapmax:" + ui.wrapmax + "px;");
  if (ui.h2a) p.push("--h2-align:" + ui.h2a + ";");
  if (ui.iszm) p.push("--item-size-m:" + ui.iszm + "px;");
  if (ui.iszd) p.push("--item-size-d:" + ui.iszd + "px;");
  const dark = p.length ? ":root{" + p.join("") + "}" : "";
  const lp = [];
  if (ui.title_c) lp.push("--title-c:" + (lumOf(ui.title_c) > 0.55 ? dimHex(ui.title_c, 0.45) : ui.title_c) + ";");
  if (ui.btn_c) {
    const lb = lumOf(ui.btn_c) > 0.55 ? dimHex(ui.btn_c, 0.4) : ui.btn_c;
    lp.push("--btn-c:" + lb + ";");
    lp.push("--btn-fg:" + (lumOf(lb) > 0.55 ? "#111111" : "#ffffff") + ";");
  }
  const light = lp.length ? "body.light{" + lp.join("") + "}" : "";
  let card = "";
  const ca = Number(ui.carda);
  if (Number.isFinite(ca) && ca >= 0 && ca < 100) {
    const a = (ca / 100).toFixed(2);
    const ha = (Math.max(ca, 8) / 100).toFixed(2);
    const darkBg = "rgba(29,29,29," + a + ")";
    const lightBg = "rgba(255,255,255," + a + ")";
    const darkHd = "rgba(18,18,18," + ha + ")";
    const lightHd = "rgba(255,255,255," + ha + ")";
    card = "section.cat,.blk,form.card{background:" + darkBg + ";}"
      + "header{background:" + darkHd + ";backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);}"
      + ".searchbar input,.searchbar select{background:" + darkHd + ";}"
      + "body.light section.cat,body.light .blk,body.light form.card{background:" + lightBg + ";}"
      + "body.light header{background:" + lightHd + ";}"
      + "body.light .searchbar input,body.light .searchbar select{background:" + lightHd + ";}";
  }
  const bg = bgStyle(bgOf(ui));
  if (!dark && !light && !bg && !card) return "";
  return "<style>" + dark + light + card + bg + "</style>";
}

async function bumpVisit(env) {
  await env.DB.prepare("INSERT INTO stats(day,visits) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET visits=visits+1").bind(today()).run();
}

function html(body, opts = {}) {
  const S = opts.site || SITE;
  const qpool = (S.quotes || "").split("\n").map((x) => x.trim()).filter(Boolean);
  const QLIST = qpool.length ? qpool : QUOTES;
  const QUOTE_PICK = QLIST[Math.floor(Math.random() * QLIST.length)];
  const qqHref = S.qq_url || (S.qq_num ? `https://wpa.qq.com/msgrd?v=3&uin=${S.qq_num}&site=qq&menu=yes` : "");
  const mailHref = S.mail_url ? (/^mailto:/i.test(S.mail_url) ? S.mail_url : "mailto:" + S.mail_url) : "";
  const { title = S.site_name || "龙龙导航", user = null, admin = false, extraHead = "" } = opts;
  const adminLink = (user && user.username === "jilong1991") ? `<a href="/admin" aria-label="进入后台管理">后台</a>` : "";
  const logged = !!(user || admin);
  const setLink = (logged && opts.showSet) ? `<a href="/settings" aria-label="设置">设置</a>` : "";
  const loginLink = logged ? "" : `<a href="/login" aria-label="登录">登录</a>`;
  const navRow = admin ? `<a href="/" aria-label="切换到前台网站">切换前台</a>` : "";
  const dl = Object.assign({ name: "下载", label: "读屏软件下载入口", hidden: false, href: "/download" }, opts.dl || GLOBAL_DL);
  const dlList = (opts.dlPages && opts.dlPages.length) ? opts.dlPages : (GLOBAL_PAGES && GLOBAL_PAGES.length && !opts.dl ? GLOBAL_PAGES : [dl]);
  const dlBtns = (logged && !opts.showDl) ? "" : dlList.filter((x) => !Number(x.hidden)).map((x) => `<a href="${esc(x.href)}" aria-label="${esc(x.label || x.name)}">${esc(x.name)}</a>`).join("");
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, minimum-scale=1, user-scalable=no, viewport-fit=cover">
<meta http-equiv="Cache-Control" content="no-store, no-cache, must-revalidate">
<meta http-equiv="Pragma" content="no-cache">
<title>${esc(title)}</title>
${S.site_icon ? `<link rel="icon" href="${esc(S.site_icon)}">` : ""}
<link rel="stylesheet" href="/site.css?v=${CSS_VER}">
${uiStyle(opts.ui || GLOBAL_UI)}
${extraHead}
</head>
<body>
<div class="wrap">
<header>
  <div class="hdtop">
    <p class="hdtitle"><a href="/">${esc(title)}</a></p>
    <div class="hdrnav">${dlBtns}${loginLink}${setLink}<button class="ghost" type="button" id="themeBtn">暗</button></div>
  </div>
  ${navRow ? `<div class="hdrnav hdrow2" role="navigation" aria-label="页头导航">${navRow}</div>` : ""}
</header>
<div id="live" role="status" aria-live="polite"></div>
<main id="main">
${body}
</main>
<footer class="site">
<div class="social-container">
${mailHref ? `<a href="${esc(mailHref)}" target="_blank" rel="noopener"><span class="sr-only">邮件</span>${IC.mail}</a>` : ""}
${S.wechat_url ? `<a href="${esc(S.wechat_url)}" target="_blank" rel="noopener"><span class="sr-only">微信</span>${IC.wechat}</a>` : ""}
${qqHref ? `<a href="${esc(qqHref)}" target="_blank" rel="noopener"><span class="sr-only">QQ</span>${IC.qq}</a>` : ""}
${S.douyin_url ? `<a href="${esc(S.douyin_url)}" target="_blank" rel="noopener"><span class="sr-only">抖音：${esc(S.douyin_text || "抖音")}</span>${IC.douyin}</a>` : ""}
${S.github_url ? `<a href="${esc(S.github_url)}" target="_blank" rel="noopener"><span class="sr-only">GitHub</span>${IC.github}</a>` : ""}
</div>
${S.contact_line ? `<p class="contact-line">${esc(S.contact_line)}</p>` : ""}
${QUOTE_PICK ? `<p class="footer-quote"><span class="q">${esc(QUOTE_PICK)}</span></p>` : ""}
${S.copyright ? `<p class="footer-info">${esc(String(S.copyright).replace("{year}", today().slice(0, 4)))}</p>` : ""}
${S.footer_html ? `<div class="footer-custom">${textLink(S.footer_html)}</div>` : ""}
${S.icp ? `<p class="footer-icp"><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">${esc(S.icp)}</a></p>` : ""}
</footer>
</div>
<script>
(function(){
  document.addEventListener('gesturestart',function(e){e.preventDefault();},{passive:false});
  document.addEventListener('gesturechange',function(e){e.preventDefault();},{passive:false});
  document.addEventListener('gestureend',function(e){e.preventDefault();},{passive:false});
  document.addEventListener('touchmove',function(e){ if(e.touches && e.touches.length>1){ e.preventDefault(); } },{passive:false});
  document.addEventListener('dblclick',function(e){ e.preventDefault(); },{passive:false});
  var lastTouchEnd=0;
  document.addEventListener('touchend',function(e){
    var now=Date.now();
    if(now-lastTouchEnd<=300){ e.preventDefault(); }
    lastTouchEnd=now;
  },{passive:false});
  var b=document.body, btn=document.getElementById('themeBtn');
  var saved=localStorage.getItem('navTheme');
  if(saved==='light'){ b.classList.add('light'); }
  function sync(){ var light=b.classList.contains('light');
    btn.textContent=light?'明':'暗';
    btn.setAttribute('aria-label', light?'当前是浅色模式，按下切换到深色模式':'当前是暗色模式，按下切换到浅色模式');
  }
  sync();
  btn.addEventListener('click',function(){
    b.classList.toggle('light');
    var light=b.classList.contains('light');
    localStorage.setItem('navTheme', light?'light':'dark');
    sync();
    var l=document.getElementById('live'); l.textContent= light?'已切换到亮色主题':'已切换到暗黑主题';
  });
  function initMarq(){
    var links=document.querySelectorAll('ul.list li a');
    for(var i=0;i<links.length;i++){
      var a=links[i], sp=a.querySelector('span');
      if(!sp) continue;
      a.classList.remove('marq');
      var over=sp.scrollWidth-(a.clientWidth-4);
      if(over>4){
        var half=Math.round((over+12)/2);
        a.style.setProperty('--half',half+'px');
        a.style.setProperty('--dur','6s');
        a.style.setProperty('animation-delay','0s');
        a.classList.add('marq');
      }
    }
  }
  window.initMarq=initMarq;
  initMarq();
  window.addEventListener('load',initMarq);
  function items(k){ return Array.prototype.slice.call(document.querySelectorAll('[data-nav="'+k+'"]')); }
  document.addEventListener('click', function(e){
    var a=e.target.closest && e.target.closest('a[data-sid]');
    if(!a) return;
    var u='/api/click?id='+encodeURIComponent(a.dataset.sid);
    if(navigator.sendBeacon){ navigator.sendBeacon(u); } else { fetch(u,{keepalive:true}); }
  }, true);
  document.addEventListener('keydown', function(e){
    if(!e.altKey) return;
    var code=e.code, k=null;
    if(code==='KeyX') k='x'; else if(code==='KeyZ') k='z';
    if(!k) return;
    var list=items(k);
    if(!list.length) return;
    e.preventDefault();
    var cur=document.activeElement, idx=list.indexOf(cur), n=-1;
    if(idx<0 && !e.shiftKey){
      for(var i=0;i<list.length;i++){
        if(cur && cur.compareDocumentPosition && (cur.compareDocumentPosition(list[i]) & 4)){ n=i; break; }
      }
    }
    if(n<0){
      if(e.shiftKey){ n = idx<=0 ? list.length-1 : idx-1; }
      else { n = idx<0 ? 0 : (idx+1)%list.length; }
    }
    var el=list[n];
    if(el.tagName!=='A' && el.tagName!=='BUTTON' && el.tagName!=='INPUT') el.setAttribute('tabindex','-1');
    el.focus();
    if(el.scrollIntoView) el.scrollIntoView({block:'center'});
  }, true);
})();
</script>
</body>
</html>`;
}

/* ---------- 数据 ---------- */
async function allSites(env) {
  const r = await env.DB.prepare("SELECT id,name,url,cat,desc,sort,clicks FROM sites WHERE visible=1 ORDER BY sort ASC,id").all();
  return r.results || [];
}
async function hiddenSet(env, uid) {
  if (!uid) return new Set();
  const r = await env.DB.prepare("SELECT site_id FROM user_hidden WHERE user_id=?").bind(uid).all();
  return new Set((r.results || []).map((x) => x.site_id));
}
async function catMeta(env, uid) {
  const res = { order: {}, rename: {} };
  if (!uid) return res;
  const r = await env.DB.prepare("SELECT cat,sort,name FROM user_cats WHERE user_id=?").bind(uid).all();
  (r.results || []).forEach((x) => {
    if (x.sort != null) res.order[x.cat] = x.sort;
    if (x.name) res.rename[x.cat] = x.name;
  });
  return res;
}

function groupByCat(sites, order, rename) {
  const map = new Map();
  sites.forEach((s) => {
    if (!map.has(s.cat)) map.set(s.cat, []);
    map.get(s.cat).push(s);
  });
  const first = new Map();
  sites.forEach((s) => { const cur = first.get(s.cat); if (cur == null || s.sort < cur) first.set(s.cat, s.sort); });
  const cats = [...map.keys()].sort((a, b) => {
    const sa = order[a] != null ? order[a] : (first.has(a) ? first.get(a) : 9999);
    const sb = order[b] != null ? order[b] : (first.has(b) ? first.get(b) : 9999);
    if (sa !== sb) return sa - sb;
    return a.localeCompare(b, "zh");
  });
  return cats.map((c) => ({ cat: c, label: (rename && rename[c]) ? rename[c] : c, items: (map.get(c) || []).slice().sort((x, y) => x.sort - y.sort || x.id - y.id) }));
}

function renderGroups(groups, opts = {}) {
  const { canHide = false, canRemove = false, isPrivate = false } = opts;
  if (!groups.length) return `<p class="hint">这里还没有站点。</p>`;
  return groups.map((g, gi) => {
    const items = g.items.map((s) => {
      const btn = canHide
        ? `<button class="ghost" type="button" data-act="hide" data-id="${s.id}" aria-label="把 ${esc(s.name)} 从我的页面藏起来">藏</button>`
        : canRemove
        ? `<button class="ghost" type="button" data-act="delpriv" data-id="${s.id}" aria-label="删除私有站 ${esc(s.name)}">删</button>`
        : "";
      return `<li>
        <a href="${esc(s.url)}" target="_blank" rel="noopener" data-nav="x"${s.isPrivate ? "" : ` data-sid="${s.id}"`}><span>${esc(s.name)}</span></a>
        ${btn}
      </li>`;
    }).join("");
    return `<section class="cat">
      <h2 data-nav="z">${esc(g.label)}</h2>
      <ul class="list">${items}</ul>
    </section>`;
  }).join("");
}

/* ---------- 搜索栏 ---------- */
function searchUI(dataU, placeholder) {
  const scope = dataU ? "本站" : "全站";
  return `<form class="searchbar" role="search" action="/api/search" method="get" data-u="${esc(dataU || "")}">
    <input id="q" name="q" type="search" placeholder="${esc(placeholder || "搜站名")}" aria-label="输入站点名称，回车搜索">
    <select id="scope" aria-label="搜索范围"><option value="in">${scope}</option><option value="bd">百度</option></select>
    <button type="submit" aria-label="开始搜索">搜</button>
    <button class="ghost" type="button" id="clr" aria-label="清空搜索，显示全部站点">清空</button>
  </form>
  <div id="sr"></div>`;
}

function searchScript() {
  return `<script>
(function(){
  var f=document.querySelector('form.searchbar'); if(!f) return;
  var sr=document.getElementById('sr'), al=document.getElementById('all'), live=document.getElementById('live');
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var q=document.getElementById('q').value.trim(); if(!q) return;
    if(document.getElementById('scope').value==='bd'){
      window.open('https://www.baidu.com/s?ie=utf-8&wd='+encodeURIComponent(q),'_blank');
      return;
    }
    var u=f.getAttribute('data-u');
    var url='/api/search?q='+encodeURIComponent(q)+(u?'&u='+encodeURIComponent(u):'');
    fetch(url).then(function(r){return r.json();}).then(function(d){
      sr.innerHTML=d.html||'<p class="msg">没找到，换个词试试，或者换成百度搜。</p>';
      if(al) al.style.display='none';
      if(live) live.textContent='找到 '+d.count+' 个站点';
      if(window.initMarq) window.initMarq();
    });
  });
  var sel=document.getElementById('scope'), qEl=document.getElementById('q');
  function syncPh(){
    var bd = sel && sel.value==='bd';
    if(!qEl) return;
    qEl.placeholder = bd ? '输入关键词' : '搜站名';
    qEl.setAttribute('aria-label', bd ? '输入关键词，回车用百度搜索' : '输入站点名称，回车在本站搜索');
  }
  if(sel){ sel.addEventListener('change', syncPh); syncPh(); }
  var c=document.getElementById('clr');
  if(c) c.addEventListener('click', function(){
    sr.innerHTML='';
    if(al) al.style.display='';
    var i=document.getElementById('q'); i.value='';
    if(live) live.textContent='已显示全部站点';
    i.focus();
  });
})();
</script>`;
}

/* ---------- 首页 ---------- */
async function pageHome(req, env) {
  const user = await session(req, env, "sid");
  await bumpVisit(env);
  const sites = await allSites(env);
  const gsRows = (await env.DB.prepare("SELECT name,sort FROM groups").all()).results || [];
  const gOrder = {}; gsRows.forEach((g) => { gOrder[g.name] = g.sort; });
  const groups = groupByCat(sites, gOrder);
  const body = `
    ${searchUI("", "搜站名")}
    <div id="all">${renderGroups(groups)}</div>
    ${searchScript()}`;
  return new Response(html(body, { title: SITE.site_name || "龙龙导航", user, showDl: true, showSet: true }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
}

/* ---------- 读屏下载页 ---------- */
const DL_AUTO_KEY = "dl_auto_v1";
const UA_DL = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const dlSizeText = (b) => (b > 0 ? "约 " + Math.max(1, Math.round(b / 1048576)) + " 兆" : "");
const dlDay = (ms) => { try { return new Date(Number(ms) + 8 * 3600 * 1000).toISOString().slice(0, 10); } catch (e) { return ""; } };

// NVDA 中文站页面里直接能读到最新版本号和 GitCode 直链
async function dlProbeNVDA() {
  const r = await fetch("https://nvdacn.com/index.php/archives/894/", { headers: { "user-agent": UA_DL, accept: "text/html,application/xhtml+xml" }, cf: { cacheTtl: 0 } });
  if (!r.ok) return null;
  const t = await r.text();
  const m = t.match(/NVDA_Lazy_Edition_(\d{4}\.\d{2}\.\d{2})/);
  if (!m) return null;
  const ver = m[1];
  const url = "https://gitcode.com/nvdacn/NVDA_Lazy_Edition/releases/download/" + ver + "/NVDA_Lazy_Edition_" + ver + ".zip";
  let size = 0;
  try {
    const h = await fetch(url, { headers: { "user-agent": UA_DL, range: "bytes=0-0" } });
    const cr = /\/\s*(\d+)/.exec(h.headers.get("content-range") || "");
    if (cr) size = Number(cr[1]);
    else {
      const cl = Number(h.headers.get("content-length") || 0);
      if (cl > 1) size = cl;
    }
    try { if (h.body) await h.body.cancel(); } catch (e) {}
  } catch (e) {}
  return { ver, url, size };
}

// 天坦官网有公开的版本接口
async function dlProbeTatan() {
  const r = await fetch("https://www.tatans.cn/app/soundback.json", { headers: { "user-agent": UA_DL, referer: "https://www.tatans.cn/" }, cf: { cacheTtl: 0 } });
  if (!r.ok) return null;
  let d = null;
  try { d = await r.json(); } catch (e) { return null; }
  if (!d || !d.downUrl) return null;
  return { ver: String(d.verName || ""), url: String(d.downUrl), size: Number(d.size) || 0 };
}

// 通用取文件大小：先 Range 拿 content-range，再退回 content-length
async function dlSizeOf(url) {
  try {
    const h = await fetch(url, { headers: { "user-agent": UA_DL, range: "bytes=0-0" } });
    const cr = /\/\s*(\d+)/.exec(h.headers.get("content-range") || "");
    try { if (h.body) await h.body.cancel(); } catch (e) {}
    if (cr) return Number(cr[1]);
    const cl = Number(h.headers.get("content-length") || 0);
    return cl > 1 ? cl : 0;
  } catch (e) {
    return 0;
  }
}

// 点明官网软件页里能读到最新安装包
async function dlProbeDianming() {
  const r = await fetch("http://www.dmrjkj.com/software_update_log.do?baseId=1&id=0", { headers: { "user-agent": UA_DL, accept: "text/html" }, cf: { cacheTtl: 0 } });
  if (!r.ok) return null;
  const t = await r.text();
  const d = (t.match(/点明安卓(\d{8})\.apk/) || [])[1];
  if (!d) return null;
  const url = "http://dmbsc.dmrjkj.cn/" + ["应用推荐", "点明新应用", "点明安卓" + d + ".apk"].map(encodeURIComponent).join("/");
  const size = await dlSizeOf(url);
  const ver = (t.match(/15\.\d+\.\d+/) || [])[0] || d;
  return { ver, url, size, date: d };
}

// 解说官网首页列出各版本 apk，取最新日期的标准版
async function dlProbeJieshuo() {
  const r = await fetch("https://www.jieshuo.ltd/", { headers: { "user-agent": UA_DL, accept: "text/html" }, cf: { cacheTtl: 0 } });
  if (!r.ok) return null;
  const t = await r.text();
  const ds = Array.from(t.matchAll(/jieshuo-(\d{8})\.apk/g)).map((m) => m[1]).sort();
  const d = ds[ds.length - 1];
  if (!d) return null;
  const url = "http://cdn.nirenr.com/release/jieshuo-" + d + ".apk";
  const ver = d.slice(0, 4) + "-" + d.slice(4, 6) + "-" + d.slice(6) + " 稳定版";
  return { ver, url, size: await dlSizeOf(url), date: d };
}

async function dlRefresh(env) {
  const cur = (await env.NAVKV.get(DL_AUTO_KEY, "json")) || {};
  const next = { at: Date.now(), nvda: cur.nvda || null, tatan: cur.tatan || null, jieshuo: cur.jieshuo || null, dianming: cur.dianming || null };
  try { const nv = await dlProbeNVDA(); if (nv && nv.url) next.nvda = nv; else console.error("dlProbeNVDA empty"); } catch (e) { console.error("dlProbeNVDA err " + (e && e.message)); }
  try { const tt = await dlProbeTatan(); if (tt && tt.url) next.tatan = tt; else console.error("dlProbeTatan empty"); } catch (e) { console.error("dlProbeTatan err " + (e && e.message)); }
  try { const js = await dlProbeJieshuo(); if (js && js.url) next.jieshuo = js; else console.error("dlProbeJieshuo empty"); } catch (e) { console.error("dlProbeJieshuo err " + (e && e.message)); }
  try { const dm = await dlProbeDianming(); if (dm && dm.url) next.dianming = dm; else console.error("dlProbeDianming empty"); } catch (e) { console.error("dlProbeDianming err " + (e && e.message)); }
  await env.NAVKV.put(DL_AUTO_KEY, JSON.stringify(next));
  return next;
}

const DL_ITEMS = [
  { plat: "android", name: "关灯读屏", ver: "1.8.8", size: "约 30 兆", note: "谷歌 TalkBack 的中文改版，去掉了谷歌账号依赖，装完直接能用", url: "https://img.jilong.de5.net/file/1797925023965_guandeng-talkback-1.8.8.apk", direct: true },
  { plat: "android", name: "屏幕朗读", ver: "0.9.8.9", size: "约 7 兆", note: "轻量版 TalkBack 改版，包小，老机器也能装", url: "https://img.jilong.de5.net/file/1797925035491_screen-reader-0.9.8.9.apk", direct: true },
  { plat: "android", name: "讯飞心智无障碍助手", ver: "5.9.1", size: "约 80 兆", note: "讯飞语音的安卓读屏，走豌豆荚固定入口，永远指向最新安装包", url: "https://server-m.pp.cn/download/apk?ch=jrtt_direct_dl&ch_src=wdj_web&productId=2011&custom=0&fr=android&appId=8075209", direct: true },
  { auto: "nvda", plat: "win", name: "NVDA 懒人版", ver: "2026.12.21", size: "约 210 兆", note: "NVDA 中文站做的免配置版，装完就能用，自带中文语音和常用插件", url: "https://gitcode.com/nvdacn/NVDA_Lazy_Edition/releases/download/2026.12.21/NVDA_Lazy_Edition_2026.12.21.zip", home: "https://nvdacn.com/index.php/archives/894/", direct: true },
  { plat: "win", name: "争渡读屏", ver: "官方最新版", size: "约 105 兆", note: "免费公益授权可直接用，在线授权和加密狗授权需要付费", url: "https://www.zd.hk/download-down-type-zdsr.htm", home: "https://www.zdsr.com/", direct: true },
  { plat: "win", name: "保益电脑读屏", ver: "12.30", size: "约 332 兆", note: "保益互动出品，需要保益账号或授权才能长期使用", url: "http://down.bjbyhd.com/BoyPcReader/boyPcReaderSetup_v12.30.exe", home: "https://www.bjbyhd.com/DownloadList", direct: true },
  { plat: "win", name: "阳光读屏", ver: "官方下载站", size: "", note: "中国盲文出版社出品，官方指定的下载站是 mwyg123.com，标准版给个人免费；那个站偶尔打不开，过会儿再点", url: "http://www.mwyg123.com/", home: "http://www.mwyg123.com/", direct: false },
  { auto: "tatan", plat: "android", name: "天坦读屏", ver: "8.8.0", size: "约 80 兆", note: "免费，国内用户最多的安卓读屏之一，装完按语音提示激活", url: "https://soundback-apps.oss-cn-shanghai.aliyuncs.com/comandroidtback/apk/%E5%A4%A9%E5%9D%A6%E8%AF%BB%E5%B1%8F-tatans-8.8.0.apk", home: "https://www.tatans.cn/product.html", direct: true },
  { auto: "jieshuo", plat: "android", name: "解说读屏", ver: "20261008 稳定版", size: "约 58 兆", note: "这是标准版，另有解说 Max 大包版，官网可以选", url: "http://cdn.nirenr.com/release/jieshuo-20261008.apk", home: "https://www.jieshuo.ltd/", direct: true },
  { plat: "android", name: "保益悦听", ver: "V12", size: "约 293 兆", note: "保益安卓读屏，给的是压缩包，下载后先解压再安装", url: "http://down.bjbyhd.com/download/%E4%BF%9D%E7%9B%8A%E6%82%A6%E5%90%ACV12%E6%89%8B%E6%9C%BA%E8%AF%BB%E5%B1%8F.zip", home: "https://www.bjbyhd.com/DownloadList", direct: true },
  { auto: "dianming", plat: "android", name: "点明安卓", ver: "15.12.11", size: "约 67 兆", note: "官网直接给安装包；另有公益版压缩包约 576 兆，去官网下载页选", url: "http://dmbsc.dmrjkj.cn/%E5%BA%94%E7%94%A8%E6%8E%A8%E8%8D%90/%E7%82%B9%E6%98%8E%E6%96%B0%E5%BA%94%E7%94%A8/%E7%82%B9%E6%98%8E%E5%AE%89%E5%8D%9320261211.apk", home: "http://www.dmrjkj.com/software_detail.do?id=1", direct: true },
];

/* ---------- 下载条目存储 ---------- */
let DL_READY = 0;

async function dlEnsure(env) {
  if (DL_READY) return;
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS dl_cats(id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT, name TEXT, sort INTEGER DEFAULT 0, hidden INTEGER DEFAULT 0, page INTEGER DEFAULT 1, parent INTEGER DEFAULT 0)").run();
  try { await env.DB.prepare("ALTER TABLE dl_cats ADD COLUMN parent INTEGER DEFAULT 0").run(); } catch (e) {}
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS dl_items(id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT, name TEXT, url TEXT, cat INTEGER, sort INTEGER DEFAULT 0, hidden INTEGER DEFAULT 0, auto TEXT, direct INTEGER DEFAULT 1, page INTEGER DEFAULT 1)").run();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS dl_pages(id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT, name TEXT, label TEXT, slug TEXT, sort INTEGER DEFAULT 0, hidden INTEGER DEFAULT 0)").run();
  DL_READY = 1;
}

async function dlSeed(env, owner, pageId = 1) {
  const c1 = await env.DB.prepare("INSERT INTO dl_cats(owner,name,sort,hidden,page) VALUES(?,?,?,0,?)").bind(owner, "Windows 版", 20, pageId).run();
  const c2 = await env.DB.prepare("INSERT INTO dl_cats(owner,name,sort,hidden,page) VALUES(?,?,?,0,?)").bind(owner, "安卓版", 10, pageId).run();
  const idWin = (c1.meta && c1.meta.last_row_id) || 0;
  const idAnd = (c2.meta && c2.meta.last_row_id) || 0;
  let n = DL_ITEMS.length;
  for (const it of DL_ITEMS) {
    const cat = it.plat === "win" ? idWin : idAnd;
    const sort = n--;
    await env.DB.prepare("INSERT INTO dl_items(owner,name,url,cat,sort,hidden,auto,direct,page) VALUES(?,?,?,?,?,0,?,?,?)").bind(owner, it.name, it.url, cat, sort, it.auto || "", it.direct ? 1 : 0, pageId).run();
  }
}

async function dlLoad(env, owner, pageId) {
  await dlEnsure(env);
  if (pageId == null) {
    const pages = await dlPagesOf(env, owner, owner && owner !== "admin" ? Number(String(owner).slice(1)) : await adminUidOf(env));
    pageId = pages[0] ? pages[0].id : 1;
  }
  const q = async () => ([
    (await env.DB.prepare("SELECT id,name,sort,hidden,parent FROM dl_cats WHERE owner=? AND page=? ORDER BY sort ASC,id").bind(owner, pageId).all()).results || [],
    (await env.DB.prepare("SELECT id,name,url,cat,sort,hidden,auto,direct FROM dl_items WHERE owner=? AND page=? ORDER BY sort ASC,id").bind(owner, pageId).all()).results || [],
  ]);
  let [cats, items] = await q();
  const total = (await env.DB.prepare("SELECT count(*) c FROM dl_items WHERE owner=?").bind(owner).first()) || { c: 0 };
  if (!Number(total.c)) {
    await dlSeed(env, owner, pageId);
    [cats, items] = await q();
  } else if (!cats.length && items.length) {
    await env.DB.prepare("UPDATE dl_cats SET page=? WHERE owner=?").bind(pageId, owner).run();
    await env.DB.prepare("UPDATE dl_items SET page=? WHERE owner=?").bind(pageId, owner).run();
    [cats, items] = await q();
  }
  return { cats, items };
}

/* ---------- 独立页面 ---------- */
const PAGE_MAX = 3;

async function dlPagesOf(env, owner, uid) {
  await dlEnsure(env);
  let rows = (await env.DB.prepare("SELECT id,owner,name,label,slug,sort,hidden FROM dl_pages WHERE owner=? ORDER BY sort ASC,id").bind(owner).all()).results || [];
  if (rows.length) return rows;
  let nm = "下载", lb = "读屏软件下载入口", hd = 0;
  if (uid) {
    try {
      const us = await userSettings(env, uid);
      nm = String(us.dl_name || "").trim() || nm;
      lb = String(us.dl_label || "").trim() || lb;
      hd = us.dl_hidden === "1" ? 1 : 0;
    } catch (e) {}
  }
  const slug = owner === "admin" ? "download" : "download";
  const r = await env.DB.prepare("INSERT INTO dl_pages(owner,name,label,slug,sort,hidden) VALUES(?,?,?,?,?,?)").bind(owner, nm, lb, slug, 100, hd).run();
  const pid = (r.meta && r.meta.last_row_id) || 0;
  if (pid) {
    await env.DB.prepare("UPDATE dl_cats SET page=? WHERE owner=?").bind(pid, owner).run();
    await env.DB.prepare("UPDATE dl_items SET page=? WHERE owner=?").bind(pid, owner).run();
  }
  rows = [{ id: pid, owner, name: nm, label: lb, slug, sort: 100, hidden: hd }];
  return rows;
}

function slugClean(v) {
  return String(v || "").toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 20);
}

function autoSlug(pages) {
  for (let i = 2; i <= PAGE_MAX + 2; i++) {
    const s = "p" + i;
    if (!pages.some((p) => String(p.slug) === s)) return s;
  }
  return "p" + (pages.length + 1);
}

async function dlLinksOf(env, owner, uid, userSlug) {
  const pub = await dlPagesOf(env, "admin", await adminUidOf(env));
  const isMine = owner && owner !== "admin";
  const mine = isMine ? await dlPagesOf(env, owner, uid) : [];
  const base = isMine ? "/" + encodeURIComponent(userSlug || "") + "/" : "/";
  const out = [];
  for (const p of pub) {
    const ov = mine.find((x) => String(x.slug) === String(p.slug));
    out.push({ name: ov ? ov.name : p.name, label: ov ? ov.label : p.label, hidden: ov ? Number(ov.hidden) : Number(p.hidden), href: base + encodeURIComponent(p.slug) });
  }
  for (const p of mine) {
    if (!pub.some((x) => String(x.slug) === String(p.slug))) out.push({ name: p.name, label: p.label, hidden: Number(p.hidden), href: base + encodeURIComponent(p.slug) });
  }
  return out;
}

async function serveDlPage(req, env, owner, uid, pageSlug) {
  const user = await session(req, env, "sid");
  const auid = await adminUidOf(env);
  const isMine = owner && owner !== "admin";
  const pages = await dlPagesOf(env, owner, isMine ? uid : auid);
  const page = pages.find((p) => String(p.slug) === String(pageSlug)) || pages[0];
  let userSlug = "";
  if (isMine) {
    const u0 = await env.DB.prepare("SELECT slug,username FROM users WHERE id=?").bind(uid).first();
    userSlug = (u0 && (u0.slug || u0.username)) || "";
  }
  let auto = null;
  try { auto = await env.NAVKV.get(DL_AUTO_KEY, "json"); } catch (e) {}
  if (!auto) { try { auto = await dlRefresh(env); } catch (e) { auto = null; } }
  const { cats, items } = await dlLoad(env, owner, page.id);
  const tilesOf = (catId) => items.filter((x) => x.cat === catId && !Number(x.hidden)).map((x) => {
    const a = x.auto && auto ? auto[x.auto] : null;
    return { name: x.name, url: (a && a.url) ? a.url : x.url, direct: Number(x.direct) === 1 };
  });
  const catById = new Map(cats.map((c) => [Number(c.id), c]));
  const kidsOf = (pid) => cats.filter((c) => Number(c.parent || 0) === pid && !Number(c.hidden));
  const catSec = (c, level) => {
    const own = `<section class="cat${level ? " sub" : ""}" data-id="${c.id}" data-p="${Number(c.parent || 0)}">${level === 0 ? `<h2 data-nav="z">${esc(c.name)}</h2>` : `<h3 data-nav="z">${esc(c.name)}</h3>`}<ul class="list">${tilesOf(c.id).map(dlTile).join("")}</ul></section>`;
    if (level) return own;
    return own + kidsOf(Number(c.id)).map((k) => catSec(k, 1)).join("");
  };
  const roots = cats.filter((c) => !Number(c.hidden) && (!Number(c.parent || 0) || !catById.has(Number(c.parent))));
  const secs = roots.map((c) => catSec(c, 0)).join("");
  const plead = String(page.slug) === "download" ? `<p class="plead">我们不生产读屏软件，我们只是读屏软件的搬运工。</p>` : "";
  const hasItems = cats.length > 0;
  const dlSearch = hasItems ? `<form class="searchbar" role="search" onsubmit="return false">
    <input id="dlq" type="search" autocomplete="off" placeholder="搜软件名，例如 输入法、7-Zip" aria-label="搜索本页软件名称，输入后自动筛选">
    <button type="submit" id="dlgo" aria-label="开始搜索">搜</button>
    <button type="button" id="dlclr" class="ghost" aria-label="清空搜索，显示全部软件">清空</button>
  </form>
  <p id="dlres" class="hint" aria-live="polite"></p>` : "";
  const body = `<h1 class="ptitle">${esc(page.name)}</h1>${plead}${dlSearch}${secs || '<p class="hint">这个页面还没有内容，去后台的页面管理里加分组和条目。</p>'}${hasItems ? dlSearchScript() : ""}`;
  const uiOpt = isMine ? await uiOf(env, uid) : undefined;
  const dlPages = isMine ? await dlLinksOf(env, owner, uid, userSlug) : undefined;
  return new Response(html(body, { title: page.name, user, ui: uiOpt, dlPages }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
}

let GLOBAL_DL = { name: "下载", label: "读屏软件下载入口", hidden: false, href: "/download" };
let GLOBAL_PAGES = [];

async function dlMetaOf(env, uid) {
  const out = { name: "下载", label: "读屏软件下载入口", hidden: false };
  if (!uid) return out;
  try {
    const rows = (await env.DB.prepare("SELECT k,v FROM user_settings WHERE user_id=? AND k IN ('dl_name','dl_label','dl_hidden')").bind(uid).all()).results || [];
    for (const r of rows) {
      const v = String(r.v == null ? "" : r.v).trim();
      if (r.k === "dl_name" && v) out.name = v.slice(0, 6);
      else if (r.k === "dl_label" && v) out.label = v.slice(0, 30);
      else if (r.k === "dl_hidden") out.hidden = v === "1";
    }
  } catch (e) {}
  return out;
}

function dlSearchScript() {
  return `<script>
(function(){
  var q=document.getElementById('dlq'); if(!q) return;
  var res=document.getElementById('dlres');
  var secs=Array.prototype.slice.call(document.querySelectorAll('section.cat'));
  function norm(t){ return String(t||'').toLowerCase().replace(/\s+/g,''); }
  function nameOf(li){ var a=li.querySelector('a'); return norm(a?(a.getAttribute('data-n')||a.textContent):li.textContent); }
  function titleOf(sec){ var h=sec.querySelector('h2,h3'); return norm(h?h.textContent:''); }
  function secOf(id){ for(var i=0;i<secs.length;i++){ if(secs[i].getAttribute('data-id')===String(id)) return secs[i]; } return null; }
  function run(){
    var kw=norm(q.value.trim());
    if(!kw){
      secs.forEach(function(s){
        s.style.display='';
        Array.prototype.forEach.call(s.querySelectorAll('li'), function(li){ li.style.display=''; });
      });
      res.textContent='';
      return;
    }
    var tm={}, hit={};
    secs.forEach(function(s){ tm[s.getAttribute('data-id')] = titleOf(s).indexOf(kw)>=0; });
    secs.forEach(function(s){
      var p=s.getAttribute('data-p');
      if(p && p!=='0' && tm[p]) tm[s.getAttribute('data-id')]=true;
    });
    secs.forEach(function(s){
      var lis=Array.prototype.slice.call(s.querySelectorAll('li'));
      var id=s.getAttribute('data-id');
      var h=0;
      lis.forEach(function(li){
        var ok = tm[id] || nameOf(li).indexOf(kw)>=0;
        li.style.display = ok?'':'none';
        if(ok) h++;
      });
      hit[id]=h;
      s.style.display = (h>0 || (lis.length===0 && tm[id])) ? '' : 'none';
    });
    secs.forEach(function(s){
      if(s.style.display==='none') return;
      var p=s.getAttribute('data-p');
      if(!p || p==='0') return;
      var ps=secOf(p);
      if(ps) ps.style.display='';
    });
    var total=0, groups=0;
    secs.forEach(function(s){
      var id=s.getAttribute('data-id');
      if(hit[id]>0){ total+=hit[id]; groups++; }
    });
    res.textContent = total ? ('找到 '+total+' 个软件，分布在 '+groups+' 个分组') : '没有找到，换个词试试，或者点清空看全部。';
  }
  q.addEventListener('input', run);
  var f=q.form;
  if(f) f.addEventListener('submit', function(e){ e.preventDefault(); run(); });
  var g=document.getElementById('dlgo');
  if(g) g.addEventListener('click', function(e){ e.preventDefault(); run(); q.focus(); });
  var c=document.getElementById('dlclr');
  if(c) c.addEventListener('click', function(){ q.value=''; run(); q.focus(); });
})();
</script>`;
}

function dlTile(it) {
  const label = it.direct ? "下载 " + it.name : "打开 " + it.name + " 官网";
  const tgt = it.direct ? "" : ' target="_blank"';
  return `<li><a href="${esc(it.url)}" data-nav="x" data-n="${esc(it.name)}" aria-label="${esc(label)}" rel="noreferrer"${tgt}><span>${esc(it.name)}</span></a></li>`;
}

async function pageDownload(req, env, owner, uiOpt, dlOpt) {
  const user = await session(req, env, "sid");
  let auto = null;
  try { auto = await env.NAVKV.get(DL_AUTO_KEY, "json"); } catch (e) {}
  if (!auto) { try { auto = await dlRefresh(env); } catch (e) { auto = null; } }
  const { cats, items } = await dlLoad(env, owner || "admin");
  const tilesOf = (catId) => items.filter((x) => x.cat === catId && !Number(x.hidden)).map((x) => {
    const a = x.auto && auto ? auto[x.auto] : null;
    return { name: x.name, url: (a && a.url) ? a.url : x.url, direct: Number(x.direct) === 1 };
  });
  const catById = new Map(cats.map((c) => [Number(c.id), c]));
  const kidsOf = (pid) => cats.filter((c) => Number(c.parent || 0) === pid && !Number(c.hidden));
  const catSec = (c, level) => {
    const own = `<section class="cat${level ? " sub" : ""}" data-id="${c.id}" data-p="${Number(c.parent || 0)}">${level === 0 ? `<h2 data-nav="z">${esc(c.name)}</h2>` : `<h3 data-nav="z">${esc(c.name)}</h3>`}<ul class="list">${tilesOf(c.id).map(dlTile).join("")}</ul></section>`;
    if (level) return own;
    return own + kidsOf(Number(c.id)).map((k) => catSec(k, 1)).join("");
  };
  const roots = cats.filter((c) => !Number(c.hidden) && (!Number(c.parent || 0) || !catById.has(Number(c.parent))));
  const secs = roots.map((c) => catSec(c, 0)).join("");
  const body = `<h1 class="ptitle">下载各厂读屏</h1><p class="plead">我们不生产读屏软件，我们只是读屏软件的搬运工。</p>${secs}`;
  return new Response(html(body, { title: "下载各厂读屏", user, ui: uiOpt, dl: dlOpt }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
}

/* ---------- 个人页 ---------- */
async function pageMe(req, env) {
  const user = await session(req, env, "sid");
  if (!user) return redirect("/login");
  const u = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(user.id).first();
  if (!u) return redirect("/logout");
  const slug = u.slug || u.username;
  const priv = (await env.DB.prepare("SELECT id,name,url,cat,desc,sort FROM user_private WHERE user_id=? ORDER BY sort ASC,id").bind(u.id).all()).results || [];
  const uc = (await env.DB.prepare("SELECT cat,sort FROM user_cats WHERE user_id=? ORDER BY sort ASC").bind(u.id).all()).results || [];
  const gs = (await env.DB.prepare("SELECT name,sort FROM groups ORDER BY sort ASC").bind().all()).results || [];
  const cats = [];
  const seen = new Set();
  for (const r of uc) { if (!seen.has(r.cat)) { seen.add(r.cat); cats.push({ name: r.cat, sort: r.sort }); } }
  for (const r of priv) { if (!seen.has(r.cat)) { seen.add(r.cat); cats.push({ name: r.cat, sort: 0 }); } }
  const defCat = (uc.length && uc[0].cat) ? uc[0].cat : "我的站点";
  const allNames = [...new Set([...gs.map((g) => g.name), ...cats.map((c) => c.name), defCat, "我的站点"])];
  const opts = (sel) => allNames.map((n) => `<option value="${esc(n)}"${n === sel ? " selected" : ""}>${esc(n)}</option>`).join("");
  const body = `<section class="blk">
  <h2>我的站点</h2>
  <p class="hint">名称：${esc((await siteFor(env, u.id)).site_name)}</p>
  <p class="hint">地址：${esc(new URL(req.url).origin)}/${esc(slug)}</p>
  <p><a class="btn" href="/${encodeURIComponent(slug)}" target="_blank" rel="noopener" data-nav="x">进入我的专属站点</a></p>
  <p class="hint">想改站名、标识或显示模式，去“网站设置”和“用户设置”。</p>
</section>

  <div class="pghd"><h2>内容管理（${priv.length}）</h2><a class="btn" href="/me?add=1" data-nav="x">新增站点</a></div>
  ${req.url.indexOf("add=1") > -1 ? `<form class="card" method="post" action="/me/add">
    <h3>新增站点</h3>
    <label for="m_name">站名</label><input id="m_name" name="name" required maxlength="20">
    <label for="m_url">网址</label><input id="m_url" name="url" required maxlength="200">
    <label for="m_cat">分组</label><select id="m_cat" name="cat">${opts(defCat)}</select>
    <label for="m_desc">说明</label><input id="m_desc" name="desc" maxlength="100">
    <p><button type="submit">添加</button></p>
  </form>` : ""}
  ${priv.map((p) => `<form class="card" method="post" action="/me/edpriv">
    <input type="hidden" name="id" value="${p.id}">
    <label for="e${p.id}">站名</label><input id="e${p.id}" name="name" value="${esc(p.name)}" maxlength="20">
    <label for="u${p.id}">网址</label><input id="u${p.id}" name="url" value="${esc(p.url)}" maxlength="200">
    <label for="c${p.id}">分组</label><select id="c${p.id}" name="cat">${opts(p.cat)}</select>
    <label for="d${p.id}">说明</label><input id="d${p.id}" name="desc" value="${esc(p.desc || "")}" maxlength="100">
    <p><button type="submit">保存</button>
    <button class="ghost" type="submit" name="act" value="delpriv" aria-label="删除我的站点 ${esc(p.name)}">删除</button></p>
  </form>`).join("") || `<p class="hint">还没有自己的站点，点右上方“新增站点”。</p>`}

  <div class="pghd"><h2>分组管理（${cats.length}）</h2><a class="btn" href="/me?gadd=1" data-nav="x">新增分组</a></div>
  ${req.url.indexOf("gadd=1") > -1 ? `<form class="card" method="post" action="/me/newcat">
    <h3>新增分组</h3>
    <label for="g_name">分组名</label><input id="g_name" name="cat" required maxlength="20">
    <label for="g_sort">排序（数字越小越靠前，4、8、12，留空排最后）</label><input id="g_sort" name="sort" type="number">
    <p><button type="submit">添加</button></p>
  </form>` : ""}
  ${cats.map((c) => `<form class="card" method="post" action="/me/catedit">
    <input type="hidden" name="old" value="${esc(c.name)}">
    <label for="gn_${esc(c.name)}">分组名</label><input id="gn_${esc(c.name)}" name="cat" value="${esc(c.name)}" maxlength="20">
    <label for="gs_${esc(c.name)}">排序</label><input id="gs_${esc(c.name)}" name="sort" type="number" value="${c.sort}">
    <p><button type="submit">保存</button></p>
    <p class="hint">删除这个分组，选一种：</p>
    <p><button class="ghost" type="submit" name="act" value="delcat" aria-label="删除分组 ${esc(c.name)}，组内站点转入未分类">转未分类后删除</button>
    <button class="ghost" type="submit" name="act" value="delcatall" aria-label="删除分组 ${esc(c.name)} 及组内站点">连站点一起删除</button></p>
  </form>`).join("") || `<p class="hint">还没有分组，点右上方“新增分组”新建一个。</p>`}

  <div class="pghd"><h2>从公共库挑选站点</h2></div>
  <p><a class="btn" href="/me/pick" data-nav="x">打开公共库挑站</a></p>

  <div class="pghd"><h2>提交网站进公共库</h2></div>
  <form class="card" method="post" action="/me/submit">
    <label for="s_name">站名</label><input id="s_name" name="name" required maxlength="20">
    <label for="s_url">网址</label><input id="s_url" name="url" required maxlength="200">
    <label for="s_cat">分组（取自公共库）</label><select id="s_cat" name="cat">${gs.map((g) => `<option value="${esc(g.name)}">${esc(g.name)}</option>`).join("")}</select>
    <label for="s_desc">说明</label><input id="s_desc" name="desc" maxlength="100">
    <p><button type="submit">提交审核</button></p>
  </form>`;
  return new Response(html(body, { title: "个人中心", user, ui: await uiOf(env, u.id), showDl: false, showSet: true }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
}

async function meEditPriv(req, env) {
  const user = await session(req, env, "sid");
  if (!user) return redirect("/login");
  const f = await req.formData();
  const id = Number(f.get("id") || 0);
  if (String(f.get("act") || "") === "delpriv") {
    await env.DB.prepare("DELETE FROM user_private WHERE id=? AND user_id=?").bind(id, user.id).run();
    return redirect("/me");
  }
  const nm = String(f.get("name") || "").trim().slice(0, 20);
  const ur = String(f.get("url") || "").trim().slice(0, 200);
  if (!nm || !ur) return redirect("/me");
  await env.DB.prepare("UPDATE user_private SET name=?,url=?,cat=?,desc=? WHERE id=? AND user_id=?")
    .bind(nm, ur, String(f.get("cat") || "未分类"), String(f.get("desc") || "").slice(0, 100), id, user.id).run();
  return redirect("/me");
}

async function meNewCat(req, env) {
  const user = await session(req, env, "sid");
  if (!user) return redirect("/login");
  const f = await req.formData();
  const nm = String(f.get("cat") || "").trim().slice(0, 20);
  let so = Number(f.get("sort") || 0);
  if (nm && !so) {
    const r = await env.DB.prepare("SELECT MAX(sort) m FROM user_cats WHERE user_id=?").bind(user.id).first();
    so = (r && r.m != null ? Number(r.m) : 0) + 4;
  }
  if (nm) await env.DB.prepare("INSERT INTO user_cats(user_id,cat,sort) VALUES(?,?,?)").bind(user.id, nm, so).run();
  return redirect("/me");
}

async function meCatEdit(req, env) {
  const user = await session(req, env, "sid");
  if (!user) return redirect("/login");
  const f = await req.formData();
  const o = String(f.get("old") || "").trim();
  const a = String(f.get("act") || "");
  if (a === "delcatall") {
    await env.DB.prepare("DELETE FROM user_private WHERE user_id=? AND cat=?").bind(user.id, o).run();
    await env.DB.prepare("DELETE FROM user_cats WHERE user_id=? AND cat=?").bind(user.id, o).run();
    return redirect("/me");
  }
  if (a === "delcat") {
    await env.DB.prepare("UPDATE user_private SET cat='未分类' WHERE user_id=? AND cat=?").bind(user.id, o).run();
    await env.DB.prepare("DELETE FROM user_cats WHERE user_id=? AND cat=?").bind(user.id, o).run();
    return redirect("/me");
  }
  const nm = String(f.get("cat") || "").trim().slice(0, 20);
  const so = Number(f.get("sort") || 0);
  if (o && nm) {
    await env.DB.prepare("UPDATE user_cats SET cat=?,sort=? WHERE user_id=? AND cat=?").bind(nm, so, user.id, o).run();
    await env.DB.prepare("UPDATE user_private SET cat=? WHERE user_id=? AND cat=?").bind(nm, user.id, o).run();
  }
  return redirect("/me");
}

async function meSubmit(req, env) {
  const user = await session(req, env, "sid");
  if (!user) return redirect("/login");
  const f = await req.formData();
  const nm = String(f.get("name") || "").trim().slice(0, 20);
  const ur = String(f.get("url") || "").trim().slice(0, 200);
  const ca = String(f.get("cat") || "未分类");
  const de = String(f.get("desc") || "").slice(0, 100);
  if (!nm || !/^https?:\/\//i.test(ur)) return redirect("/me");
  const dup = await env.DB.prepare("SELECT id FROM sites WHERE url=?").bind(ur).first();
  if (dup) return redirect("/me");
  await env.DB.prepare("INSERT INTO moderation(name,url,cat,desc,status,created_at) VALUES(?,?,?,?,?,?)").bind(nm, ur, ca, de, "pending", new Date().toISOString()).run();
  return redirect("/me");
}

async function mePick(req, env) {
  const user = await session(req, env, "sid");
  if (!user) return redirect("/login");
  const sites = await allSites(env);
  const priv = (await env.DB.prepare("SELECT url FROM user_private WHERE user_id=?").bind(user.id).all()).results || [];
  const have = new Set(priv.map((x) => x.url));
  const body = `<h2>公共库挑站</h2>
  <p class="hint">点“加入我的”会复制一条到你自己的站点里，原站不受影响。</p>
  ${sites.map((s) => `<form class="card" method="post" action="/me/pickadd">
    <input type="hidden" name="name" value="${esc(s.name)}"><input type="hidden" name="url" value="${esc(s.url)}"><input type="hidden" name="cat" value="${esc(s.cat)}"><input type="hidden" name="desc" value="${esc(s.desc || "")}">
    <p><strong>${esc(s.name)}</strong>　<span class="hint">${esc(s.cat)}</span></p>
    ${have.has(s.url) ? `<p class="hint">已经在你的站点里了</p>` : `<p><button type="submit" aria-label="把 ${esc(s.name)} 加入我的站点">加入我的</button></p>`}
  </form>`).join("")}
  <p><a class="btn" href="/me" data-nav="x">回我的页面</a></p>`;
  return new Response(html(body, { title: "挑站", user }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
}

async function mePickAdd(req, env) {
  const user = await session(req, env, "sid");
  if (!user) return redirect("/login");
  const f = await req.formData();
  const ur = String(f.get("url") || "");
  if (ur) {
    const dup = await env.DB.prepare("SELECT id FROM user_private WHERE user_id=? AND url=?").bind(user.id, ur).first();
    if (!dup) {
      await env.DB.prepare("INSERT INTO user_private(user_id,name,url,cat,desc,sort) VALUES(?,?,?,?,?,0)")
        .bind(user.id, String(f.get("name") || "").slice(0, 20), ur.slice(0, 200), String(f.get("cat") || "未分类"), String(f.get("desc") || "").slice(0, 100)).run();
    }
  }
  return redirect("/me/pick");
}

async function meAdd(req, env) {
  const user = await session(req, env, "sid");
  if (!user) return redirect("/login");
  const f = await req.formData();
  const name = String(f.get("name") || "").trim();
  const link = String(f.get("url") || "").trim();
  const cat = String(f.get("cat") || "我的站点").trim();
  const desc = String(f.get("desc") || "").trim();
  if (!name || !link) return redirect("/me");
  if (!/^https?:\/\//i.test(link)) return redirect("/me");
  const dup = await env.DB.prepare("SELECT id FROM user_private WHERE user_id=? AND url=?").bind(user.id, link).first();
  if (dup) return redirect("/me");
  const cn = cat.slice(0, 20);
  const hasCat = await env.DB.prepare("SELECT cat FROM user_cats WHERE user_id=? AND cat=?").bind(user.id, cn).first();
  if (!hasCat) {
    const mc = await env.DB.prepare("SELECT MAX(sort) m FROM user_cats WHERE user_id=?").bind(user.id).first();
    await env.DB.prepare("INSERT INTO user_cats(user_id,cat,sort) VALUES(?,?,?)").bind(user.id, cn, (mc && mc.m != null ? Number(mc.m) : 0) + 4).run();
  }
  const ms = await env.DB.prepare("SELECT MAX(sort) m FROM user_private WHERE user_id=? AND cat=?").bind(user.id, cn).first();
  const so = (ms && ms.m != null ? Number(ms.m) : 0) + 4;
  await env.DB.prepare("INSERT INTO user_private(user_id,name,url,cat,desc,sort) VALUES(?,?,?,?,?,?)")
    .bind(user.id, name.slice(0, 20), link.slice(0, 200), cn, desc.slice(0, 100), so).run();
  return redirect("/me");
}



async function meHide(req, env) {
  const user = await session(req, env, "sid");
  if (!user) return json({ ok: false, msg: "请先登录" }, 401);
  const f = await req.formData();
  const id = Number(f.get("id") || 0);
  await env.DB.prepare("INSERT OR IGNORE INTO user_hidden(user_id,site_id) VALUES(?,?)").bind(user.id, id).run();
  return json({ ok: true, msg: "已从你的页面藏起来了" });
}

async function meDelPriv(req, env) {
  const user = await session(req, env, "sid");
  if (!user) return json({ ok: false, msg: "请先登录" }, 401);
  const f = await req.formData();
  const id = Number(f.get("id") || 0);
  await env.DB.prepare("DELETE FROM user_private WHERE id=? AND user_id=?").bind(id, user.id).run();
  return json({ ok: true, msg: "私有站已删除" });
}


/* ---------- 分享页 ---------- */
function notFound() {
  return new Response(html(`<h2>这个站点已失效或尚未上线</h2>
  <p class="hint">地址可能打错了，或者这个人的专属站点还没开通。</p>
  <p><a class="btn" href="/" data-nav="x">回首页</a>
  <a class="btn ghost" href="/" target="_blank" rel="noopener" data-nav="x">新窗口打开首页</a></p>`, { title: "页面不存在" }), { status: 404, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
}

const RESERVED_SLUG = new Set(["admin", "me", "login", "register", "logout", "settings", "mysite", "find", "s", "u", "a", "api", "home", "mod", "favicon", "robots", "search", "download"]);
const SITE_ORIGIN = "https://long888.de5.net";

function csvCell(v) {
  const t = String(v == null ? "" : v);
  return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
}

function parseCsv(text) {
  const rows = [];
  let i = 0, cur = "", row = [], q = false;
  const t = String(text || "").replace(/\r/g, "").replace(/^\uFEFF/, "");
  while (i < t.length) {
    const c = t[i];
    if (q) {
      if (c === '"' && t[i + 1] === '"') { cur += '"'; i += 2; continue; }
      if (c === '"') { q = false; i++; continue; }
      cur += c; i++; continue;
    }
    if (c === '"') { q = true; i++; continue; }
    if (c === ",") { row.push(cur); cur = ""; i++; continue; }
    if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; i++; continue; }
    cur += c; i++;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((x) => String(x).trim()));
}

/* ---------- 用户的网站设置 ---------- */
const MY_KEYS = ["site_name", "site_icon", "mail_url", "wechat_url", "qq_num", "douyin_url", "douyin_text", "github_url", "contact_line", "quotes", "copyright", "footer_html"];

async function userSettings(env, uid) {
  try {
    const rows = (await env.DB.prepare("SELECT k,v FROM user_settings WHERE user_id=?").bind(uid).all()).results || [];
    const o = {};
    for (const r of rows) if (r && r.k && r.v) o[r.k] = r.v;
    return o;
  } catch (e) { return {}; }
}

async function siteFor(env, uid) {
  const us = await userSettings(env, uid);
  const base = { ...SITE };
  for (const k of MY_KEYS) if (us[k]) base[k] = us[k];
  if (!us.site_name) base.site_name = "我的导航";
  return base;
}

function pageMySite_KEEP() {}

function mySiteForm(u, msg = "", S = SITE, origin = "") {
  const us = u.__us || {};
  const cur = u.slug || u.username;
  const link = (origin || SITE_ORIGIN) + "/" + encodeURIComponent(cur);
  const ph = (k, extra) => esc(String(S[k] == null ? "" : S[k]).slice(0, 60) || (extra || ""));
  const val = (k) => esc(us[k] || "");
  return `${msg ? `<div class="msg err">${esc(msg)}</div>` : ""}
  <h2>网站设置</h2>
  ${tabsBar("basic", isAdmUser(u))}
  <p class="hint">这里的设置只影响你自己的专属站点，改完立即生效。全部留空就跟随全站设置。</p>
  <p class="hint">专属链接：<a href="${esc(link)}" target="_blank" rel="noopener">${esc(link)}</a></p>
  <form class="card" method="post" action="/mysite">
    <input type="hidden" name="act" value="savesite">
    <h3>基本信息</h3>
    <label for="y_slug">专属链接标识（改完旧链接立即失效）</label>
    <input id="y_slug" name="slug" value="${esc(cur)}" required>
    <label for="y_name">网站名（留空显示“我的导航”）</label>
    <input id="y_name" name="site_name" value="${val("site_name")}" maxlength="20" placeholder="${ph("site_name", "我的导航")}">
    <label for="y_icon">网站图标（图片网址，留空用全站的）</label>
    <input id="y_icon" name="site_icon" value="${val("site_icon")}" maxlength="200" placeholder="${ph("site_icon", "留空用全站的图标")}">

    <h3>页脚图标链接</h3>
    <label for="y_mail">页脚邮箱（显示在页脚，留空用全站的）</label>
    <input id="y_mail" name="mail_url" value="${val("mail_url")}" maxlength="100" placeholder="${ph("mail_url", "留空用全站的邮箱")}">
    <label for="y_wx">微信二维码图片地址（留空用全站的）</label>
    <input id="y_wx" name="wechat_url" value="${val("wechat_url")}" maxlength="200" placeholder="${ph("wechat_url", "留空用全站的微信")}">
    <label for="y_qq">QQ 号（留空用全站的）</label>
    <input id="y_qq" name="qq_num" value="${val("qq_num")}" maxlength="12" placeholder="${ph("qq_num", "留空用全站的 QQ")}">
    <label for="y_dy">抖音链接（留空用全站的）</label>
    <input id="y_dy" name="douyin_url" value="${val("douyin_url")}" maxlength="200" placeholder="${ph("douyin_url", "留空用全站的抖音")}">
    <label for="y_dyt">抖音图标读出的名字</label>
    <input id="y_dyt" name="douyin_text" value="${val("douyin_text")}" maxlength="20" placeholder="${ph("douyin_text", "留空用全站的")}">
    <label for="y_gh">GitHub 链接（留空用全站的）</label>
    <input id="y_gh" name="github_url" value="${val("github_url")}" maxlength="200" placeholder="${ph("github_url", "留空用全站的 GitHub")}">

    <h3>页脚文字</h3>
    <label for="y_contact">联系方式（会公开显示）</label>
    <input id="y_contact" name="contact_line" value="${val("contact_line")}" maxlength="60" placeholder="${ph("contact_line", "留空用全站的")}">
    <label for="y_quotes">随机诗句（每行一句，最多 30 句、每句 30 字以内；留空用内置 24 句）</label>
    <textarea id="y_quotes" name="quotes" rows="4" maxlength="900" placeholder="${esc(String(S.quotes || "").split("\n")[0] || "留空用内置的 24 句")}">${val("quotes")}</textarea>
    <label for="y_cr">版权信息（{year} 会自动变成当前年份）</label>
    <input id="y_cr" name="copyright" value="${val("copyright")}" maxlength="100" placeholder="${ph("copyright", "留空用全站的")}">
    <label for="y_footer">附加页脚（文字；网址会自动变成链接，留空用全站的）</label>
    <textarea id="y_footer" name="footer_html" rows="3" maxlength="500" placeholder="${ph("footer_html", "留空用全站的")}">${val("footer_html")}</textarea>

    <p><button type="submit">保存网站设置</button></p>
  </form>
  <p class="hint">想恢复成跟随全站：把对应输入框清空再保存即可。</p>`;
}

function badUrl(v) { return !!v && !/^(https?:\/\/)/i.test(v); }

async function pageMySite(req, env) {
  const user = await session(req, env, "sid");
  if (!user) return redirect("/login");
  const og = new URL(req.url).origin;
  const u0 = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(user.id).first();
  if (!u0) return redirect("/logout");
  const okPage = (b, st = 200) => new Response(html(b, { title: "网站设置", user, noSetLink: true }), { status: st, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
  const tab = String(new URL(req.url).searchParams.get("tab") || "");
  if (req.method === "GET") {
    if (tab === "appearance") return await pageAppearance(req, env, u0, user);
    if (tab === "other") return await pageOther(req, env, u0, user);
    if (tab === "pages") {
      const auid = await adminUidOf(env);
      const owner = auid && u0.id === auid ? "admin" : "u" + u0.id;
      const body = tabsBar("pages", isAdmUser(u0)) + await dlPagesAdmin(env, owner, u0.id, { action: "/mysite?tab=pages", pgId: Number(new URL(req.url).searchParams.get("pg") || 0) });
      return okPage(body);
    }
    u0.__us = await userSettings(env, u0.id);
    return okPage(mySiteForm(u0, "", SITE, og));
  }
  const f = await req.formData();
  const act0 = String(f.get("act") || "");
  if (act0 === "savesui") return await pageAppearance(req, env, u0, user, f);
  if (/^(pgadd|pgupd|pgdel|dlcat_|dlitem_)/.test(act0)) {
    const auid2 = await adminUidOf(env);
    const owner2 = auid2 && u0.id === auid2 ? "admin" : "u" + u0.id;
    const back = "/mysite?tab=pages&pg=" + String(f.get("page") || "");
    return redirect(await dlPageAct(env, owner2, u0.id, f, back));
  }
  if (act0 !== "savesite") return okPage(mySiteForm(u0, "操作无效。", SITE, og), 400);

  const fail = async (m) => { u0.__us = await userSettings(env, u0.id); return okPage(mySiteForm(u0, m, SITE, og), 400); };

  const sl = String(f.get("slug") || "").trim();
  if (!/^[A-Za-z0-9\u4e00-\u9fa5_-]{2,20}$/.test(sl)) return await fail("标识只能用 2 到 20 个字母、数字、汉字、下划线或短横线。");
  if (RESERVED_SLUG.has(sl.toLowerCase())) return await fail("这个标识是系统保留字，换一个。");
  const dup = await env.DB.prepare("SELECT id FROM users WHERE (slug=? OR username=?) AND id<>?").bind(sl, sl, u0.id).first();
  if (dup) return await fail("这个标识已经有人用了，换一个。");

  const g = (k) => String(f.get(k) == null ? "" : f.get(k)).trim();
  const sn = g("site_name"), icon = g("site_icon"), mail = g("mail_url"), wx = g("wechat_url");
  const qq = g("qq_num"), dy = g("douyin_url"), dyt = g("douyin_text"), gh = g("github_url");
  const ct = g("contact_line"), qs = g("quotes"), cr = g("copyright"), ft = g("footer_html");

  if (sn && sn.length > 20) return await fail("网站名最多 20 个字。");
  if (mail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return await fail("页脚邮箱格式不对。");
  if (qq && !/^[0-9]{5,12}$/.test(qq)) return await fail("QQ 号只能是 5 到 12 位数字。");
  for (const [v, nm] of [[icon, "网站图标"], [wx, "微信二维码"], [dy, "抖音链接"], [gh, "GitHub"]]) {
    if (badUrl(v)) return await fail(nm + "只能填 http 或 https 开头的网址。");
  }
  if (ct.length > 60) return await fail("联系方式最多 60 个字。");
  if (cr.length > 100) return await fail("版权信息最多 100 个字。");
  if (ft.length > 500) return await fail("附加页脚最多 500 个字。");
  if (qs) {
    const lines = qs.split("\n").map((x) => x.trim()).filter(Boolean);
    if (lines.length > 30) return await fail("诗句最多 30 句。");
    for (const ln of lines) if (ln.length > 30) return await fail("每句诗最多 30 个字，这句太长：" + ln.slice(0, 10) + "…");
    if (qs.length > 900) return await fail("诗句总长度不能超过 900 字。");
  }

  await env.DB.prepare("UPDATE users SET slug=? WHERE id=?").bind(sl, u0.id).run();
  const vals = { site_name: sn, site_icon: icon, mail_url: mail, wechat_url: wx, qq_num: qq, douyin_url: dy, douyin_text: dyt, github_url: gh, contact_line: ct, quotes: qs, copyright: cr, footer_html: ft };
  for (const k of MY_KEYS) {
    const v = String(vals[k] || "");
    if (v) await env.DB.prepare("INSERT INTO user_settings(user_id,k,v) VALUES(?,?,?) ON CONFLICT(user_id,k) DO UPDATE SET v=excluded.v").bind(u0.id, k, v).run();
    else await env.DB.prepare("DELETE FROM user_settings WHERE user_id=? AND k=?").bind(u0.id, k).run();
  }
  const u2 = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(u0.id).first();
  u2.__us = await userSettings(env, u0.id);
  return okPage(mySiteForm(u2, "", SITE, og).replace("<h2>网站设置</h2>", `<h2>网站设置</h2><div class="msg ok">网站设置已保存，前台立即生效。</div>`));
}

/* ---------- 后台：三标签 ---------- */
const isAdmUser = (u) => !!(u && u.username === "jilong1991");

function topTabs(active, showAdmin) {
  const items = [["user", "/settings", "用户设置"], ["site", "/mysite", "网站设置"]];
  if (showAdmin) items.push(["admin", "/admin", "后台管理"]);
  return '<div class="tabs">' + items.map((it) => '<a href="' + it[1] + '" data-nav="z"' + (active === it[0] ? ' aria-current="page"' : "") + ">" + it[2] + "</a>").join("") + "</div>";
}

function tabsBar(active, showAdmin) {
  const items = [["basic", "/mysite", "基本设置"], ["appearance", "/mysite?tab=appearance", "外观设置"], ["other", "/mysite?tab=other", "其他设置"], ["pages", "/mysite?tab=pages", "页面管理"]];
  return topTabs("site", showAdmin) + '<div class="tabs">' + items.map((it) => '<a href="' + it[1] + '" data-nav="z"' + (active === it[0] ? ' aria-current="page"' : "") + ">" + it[2] + "</a>").join("") + "</div>";
}

const UI_PRESET = { green: ["#7fd1a8", "#ffd166"], mono: ["#ffffff", "#ffffff"], sky: ["#8fcaff", "#ffd666"] };

function pageAppearanceForm(u0, msg, opt = {}) {
  const us = u0.__us || {};
  const t = us.ui_title_c || "", b = us.ui_btn_c || "";
  let preset = "custom";
  for (const k of Object.keys(UI_PRESET)) {
    if (UI_PRESET[k][0].toLowerCase() === String(t).toLowerCase() && UI_PRESET[k][1].toLowerCase() === String(b).toLowerCase()) preset = k;
  }
  const tv = HEX_OK(t) ? t : "#7fd1a8", bv = HEX_OK(b) ? b : "#ffd166";
  const optSel = (nm, label, pairs, v) => '<label for="ap_' + nm + '">' + label + '</label><select id="ap_' + nm + '" name="' + nm + '">' +
    pairs.map((p) => '<option value="' + p[0] + '"' + (String(v) === String(p[0]) ? " selected" : "") + ">" + p[1] + "</option>").join("") + "</select>";
  const radio = (v, txt) => '<label><input type="radio" name="preset" value="' + v + '"' + (preset === v ? " checked" : "") + "> " + txt + "</label>";
  return `${msg ? `<div class="msg ok">${esc(msg)}</div>` : ""}
  <h2>${opt.admin ? "外观设置（公共站点）" : "网站设置"}</h2>
  ${opt.tabs || tabsBar("appearance", isAdmUser(u0))}
  <p class="hint">${opt.admin ? "这里是整站的配色和字号，所有访客和子站默认都用它，改完立即生效。" : "这里的设置只影响你自己的专属站点，改完立即生效。"}</p>
  <form class="card" method="post" action="${opt.action || "/mysite?tab=appearance"}">
    <input type="hidden" name="act" value="savesui">
    <h3>配色</h3>
    <p class="hint">先挑一个预设，或者在下面自己选颜色，取色器点一下就能取，也可以直接填色号。</p>
    <div class="presets">${radio("green", "绿配黄（默认）")}${radio("mono", "黑白")}${radio("sky", "天蓝配暖黄")}${radio("custom", "自定义")}</div>
    <label for="ap_title">栏目标题颜色（十六进制色号）</label>
    <div class="colrow"><input type="color" id="ap_title_c" value="${tv}" aria-label="用取色器选栏目标题颜色"><input id="ap_title" name="title_c" value="${esc(t)}" maxlength="7" placeholder="例如 #7fd1a8"></div>
    <label for="ap_btn">按钮和格子的强调颜色（十六进制色号）</label>
    <div class="colrow"><input type="color" id="ap_btn_c" value="${bv}" aria-label="用取色器选按钮颜色"><input id="ap_btn" name="btn_c" value="${esc(b)}" maxlength="7" placeholder="例如 #ffd166"></div>
    <p class="hint">色号留空就跟随全站的颜色。</p>
    <h3>字号和格子</h3>
    ${optSel("font", "正文字号", [["", "默认 18 号"], ["16", "16 号（小）"], ["18", "18 号"], ["20", "20 号（大）"], ["22", "22 号（特大）"]], us.ui_font || "")}
    ${optSel("cm", "手机上一行显示几个格子", [["", "默认 4 个"], ["3", "3 个"], ["4", "4 个"], ["5", "5 个"]], us.ui_cm || "")}
    ${optSel("cd", "电脑上一行显示几个格子", [["", "默认 5 个"], ["4", "4 个"], ["5", "5 个"], ["6", "6 个"]], us.ui_cd || "")}
    ${optSel("w", "电脑上页面最大宽度", [["", "默认 1340"], ["900", "900（窄）"], ["1340", "1340（标准）"], ["1640", "1640（宽）"]], us.ui_w || "")}
    <h3>分组标题</h3>
    ${optSel("h2a", "分组标题对齐", [["left", "靠左（默认）"], ["center", "居中"], ["right", "靠右"]], us.ui_h2a || "left")}
    <h3>导航内容</h3>
    <label for="ap_iszm">导航内容文字大小 · 手机（12 到 20，留空默认 14）</label>
    <input id="ap_iszm" name="iszm" type="number" inputmode="numeric" min="12" max="20" value="${esc(us.ui_iszm || "")}" placeholder="默认 14">
    <label for="ap_iszd">导航内容文字大小 · 电脑（12 到 20，留空默认 17）</label>
    <input id="ap_iszd" name="iszd" type="number" inputmode="numeric" min="12" max="20" value="${esc(us.ui_iszd || "")}" placeholder="默认 17">
    <h3>背景图</h3>
    <label for="ap_bgh">横版背景图网址 · 电脑和平板用（留空不铺背景）</label>
    <input id="ap_bgh" name="bgh" type="url" inputmode="url" maxlength="300" value="${esc(us.ui_bgh || "")}" placeholder="https://example.com/bg-wide.jpg">
    <label for="ap_bgv">竖版背景图网址 · 手机用（留空则手机也用横版图）</label>
    <input id="ap_bgv" name="bgv" type="url" inputmode="url" maxlength="300" value="${esc(us.ui_bgv || "")}" placeholder="https://example.com/bg-tall.jpg">
    <label for="ap_bghl">亮色主题横版背景图网址 · 切到亮色时用（留空则亮色模式不铺背景）</label>
    <input id="ap_bghl" name="bghl" type="url" inputmode="url" maxlength="300" value="${esc(us.ui_bghl || "")}" placeholder="https://example.com/bg-light-wide.jpg">
    <label for="ap_bgvl">亮色主题竖版背景图网址 · 亮色时手机用（留空则手机用亮色横版图）</label>
    <input id="ap_bgvl" name="bgvl" type="url" inputmode="url" maxlength="300" value="${esc(us.ui_bgvl || "")}" placeholder="https://example.com/bg-light-tall.jpg">
    <label class="cchk"><input type="checkbox" name="bgon" value="1"${us.ui_bgon === "1" ? " checked" : ""}> 开启半透明遮罩，保证背景图上的文字看得清</label>
    <label for="ap_bgop">遮罩深度 · 0 到 100（留空默认 40，数字越大背景越淡）</label>
    <input id="ap_bgop" name="bgop" type="number" inputmode="numeric" min="0" max="100" value="${esc(us.ui_bgop || "")}" placeholder="默认 40">
    <label for="ap_carda">卡片透明度 · 0 到 100（100 完全不透明，0 全透明，留空默认 100）</label>
    <input id="ap_carda" name="carda" type="number" inputmode="numeric" min="0" max="100" value="${esc(us.ui_carda || "")}" placeholder="默认 100">
    <p><button type="submit">保存外观设置</button></p>
  </form>
  <form class="card" method="post" action="${opt.action || "/mysite?tab=appearance"}" onsubmit="return confirm('确定把外观恢复成全站默认吗？')">
    <input type="hidden" name="act" value="savesui">
    <input type="hidden" name="reset" value="1">
    <p><button type="submit" class="dang">恢复默认外观</button></p>
  </form>
  <script>
  (function(){
    function bind(cid, tid){
      var c=document.getElementById(cid), t=document.getElementById(tid);
      if(!c||!t) return;
      t.addEventListener('input', function(){ var v=t.value.trim(); if(/^#[0-9a-fA-F]{6}$/.test(v)) c.value=v; });
      c.addEventListener('input', function(){ t.value=c.value; });
      c.addEventListener('change', function(){ t.value=c.value; });
    }
    bind('ap_title_c','ap_title'); bind('ap_btn_c','ap_btn');
    var P={green:['#7fd1a8','#ffd166'],mono:['#ffffff','#ffffff'],sky:['#8fcaff','#ffd666']};
    var rs=[].slice.call(document.querySelectorAll('input[name=preset]'));
    rs.forEach(function(r){ r.addEventListener('change', function(){
      if(!P[r.value]) return;
      document.getElementById('ap_title_c').value=P[r.value][0];
      document.getElementById('ap_title').value=P[r.value][0];
      document.getElementById('ap_btn_c').value=P[r.value][1];
      document.getElementById('ap_btn').value=P[r.value][1];
    }); });
  })();
  </script>`;
}

async function pageAppearance(req, env, u0, user, form, opt = {}) {
  const aui = await uiOf(env, u0.id);
  const ok = (b, st = 200) => new Response(html(b, { title: "外观设置", user, ui: aui, noSetLink: true }), { status: st, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
  const load = async () => { u0.__us = await userSettings(env, u0.id); return u0; };
  const f = form || (req.method === "GET" ? null : await req.formData());
  if (!f) { await load(); return ok(pageAppearanceForm(u0, "", opt)); }
  const g = (k) => String(f.get(k) == null ? "" : f.get(k)).trim();
  if (String(f.get("act") || "") !== "savesui") { await load(); return ok(pageAppearanceForm(u0, "", opt), 400); }
  const UIK = ["ui_title_c", "ui_btn_c", "ui_font", "ui_cm", "ui_cd", "ui_w", "ui_h2a", "ui_iszm", "ui_iszd", "ui_bgh", "ui_bgv", "ui_bghl", "ui_bgvl", "ui_bgon", "ui_bgop", "ui_carda"];
  const setK = async (k, v) => {
    if (v) await env.DB.prepare("INSERT INTO user_settings(user_id,k,v) VALUES(?,?,?) ON CONFLICT(user_id,k) DO UPDATE SET v=excluded.v").bind(u0.id, k, v).run();
    else await env.DB.prepare("DELETE FROM user_settings WHERE user_id=? AND k=?").bind(u0.id, k).run();
  };
  if (g("reset") === "1") {
    for (const k of UIK) await setK(k, "");
    await load();
    return ok(pageAppearanceForm(u0, "外观已恢复默认。", opt));
  }
  let tc = HEX_OK(g("title_c")) ? g("title_c") : "", bc = HEX_OK(g("btn_c")) ? g("btn_c") : "";
  const preset = g("preset");
  if (UI_PRESET[preset]) { tc = UI_PRESET[preset][0]; bc = UI_PRESET[preset][1]; }
  const font = [16, 18, 20, 22].includes(Number(g("font"))) ? String(Number(g("font"))) : "";
  const cm = [3, 4, 5].includes(Number(g("cm"))) ? String(Number(g("cm"))) : "";
  const cd = [4, 5, 6].includes(Number(g("cd"))) ? String(Number(g("cd"))) : "";
  const w = [900, 1340, 1640].includes(Number(g("w"))) ? String(Number(g("w"))) : "";
  const h2a = ["left", "center", "right"].includes(g("h2a")) ? g("h2a") : "";
  const iszmn = Number(g("iszm"));
  const iszm = (Number.isFinite(iszmn) && iszmn >= 12 && iszmn <= 20) ? String(Math.round(iszmn)) : "";
  const iszdn = Number(g("iszd"));
  const iszd = (Number.isFinite(iszdn) && iszdn >= 12 && iszdn <= 20) ? String(Math.round(iszdn)) : "";
  await setK("ui_title_c", tc); await setK("ui_btn_c", bc);
  await setK("ui_font", font); await setK("ui_cm", cm); await setK("ui_cd", cd); await setK("ui_w", w);
  const bgh = URL_OK(g("bgh")) ? g("bgh").slice(0, 300) : "";
  const bgv = URL_OK(g("bgv")) ? g("bgv").slice(0, 300) : "";
  const bgon = g("bgon") === "1" ? "1" : "";
  const bgopn = Number(g("bgop"));
  const bgop = (Number.isFinite(bgopn) && bgopn >= 0 && bgopn <= 100) ? String(Math.round(bgopn)) : "";
  await setK("ui_h2a", h2a); await setK("ui_iszm", iszm); await setK("ui_iszd", iszd);
  const bghl = URL_OK(g("bghl")) ? g("bghl").slice(0, 300) : "";
  const bgvl = URL_OK(g("bgvl")) ? g("bgvl").slice(0, 300) : "";
  await setK("ui_bgh", bgh); await setK("ui_bgv", bgv); await setK("ui_bghl", bghl); await setK("ui_bgvl", bgvl);
  await setK("ui_bgon", bgon); await setK("ui_bgop", bgop);
  const cardan = Number(g("carda"));
  const carda = (Number.isFinite(cardan) && cardan >= 0 && cardan <= 100) ? String(Math.round(cardan)) : "";
  await setK("ui_carda", carda);
  await load();
  return ok(pageAppearanceForm(u0, "外观设置已保存，前台立即生效。", opt));
}

function pageOtherForm(showAdmin) {
  return `<h2>网站设置</h2>
  ${tabsBar("other", showAdmin)}
  <div class="card">
    <h3>页面管理</h3>
    <p class="hint">页头那几个入口页（下载、软件等），名字、读屏怎么念、分组和内容，都在页面管理里改。</p>
    <p><a class="btn" href="/mysite?tab=pages" data-nav="x" aria-label="打开页面管理">去页面管理</a></p>
  </div>`;
}

/* ---------- 页面管理（公共 / 个人通用） ---------- */
async function syncDlSetting(env, uid, nm, lb, hd) {
  if (!uid) return;
  const setK = async (k, v) => {
    if (v) await env.DB.prepare("INSERT INTO user_settings(user_id,k,v) VALUES(?,?,?) ON CONFLICT(user_id,k) DO UPDATE SET v=excluded.v").bind(uid, k, v).run();
    else await env.DB.prepare("DELETE FROM user_settings WHERE user_id=? AND k=?").bind(uid, k).run();
  };
  await setK("dl_name", nm);
  await setK("dl_label", lb);
  await setK("dl_hidden", hd ? "1" : "");
}

async function dlPageAct(env, owner, uid, form, back) {
  const act = String(form.get("act") || "");
  const g = (k) => String(form.get(k) == null ? "" : form.get(k)).trim();
  const num = (k) => { const n = Number(g(k)); return Number.isFinite(n) ? Math.round(n) : 0; };
  await dlEnsure(env);
  const pages = await dlPagesOf(env, owner, uid);
  const firstId = pages[0] ? Number(pages[0].id) : 0;
  if (act === "pgadd") {
    if (pages.length >= PAGE_MAX) return back;
    const nm = g("name").slice(0, 6) || "新页面";
    const lb = g("label").slice(0, 30) || (nm + "入口");
    let sl = slugClean(g("slug"));
    if (!sl) sl = autoSlug(pages);
    if (await env.DB.prepare("SELECT id FROM dl_pages WHERE owner=? AND slug=?").bind(owner, sl).first()) sl = autoSlug(pages);
    const so = num("sort") || (10 + pages.length);
    await env.DB.prepare("INSERT INTO dl_pages(owner,name,label,slug,sort,hidden) VALUES(?,?,?,?,?,?)").bind(owner, nm, lb, sl, so, g("hidden") === "1" ? 1 : 0).run();
  } else if (act === "pgupd") {
    const id = num("id"), nm = g("name").slice(0, 6), lb = g("label").slice(0, 30);
    if (id && nm) {
      let sl = slugClean(g("slug"));
      const cur = pages.find((p) => Number(p.id) === id);
      if (!sl) sl = (cur && cur.slug) || "page";
      const dup = await env.DB.prepare("SELECT id FROM dl_pages WHERE owner=? AND slug=? AND id<>?").bind(owner, sl, id).first();
      if (!dup) {
        await env.DB.prepare("UPDATE dl_pages SET name=?,label=?,slug=?,sort=?,hidden=? WHERE id=? AND owner=?").bind(nm, lb, sl, num("sort"), g("hidden") === "1" ? 1 : 0, id, owner).run();
        if (id === firstId) await syncDlSetting(env, uid, nm, lb, g("hidden") === "1");
      }
    }
  } else if (act === "pgdel") {
    const id = num("id");
    const cnt = Number(((await env.DB.prepare("SELECT count(*) c FROM dl_pages WHERE owner=?").bind(owner).first()) || {}).c || 0);
    if (id && cnt > 1) {
      await env.DB.prepare("DELETE FROM dl_items WHERE owner=? AND page=?").bind(owner, id).run();
      await env.DB.prepare("DELETE FROM dl_cats WHERE owner=? AND page=?").bind(owner, id).run();
      await env.DB.prepare("DELETE FROM dl_pages WHERE id=? AND owner=?").bind(id, owner).run();
    }
  } else if (act === "dlcat_add") {
    const nm = g("name").slice(0, 20), pg = num("page") || firstId, pa = num("parent");
    if (nm && pg) await env.DB.prepare("INSERT INTO dl_cats(owner,name,sort,hidden,page,parent) VALUES(?,?,?,0,?,?)").bind(owner, nm, num("sort"), pg, pa).run();
  } else if (act === "dlcat_upd") {
    const nm = g("name").slice(0, 20), pg = num("page") || firstId, pa = num("parent");
    if (nm) await env.DB.prepare("UPDATE dl_cats SET name=?,sort=?,hidden=?,parent=? WHERE id=? AND owner=? AND page=?").bind(nm, num("sort"), g("hidden") === "1" ? 1 : 0, pa, num("id"), owner, pg).run();
  } else if (act === "dlcat_del") {
    const pg = num("page") || firstId;
    if (num("id")) {
      await env.DB.prepare("UPDATE dl_cats SET parent=0 WHERE owner=? AND parent=? AND page=?").bind(owner, num("id"), pg).run();
      await env.DB.prepare("DELETE FROM dl_items WHERE owner=? AND cat=? AND page=?").bind(owner, num("id"), pg).run();
      await env.DB.prepare("DELETE FROM dl_cats WHERE owner=? AND id=? AND page=?").bind(owner, num("id"), pg).run();
    }
  } else if (act === "dlitem_add") {
    const nm = g("name").slice(0, 20), url = g("url").slice(0, 300), pg = num("page") || firstId;
    if (nm && url && /^(https?:\/\/)/i.test(url)) {
      await env.DB.prepare("INSERT INTO dl_items(owner,name,url,cat,sort,hidden,auto,direct,page) VALUES(?,?,?,?,?,?,?,?,?)").bind(owner, nm, url, num("cat"), num("sort"), g("hidden") === "1" ? 1 : 0, "", g("direct") === "1" ? 1 : 0, pg).run();
    }
  } else if (act === "dlitem_upd") {
    const nm = g("name").slice(0, 20), url = g("url").slice(0, 300), pg = num("page") || firstId;
    if (nm && url && /^(https?:\/\/)/i.test(url)) {
      await env.DB.prepare("UPDATE dl_items SET name=?,url=?,cat=?,sort=?,hidden=?,direct=? WHERE id=? AND owner=? AND page=?").bind(nm, url, num("cat"), num("sort"), g("hidden") === "1" ? 1 : 0, g("direct") === "1" ? 1 : 0, num("id"), owner, pg).run();
    }
  } else if (act === "dlitem_del") {
    const pg = num("page") || firstId;
    if (num("id")) await env.DB.prepare("DELETE FROM dl_items WHERE owner=? AND id=? AND page=?").bind(owner, num("id"), pg).run();
  }
  return back;
}

async function dlPagesAdmin(env, owner, uid, opt = {}) {
  const action = opt.action || "/admin?v=pages";
  const pages = await dlPagesOf(env, owner, uid);
  const canAdd = pages.length < PAGE_MAX;
  const pgId = Number(opt.pgId || 0);
  const pgRows = pages.map((p) => `<form class="card" method="post" action="${action}">
      <input type="hidden" name="act" value="pgupd"><input type="hidden" name="id" value="${p.id}">
      <label for="pn${p.id}">页面名称（页头按钮上显示的字，最多 6 个）</label>
      <input id="pn${p.id}" name="name" value="${esc(p.name)}" maxlength="6" required>
      <label for="pl${p.id}">读屏描述（读屏念出来的名字，最多 30 字）</label>
      <input id="pl${p.id}" name="label" value="${esc(p.label || "")}" maxlength="30">
      <label for="ps${p.id}">链接标识（英文或数字，例如 download、soft）</label>
      <input id="ps${p.id}" name="slug" value="${esc(p.slug)}" maxlength="20" required>
      <label for="po${p.id}">排序（数字越小越靠前）</label>
      <input id="po${p.id}" name="sort" type="number" value="${p.sort}">
      <label class="cchk"><input type="checkbox" name="hidden" value="1"${Number(p.hidden) ? " checked" : ""}> 隐藏页头按钮（知道链接的人还能直接打开）</label>
      <p><a class="btn" href="${action}&pg=${p.id}" data-nav="x" aria-label="管理页面 ${esc(p.name)} 的分组和内容">管理这个页面的分组和内容</a></p>
      <p><button type="submit">保存</button>
      <button class="ghost" type="submit" name="act" value="pgdel" aria-label="删除页面 ${esc(p.name)}" onclick="return confirm('确定删除页面“${esc(p.name)}”吗？这个页面里的分组和条目会一起删掉。')">删除</button></p>
    </form>`).join("<p class=\"hint\">\u3000</p>");
  const addForm = canAdd ? `<form class="card" method="post" action="${action}">
      <input type="hidden" name="act" value="pgadd">
      <h3>新建页面</h3>
      <p class="hint">建好就在页头多一个按钮，跟现在的下载按钮一样排。新建页面是空的，建完点“管理这个页面的分组和内容”去加分组和条目。</p>
      <label for="nn">页面名称（最多 6 个）</label><input id="nn" name="name" maxlength="6" placeholder="例如 软件" required>
      <label for="nl">读屏描述（读屏念的名字，最多 30 字）</label><input id="nl" name="label" maxlength="30" placeholder="例如 常用软件下载入口">
      <label for="ns">链接标识（英文或数字，留空自动生成 p2、p3）</label><input id="ns" name="slug" maxlength="20" placeholder="例如 soft">
      <label for="no">排序（数字越小越靠前，留空自动）</label><input id="no" name="sort" type="number">
      <label class="cchk"><input type="checkbox" name="hidden" value="1"> 先隐藏，不显示在页头</label>
      <p><button type="submit">新建页面</button></p>
    </form>` : `<p class="hint">已经有 ${pages.length} 个页面，到上限 ${PAGE_MAX} 个了。要新建请先删掉一个。</p>`;
  let detail = "";
  const cur = pages.find((p) => Number(p.id) === pgId);
  if (cur) {
    const { cats, items } = await dlLoad(env, owner, cur.id);
    const catNameById = new Map(cats.map((c) => [Number(c.id), c.name]));
    const topCats = cats.filter((c) => !Number(c.parent || 0) || !catNameById.has(Number(c.parent)));
    const kidsOfCat = (id) => cats.filter((c) => Number(c.parent || 0) === Number(id));
    const catGrouped = (sel, zeroLabel) => {
      const mkOpt = (c, selVal) => `<option value="${c.id}"${Number(selVal) === Number(c.id) ? " selected" : ""}>${esc(c.name)}</option>`;
      let out = zeroLabel !== null ? `<option value="0"${!Number(sel) ? " selected" : ""}>${zeroLabel}</option>` : "";
      out += topCats.map((c) => mkOpt(c, sel)).join("");
      topCats.forEach((r) => {
        const kids = kidsOfCat(r.id);
        if (kids.length) out += `<optgroup label="${esc(r.name)} 的子分类">${kids.map((k) => mkOpt(k, sel)).join("")}</optgroup>`;
      });
      return out;
    };
    const catOpts = (sel) => catGrouped(sel, null);
    const parentOpts = (sel) => catGrouped(sel, "顶层（不挂上级）");
    const catRows = cats.map((c) => `<form class="dlrow" method="post" action="${action}">
      <input type="hidden" name="page" value="${cur.id}"><input type="hidden" name="id" value="${c.id}">
      <input name="name" value="${esc(c.name)}" aria-label="分组名称，原来是${esc(c.name)}" maxlength="20" required>
      <input name="sort" type="number" value="${c.sort}" aria-label="分组排序，数字越小越靠前">
      <select name="parent" aria-label="上级分组，原来是${esc(c.parent ? (catNameById.get(Number(c.parent)) || "顶层") : "顶层")}">${parentOpts(c.parent)}</select>
      <label class="cchk"><input type="checkbox" name="hidden" value="1"${Number(c.hidden) ? " checked" : ""}> 隐藏</label>
      <button name="act" value="dlcat_upd">保存</button>
      <button name="act" value="dlcat_del" class="dang" onclick="return confirm('确定删除分组“${esc(c.name)}”吗？分组里的条目会一起删掉。')">删除</button>
    </form>`).join("") || '<p class="hint">这个页面还没有分组，先新增一个。</p>';
    const itemRows = items.map((it) => `<form class="dlrow" method="post" action="${action}">
      <input type="hidden" name="page" value="${cur.id}"><input type="hidden" name="id" value="${it.id}">
      <input name="name" value="${esc(it.name)}" aria-label="条目名称" maxlength="20" required>
      <input name="url" value="${esc(it.url)}" aria-label="下载网址" maxlength="300">
      <select name="cat" aria-label="所属分组">${catOpts(it.cat)}</select>
      <input name="sort" type="number" value="${it.sort}" aria-label="排序，数字越小越靠前">
      <label class="cchk"><input type="checkbox" name="direct" value="1"${Number(it.direct) ? " checked" : ""}> 直接下载</label>
      <label class="cchk"><input type="checkbox" name="hidden" value="1"${Number(it.hidden) ? " checked" : ""}> 隐藏</label>
      <button name="act" value="dlitem_upd">保存</button>
      <button name="act" value="dlitem_del" class="dang" onclick="return confirm('确定删除“${esc(it.name)}”吗？')">删除</button>
    </form>`).join("") || '<p class="hint">这个页面还没有条目，先新增一条。</p>';
    detail = `<h2>页面「${esc(cur.name)}」的分组管理</h2>
    <p class="hint">排序数字越小越靠前。</p>
    ${catRows}
    <form class="dlrow" method="post" action="${action}">
      <input type="hidden" name="act" value="dlcat_add"><input type="hidden" name="page" value="${cur.id}">
      <input name="name" placeholder="新分组名称" aria-label="新分组名称" maxlength="20" required>
      <input name="sort" type="number" value="0" aria-label="新分组排序">
      <select name="parent" aria-label="新分组的上级分组">${parentOpts(0)}</select>
      <button type="submit">新增分组</button>
    </form>
    <h2>页面「${esc(cur.name)}」的内容管理</h2>
    <p class="hint">一条就是页面上的一个格子。排序数字越小越靠前。</p>
    ${itemRows}
    <form class="dlrow" method="post" action="${action}">
      <input type="hidden" name="act" value="dlitem_add"><input type="hidden" name="page" value="${cur.id}">
      <input name="name" placeholder="名称，例如 NVDA" aria-label="新条目名称" maxlength="20" required>
      <input name="url" placeholder="下载网址" aria-label="新条目下载网址" maxlength="300" required>
      <select name="cat" aria-label="新条目所属分组">${catOpts(cats.length ? cats[0].id : 0)}</select>
      <input name="sort" type="number" value="0" aria-label="新条目排序">
      <label class="cchk"><input type="checkbox" name="direct" value="1" checked> 直接下载</label>
      <button type="submit">添加</button>
    </form>`;
  }
  return `<h2>页面管理（${pages.length}/${PAGE_MAX}）</h2>
  <p class="hint">这里是页头那几个入口页。最多 ${PAGE_MAX} 个，${canAdd ? "还能新建 " + (PAGE_MAX - pages.length) + " 个。" : "已经到上限。"}第一个是原来的下载页，链接 /download，内容都在。</p>
  ${pgRows}
  ${addForm}
  ${detail}`;
}

/* ---------- 其他设置：站点体检 / 备份恢复 / 站点迁移 ---------- */
async function healthEnsure(env) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS health(id INTEGER PRIMARY KEY AUTOINCREMENT, url TEXT, name TEXT, fails INTEGER DEFAULT 0, last INTEGER DEFAULT 0, status TEXT DEFAULT 'ok', checked INTEGER DEFAULT 0)").run();
}

async function healthPost(env, u, name, okFlag) {
  const ex = await env.DB.prepare("SELECT id,fails FROM health WHERE url=?").bind(u).first();
  const nowT = Date.now();
  if (okFlag) {
    if (ex) await env.DB.prepare("UPDATE health SET fails=0,status='ok',last=?,checked=?,name=? WHERE id=?").bind(nowT, nowT, name, ex.id).run();
    else await env.DB.prepare("INSERT INTO health(url,name,fails,last,status,checked) VALUES(?,?,0,?, 'ok',?)").bind(u, name, nowT, nowT).run();
  } else {
    const f = (ex ? Number(ex.fails) : 0) + 1;
    const st = f >= 3 ? "dead" : "suspect";
    if (ex) await env.DB.prepare("UPDATE health SET fails=?,status=?,last=?,checked=?,name=? WHERE id=?").bind(f, st, nowT, nowT, name, ex.id).run();
    else await env.DB.prepare("INSERT INTO health(url,name,fails,last,status,checked) VALUES(?,?,?,?,?,?)").bind(u, name, f, nowT, st, nowT).run();
  }
}

async function healthTest(u) {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 9000);
    const r = await fetch(u, { method: "GET", redirect: "follow", signal: ctl.signal, headers: { "user-agent": "Mozilla/5.0 (compatible; nav-health/1.0)" } });
    clearTimeout(t);
    return r.status < 500;
  } catch (e) { return false; }
}

async function healthTargets(env, scope, val) {
  const out = [];
  if (scope === "item") {
    const it = await env.DB.prepare("SELECT name,url FROM dl_items WHERE id=? AND owner='admin'").bind(Number(val || 0)).first();
    if (it && it.url) out.push(it);
    return out;
  }
  if (scope === "cat") {
    const rows = (await env.DB.prepare("SELECT name,url FROM dl_items WHERE owner='admin' AND cat=?").bind(Number(val || 0)).all()).results || [];
    for (const r of rows) if (r.url) out.push(r);
    return out;
  }
  const sites = (await env.DB.prepare("SELECT name,url FROM sites WHERE visible=1").all()).results || [];
  for (const s of sites) if (s.url) out.push(s);
  const items = (await env.DB.prepare("SELECT name,url FROM dl_items WHERE owner='admin'").all()).results || [];
  for (const i of items) if (i.url) out.push(i);
  return out;
}

async function healthRun(env, scope, val) {
  await healthEnsure(env);
  const list = await healthTargets(env, scope, val);
  let n = 0, bad = 0;
  for (const t of list) {
    const ok = await healthTest(t.url);
    await healthPost(env, t.url, t.name, ok);
    n++; if (!ok) bad++;
  }
  return { n, bad };
}

async function healthRetry(env) {
  await healthEnsure(env);
  const rows = (await env.DB.prepare("SELECT url,name FROM health WHERE status='suspect' LIMIT 40").all()).results || [];
  for (const r of rows) {
    const ok = await healthTest(r.url);
    await healthPost(env, r.url, r.name, ok);
  }
}

/* 备份包 */
async function packAll(env) {
  const q = async (s) => (await env.DB.prepare(s).all()).results || [];
  return {
    v: 1, at: nowCN(),
    sites: await q("SELECT * FROM sites"),
    groups: await q("SELECT * FROM groups"),
    users: await q("SELECT * FROM users"),
    dl_pages: await q("SELECT * FROM dl_pages"),
    dl_cats: await q("SELECT * FROM dl_cats"),
    dl_items: await q("SELECT * FROM dl_items"),
    user_settings: await q("SELECT * FROM user_settings"),
    user_private: await q("SELECT * FROM user_private"),
    user_cats: await q("SELECT * FROM user_cats"),
    settings: await q("SELECT * FROM settings"),
  };
}

function utf8b64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  return btoa(bin);
}

// 把站点内容推到 GitHub 仓库留档（每天 21:17 随定时任务跑一次）
async function ghBackup(env) {
  const tok = env.GH_TOKEN;
  if (!tok) return { err: "没配置 GH_TOKEN" };
  const repo = env.GH_REPO || "jilong1991/nav-site";
  const date = today();
  const g = (await env.DB.prepare("SELECT id,name,sort FROM groups ORDER BY sort").all()).results || [];
  const s = (await env.DB.prepare("SELECT id,name,url,cat,desc,sort,clicks,visible FROM sites ORDER BY id").all()).results || [];
  const dump = {
    exported_at: nowCN(), db: "nav-site-apac", groups: g, sites: s,
    counts: { sites: s.length, groups: g.length, visible: s.filter((x) => x.visible).length },
  };
  const text = JSON.stringify(dump, null, 1);
  const b64 = utf8b64(text);
  const api = "https://api.github.com/repos/" + repo + "/contents/";
  const hdr = { authorization: "Bearer " + tok, accept: "application/vnd.github+json", "user-agent": "nav-site-backup", "content-type": "application/json" };
  const put = async (path, msg) => {
    let sha = "";
    const r0 = await fetch(api + path + "?ref=main", { headers: hdr });
    if (r0.ok) { const j = await r0.json().catch(() => null); if (j && j.sha) sha = j.sha; }
    const body = { message: msg, content: b64, branch: "main" };
    if (sha) body.sha = sha;
    const r = await fetch(api + path, { method: "PUT", headers: hdr, body: JSON.stringify(body) });
    return r.ok ? "" : "状态 " + r.status;
  };
  const e1 = await put("data/sites-" + date + ".json", "自动备份 站点数据 " + date);
  const e2 = await put("data/latest.json", "自动备份 最新快照 " + date);
  await env.NAVKV.put("bk:gh", JSON.stringify({ at: nowCN(), repo, path: "data/sites-" + date + ".json", size: text.length, err: e1 || e2 || "" }));
  return { err: e1 || e2 || "" };
}

async function backupNow(env) {
  const api = await env.NAVKV.get("img:api");
  const data = await packAll(env);
  const nm = "nav-backup-" + today().replace(/-/g, "") + ".json";
  const body = new FormData();
  body.append("file", new Blob([JSON.stringify(data)], { type: "application/json" }), nm);
  const r = await fetch(api, { method: "POST", body });
  if (!r.ok) return { err: "上传图床失败，状态 " + r.status };
  const j = await r.json().catch(() => null);
  const src = j && Array.isArray(j) && j[0] && j[0].src ? j[0].src : "";
  if (!src) return { err: "图床没返回文件地址。" };
  const full = src.startsWith("http") ? src : "https://img.jilong.de5.net" + src;
  await env.NAVKV.put("bk:last", JSON.stringify({ url: full, at: nowCN(), size: JSON.stringify(data).length }));
  await env.NAVKV.put("bk:auto", JSON.stringify({ url: full, at: nowCN() }));
  return { url: full };
}

async function restorePack(env, addr, mode) {
  const r = await fetch(addr);
  if (!r.ok) return "备份地址打不开，状态 " + r.status;
  const d = await r.json().catch(() => null);
  if (!d || !d.v) return "这不是本站的备份文件。";
  let skipped = 0, firstErr = "";
  const ins = async (table, rows) => {
    for (const row of rows || []) {
      const keys = Object.keys(row).filter((k) => row[k] !== undefined && !k.startsWith("__"));
      const vals = keys.map((k) => row[k]);
      const ph = keys.map(() => "?").join(",");
      try {
        await env.DB.prepare(`INSERT OR REPLACE INTO ${table}(${keys.join(",")}) VALUES(${ph})`).bind(...vals).run();
      } catch (e) {
        skipped++;
        if (!firstErr) firstErr = table + ": " + ((e && e.message) || String(e));
      }
    }
  };
  if (mode === "overwrite") {
    for (const t of ["sites", "groups", "dl_pages", "dl_cats", "dl_items", "user_private", "user_cats", "user_settings", "settings"]) {
      await env.DB.prepare(`DELETE FROM ${t}`).run();
    }
    for (const t of ["sites", "groups", "dl_pages", "dl_cats", "dl_items", "user_private", "user_cats", "user_settings", "settings"]) {
      const rows = d[t] || [];
      if (!rows.length) continue;
      await ins(t, rows);
    }
  } else {
    for (const t of ["sites", "groups", "dl_pages", "dl_cats", "dl_items", "user_settings", "settings", "user_private", "user_cats"]) {
      const rows = d[t] || [];
      if (!rows.length) continue;
      await ins(t, rows);
    }
  }
  await loadSettings(env);
  await env.DB.prepare("DELETE FROM health").run().catch(() => null);
  return "导入完成，共 " + (d.sites ? d.sites.length : 0) + " 个站点、备份时间 " + (d.at || "未知") + "。" + (skipped ? "（有 " + skipped + " 行跳过：" + firstErr + "）" : "");
}

/* 子站复制 / 单页面搬 */
async function copyDlOwner(env, fromOwner, toOwner) {
  await dlEnsure(env);
  const pages = (await env.DB.prepare("SELECT * FROM dl_pages WHERE owner=? ORDER BY sort ASC,id").bind(fromOwner).all()).results || [];
  for (const p of pages) {
    const r = await env.DB.prepare("INSERT INTO dl_pages(owner,name,label,slug,sort,hidden) VALUES(?,?,?,?,?,?)").bind(toOwner, p.name, p.label, p.slug, p.sort, p.hidden).run();
    const np = (r.meta && r.meta.last_row_id) || 0;
    const cats = (await env.DB.prepare("SELECT * FROM dl_cats WHERE owner=? AND page=?").bind(fromOwner, p.id).all()).results || [];
    const map = {};
    for (const c of cats) {
      const cr = await env.DB.prepare("INSERT INTO dl_cats(owner,name,sort,hidden,page) VALUES(?,?,?,?,?)").bind(toOwner, c.name, c.sort, c.hidden, np).run();
      map[c.id] = (cr.meta && cr.meta.last_row_id) || 0;
    }
    const items = (await env.DB.prepare("SELECT * FROM dl_items WHERE owner=? AND page=?").bind(fromOwner, p.id).all()).results || [];
    for (const it of items) {
      await env.DB.prepare("INSERT INTO dl_items(owner,name,url,cat,sort,hidden,auto,direct,page) VALUES(?,?,?,?,?,?,?,?,?)")
        .bind(toOwner, it.name, it.url, map[it.cat] || 0, it.sort, it.hidden, it.auto, it.direct, np).run();
    }
  }
  const priv = (await env.DB.prepare("SELECT * FROM user_private WHERE user_id=?").bind(Number(String(fromOwner).replace('u', ''))).all()).results || [];
  return pages.length;
}

async function copyDlPage(env, fromOwner, pageId, toOwner) {
  await dlEnsure(env);
  const p = await env.DB.prepare("SELECT * FROM dl_pages WHERE id=? AND owner=?").bind(pageId, fromOwner).first();
  if (!p) return "源页面不存在。";
  const existing = (await env.DB.prepare("SELECT count(*) c FROM dl_pages WHERE owner=?").bind(toOwner).first()).c;
  if (Number(existing) >= PAGE_MAX) return "目标已经到 3 个页面上限了。";
  const pages = (await env.DB.prepare("SELECT slug FROM dl_pages WHERE owner=?").bind(toOwner).all()).results || [];
  let slug = p.slug;
  if (pages.some((x) => x.slug === slug)) slug = autoSlug(pages.map((x) => ({ slug: x.slug })));
  const r = await env.DB.prepare("INSERT INTO dl_pages(owner,name,label,slug,sort,hidden) VALUES(?,?,?,?,?,?)").bind(toOwner, p.name, p.label, slug, p.sort, 1).run();
  const np = (r.meta && r.meta.last_row_id) || 0;
  const cats = (await env.DB.prepare("SELECT * FROM dl_cats WHERE owner=? AND page=?").bind(fromOwner, pageId).all()).results || [];
  const map = {};
  for (const c of cats) {
    const cr = await env.DB.prepare("INSERT INTO dl_cats(owner,name,sort,hidden,page) VALUES(?,?,?,?,?)").bind(toOwner, c.name, c.sort, c.hidden, np).run();
    map[c.id] = (cr.meta && cr.meta.last_row_id) || 0;
  }
  const items = (await env.DB.prepare("SELECT * FROM dl_items WHERE owner=? AND page=?").bind(fromOwner, pageId).all()).results || [];
  let n = 0;
  for (const it of items) {
    await env.DB.prepare("INSERT INTO dl_items(owner,name,url,cat,sort,hidden,auto,direct,page) VALUES(?,?,?,?,?,?,?,?,?)")
      .bind(toOwner, it.name, it.url, map[it.cat] || 0, it.sort, it.hidden, it.auto, it.direct, np).run();
    n++;
  }
  return `复制完成，页面「${p.name}」带 ${cats.length} 个分组、${n} 条内容。`;
}

async function pageOtherAdmin(env, url) {
  await healthEnsure(env);
  await dlEnsure(env);
  const dead = ((await env.DB.prepare("SELECT count(*) c FROM health WHERE status='dead'").first()) || {}).c || 0;
  const suspect = ((await env.DB.prepare("SELECT count(*) c FROM health WHERE status='suspect'").first()) || {}).c || 0;
  const lastBk = await env.NAVKV.get("bk:last");
  let bk = null;
  try { bk = lastBk ? JSON.parse(lastBk) : null; } catch (e) {}
  const cats = (await env.DB.prepare("SELECT id,name FROM dl_cats WHERE owner='admin' ORDER BY sort ASC").all()).results || [];
  const items = (await env.DB.prepare("SELECT id,name FROM dl_items WHERE owner='admin' ORDER BY sort ASC").all()).results || [];
  const users = (await env.DB.prepare("SELECT id,username,slug FROM users ORDER BY id").all()).results || [];
  const msg = url.searchParams.get("msg") || "";
  const bad = (await env.DB.prepare("SELECT name,url,fails,status,last FROM health WHERE status<>'ok' ORDER BY fails DESC,last DESC LIMIT 60").all()).results || [];
  const catOpt = (sel) => cats.map((c) => `<option value="${c.id}"${Number(sel) === Number(c.id) ? " selected" : ""}>${esc(c.name)}</option>`).join("");
  const itemOpt = items.map((i) => `<option value="${i.id}">${esc(i.name)}</option>`).join("");
  const userOpt = users.map((u) => `<option value="${u.id}">${esc(u.username)}</option>`).join("");
  const badRows = bad.map((b) => `<form class="dlrow" method="post" action="/admin?v=other">
      <input type="hidden" name="act" value="h_fix"><input type="hidden" name="id" value="${b.id || 0}">
      <input type="hidden" name="oldurl" value="${esc(b.url)}">
      <input name="name" value="${esc(b.name)}" aria-label="站名" maxlength="20">
      <input name="url" value="${esc(b.url)}" aria-label="网址" maxlength="300">
      <span class="hint">${Number(b.fails)} 次失败 · ${esc(String(b.last || "").slice(0, 0))}${esc(b.status === "dead" ? "已失效" : "存疑")}</span>
      <button name="act" value="h_save" type="submit">改链接</button>
      <button class="ghost" name="act" value="h_del" type="submit" onclick="return confirm('确定删除这条吗？')">删除</button>
    </form>`).join("") || '<p class="hint">没有失效或存疑的站点。</p>';
  return `${msg ? `<div class="msg ok">${esc(msg)}</div>` : ""}
  <h2>其他设置</h2>

  <div class="card">
    <h3>站点体检</h3>
    <p class="hint">每月自动跑一次全站体检；打不开的站会每 6 小时再试，累计 3 次打不开才标记失效。前台不会标，只有这里能看到。</p>
    <p class="hint">现在：失效 ${dead} 个，存疑 ${suspect} 个（等重试）。</p>
    <form class="dlrow" method="post" action="/admin?v=other">
      <input type="hidden" name="act" value="h_run_all">
      <button type="submit">立即全站体检</button>
    </form>
    <form class="dlrow" method="post" action="/admin?v=other">
      <input type="hidden" name="act" value="h_run_cat">
      <select name="cat" aria-label="按分组体检">${catOpt(cats.length ? cats[0].id : 0)}</select>
      <button type="submit">体检这个分组</button>
    </form>
    <form class="dlrow" method="post" action="/admin?v=other">
      <input type="hidden" name="act" value="h_run_item">
      <select name="item" aria-label="单独体检一条">${itemOpt}</select>
      <button type="submit">单独体检这一条</button>
    </form>
    <h3>失效和存疑的（${bad.length}）</h3>
    ${badRows}
  </div>

  <div class="card">
    <h3>备份恢复</h3>
    <p class="hint">备份包只存在图床（R2）。手动点一次就传一份；另外每 3 个月自动一份，只保留最新一份。备份里包含注册用户，别外传。</p>
    ${bk ? `<p class="hint">最近一次备份：<a href="${esc(bk.url)}" target="_blank" rel="noopener">${esc(bk.url)}</a><br>时间 ${esc(bk.at || "")}</p>` : '<p class="hint">还没有备份记录。</p>'}
    <p><a class="btn" href="/admin?v=other&bk=1" data-nav="x">立即备份一份</a></p>
    <form class="card" method="post" action="/admin?v=other">
      <input type="hidden" name="act" value="bk_restore">
      <label for="bk_url">从备份地址恢复（填图床上的备份文件链接）</label>
      <input id="bk_url" name="addr" maxlength="300" placeholder="https://img.jilong.de5.net/file/nav-backup-20261222.json">
      <label for="bk_mode">导入方式</label>
      <select id="bk_mode" name="mode"><option value="merge">合并（保留现有，冲突以备份为准）</option><option value="overwrite">覆盖（先清空现有再导入）</option></select>
      <p><button type="submit" onclick="return confirm('确定按选的方式导入吗？覆盖会把现有数据清空。')">开始恢复</button></p>
    </form>
  </div>

  <div class="card">
    <h3>站点迁移</h3>
    <p class="hint">规则：子站的一切操作都不碰主站。搬家就是拿上面的备份地址，到新站的后台点“开始恢复”。</p>
    <h4>子站复制（源子站 → 目标子站）</h4>
    <form class="dlrow" method="post" action="/admin?v=other">
      <input type="hidden" name="act" value="mg_copyuser">
      <label class="cchk">从<select name="from" aria-label="源子站">${userOpt}</select></label>
      <label class="cchk">到<select name="to" aria-label="目标子站">${userOpt}</select></label>
      <button type="submit" onclick="return confirm('确定把源子站的下载页复制到目标子站吗？源站保持不变。')">复制过去</button>
    </form>
    <h4>单页面搬（主站给子站，或子站之间）</h4>
    <form class="dlrow" method="post" action="/admin?v=other">
      <input type="hidden" name="act" value="mg_copypage">
      <label class="cchk">源页面<select name="page" aria-label="源页面">${(await dlPagesOf(env, "admin", await adminUidOf(env))).map((p) => `<option value="${p.id}">主站 · ${esc(p.name)}</option>`).join("")}</select></label>
      <label class="cchk">给<select name="to" aria-label="目标子站">${userOpt}</select></label>
      <button type="submit" onclick="return confirm('确定复制这个页面吗？加在目标子站的页面里，先设为隐藏，你可以去页面管理里打开。')">复制页面</button>
    </form>
  </div>`;
}

async function pageOther(req, env, u0, user) {
  return new Response(html(pageOtherForm(isAdmUser(u0)), { title: "其他设置", user, noSetLink: true }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
}
async function pageDlMenu(req, env) {
  const user = await session(req, env, "sid");
  if (!user) return redirect("/login");
  const u0 = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(user.id).first();
  if (!u0) return redirect("/logout");
  const auid = await adminUidOf(env);
  const owner = auid && u0.id === auid ? "admin" : "u" + u0.id;
  await dlEnsure(env);
  if (req.method !== "GET") {
    const f = await req.formData();
    const act = String(f.get("act") || "");
    const g = (k) => String(f.get(k) == null ? "" : f.get(k)).trim();
    const num = (k) => { const n = Number(g(k)); return Number.isFinite(n) ? Math.round(n) : 0; };
    const setK = async (k, v) => {
      if (v) await env.DB.prepare("INSERT INTO user_settings(user_id,k,v) VALUES(?,?,?) ON CONFLICT(user_id,k) DO UPDATE SET v=excluded.v").bind(u0.id, k, v).run();
      else await env.DB.prepare("DELETE FROM user_settings WHERE user_id=? AND k=?").bind(u0.id, k).run();
    };
    if (act === "savedl") {
      await setK("dl_hidden", g("dl_hidden") === "1" ? "1" : "");
      await setK("dl_name", g("dl_name").slice(0, 6));
      await setK("dl_label", g("dl_label").slice(0, 30));
    } else if (act === "dlcat_add") {
      const nm = g("name").slice(0, 20);
      if (nm) await env.DB.prepare("INSERT INTO dl_cats(owner,name,sort,hidden) VALUES(?,?,?,0)").bind(owner, nm, num("sort")).run();
    } else if (act === "dlcat_upd") {
      const nm = g("name").slice(0, 20);
      if (nm) await env.DB.prepare("UPDATE dl_cats SET name=?,sort=?,hidden=? WHERE id=? AND owner=?").bind(nm, num("sort"), g("hidden") === "1" ? 1 : 0, num("id"), owner).run();
    } else if (act === "dlcat_del") {
      await env.DB.prepare("DELETE FROM dl_items WHERE owner=? AND cat=?").bind(owner, num("id")).run();
      await env.DB.prepare("DELETE FROM dl_cats WHERE owner=? AND id=?").bind(owner, num("id")).run();
    } else if (act === "dlitem_add") {
      const nm = g("name").slice(0, 20), url = g("url").slice(0, 300), cat = num("cat");
      if (nm && url && /^(https?:\/\/)/i.test(url)) {
        await env.DB.prepare("INSERT INTO dl_items(owner,name,url,cat,sort,hidden,auto,direct) VALUES(?,?,?,?,?,?,?,?)").bind(owner, nm, url, cat, num("sort"), g("hidden") === "1" ? 1 : 0, "", g("direct") === "1" ? 1 : 0).run();
      }
    } else if (act === "dlitem_upd") {
      const nm = g("name").slice(0, 20), url = g("url").slice(0, 300), cat = num("cat");
      if (nm && url && /^(https?:\/\/)/i.test(url)) {
        await env.DB.prepare("UPDATE dl_items SET name=?,url=?,cat=?,sort=?,hidden=?,direct=? WHERE id=? AND owner=?").bind(nm, url, cat, num("sort"), g("hidden") === "1" ? 1 : 0, g("direct") === "1" ? 1 : 0, num("id"), owner).run();
      }
    } else if (act === "dlitem_del") {
      await env.DB.prepare("DELETE FROM dl_items WHERE owner=? AND id=?").bind(owner, num("id")).run();
    }
    return Response.redirect(new URL("/mysite/dlmenu", req.url).toString(), 303);
  }
  const us = await userSettings(env, u0.id);
  const { cats, items } = await dlLoad(env, owner);
  const href = owner === "admin" ? "/download" : "/" + encodeURIComponent(u0.slug || u0.username) + "/download";
  const catNameById = new Map(cats.map((c) => [Number(c.id), c.name]));
  const topCats = cats.filter((c) => !Number(c.parent || 0) || !catNameById.has(Number(c.parent)));
  const kidsOfCat = (id) => cats.filter((c) => Number(c.parent || 0) === Number(id));
  const catGrouped = (sel, zeroLabel) => {
    const mkOpt = (c) => '<option value="' + c.id + '"' + (Number(sel) === Number(c.id) ? " selected" : "") + ">" + esc(c.name) + "</option>";
    let out = zeroLabel !== null ? '<option value="0"' + (!Number(sel) ? " selected" : "") + ">" + zeroLabel + "</option>" : "";
    out += topCats.map(mkOpt).join("");
    topCats.forEach((r) => {
      const kids = kidsOfCat(r.id);
      if (kids.length) out += '<optgroup label="' + esc(r.name) + ' 的子分类">' + kids.map(mkOpt).join("") + "</optgroup>";
    });
    return out;
  };
  const catOpts = (sel) => catGrouped(sel, null);
  const parentOpts = (sel) => catGrouped(sel, "顶层（不挂上级）");
  const catRows = cats.map((c) => `<form class="dlrow" method="post" action="/mysite/dlmenu">
      <input type="hidden" name="id" value="${c.id}">
      <input name="name" value="${esc(c.name)}" aria-label="分组名称，原来是${esc(c.name)}" maxlength="20" required>
      <input name="sort" type="number" value="${c.sort}" aria-label="分组排序，数字越小越靠前">
      <select name="parent" aria-label="上级分组，原来是${esc(c.parent ? (catNameById.get(Number(c.parent)) || "顶层") : "顶层")}">${parentOpts(c.parent)}</select>
      <label class="cchk"><input type="checkbox" name="hidden" value="1"${Number(c.hidden) ? " checked" : ""}> 隐藏</label>
      <button name="act" value="dlcat_upd">保存</button>
      <button name="act" value="dlcat_del" class="dang" onclick="return confirm('确定删除分组“${esc(c.name)}”吗？分组里的读屏会一起删掉。')">删除</button>
    </form>`).join("");
  const itemRows = items.map((it) => `<form class="dlrow" method="post" action="/mysite/dlmenu">
      <input type="hidden" name="id" value="${it.id}">
      <input name="name" value="${esc(it.name)}" aria-label="读屏名称" maxlength="20" required>
      <input name="url" value="${esc(it.url)}" aria-label="下载网址" maxlength="300">
      <select name="cat" aria-label="所属分组">${catOpts(it.cat)}</select>
      <input name="sort" type="number" value="${it.sort}" aria-label="排序，数字越小越靠前">
      <label class="cchk"><input type="checkbox" name="direct" value="1"${Number(it.direct) ? " checked" : ""}> 直接下载</label>
      <label class="cchk"><input type="checkbox" name="hidden" value="1"${Number(it.hidden) ? " checked" : ""}> 隐藏</label>
      <button name="act" value="dlitem_upd">保存</button>
      <button name="act" value="dlitem_del" class="dang" onclick="return confirm('确定删除“${esc(it.name)}”吗？')">删除</button>
    </form>`).join("");
  const body = `<h2>首页下载菜单设置</h2>
  ${tabsBar("other")}
  <p class="hint"><a href="/mysite?tab=other">返回其他设置</a>　　预览：<a href="${esc(href)}" target="_blank" rel="noopener">${esc(href)}</a></p>
  <form class="card" method="post" action="/mysite/dlmenu">
    <input type="hidden" name="act" value="savedl">
    <h3>首页那个下载按钮</h3>
    <label><input type="checkbox" name="dl_hidden" value="1"${us.dl_hidden === "1" ? " checked" : ""}> 隐藏首页的下载按钮</label>
    <label for="dl_name">按钮名称（屏幕上显示的字，最多 6 个）</label>
    <input id="dl_name" name="dl_name" maxlength="6" value="${esc(us.dl_name || "")}" placeholder="默认“下载”">
    <label for="dl_label">读屏描述（读屏念出来的名字，最多 30 个字）</label>
    <input id="dl_label" name="dl_label" maxlength="30" value="${esc(us.dl_label || "")}" placeholder="默认“读屏软件下载入口”">
    <p><button type="submit">保存</button></p>
  </form>
  <div class="card">
    <h3>分组管理</h3>
    <p class="hint">分组就是下载页里的栏目，排序数字越小越靠前。</p>
    ${catRows || '<p class="hint">还没有分组，先新增一个。</p>'}
    <form class="dlrow" method="post" action="/mysite/dlmenu">
      <input type="hidden" name="act" value="dlcat_add">
      <input name="name" placeholder="新分组名称" aria-label="新分组名称" maxlength="20" required>
      <input name="sort" type="number" value="0" aria-label="新分组排序，数字越小越靠前">
      <button type="submit">新增分组</button>
    </form>
  </div>
  <div class="card">
    <h3>内容管理</h3>
    <p class="hint">一条就是一个读屏软件格子。排序数字越小越靠前。</p>
    ${itemRows || '<p class="hint">还没有读屏。</p>'}
    <form class="dlrow" method="post" action="/mysite/dlmenu">
      <input type="hidden" name="act" value="dlitem_add">
      <input name="name" placeholder="读屏名称，例如 NVDA" aria-label="新读屏名称" maxlength="20" required>
      <input name="url" placeholder="下载网址" aria-label="新读屏下载网址" maxlength="300" required>
      <select name="cat" aria-label="新读屏所属分组">${catOpts(cats.length ? cats[0].id : 0)}</select>
      <input name="sort" type="number" value="0" aria-label="新读屏排序">
      <label class="cchk"><input type="checkbox" name="direct" value="1" checked> 直接下载</label>
      <button type="submit">添加</button>
    </form>
  </div>`;
  return new Response(html(body, { title: "首页下载菜单设置", user, noSetLink: true }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
}


function settingsForm(u, msg = "", origin = "") {
  const slug = u.slug || u.username;
  const mode = u.mode || "all";
  const link = (origin || SITE_ORIGIN) + "/" + encodeURIComponent(slug);
  return `${msg ? `<div class="msg err">${esc(msg)}</div>` : ""}
  <h2>用户设置</h2>
  ${topTabs("user", isAdmUser(u))}
  <div class="card">
    <h3>退出登录</h3>
    <p><a class="btn" href="/logout" data-nav="x" aria-label="退出登录">退出登录</a></p>
  </div>
  <div class="card">
    <h3>我的专属站点</h3>
    <p class="hint">链接：<a href="${esc(link)}" target="_blank" rel="noopener">${esc(link)}</a></p>
    <p class="hint">站名、标识、图标、页脚这些，都在“网站设置”里改。</p>
    <p><a class="btn" href="${esc(link)}" target="_blank" rel="noopener" aria-label="查看我的站点">查看我的站点</a>
    <a class="btn" href="/me" data-nav="x" aria-label="管理我的站点">管理我的站点</a>
    <a class="btn" href="/mysite" data-nav="x" aria-label="打开网站设置">去网站设置</a></p>
  </div>
  <form class="card" method="post" action="/settings">
    <input type="hidden" name="act" value="mode">
    <h3>显示模式</h3>
    <label for="u_mode">站点怎么显示</label>
    <select id="u_mode" name="mode">
      <option value="all"${mode === "all" ? " selected" : ""}>公共库 + 我的站点</option>
      <option value="pick"${mode === "pick" ? " selected" : ""}>从公共库挑选 + 我创建的</option>
      <option value="blank"${mode === "blank" ? " selected" : ""}>空白，只显示我自己创建的</option>
    </select>
    <p><button type="submit">保存模式</button></p>
  </form>
  <form class="card" method="post" action="/settings">
    <input type="hidden" name="act" value="profile">
    <h3>账号资料</h3>
    <label for="u_name">用户名</label><input id="u_name" name="username" value="${esc(u.username)}" required>
    <label for="u_mail">登录邮箱（必填，用于接收通知和以后找回密码，不在页面显示）</label><input id="u_mail" name="email" value="" type="email" autocomplete="off" placeholder="${u.email ? "当前：" + esc(u.email) + "，留空＝不改" : "还没填，请填上"}">
    <label for="u_rq">找回问题</label><input id="u_rq" name="rq" value="${esc(u.rq || "")}">
    <label for="u_ra">找回答案（留空表示不改）</label><input id="u_ra" name="ra">
    <p><button type="submit">保存资料</button></p>
  </form>
  <form class="card" method="post" action="/settings">
    <input type="hidden" name="act" value="pass">
    <h3>修改密码</h3>
    <p class="hint">要先输旧密码；错 5 次锁 24 小时。改完其他设备的登录会失效。</p>
    <label for="u_op">旧密码</label><input id="u_op" name="oldpass" type="password" required>
    <label for="u_np">新密码（至少 6 位）</label><input id="u_np" name="newpass" type="password" required>
    <p><button type="submit">修改密码</button></p>
  </form>
  <form class="card" method="post" action="/settings" enctype="multipart/form-data">
    <input type="hidden" name="act" value="import">
    <h3>数据导出与导入</h3>
    <p><a class="btn" href="/settings/export" data-nav="x">导出我的站点（CSV）</a></p>
    <label for="u_file">导入方式一：选择 CSV 文件</label>
    <input id="u_file" type="file" accept=".csv,text/csv" onchange="var f=this.files[0];if(!f){return;}var r=new FileReader();r.onload=function(){document.getElementById('u_csv').value=r.result;var h=document.getElementById('u_hint');if(h){h.textContent='已读取文件 '+f.name+'，共 '+r.result.length+' 个字符，确认后点下面的按钮保存。';}};r.readAsText(f,'UTF-8');">
    <p id="u_hint" role="status"></p>
    <label for="u_csv">导入方式二：也可以把内容粘进来（列顺序：类型,站名,分组,说明,网址,排序）</label>
    <textarea id="u_csv" name="csv" rows="6"></textarea>
    <p><button type="submit">开始导入</button></p>
  </form>
`;
}

async function pageSettings(req, env) {
  const user = await session(req, env, "sid");
  if (!user) return redirect("/login");
  const og = new URL(req.url).origin;
  const sui = await uiOf(env, user.id);
  const ok = (b, st = 200) => new Response(html(b, { title: "用户设置", user, ui: sui, noSetLink: true }), { status: st, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
  if (req.method === "GET") {
    const u = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(user.id).first();
    return ok(settingsForm(u, "", og));
  }
  const f = await req.formData();
  const act = String(f.get("act") || "");
  const u = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(user.id).first();
  if (!u) return redirect("/logout");


  if (act === "mode") {
    const m = String(f.get("mode") || "all");
    await env.DB.prepare("UPDATE users SET mode=? WHERE id=?").bind(["all", "pick", "blank"].includes(m) ? m : "all", u.id).run();
    const nu = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(u.id).first();
    return ok(settingsForm(nu, "", og));
  }

  if (act === "profile") {
    const nm = String(f.get("username") || "").trim();
    const em = String(f.get("email") || "").trim();
    const rq = String(f.get("rq") || "").trim();
    const ra = String(f.get("ra") || "").trim();
    if (nm.length < 2 || nm.length > 20) return ok(settingsForm(u, "用户名要 2 到 20 个字。", og), 400);
    const dup = await env.DB.prepare("SELECT id FROM users WHERE username=? AND id<>?").bind(nm, u.id).first();
    if (dup) return ok(settingsForm(u, "这个用户名已经有人用了。", og), 400);
    if (em) {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return ok(settingsForm(u, "邮箱格式不对。", og), 400);
      const ed = await env.DB.prepare("SELECT id FROM users WHERE email=? AND id<>?").bind(em, u.id).first();
      if (ed) return ok(settingsForm(u, "这个邮箱已注册。", og), 400);
    }
    if (ra) {
      const rah = await hashPw(ra.toLowerCase(), u.salt);
      if (em) await env.DB.prepare("UPDATE users SET username=?,email=?,rq=?,ra=? WHERE id=?").bind(nm, em, rq, rah, u.id).run();
      else await env.DB.prepare("UPDATE users SET username=?,rq=?,ra=? WHERE id=?").bind(nm, rq, rah, u.id).run();
    } else {
      if (em) await env.DB.prepare("UPDATE users SET username=?,email=?,rq=? WHERE id=?").bind(nm, em, rq, u.id).run();
      else await env.DB.prepare("UPDATE users SET username=?,rq=? WHERE id=?").bind(nm, rq, u.id).run();
    }
    await env.NAVKV.put("s:" + (getCookie(req, "sid") || ""), JSON.stringify({ id: u.id, username: nm, slug: u.slug || nm }), { expirationTtl: 7 * 86400 });
    const nu = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(u.id).first();
    return ok(settingsForm(nu, "", og));
  }

  if (act === "pass") {
    const lk = await checkLock(env, "pw:" + u.id);
    if (lk) return ok(settingsForm(u, lk, og), 429);
    const op = String(f.get("oldpass") || "");
    const np = String(f.get("newpass") || "");
    const h = await hashPw(op, u.salt);
    if (h !== u.pass) {
      const m = await addFail(env, "pw:" + u.id);
      return ok(settingsForm(u, "旧密码不对。" + m, og), 400);
    }
    if (np.length < 6) return ok(settingsForm(u, "新密码至少 6 位。", og), 400);
    const salt = rnd(16);
    const ph = await hashPw(np, salt);
    await env.DB.prepare("UPDATE users SET pass=?,salt=? WHERE id=?").bind(ph, salt, u.id).run();
    await addFail(env, "pw:" + u.id, true);
    const cur = getCookie(req, "sid");
    try {
      const list = await env.NAVKV.list({ prefix: "s:" });
      for (const k of list.keys) {
        if (k.name === "s:" + cur) continue;
        const raw = await env.NAVKV.get(k.name);
        if (raw) { try { if (JSON.parse(raw).id === u.id) await env.NAVKV.delete(k.name); } catch (e) {} }
      }
    } catch (e) {}
    const nu = await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(u.id).first();
    return ok(settingsForm(nu, "", og) .replace("<h2>用户设置</h2>", "<h2>用户设置</h2><div class=\"msg ok\">密码已修改，其他设备已退出登录。</div>"));
  }

  if (act === "import") {
    let text = String(f.get("csv") || "");
    const up = f.get("file");
    if (up && typeof up === "object" && typeof up.text === "function" && up.size) {
      const t2 = await up.text();
      if (t2 && t2.trim()) text = t2;
    }
    const rows = parseCsv(text);
    if (!rows.length) return ok(settingsForm(u, "没读到内容，检查一下是不是选了 CSV 文件或者粘贴了内容。", og), 400);
    let added = 0, skipped = 0;
    const start = String(rows[0][0] || "").replace(/\uFEFF/g, "").trim() === "类型" ? 1 : 0;
    for (let i = start; i < rows.length; i++) {
      const r = rows[i];
      const kind = String(r[0] || "").trim();
      const name = String(r[1] || "").trim();
      const cat = String(r[2] || "").trim();
      const desc = String(r[3] || "").trim();
      const url = String(r[4] || "").trim();
      const so = Number(r[5] || 0);
      if (!name) continue;
      if (kind === "设置") {
        if (name === "专属链接标识") {
          const sl = url || cat;
          if (sl && /^[A-Za-z0-9\u4e00-\u9fa5_-]{2,20}$/.test(sl) && !RESERVED_SLUG.has(sl.toLowerCase())) {
            const d2 = await env.DB.prepare("SELECT id FROM users WHERE (slug=? OR username=?) AND id<>?").bind(sl, sl, u.id).first();
            if (!d2) await env.DB.prepare("UPDATE users SET slug=? WHERE id=?").bind(sl, u.id).run();
          }
        } else {
          const rev = { "网站名": "site_name", "网站图标": "site_icon", "页脚邮箱": "mail_url", "微信链接": "wechat_url", "QQ 号": "qq_num", "抖音链接": "douyin_url", "抖音图标读名": "douyin_text", "GitHub 链接": "github_url", "联系方式": "contact_line", "随机诗句": "quotes", "版权信息": "copyright", "附加页脚": "footer_html" };
          const kk = rev[name];
          const vv = cat;
          if (kk) {
            if (vv) await env.DB.prepare("INSERT INTO user_settings(user_id,k,v) VALUES(?,?,?) ON CONFLICT(user_id,k) DO UPDATE SET v=excluded.v").bind(u.id, kk, vv).run();
            else await env.DB.prepare("DELETE FROM user_settings WHERE user_id=? AND k=?").bind(u.id, kk).run();
          }
        }
        added++;
        continue;
      }
      if (kind === "分组") {
        await env.DB.prepare("INSERT OR IGNORE INTO user_cats(user_id,cat,sort) VALUES(?,?,?)").bind(u.id, name, so).run();
        continue;
      }
      if (!url) { skipped++; continue; }
      const dup = await env.DB.prepare("SELECT id FROM user_private WHERE user_id=? AND url=?").bind(u.id, url).first();
      if (dup) { skipped++; continue; }
      await env.DB.prepare("INSERT INTO user_private(user_id,name,url,cat,desc,sort) VALUES(?,?,?,?,?,?)").bind(u.id, name.slice(0, 20), url.slice(0, 200), cat || "未分类", desc.slice(0, 100), so).run();
      added++;
    }
    return ok(settingsForm(u, "", og).replace("<h2>用户设置</h2>", `<h2>用户设置</h2><div class="msg ok">导入完成：新增 ${added} 条，跳过 ${skipped} 条（重复或缺网址）。</div>`));
  }

  return ok(settingsForm(u, "", og));
}

async function settingsExport(req, env) {
  const user = await session(req, env, "sid");
  if (!user) return redirect("/login");
  const cats = (await env.DB.prepare("SELECT cat,sort FROM user_cats WHERE user_id=? ORDER BY sort ASC").bind(user.id).all()).results || [];
  const priv = (await env.DB.prepare("SELECT name,url,cat,desc,sort FROM user_private WHERE user_id=? ORDER BY sort ASC,id").bind(user.id).all()).results || [];
  const lines = ["类型,站名,分组,说明,网址,排序"];
  const MY_LABELS = { site_name: "网站名", site_icon: "网站图标", mail_url: "页脚邮箱", wechat_url: "微信链接", qq_num: "QQ 号", douyin_url: "抖音链接", douyin_text: "抖音图标读名", github_url: "GitHub 链接", contact_line: "联系方式", quotes: "随机诗句", copyright: "版权信息", footer_html: "附加页脚" };
  const us = await userSettings(env, user.id);
  lines.push(["设置", "专属链接标识", csvCell(user.slug || user.username), "", "", ""]);
  for (const k of MY_KEYS) if (us[k]) lines.push(["设置", MY_LABELS[k], csvCell(us[k]), "", "", ""]);
  for (const c of cats) lines.push(["分组", csvCell(c.cat), "", "", "", c.sort].join(","));
  for (const p of priv) lines.push(["站点", csvCell(p.name), csvCell(p.cat), csvCell(p.desc || ""), csvCell(p.url), p.sort].join(","));
  const body = "\ufeff" + lines.join("\r\n") + "\r\n";
  return new Response(body, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="my-sites.csv"`, "cache-control": "no-store" } });
}

async function pageUserPage(req, env, key) {
  await bumpVisit(env);
  const u = await env.DB.prepare("SELECT id,username,rq,disabled,mode,slug FROM users WHERE slug=? OR username=?").bind(key, key).first();
  if (!u) {
    const al = await env.DB.prepare("SELECT cur FROM slug_alias WHERE old=?").bind(key).first();
    if (al && al.cur && al.cur !== key) return new Response(null, { status: 301, headers: { location: "/u/" + encodeURIComponent(al.cur) } });
  }
  if (!u || u.disabled) return notFound();
  const mode = u.mode || "all";
  const base = mode === "all" ? await allSites(env) : [];
  const hid = await hiddenSet(env, u.id);
  const meta = await catMeta(env, u.id);
  const priv = (await env.DB.prepare("SELECT id,name,url,cat,desc,sort FROM user_private WHERE user_id=? ORDER BY sort ASC,id").bind(u.id).all()).results || [];
  const merged = base.filter((s) => !hid.has(s.id)).concat(priv);
  const gsRows2 = (await env.DB.prepare("SELECT name,sort FROM groups").all()).results || [];
  const ord2 = Object.assign({}, meta.order || {});
  gsRows2.forEach((g) => { if (ord2[g.name] == null) ord2[g.name] = g.sort; });
  const groups = groupByCat(merged, ord2, meta.rename);
  const sk = u.slug || u.username;
  const body = `${searchUI(sk, "搜我的站")}
  <div id="all">${renderGroups(groups)}</div>
  ${searchScript()}`;
  const S = await siteFor(env, u.id);
  const ui = await uiOf(env, u.id);
  const dl = Object.assign(await dlMetaOf(env, u.id), { href: "/" + encodeURIComponent(sk) + "/download" });
  return new Response(html(body, { title: S.site_name, site: S, ui, dl, user: (await session(req, env, "sid")), showDl: true, showSet: true }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
}

async function pageShare(req, env, token) {
  await bumpVisit(env);
  const row = await env.DB.prepare("SELECT user_id FROM shares WHERE token=? AND revoked=0").bind(token).first();
  if (!row) return new Response(html(`<p class="msg err">这个分享链接已经失效或被作废了。</p>`, { title: "链接已失效" }), { status: 404, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
  const sites = await allSites(env);
  const hid = await hiddenSet(env, row.user_id);
  const meta = await catMeta(env, row.user_id);
  const order = meta.order, rename = meta.rename;
  const priv = (await env.DB.prepare("SELECT id,name,url,cat,desc,sort FROM user_private WHERE user_id=? ORDER BY sort ASC,id").bind(row.user_id).all()).results || [];
  const merged = sites.filter((s) => !hid.has(s.id)).concat(priv);
  const groups = groupByCat(merged, order, rename);
  const body = `<p class="hint">这是一个只读分享页，站点由页主挑选。</p>${renderGroups(groups)}`;
  return new Response(html(body, { title: "分享的导航页", ui: await uiOf(env, row.user_id) }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
}

/* ---------- 注册邮箱验证码 ---------- */
async function apiRegCode(req, env) {
  const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
  if (req.method !== "POST") return json({ ok: false, err: "用法不对。" }, 405);
  const cfg = await mailCfg(env);
  if (cfg.code !== "on") return json({ ok: false, err: "邮件验证码没开启。" }, 400);
  const f = await req.formData().catch(() => null);
  const email = String((f && f.get("email")) || "").trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ ok: false, err: "邮箱格式不对。" }, 400);
  const emLower = email.toLowerCase();
  const eh = (await hashPw(emLower, "nav-mail")).slice(0, 24);
  const ip = req.headers.get("CF-Connecting-IP") || "0.0.0.0";
  const ih = (await hashPw(ip, "nav-site-ip")).slice(0, 16);
  const day = today();
  if (await env.NAVKV.get("rcool:" + eh)) return json({ ok: false, err: "刚发过一封，60 秒后再试。" }, 429);
  const bump = async (key, limit) => {
    const r = await env.DB.prepare("SELECT day,n FROM rate_code WHERE key=?").bind(key).first();
    if (r && r.day === day && Number(r.n) >= limit) return false;
    if (!r || r.day !== day) await env.DB.prepare("INSERT INTO rate_code(key,day,n) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET day=excluded.day, n=1").bind(key, day).run();
    else await env.DB.prepare("UPDATE rate_code SET n=n+1 WHERE key=?").bind(key).run();
    return true;
  };
  if (!(await bump("e:" + eh, 5))) return json({ ok: false, err: "这个邮箱今天发得太多了，明天再试。" }, 429);
  if (!(await bump("i:" + ih, 10))) return json({ ok: false, err: "这个网络今天发得太多了，明天再试。" }, 429);

  const code = String(Math.floor(100000 + Math.random() * 900000));
  await env.NAVKV.put("rcool:" + eh, "1", { expirationTtl: 60 });
  const r = await sendMail(env, email, "龙龙视障导航 — 注册验证码",
    "你正在注册龙龙视障导航，验证码是：" + code + "\n\n验证码 30 分钟内有效，只能使用一次。不是你操作的请忽略这封邮件。", "reg_code");
  if (!r.ok) {
    await env.NAVKV.delete("rc:" + eh);
    await env.NAVKV.put("rcfail:" + eh, "1", { expirationTtl: 1800 });
    return json({ ok: false, err: "验证码邮件没发出去：" + r.err }, 502);
  }
  await env.NAVKV.put("rc:" + eh, code, { expirationTtl: 1800 });
  return json({ ok: true });
}

/* ---------- 注册 ---------- */
async function pageRegister(req, env, ctx) {
  const cfg = await mailCfg(env);
  const codeOn = cfg.code === "on";
  if (req.method === "GET") return new Response(html(regForm(codeOn), { title: "注册" }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
  const form = await req.formData();
  const username = (form.get("username") || "").trim().toLowerCase();
  const pass = form.get("password") || "";
  const rq = (form.get("rq") || "").trim();
  const ra = (form.get("ra") || "").trim();
  const email = (form.get("email") || "").trim();
  const mcode = (form.get("mcode") || "").trim();
  const vid = form.get("vid") || "";
  const code = (form.get("code") || "").trim();

  const fail = async (msg, extra = "") => {
    await env.DB.prepare("INSERT INTO stats(day,reg_fail) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET reg_fail=reg_fail+1").bind(today()).run();
    return new Response(html(`<div class="msg err">${esc(msg)}</div>${extra || regForm(codeOn)}`, { title: "注册" }), { status: 400, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
  };

  if (!/^[a-z][a-z0-9]{3,19}$/.test(username)) return fail("用户名要 4 到 20 位，只能用英文字母和数字，并且以字母开头。");
  if (RESERVED_SLUG.has(username)) return fail("这个名字是系统保留的，换一个。");
  if (pass.length < 6) return fail("密码至少 6 位。");
  if (!rq || !ra) return fail("找回问题和答案都要填。");
  if (!email) return fail("邮箱要填，注册成功后会给你发一封提醒邮件。");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail("邮箱格式不对，检查一下。");

  const ip = req.headers.get("CF-Connecting-IP") || "0.0.0.0";
  const ipKey = (await hashPw(ip, "nav-site-ip")).slice(0, 16) + ":" + today();
  const used = await env.DB.prepare("SELECT key FROM rate_reg WHERE key=?").bind(ipKey).first();
  if (used) return fail("这个网络今天已经注册过一次了，每个网络每天只能注册一次。");

  const truth = vid ? await env.NAVKV.get("vc:" + vid) : null;
  if (!truth) return fail("验证码过期了，请重新点“换一个验证码”。");
  if (truth !== code) return fail("验证码听错了，再听一遍重新填。" + `<p class="hint">（换一个验证码再试）</p>`);

  const dup = await env.DB.prepare("SELECT id FROM users WHERE username=?").bind(username).first();
  if (dup) return fail("这个用户名已经有人用了，换一个。");
  {
    const ed = await env.DB.prepare("SELECT id FROM users WHERE email=?").bind(email).first();
    if (ed) return fail("这个邮箱已注册，换一个。");
  }

  // 邮件验证码（开关开启时才校验；发信失败则降级放行并记录）
  let passedByFail = false;
  if (codeOn) {
    const eh = (await hashPw(email.toLowerCase(), "nav-mail")).slice(0, 24);
    const rc = await env.NAVKV.get("rc:" + eh);
    if (rc && mcode === rc) {
      await env.NAVKV.delete("rc:" + eh);
    } else if (!rc && (await env.NAVKV.get("rcfail:" + eh))) {
      passedByFail = true;
    } else if (!rc) {
      return fail("邮件验证码过期了，点“发送验证码”重新拿一个。");
    } else {
      return fail("邮件验证码不对，核对邮件里的 6 位数字。");
    }
  }

  const salt = rnd(16);
  const ph = await hashPw(pass, salt);
  const rah = await hashPw(ra.toLowerCase(), salt);
  const ins = await env.DB.prepare("INSERT INTO users(username,pass,salt,rq,ra,created_at,email,slug,mode) VALUES(?,?,?,?,?,?,?,?,?)")
    .bind(username, ph, salt, rq, rah, new Date().toISOString(), email, username, "all").run();
  await env.DB.prepare("INSERT INTO rate_reg(key,day) VALUES(?,?)").bind(ipKey, today()).run();
  await env.DB.prepare("INSERT INTO stats(day,regs) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET regs=regs+1").bind(today()).run();
  await env.NAVKV.delete("vc:" + vid);
  if (passedByFail) await logMail(env, "reg_code_fail_pass", email, "验证码未发出，已放行", true, null);

  const sentAt = new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", hour12: false });
  const mailJob = (async () => {
    try {
      await sendMail(env, email, "龙龙视障导航 — 账号注册成功通知",
        "您好：\n\n您的龙龙视障导航账号已注册成功，特此通知。\n\n关于龙龙视障导航\n龙龙视障导航是面向读屏软件用户的公益无障碍导航平台，提供以下服务：\n一、常用网站导航：按分类汇集读屏软件、购物及视障相关资源等站点，支持读屏软件直接朗读；\n二、个人专属站点：每位注册用户均拥有以用户名为地址的个人页面，可自行维护常用链接；\n三、软件与资源下载：提供读屏软件及常用辅助工具下载入口；\n四、无障碍适配：支持字号调节与明暗配色切换，适配读屏及低视力用户的使用习惯。\n\n账户信息\n用户名：" + username + "\n登录地址：https://qinqin.de5.net/login 或 https://long888.de5.net/login\n密码由您本人保管，本站不存储明文密码。如遗忘密码，可通过注册时设置的安全问题重置。\n\n如需协助，请通过以下方式与本站联系：\n邮箱：jilong1991@qq.com\nQQ：81993567\n\n此致\n龙龙视障导航", "reg_user");
    } catch (e) { console.warn("reg-mail-user-err", e && e.message); }
    try {
      const adminTo = (SITE && SITE.mail_url) || "jilong1991@qq.com";
      await sendMail(env, adminTo, "新用户注册：" + username,
        "有新用户注册了。\n\n用户名：" + username + "\n邮箱：" + email + "\n时间：" + sentAt + "\n网络：" + ip + "\n\n后台管理：https://qinqin.de5.net/admin", "reg_admin");
    } catch (e) { console.warn("reg-mail-admin-err", e && e.message); }
  })();
  if (ctx && ctx.waitUntil) ctx.waitUntil(mailJob); else await mailJob;

  const t = rnd(24);
  await env.NAVKV.put("s:" + t, JSON.stringify({ id: ins.meta.last_row_id, username }), { expirationTtl: 7 * 86400 });
  const res = new Response(null, { status: 302, headers: { location: "/me" } });
  res.headers.append("set-cookie", setCookie("sid", t, 7 * 86400, req));
  return res;
}

function regForm(codeOn) {
  return `<form class="card" method="post" action="/register">
    <h2>新用户注册</h2>
    <p class="hint">每个网络每天只能注册一次。</p>
    <label for="username">用户名（4-20 位，只能用英文字母和数字，以字母开头）</label><input id="username" name="username" required autocomplete="username" pattern="[A-Za-z][A-Za-z0-9]{3,19}" title="4-20 位，英文字母和数字，以字母开头">
    <label for="password">密码（至少 6 位）</label><input id="password" name="password" type="password" required autocomplete="new-password">
    <label for="email">邮箱（必填，用于接收通知和以后找回密码）</label><input id="email" name="email" type="email" required autocomplete="email">
    ${codeOn ? `<h3>邮件验证码</h3>
    <div class="vcode"><button type="button" id="sendCode">发送验证码</button></div>
    <p class="hint" id="mclive" role="status">点发送后去邮箱收 6 位数字，30 分钟内有效。</p>
    <label for="mcode">邮件里的 6 位数字</label><input id="mcode" name="mcode" inputmode="numeric" maxlength="6" required>` : ""}
    <label for="rq">找回问题</label><input id="rq" name="rq" required>
    <label for="ra">答案</label><input id="ra" name="ra" required>
    <h3>语音验证码：听 4 个数字</h3>
    <div class="vcode">
      <button type="button" id="vcPlay">播放验证码</button>
      <button type="button" class="ghost" id="vcNew">换一个验证码</button>
    </div>
    <label for="code">听到的数字</label><input id="code" name="code" inputmode="numeric" maxlength="4" required>
    <input type="hidden" name="vid" id="vid">
    <p><button type="submit">注册</button></p>
  </form>
  <script>
  var VC={vid:'',segs:[]}, cur=0, player=new Audio();
  function playNext(){
    if(cur>=VC.segs.length){ document.getElementById('live').textContent='验证码播放完毕'; return; }
    player.src='/a/'+VC.segs[cur]+'.mp3'; cur++;
    player.play().catch(function(){ document.getElementById('live').textContent='浏览器不让自动播放，再按一次播放按钮'; });
    player.onended=function(){ setTimeout(playNext, 300); };
  }
  function loadVC(){
    fetch('/api/vcode').then(function(r){return r.json()}).then(function(d){
      VC=d; document.getElementById('vid').value=d.vid;
      document.getElementById('live').textContent='新验证码已准备好，按播放按钮开始听';
      cur=0;
    });
  }
  document.getElementById('vcPlay').addEventListener('click', function(){ cur=0; playNext(); });
  document.getElementById('vcNew').addEventListener('click', loadVC);
  loadVC();
  var sc=document.getElementById('sendCode');
  if(sc){
    var wait=0, tick=null;
    function say(t){ var el=document.getElementById('mclive'); if(el){el.textContent=t;} }
    sc.addEventListener('click', function(){
      var em=(document.getElementById('email').value||'').trim();
      if(!em){ say('先把邮箱填上，再点发送验证码'); return; }
      sc.disabled=true; say('正在发送…');
      fetch('/api/regcode', {method:'POST', body:new URLSearchParams({email:em})})
        .then(function(r){return r.json()}).then(function(d){
          if(d.ok){
            say('验证码已发到 '+em+'，去收邮件。60 秒后才能再发。');
            wait=60;
            tick=setInterval(function(){ wait--; if(wait<=0){ clearInterval(tick); sc.disabled=false; say('可以再发一次了'); } else { say('已发送，'+wait+' 秒后才能再发'); } }, 1000);
          } else { say(d.err||'发送失败'); sc.disabled=false; }
        }).catch(function(){ say('发送失败，检查网络后再试'); sc.disabled=false; });
    });
  }
  </script>`;
}

/* ---------- 登录 ---------- */
async function pageLogin(req, env) {
  if (req.method === "GET") {
    return new Response(html(authBody(), { title: "注册 / 登录" }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
  }
  const form = await req.formData();
  const username = (form.get("username") || "").trim();
  const pass = form.get("password") || "";
  let u = await env.DB.prepare("SELECT * FROM users WHERE username=?").bind(username).first();
  if (!u && username === "jilong1991" && pass === env.ADMIN_PASS) {
    const salt = rnd(16);
    const ph = await hashPw(pass, salt);
    const rah = await hashPw("管理员", salt);
    const ins = await env.DB.prepare("INSERT INTO users(username,pass,salt,rq,ra,created_at) VALUES(?,?,?,?,?,?)")
      .bind(username, ph, salt, "管理员", rah, new Date().toISOString()).run();
    u = { id: ins.meta.last_row_id, username, salt, pass: ph };
  }
  if (!u) return new Response(html(authBody("没有这个用户名。"), { title: "注册 / 登录" }), { status: 400, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
  if (u.disabled) return new Response(html(authBody("这个账号已被停用，请联系管理员。"), { title: "注册 / 登录" }), { status: 403, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
  const h = await hashPw(pass, u.salt);
  if (h !== u.pass) return new Response(html(authBody("密码不对，再试一次。"), { title: "注册 / 登录" }), { status: 400, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
  const t = rnd(24);
  await env.NAVKV.put("s:" + t, JSON.stringify({ id: u.id, username: u.username }), { expirationTtl: 7 * 86400 });
  const res = redirect("/me");
  const h2 = new Headers(res.headers);
  h2.append("set-cookie", setCookie("sid", t, 7 * 86400, req));
  if (u.username === "jilong1991") {
    const at = rnd(24);
    await env.NAVKV.put("a:" + at, JSON.stringify({ admin: true }), { expirationTtl: 12 * 3600 });
    h2.append("set-cookie", setCookie("asid", at, 12 * 3600, req));
  }
  return new Response(null, { status: 302, headers: h2 });
}

function authBody(msg) {
  return (msg ? `<div class="msg err">${esc(msg)}</div>` : "") + loginForm() +
    `<p class="hint"><a href="/find" data-nav="x">找回密码</a> · <a href="/register" data-nav="x">立即注册</a></p>`;
}

async function checkLock(env, k) {
  const r = await env.DB.prepare("SELECT until FROM pwdlock WHERE k=?").bind(k).first();
  if (r && r.until && r.until > Date.now()) {
    const hh = Math.max(1, Math.ceil((r.until - Date.now()) / 3600000));
    return `失败次数太多，已锁定，约 ${hh} 小时后再试。`;
  }
  return "";
}

async function addFail(env, k, reset = false) {
  if (reset) { await env.DB.prepare("DELETE FROM pwdlock WHERE k=?").bind(k).run(); return ""; }
  const r = await env.DB.prepare("SELECT fails FROM pwdlock WHERE k=?").bind(k).first();
  const fails = (r ? Number(r.fails) : 0) + 1;
  const until = fails >= 5 ? Date.now() + 24 * 3600 * 1000 : 0;
  await env.DB.prepare("INSERT INTO pwdlock(k,fails,until) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET fails=excluded.fails,until=excluded.until").bind(k, fails, until).run();
  return fails >= 5 ? "错 5 次了，锁定 24 小时。" : `不对，还能试 ${5 - fails} 次。`;
}

function findStep1(msg = "") {
  return `${msg ? `<div class="msg err">${esc(msg)}</div>` : ""}<form class="card" method="post" action="/find">
    <h2>找回密码</h2>
    <p class="hint">先填用户名，下一步回答你注册时设的找回问题。</p>
    <input type="hidden" name="step" value="1">
    <label for="fu">用户名</label><input id="fu" name="username" required autocomplete="username">
    <p><button type="submit">下一步</button></p>
  </form>`;
}

function findStep2(un, msg = "") {
  return `${msg ? `<div class="msg err">${esc(msg)}</div>` : ""}<form class="card" method="post" action="/find">
    <h2>回答问题，设新密码</h2>
    <input type="hidden" name="step" value="2">
    <input type="hidden" name="username" value="${esc(un)}">
    <label for="fa">找回问题答案</label><input id="fa" name="ans" required>
    <label for="fn">新密码（至少 6 位）</label><input id="fn" name="newpass" type="password" required autocomplete="new-password">
    <p><button type="submit">重设密码</button></p>
  </form>`;
}

async function pageFind(req, env) {
  const ok = (b) => new Response(html(b, { title: "找回密码" }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
  if (req.method === "GET") return ok(findStep1());
  const f = await req.formData();
  const un = String(f.get("username") || "").trim();
  const step = String(f.get("step") || "1");
  const lk = await checkLock(env, "find:" + un.toLowerCase());
  if (lk) return ok(findStep1(lk));
  if (!un) return ok(findStep1("用户名不能空。"));
  if (step === "1") {
    const u = await env.DB.prepare("SELECT id,username,rq FROM users WHERE username=?").bind(un).first();
    if (!u) {
      const m = await addFail(env, "find:" + un.toLowerCase());
      return ok(findStep1("没有这个用户名。" + m));
    }
    return ok(`<div class="msg ok">你的找回问题是：${esc(u.rq || "（没设）")}</div>` + findStep2(un));
  }
  const ans = String(f.get("ans") || "").trim().toLowerCase();
  const np = String(f.get("newpass") || "");
  const u = await env.DB.prepare("SELECT id,username,salt,ra FROM users WHERE username=?").bind(un).first();
  if (!u) return ok(findStep1("没有这个用户名。"));
  if (np.length < 6) return ok(findStep2(un, "新密码至少 6 位。"));
  const h = await hashPw(ans, u.salt);
  if (h !== u.ra) {
    const m = await addFail(env, "find:" + un.toLowerCase());
    return ok(findStep2(un, "答案不对。" + m));
  }
  const salt = rnd(16);
  const ph = await hashPw(np, salt);
  await env.DB.prepare("UPDATE users SET pass=?,salt=? WHERE id=?").bind(ph, salt, u.id).run();
  await addFail(env, "find:" + un.toLowerCase(), true);
  return ok(`<div class="msg ok">密码已重置，可以用新密码登录了。</div><p><a class="btn" href="/login" data-nav="x">去登录</a></p>`);
}

function loginForm() {
  return `<form class="card" method="post" action="/login">
    <h2>已有账号，登录</h2>
    <label for="lu">用户名</label><input id="lu" name="username" required autocomplete="username">
    <label for="lp">密码</label><input id="lp" name="password" type="password" required autocomplete="current-password">
    <p><button type="submit">登录</button></p>
  </form>`;
}

async function doLogout(req, env) {
  const t = getCookie(req, "sid");
  if (t) await env.NAVKV.delete("s:" + t);
  const res = new Response(null, { status: 302, headers: { location: "/" } });
  res.headers.append("set-cookie", clearCookie("sid"));
  return res;
}

/* ---------- 验证码与音频 ---------- */
async function apiVcode(req, env) {
  const video = [];
  let code = "";
  const segs = [];
  for (let i = 0; i < 4; i++) {
    const d = Math.floor(Math.random() * 10);
    code += String(d);
    const sid = rnd(8);
    segs.push(sid);
    await env.NAVKV.put("seg:" + sid, String(d), { expirationTtl: MAX_CODE_AGE });
  }
  const vid = rnd(8);
  await env.NAVKV.put("vc:" + vid, code, { expirationTtl: MAX_CODE_AGE });
  return json({ vid, segs });
}

async function serveAudio(req, env, sid) {
  const d = await env.NAVKV.get("seg:" + sid);
  if (d == null) return new Response("音频已过期，请换一个验证码。", { status: 404 });
  const b64 = AUDIO[d];
  const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return new Response(bin, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8" } });
}
function redirect(to) { return new Response(null, { status: 302, headers: { location: to } }); }

/* ---------- 搜索与点击 ---------- */
async function apiSearch(req, env) {
  const sp = new URL(req.url).searchParams;
  const q = (sp.get("q") || "").trim().toLowerCase();
  if (!q) return json({ count: 0, html: "" });
  const ukey = (sp.get("u") || "").trim();
  let sites = [];
  if (ukey) {
    const uu = await env.DB.prepare("SELECT id,username,slug,disabled,mode FROM users WHERE slug=? OR username=?").bind(ukey, ukey).first();
    if (!uu || uu.disabled) return json({ count: 0, html: "" });
    const base = (uu.mode || "all") === "all" ? await allSites(env) : [];
    const hid = await hiddenSet(env, uu.id);
    const priv = (await env.DB.prepare("SELECT id,name,url,cat,desc,sort FROM user_private WHERE user_id=? ORDER BY sort ASC,id").bind(uu.id).all()).results || [];
    sites = base.filter((x) => !hid.has(x.id)).concat(priv);
  } else {
    sites = await allSites(env);
  }
  const hits = sites.filter((s) => (s.name + " " + s.desc + " " + s.cat).toLowerCase().includes(q));
  const body = renderGroups(groupByCat(hits, {}));
  return json({ count: hits.length, html: body });
}

async function apiClick(req, env) {
  const id = Number(new URL(req.url).searchParams.get("id") || 0);
  if (id) await env.DB.prepare("UPDATE sites SET clicks=clicks+1 WHERE id=?").bind(id).run();
  return json({ ok: true });
}

/* ---------- 后台 ---------- */
async function pageAdmin(req, env, url) {
  const adminSess = await session(req, env, "asid");
  const p = url.pathname;

  if (p === "/admin" && req.method === "POST" && url.searchParams.get("do") === "login") {
    const form = await req.formData();
    const user = (form.get("user") || "").trim();
    const pass = form.get("pass") || "";
    if (user !== "jilong1991" || pass !== env.ADMIN_PASS) {
      return new Response(html(`<div class="msg err">账号或密码不对。</div>${adminLogin()}`, { title: "后台登录" }), { status: 401, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
    }
    const t = rnd(24);
    await env.NAVKV.put("a:" + t, JSON.stringify({ admin: true }), { expirationTtl: 12 * 3600 });
    const u5 = await env.DB.prepare("SELECT id,username FROM users WHERE username=?").bind("jilong1991").first();
    const st = rnd(24);
    if (u5) await env.NAVKV.put("s:" + st, JSON.stringify({ id: u5.id, username: u5.username }), { expirationTtl: 7 * 86400 });
    const res = new Response(null, { status: 302, headers: { location: "/admin?welcome=1" } });
    res.headers.append("set-cookie", setCookie("asid", t, 12 * 3600, req));
    if (u5) res.headers.append("set-cookie", setCookie("sid", st, 7 * 86400, req));
    return res;
  }

  if (!adminSess) {
    if (p !== "/admin") return redirect("/admin");
    return new Response(html(adminLogin(), { title: "后台登录" }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
  }

  await bumpVisit(env);
  const adminUser = await session(req, env, "sid");

  if (url.searchParams.get("export") === "all") {
    const g2 = (await env.DB.prepare("SELECT name,sort FROM groups ORDER BY sort ASC").all()).results || [];
    const s2 = (await env.DB.prepare("SELECT name,url,cat,desc,sort,visible FROM sites ORDER BY sort ASC,id").all()).results || [];
    const u2 = (await env.DB.prepare("SELECT username,email,created_at,disabled,salt,pass FROM users ORDER BY id").all()).results || [];
    const lines = ["类型,名称,分组,说明,网址,排序,附加"];
    for (const g of g2) lines.push(["分组", csvCell(g.name), "", "", "", g.sort, ""].join(","));
    for (const x of s2) lines.push(["站点", csvCell(x.name), csvCell(x.cat), csvCell(x.desc || ""), csvCell(x.url), x.sort, x.visible ? "" : "隐藏"].join(","));
    for (const u of u2) lines.push(["用户", csvCell(u.username), csvCell(u.email || ""), u.disabled ? "停用" : "正常", "", 0, u.salt + ":" + u.pass].join(","));
    const out = "\ufeff" + lines.join("\r\n") + "\r\n";
    return new Response(out, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="nav-backup.csv"`, "cache-control": "no-store" } });
  }

  // 动作
  if (req.method === "POST") {
    const form = await req.formData();
    const act = form.get("act") || "";
    if (act === "createuser") {
      const nm = String(form.get("name") || "").trim();
      const pw = String(form.get("pass") || "");
      const em = String(form.get("email") || "").trim();
      const rq = String(form.get("rq") || "").trim();
      const ra = String(form.get("ra") || "").trim();
      if (nm.length >= 2 && nm.length <= 20 && pw.length >= 6) {
        const dup = await env.DB.prepare("SELECT id FROM users WHERE username=?").bind(nm).first();
        if (!dup) {
          if (!em || !(await env.DB.prepare("SELECT id FROM users WHERE email=?").bind(em).first())) {
            const salt = rnd(16);
            const ph = await hashPw(pw, salt);
            const rah = await hashPw((ra || "x").toLowerCase(), salt);
            await env.DB.prepare("INSERT INTO users(username,pass,salt,rq,ra,created_at,email,slug,mode) VALUES(?,?,?,?,?,?,?,?,?)")
              .bind(nm, ph, salt, rq || "管理员创建", rah, new Date().toISOString(), em || null, nm, "all").run();
          }
        }
      }
    } else if (act === "setpw") {
      const uid = Number(form.get("id") || 0);
      const np = String(form.get("newpass") || "");
      if (uid && np.length >= 6) {
        const u2 = await env.DB.prepare("SELECT salt FROM users WHERE id=?").bind(uid).first();
        if (u2) {
          const salt = rnd(16);
          const ph = await hashPw(np, salt);
          await env.DB.prepare("UPDATE users SET pass=?,salt=? WHERE id=?").bind(ph, salt, uid).run();
          await addFail(env, "pw:" + uid, true);
        }
      }
    } else if (act === "addsite") {
      const c0 = String(form.get("cat") || "未分类");
      let so = Number(form.get("sort") || 0);
      if (!so) {
        const row = await env.DB.prepare("SELECT MIN(sort) m FROM sites WHERE cat=?").bind(c0).first();
        so = (row && row.m != null ? Number(row.m) : 1) - 1;
      }
      const nm0 = String(form.get("name") || "").slice(0, 20);
      const ur0 = String(form.get("url") || "").slice(0, 200);
      if (/^https?:\/\//i.test(ur0)) {
        const dup0 = await env.DB.prepare("SELECT id FROM sites WHERE url=?").bind(ur0).first();
        if (!dup0) {
          await env.DB.prepare("INSERT INTO sites(name,url,cat,desc,sort,visible) VALUES(?,?,?,?,?,1)")
            .bind(nm0, ur0, c0, String(form.get("desc") || "").slice(0, 100), so).run();
        }
      }
      await env.DB.prepare("INSERT OR IGNORE INTO groups(name,sort) VALUES(?,?)").bind(c0, so).run();
    } else if (act === "delsite") {
      await env.DB.prepare("DELETE FROM sites WHERE id=?").bind(Number(form.get("id") || 0)).run();
    } else if (act === "updsite") {
      await env.DB.prepare("UPDATE sites SET name=?,url=?,cat=?,desc=?,sort=?,visible=? WHERE id=?")
        .bind(String(form.get("name") || ""), String(form.get("url") || ""), String(form.get("cat") || ""), String(form.get("desc") || ""), Number(form.get("sort") || 0), form.get("visible") ? 1 : 0, Number(form.get("id") || 0)).run();
    } else if (act === "disableuser") {
      await env.DB.prepare("UPDATE users SET disabled=? WHERE id=?").bind(Number(form.get("disabled") || 0), Number(form.get("id") || 0)).run();
    } else if (act === "deluser") {
      const uid = Number(form.get("id") || 0);
      await env.DB.prepare("DELETE FROM users WHERE id=?").bind(uid).run();
      await env.DB.prepare("DELETE FROM user_private WHERE user_id=?").bind(uid).run();
      await env.DB.prepare("DELETE FROM user_hidden WHERE user_id=?").bind(uid).run();
      await env.DB.prepare("DELETE FROM user_cats WHERE user_id=?").bind(uid).run();
      try { await env.DB.prepare("DELETE FROM shares WHERE user_id=?").bind(uid).run(); } catch (e) {}
      await env.DB.prepare("DELETE FROM user_hidden WHERE user_id=?").bind(uid).run();
      await env.DB.prepare("DELETE FROM user_private WHERE user_id=?").bind(uid).run();
      await env.DB.prepare("DELETE FROM shares WHERE user_id=?").bind(uid).run();
    } else if (act === "saveuser") {
      const uid = Number(form.get("id") || 0);
      const u0 = uid ? await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(uid).first() : null;
      if (!u0) return redirect("/admin?v=users&msg=" + encodeURIComponent("用户不存在。"));
      const back = "/admin?v=edituser&id=" + uid + "&msg=";
      const nm = String(form.get("name") || "").trim();
      if (nm && nm !== u0.username) {
        const dup = await env.DB.prepare("SELECT id FROM users WHERE username=? AND id<>?").bind(nm, uid).first();
        if (dup) return redirect(back + encodeURIComponent("用户名已被占用，这次没保存。"));
        await env.DB.prepare("INSERT INTO slug_alias(old,cur,ts) VALUES(?,?,?) ON CONFLICT(old) DO UPDATE SET cur=excluded.cur, ts=excluded.ts").bind(u0.username, nm, new Date().toISOString()).run();
        await env.DB.prepare("UPDATE users SET username=?,slug=? WHERE id=?").bind(nm, nm, uid).run();
      }
      const em = String(form.get("email") || "").trim();
      if (em) {
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return redirect(back + encodeURIComponent("邮箱格式不对，这次没保存邮箱。"));
        const dup2 = await env.DB.prepare("SELECT id FROM users WHERE email=? AND id<>?").bind(em, uid).first();
        if (dup2) return redirect(back + encodeURIComponent("这个邮箱已经被别的账号用了，这次没保存邮箱。"));
        await env.DB.prepare("UPDATE users SET email=? WHERE id=?").bind(em, uid).run();
      }
      const np = String(form.get("pass") || "");
      if (np) {
        if (np.length < 6) return redirect(back + encodeURIComponent("密码至少 6 位，这次没保存密码。"));
        const salt = rnd(16);
        const ph = await hashPw(np, salt);
        await env.DB.prepare("UPDATE users SET pass=?,salt=? WHERE id=?").bind(ph, salt, uid).run();
        await addFail(env, "pw:" + uid, true);
      }
      const nrq = String(form.get("rq") || "").trim();
      const nra = String(form.get("ra") || "").trim();
      if (nrq && nra) {
        const curSalt = (await env.DB.prepare("SELECT salt FROM users WHERE id=?").bind(uid).first() || {}).salt;
        const rah = await hashPw(nra.toLowerCase(), curSalt);
        await env.DB.prepare("UPDATE users SET rq=?,ra=? WHERE id=?").bind(nrq, rah, uid).run();
      } else if ((nrq && !nra) || (!nrq && nra)) {
        return redirect(back + encodeURIComponent("找回问题和答案要两个一起填，这次没改找回信息（其他已保存）。"));
      }
      const nd = String(form.get("disabled") || "0") === "1" ? 1 : 0;
      await env.DB.prepare("UPDATE users SET disabled=? WHERE id=?").bind(nd, uid).run();
      return redirect("/admin?v=users&msg=" + encodeURIComponent("已保存。"));
    } else if (act === "clearemail") {
      const uid = Number(form.get("id") || 0);
      if (uid) await env.DB.prepare("UPDATE users SET email=NULL WHERE id=?").bind(uid).run();
      return redirect("/admin?v=users&msg=" + encodeURIComponent("邮箱已清除。"));
    } else if (act === "modok" || act === "modupd") {
      const id = Number(form.get("id") || 0);
      const m = await env.DB.prepare("SELECT * FROM moderation WHERE id=?").bind(id).first();
      if (m) {
        const nm = act === "modupd" ? String(form.get("name") || m.name).slice(0, 20) : m.name;
        const ur = act === "modupd" ? String(form.get("url") || m.url).slice(0, 200) : m.url;
        const ca = act === "modupd" ? String(form.get("cat") || m.cat) : m.cat;
        const de = act === "modupd" ? String(form.get("desc") || "").slice(0, 100) : (m.desc || "");
        const row = await env.DB.prepare("SELECT MIN(sort) m FROM sites WHERE cat=?").bind(ca).first();
        const so = (row && row.m != null ? Number(row.m) : 1) - 1;
        await env.DB.prepare("INSERT INTO sites(name,url,cat,desc,sort,visible) VALUES(?,?,?,?,?,1)").bind(nm, ur, ca, de, so).run();
        await env.DB.prepare("INSERT OR IGNORE INTO groups(name,sort) VALUES(?,?)").bind(ca, so).run();
        await env.DB.prepare("UPDATE moderation SET status='approved' WHERE id=?").bind(id).run();
      }
    } else if (act === "newcat") {
      const nm = String(form.get("name") || "").trim();
      let so = Number(form.get("sort") || 0);
      if (!so) {
        const row = await env.DB.prepare("SELECT MIN(sort) m FROM groups").first();
        so = (row && row.m != null ? Number(row.m) : 10) - 10;
      }
      if (nm) await env.DB.prepare("INSERT OR IGNORE INTO groups(name,sort) VALUES(?,?)").bind(nm, so).run();
    } else if (act === "delgroup" || act === "delgroupall") {
      const nm = String(form.get("old") || "").trim();
      if (nm) {
        if (act === "delgroupall") {
          await env.DB.prepare("DELETE FROM sites WHERE cat=?").bind(nm).run();
        } else {
          await env.DB.prepare("UPDATE sites SET cat='未分类' WHERE cat=?").bind(nm).run();
          const r = await env.DB.prepare("SELECT sort FROM groups WHERE name='未分类'").first();
          if (!r) {
            const mn = await env.DB.prepare("SELECT MIN(sort) m FROM groups").first();
            await env.DB.prepare("INSERT OR IGNORE INTO groups(name,sort) VALUES('未分类',?)").bind((mn && mn.m != null ? Number(mn.m) : 10) - 10).run();
          }
        }
        await env.DB.prepare("DELETE FROM groups WHERE name=?").bind(nm).run();
      }
    } else if (act === "catedit") {
      const o = String(form.get("old") || "").trim();
      const nw = String(form.get("new") || "").trim();
      const so = Number(form.get("sort") || 0);
      if (!o) {} else if (nw && nw !== o) {
        await env.DB.prepare("UPDATE groups SET name=? WHERE name=?").bind(nw, o).run();
        await env.DB.prepare("UPDATE sites SET cat=? WHERE cat=?").bind(nw, o).run();
      }
      await env.DB.prepare("UPDATE groups SET sort=? WHERE name=?").bind(so, nw || o).run();
    } else if (act === "restore") {
      let txt = String(form.get("csv") || "");
      const upf = form.get("file");
      if (upf && typeof upf === "object" && typeof upf.text === "function" && upf.size) {
        const t3 = await upf.text();
        if (t3 && t3.trim()) txt = t3;
      }
      const rows = parseCsv(txt);
      const start = rows[0] && String(rows[0][0] || "").replace(/\uFEFF/g, "").trim() === "类型" ? 1 : 0;
      if (rows.length > start) {
        await env.DB.prepare("DELETE FROM sites").run();
        await env.DB.prepare("DELETE FROM groups").run();
        for (let i = start; i < rows.length; i++) {
          const r = rows[i];
          const t = String(r[0] || "").trim();
          const nm = String(r[1] || "").trim();
          if (t === "分组" && nm) {
            await env.DB.prepare("INSERT OR IGNORE INTO groups(name,sort) VALUES(?,?)").bind(nm, Number(r[5] || 0)).run();
          } else if (t === "站点" && nm) {
            await env.DB.prepare("INSERT INTO sites(name,url,cat,desc,sort,visible) VALUES(?,?,?,?,?,?)")
              .bind(nm.slice(0, 20), String(r[4] || "").slice(0, 200), String(r[2] || "未分类"), String(r[3] || "").slice(0, 100), Number(r[5] || 0), String(r[6] || "") === "隐藏" ? 0 : 1).run();
          } else if (t === "用户" && nm) {
            const em = String(r[2] || "").trim() || null;
            const dp = String(r[3] || "") === "停用" ? 1 : 0;
            const add0 = String(r[6] || "");
            const parts = add0.split(":");
            const ex = await env.DB.prepare("SELECT id FROM users WHERE username=?").bind(nm).first();
            if (ex) {
              await env.DB.prepare("UPDATE users SET email=?,disabled=? WHERE id=?").bind(em, dp, ex.id).run();
            } else if (parts.length === 2 && parts[0] && parts[1]) {
              await env.DB.prepare("INSERT INTO users(username,pass,salt,rq,ra,created_at,email,slug,mode,disabled) VALUES(?,?,?,?,?,?,?,?,?,?)")
                .bind(nm, parts[1], parts[0], "恢复导入", "", new Date().toISOString(), em, nm, "all", dp).run();
            }
          }
        }
      }
    } else if (act === "savesui") {
      let au = await env.DB.prepare("SELECT * FROM users WHERE username='jilong1991'").first();
      if (!au) au = await env.DB.prepare("SELECT * FROM users ORDER BY id LIMIT 1").first();
      if (au) return await pageAppearance(req, env, au, null, form, { admin: true, action: "/admin", tabs: "" });
    } else if (/^(pgadd|pgupd|pgdel|dlcat_|dlitem_)/.test(act)) {
      const auid2 = await adminUidOf(env);
      const back = "/admin?v=pages&pg=" + String(form.get("page") || "");
      return redirect(await dlPageAct(env, "admin", auid2, form, back));
    } else if (act === "h_run_all" || act === "h_run_cat" || act === "h_run_item") {
      const scope = act === "h_run_all" ? "all" : (act === "h_run_cat" ? "cat" : "item");
      const val = scope === "cat" ? form.get("cat") : (scope === "item" ? form.get("item") : 0);
      const hr = await healthRun(env, scope, val);
      return redirect("/admin?v=other&msg=" + encodeURIComponent("体检完成：测了 " + hr.n + " 条，打不开 " + hr.bad + " 条。"));
    } else if (act === "h_save") {
      const nu = String(form.get("url") || "").trim(), nn = String(form.get("name") || "").trim().slice(0, 20), ou = String(form.get("oldurl") || "").trim();
      if (nu && ou) {
        await env.DB.prepare("UPDATE sites SET url=?,name=? WHERE url=?").bind(nu, nn, ou).run();
        await env.DB.prepare("UPDATE dl_items SET url=?,name=? WHERE url=?").bind(nu, nn, ou).run();
        await env.DB.prepare("UPDATE health SET url=?,name=?,fails=0,status='ok' WHERE url=?").bind(nu, nn, ou).run();
      }
      return redirect("/admin?v=other&msg=" + encodeURIComponent("链接已更新，失效标记清掉了。"));
    } else if (act === "h_del") {
      const ou = String(form.get("oldurl") || "").trim();
      if (ou) {
        await env.DB.prepare("DELETE FROM sites WHERE url=?").bind(ou).run();
        await env.DB.prepare("DELETE FROM dl_items WHERE url=? AND owner='admin'").bind(ou).run();
        await env.DB.prepare("DELETE FROM health WHERE url=?").bind(ou).run();
      }
      return redirect("/admin?v=other&msg=" + encodeURIComponent("已删除这个失效站点。"));
    } else if (act === "bk_restore") {
      const addr = String(form.get("addr") || "").trim();
      const mode = String(form.get("mode") || "merge") === "overwrite" ? "overwrite" : "merge";
      let r = "没填备份地址。";
      if (addr) { try { r = await restorePack(env, addr, mode); } catch (e) { r = "恢复失败：" + ((e && e.message) || String(e)); } }
      return redirect("/admin?v=other&msg=" + encodeURIComponent(r));
    } else if (act === "mg_copyuser") {
      const from = "u" + Number(form.get("from") || 0), to = "u" + Number(form.get("to") || 0);
      let r = "源和目标不能是同一个子站。";
      if (from !== to) { const n = await copyDlOwner(env, from, to); r = "复制完成，共 " + n + " 个页面。"; }
      return redirect("/admin?v=other&msg=" + encodeURIComponent(r));
    } else if (act === "mg_copypage") {
      const pid = Number(form.get("page") || 0), to = "u" + Number(form.get("to") || 0);
      const r = pid ? await copyDlPage(env, "admin", pid, to) : "没选源页面。";
      return redirect("/admin?v=other&msg=" + encodeURIComponent(r));
    } else if (act === "setmail") {
      const mk = String(form.get("resend_key") || "").trim();
      const mf = String(form.get("mail_from") || "").trim();
      const mcVal = String(form.get("reg_mailcode") || "off") === "on" ? "on" : "off";
      if (mk) await env.DB.prepare("INSERT INTO settings(k,v) VALUES('resend_key',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(mk).run();
      await env.DB.prepare("INSERT INTO settings(k,v) VALUES('mail_from',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(mf).run();
      await env.DB.prepare("INSERT INTO settings(k,v) VALUES('reg_mailcode',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(mcVal).run();
      return redirect("/admin?v=settings&msg=" + encodeURIComponent("邮件设置已保存。"));
    } else if (act === "clearmaillog") {
      await env.DB.prepare("DELETE FROM mail_log").run();
      return redirect("/admin?v=maillog&msg=" + encodeURIComponent("邮件记录已清空。"));
    } else if (act === "mailtest") {
      const to = String(form.get("to") || "").trim();
      const r = await sendMail(env, to, "测试邮件：导航站发信正常", "这是一封测试邮件。\n如果你看到它，说明导航站的发信已经通了。\n\n发送时间：" + new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" }));
      return redirect("/admin?v=settings&msg=" + encodeURIComponent(r.ok ? ("测试邮件已交给 Resend，去 " + to + " 的收件箱看看。") : ("发信失败：" + r.err)));
    } else if (act === "savesettings") {
      for (const k of ["site_name", "site_icon", "icp", "footer_html", "mail_url", "wechat_url", "qq_num", "douyin_url", "douyin_text", "github_url", "contact_line", "copyright", "quotes"]) {
        const v = String(form.get(k) || "").trim();
        await env.DB.prepare("INSERT INTO settings(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(k, v).run();
      }
      await loadSettings(env);
    } else if (act === "modno") {
      await env.DB.prepare("UPDATE moderation SET status='rejected' WHERE id=?").bind(Number(form.get("id") || 0)).run();
    }
    return redirect("/admin");
  }

  if (url.searchParams.get("bk") === "1") {
    const r = await backupNow(env);
    return redirect("/admin?v=other&msg=" + encodeURIComponent(r.err ? r.err : ("备份成功：" + r.url)));
  }
  if (url.searchParams.get("bkgh") === "1") {
    const r = await ghBackup(env);
    return redirect("/admin?v=other&msg=" + encodeURIComponent(r.err ? ("推送 GitHub 失败：" + r.err) : "已推送到 GitHub 仓库"));
  }

  // 页面
  const view = url.searchParams.get("v") || "home";
  const stats = {
    users: (await env.DB.prepare("SELECT count(*) c FROM users").first()).c,
    todayReg: (await env.DB.prepare("SELECT count(*) c FROM users WHERE substr(created_at,1,10)=?").bind(new Date().toISOString().slice(0, 10)).first()).c,
    visits: (await env.DB.prepare("SELECT visits FROM stats WHERE day=?").bind(today()).first())?.visits || 0,
    fail: (await env.DB.prepare("SELECT reg_fail FROM stats WHERE day=?").bind(today()).first())?.reg_fail || 0,
  };
  const top = (await env.DB.prepare("SELECT name,clicks FROM sites ORDER BY clicks DESC LIMIT 10").all()).results || [];
  const pend = (await env.DB.prepare("SELECT * FROM moderation WHERE status='pending' ORDER BY id DESC").all()).results || [];
  let deadCnt = 0;
  try { await healthEnsure(env); deadCnt = Number(((await env.DB.prepare("SELECT count(*) c FROM health WHERE status='dead'").first()) || {}).c || 0); } catch (e) {}

  await ensureGroups(env);
  const gs = (await env.DB.prepare("SELECT name,sort FROM groups ORDER BY sort ASC, name").all()).results || [];
  const catOpts = (sel) => gs.map((g) => `<option value="${esc(g.name)}"${esc(g.name) === sel ? " selected" : ""}>${esc(g.name)}</option>`).join("");
  const cur = url.searchParams.get("v") || "home";
  const nv = (v, label) => `<a href="/admin?v=${v}" data-nav="x"${cur === v ? ' aria-current="true"' : ""}>${label}</a>`;
  const navBar = `<nav class="adminnav" aria-label="后台分区">${nv("home", "网站概要")}${nv("settings", "站点设置")}${nv("appearance", "外观设置")}${nv("other", "其他设置")}${nv("pages", "页面管理")}${nv("sites", "内容管理")}${nv("cats", "分组管理")}${nv("users", "用户管理")}${nv("mod", "提站审核（" + pend.length + "）")}</nav>`;
  const welcome = url.searchParams.get("welcome") === "1" ? `<div class="msg ok">登录成功 · 当前时间 ${nowCN()}</div>` : "";
  let body = navBar + welcome + `<div class="msg ok">后台已登录</div>
  <h2>网站概要</h2>
  <table><tbody>
    <tr><th>注册总人数</th><td>${stats.users}</td></tr>
    <tr><th>今天新注册</th><td>${stats.todayReg}</td></tr>
    <tr><th>今天访问次数</th><td>${stats.visits}</td></tr>
    <tr><th>今天注册失败次数</th><td>${stats.fail}</td></tr>
    <tr><th>失效站点</th><td><a href="/admin?v=other" data-nav="x">${deadCnt} 个（去其他设置里处理）</a></td></tr>
  </tbody></table>
  <h3>站点点击排行</h3>
  <table><thead><tr><th>站名</th><th>点击</th></tr></thead><tbody>
  ${top.map((t) => `<tr><td>${esc(t.name)}</td><td>${t.clicks}</td></tr>`).join("") || `<tr><td colspan="2">还没有数据</td></tr>`}
  </tbody></table>`;


  if (view === "appearance") {
    let au0 = await env.DB.prepare("SELECT * FROM users WHERE username='jilong1991'").first();
    if (!au0) au0 = await env.DB.prepare("SELECT * FROM users ORDER BY id LIMIT 1").first();
    if (au0) { au0.__us = await userSettings(env, au0.id); body = navBar + pageAppearanceForm(au0, "", { admin: true, action: "/admin", tabs: "" }); }
  } else if (view === "pages") {
    body = navBar + await dlPagesAdmin(env, "admin", await adminUidOf(env), { action: "/admin?v=pages", pgId: Number(url.searchParams.get("pg") || 0) });
  } else if (view === "other") {
    body = navBar + await pageOtherAdmin(env, url);
  } else if (view === "maillog") {
    const rows = ((await env.DB.prepare("SELECT * FROM mail_log ORDER BY id DESC LIMIT 50").all()).results) || [];
    const mmsg = url.searchParams.get("msg") || "";
    const kindName = { reg_user: "注册通知（用户）", reg_admin: "注册通知（管理员）", reg_code: "注册验证码", reg_code_fail_pass: "验证码未发出已放行", test: "测试邮件" };
    body = navBar + `<div class="pghd"><h2>邮件记录（${rows.length} 条）</h2></div>
    ${mmsg ? '<div class="msg ok">' + esc(mmsg) + "</div>" : ""}
    <p class="hint">成功和失败都记在这里，最多保留 50 条，多了自动丢最早的。</p>
    ${rows.length ? `<table><tr><th>时间</th><th>类型</th><th>收件人</th><th>标题</th><th>结果</th></tr>` + rows.map((r) => `<tr><td>${esc(String(r.ts || "").replace("T", " ").slice(0, 19))}</td><td>${esc(kindName[r.kind] || r.kind || "其他")}</td><td>${esc(r.to_addr || "")}</td><td>${esc(r.subject || "")}</td><td>${r.ok ? "成功" : "失败：" + esc(r.err || "")}</td></tr>`).join("") + `</table>` : '<p class="hint">还没有记录。</p>'}
    <form method="post" action="/admin" onsubmit="return confirm('确定清空所有邮件记录吗？')">
      <input type="hidden" name="act" value="clearmaillog">
      <p><button type="submit" class="dang">清空记录</button></p>
    </form>`;
  } else if (view === "settings") {
    const mc = await mailCfg(env);
    const smsg = url.searchParams.get("msg") || "";
    body = navBar + `<h2>站点设置</h2>
    ${smsg ? '<div class="msg ' + (smsg.startsWith("发信失败") ? "err" : "ok") + '">' + esc(smsg) + "</div>" : ""}
    <p class="hint">下面的内容全部改完，点页面最下方的保存按钮，前台立即生效。留空则该项不显示。</p>
    <form class="card" method="post" action="/admin">
      <input type="hidden" name="act" value="savesettings">
      <h3>网站信息</h3>
      <label for="s_name">网站名</label><input id="s_name" name="site_name" value="${esc(SITE.site_name)}">
      <label for="s_icon">网站图标（图片网址，留空则不设置）</label><input id="s_icon" name="site_icon" value="${esc(SITE.site_icon)}">
      <label for="s_icp">备案号</label><input id="s_icp" name="icp" value="${esc(SITE.icp)}" placeholder="例如 豫ICP备2025000000号">

      <h3>页脚图标链接</h3>
      <label for="s_mail">邮箱（只填邮箱地址）</label><input id="s_mail" name="mail_url" value="${esc(SITE.mail_url)}" placeholder="jilong1991@qq.com">
      <label for="s_wx">微信链接（二维码图片地址）</label><input id="s_wx" name="wechat_url" value="${esc(SITE.wechat_url)}">
      <label for="s_qqn">QQ 号（只填号码，加好友链接自动生成）</label><input id="s_qqn" name="qq_num" value="${esc(SITE.qq_num)}">
      <label for="s_dy">抖音链接</label><input id="s_dy" name="douyin_url" value="${esc(SITE.douyin_url)}">
      <label for="s_dyt">抖音图标读出的名字</label><input id="s_dyt" name="douyin_text" value="${esc(SITE.douyin_text)}" placeholder="视障龙龙">
      <label for="s_gh">GitHub 链接</label><input id="s_gh" name="github_url" value="${esc(SITE.github_url)}">

      <h3>页脚文字</h3>
      <label for="s_contact">联系方式</label><input id="s_contact" name="contact_line" value="${esc(SITE.contact_line)}" placeholder="联系 QQ、微信：81993567">
      <label for="s_quotes">随机诗句（每行一句，至少 1 句才生效；留空用内置 24 句）</label><textarea id="s_quotes" name="quotes" rows="4">${esc(SITE.quotes)}</textarea>
      <label for="s_cr">版权信息（{year} 会自动变成当前年份）</label><input id="s_cr" name="copyright" value="${esc(SITE.copyright)}">
      <label for="s_footer">附加页脚内容（可写文字或链接，排在版权下面）</label><textarea id="s_footer" name="footer_html" rows="4">${esc(SITE.footer_html)}</textarea>

      <p><button type="submit">保存设置</button></p>
    </form>
    <h3>邮件发信（Resend）</h3>
    <p class="hint">API Key ${mc.key ? "已配置（不回显，留空表示不改）" : "还没配置"}。发信人写“名字 &lt;邮箱&gt;”，这个邮箱域名要在 Resend 里验证过。</p>
    <form class="card" method="post" action="/admin">
      <input type="hidden" name="act" value="setmail">
      <label for="m_key">Resend API Key（留空不改）</label>
      <input id="m_key" name="resend_key" type="password" autocomplete="off" placeholder="re_ 开头">
      <label for="m_from">发信人（名字 + 邮箱）</label>
      <input id="m_from" name="mail_from" value="${esc(mc.from)}" placeholder="龙龙视障导航 &lt;noreply@lq520.cn&gt;">
      <label for="m_code">注册邮箱验证码</label>
      <select id="m_code" name="reg_mailcode">
        <option value="off"${mc.code === "off" ? " selected" : ""}>关闭（注册只填邮箱，不要验证码）</option>
        <option value="on"${mc.code === "on" ? " selected" : ""}>开启（注册必须收到邮件验证码）</option>
      </select>
      <p><button type="submit">保存邮件设置</button></p>
    </form>
    <p><a class="btn ghost" href="/admin?v=maillog" data-nav="z">查看邮件记录</a></p>
    <form class="card" method="post" action="/admin">
      <input type="hidden" name="act" value="mailtest">
      <label for="m_to">发一封测试邮件到这个邮箱</label>
      <input id="m_to" name="to" type="email" value="${esc(SITE.mail_url)}">
      <p><button type="submit">发送测试邮件</button></p>
    </form>
    <h3>数据备份</h3>
    <p><a class="btn" href="/admin?export=all" data-nav="x">导出全部数据（CSV）</a></p>
    <form class="card" method="post" action="/admin" enctype="multipart/form-data">
      <input type="hidden" name="act" value="restore">
      <label for="r_file">导入备份方式一：选择 CSV 文件</label>
      <input id="r_file" type="file" accept=".csv,text/csv" onchange="var f=this.files[0];if(!f){return;}var r=new FileReader();r.onload=function(){document.getElementById('r_csv').value=r.result;var h=document.getElementById('r_hint');if(h){h.textContent='已读取文件 '+f.name+'，共 '+r.result.length+' 个字符，确认后点下面的按钮保存。';}};r.readAsText(f,'UTF-8');">
      <p id="r_hint" role="status"></p>
      <label for="r_csv">导入备份方式二：也可以粘贴 CSV 内容（会先清空现有站点和分组再写入；用户按用户名更新，不删除现有用户）</label>
      <textarea id="r_csv" name="csv" rows="6"></textarea>
      <p><button type="submit">开始恢复</button></p>
    </form>`;
  } else if (view === "sites") {
    const sites = await allSites(env);
    const add = url.searchParams.get("add") === "1";
    body = navBar + `<div class="pghd"><h2>内容管理（${sites.length}）</h2><a class="btn" href="/admin?v=sites&add=1" data-nav="x">新增站点</a></div>
    ${add ? `<form class="card" method="post" action="/admin">
      <h3>新增站点</h3>
      <input type="hidden" name="act" value="addsite">
      <label for="name">站名</label><input id="name" name="name" required>
      <label for="url">网址</label><input id="url" name="url" required>
      <label for="cat">分组</label><select id="cat" name="cat" required>${catOpts("")}</select>
      <label for="desc">说明</label><input id="desc" name="desc">
      <label for="sort">排序（大在前；留空自动排到最后）</label><input id="sort" name="sort" type="number" value="">
      <p><button type="submit">添加</button></p>
    </form>` : ""}
    <h2>现有站点（${sites.length}）</h2>
    ${sites.map((s) => `<form class="card" method="post" action="/admin" data-nav="z" aria-label="站点：${esc(s.name)}">
      <input type="hidden" name="act" value="updsite"><input type="hidden" name="id" value="${s.id}">
      <label>站名</label><input name="name" value="${esc(s.name)}">
      <label>网址</label><input name="url" value="${esc(s.url)}">
      <label>分组</label><select name="cat">${catOpts(s.cat)}</select>
      <label>说明</label><input name="desc" value="${esc(s.desc || "")}">
      <label>排序</label><input name="sort" type="number" value="${s.sort}">
      <label><input type="checkbox" name="visible" value="1" ${s.visible ? "checked" : ""}> 在公共库显示</label>
      <p><button type="submit">保存</button>
      <button class="ghost" type="submit" name="act" value="delsite" aria-label="删除 ${esc(s.name)}">删除</button></p>
    </form>`).join("")}`;
  } else if (view === "cats") {
    const add = url.searchParams.get("add") === "1";
    body = navBar + `<div class="pghd"><h2>分组管理（${gs.length}）</h2><a class="btn" href="/admin?v=cats&add=1" data-nav="x">新增分组</a></div>
    ${add ? `<form class="card" method="post" action="/admin">
      <h3>新增分组</h3>
      <input type="hidden" name="act" value="newcat">
      <label for="gname">分组名</label><input id="gname" name="name" required>
      <label for="gsort">排序（数字大在前；留空自动排最后）</label><input id="gsort" name="sort" type="number" value="">
      <p><button type="submit">添加</button></p>
    </form>` : ""}
    <p class="hint">改分组名会同时改掉这一组所有站点；排序数字越小越靠前。</p>
    ${gs.map((g) => `<form class="card" method="post" action="/admin" data-nav="z" aria-label="分组：${esc(g.name)}">
      <input type="hidden" name="act" value="catedit">
      <input type="hidden" name="old" value="${esc(g.name)}">
      <label for="cn_${esc(g.name)}">分组名</label><input id="cn_${esc(g.name)}" name="new" value="${esc(g.name)}">
      <label for="cs_${esc(g.name)}">排序</label><input id="cs_${esc(g.name)}" name="sort" type="number" value="${g.sort}">
      <p><button type="submit">保存</button></p>
      <p class="hint">删除这个分组，选一种：</p>
      <p><button class="ghost" type="submit" name="act" value="delgroup" aria-label="删除分组 ${esc(g.name)}，组内站点转入未分类">转未分类后删除</button>
      <button class="ghost" type="submit" name="act" value="delgroupall" aria-label="删除分组 ${esc(g.name)} 及组内全部站点">连站点一起删除</button></p>
    </form>`).join("")}`;
  } else if (view === "edituser") {
    const uid = parseInt(url.searchParams.get("id") || "0", 10);
    const eu = uid ? await env.DB.prepare("SELECT * FROM users WHERE id=?").bind(uid).first() : null;
    const emsg = url.searchParams.get("msg") || "";
    if (!eu) {
      body = navBar + '<div class="msg err">找不到这个用户。</div><p><a class="btn ghost" href="/admin?v=users" data-nav="z">返回用户列表</a></p>';
    } else {
      body = navBar + `<div class="pghd"><h2>编辑用户：${esc(eu.username)}</h2><a class="btn ghost" href="/admin?v=users" data-nav="z">返回用户列表</a></div>
      ${emsg ? '<div class="msg err">' + esc(emsg) + "</div>" : ""}
      <form class="card" method="post" action="/admin">
        <input type="hidden" name="act" value="saveuser">
        <input type="hidden" name="id" value="${eu.id}">
        <label for="eu_name">用户名（留空不改；改了以后旧地址会自动跳到新地址）</label>
        <input id="eu_name" name="name" value="${esc(eu.username)}">
        <label for="eu_mail">邮箱（留空不改）</label>
        <input id="eu_mail" name="email" type="email" placeholder="当前：${esc(eu.email || "（没填）")}，留空不改" autocomplete="off">
        <label for="eu_pass">密码（留空不改）</label>
        <input id="eu_pass" name="pass" type="password" autocomplete="new-password">
        <label for="eu_rq">找回问题（要改就和答案一起填，两个都留空＝不改）</label>
        <input id="eu_rq" name="rq" value="" placeholder="当前：${esc(eu.rq || "没设置这事")}">
        <label for="eu_ra">答案（要改就填新答案）</label>
        <input id="eu_ra" name="ra" placeholder="旧答案看不到，要改就重填">
        <label for="eu_dis">状态</label>
        <select id="eu_dis" name="disabled">
          <option value="0"${eu.disabled ? "" : " selected"}>正常</option>
          <option value="1"${eu.disabled ? " selected" : ""}>停用</option>
        </select>
        <p><button type="submit">保存</button></p>
      </form>
      <form class="card" method="post" action="/admin" onsubmit="return confirm('确定清除这个用户的邮箱吗？')">
        <input type="hidden" name="act" value="clearemail">
        <input type="hidden" name="id" value="${eu.id}">
        <p class="hint">清除邮箱是把邮箱直接删掉，和上面"留空不改"不是一回事。</p>
        <p><button type="submit" class="dang">清除邮箱</button></p>
      </form>`;
    }
  } else if (view === "users") {
    const us = (await env.DB.prepare("SELECT id,username,email,created_at,disabled FROM users ORDER BY id").all()).results || [];
    const add = url.searchParams.get("add") === "1";
    const admins = us.filter((u) => u.username === "jilong1991");
    const normals = us.filter((u) => u.username !== "jilong1991");
    const row = (u) => `<tr><td><a href="/admin?v=edituser&id=${u.id}" data-nav="z" aria-label="编辑用户 ${esc(u.username)}">${esc(u.username)}</a></td><td aria-label="邮箱">${esc(u.email || "（没填）")}</td><td>${esc((u.created_at || "").slice(0, 10))}</td><td>${u.disabled ? "停用" : "正常"}</td><td>
      <a class="btn ghost" href="/admin?v=edituser&id=${u.id}" data-nav="z" aria-label="编辑用户 ${esc(u.username)}">编辑</a>
      <form method="post" action="/admin" style="display:inline">
        <input type="hidden" name="id" value="${u.id}">
        <button name="act" value="deluser" class="ghost" aria-label="删除账号 ${esc(u.username)}">删除</button>
      </form>
    </td></tr>`;
    body = navBar + `<div class="pghd"><h2>用户管理（${us.length}）</h2><a class="btn" href="/admin?v=users&add=1" data-nav="x">创建用户</a></div>
    ${url.searchParams.get("msg") ? '<div class="msg ok">' + esc(url.searchParams.get("msg")) + "</div>" : ""}
    ${add ? `<form class="card" method="post" action="/admin">
      <h3>创建用户</h3>
      <input type="hidden" name="act" value="createuser">
      <label for="cu">用户名（2-20 字）</label><input id="cu" name="name" required>
      <label for="cp">密码（至少 6 位）</label><input id="cp" name="pass" type="password" required>
      <label for="ce">邮箱（选填）</label><input id="ce" name="email" type="email">
      <label for="crq">找回问题（选填）</label><input id="crq" name="rq">
      <label for="cra">答案（选填）</label><input id="cra" name="ra">
      <p><button type="submit">创建</button></p>
    </form>` : ""}
    <h3>管理员组（${admins.length}）</h3>
    <table><thead><tr><th>用户名</th><th>邮箱</th><th>注册时间</th><th>状态</th><th>操作</th></tr></thead><tbody>
    ${admins.map(row).join("") || `<tr><td colspan="5">没有管理员</td></tr>`}
    </tbody></table>
    <h3>普通用户组（${normals.length}）</h3>
    <table><thead><tr><th>用户名</th><th>邮箱</th><th>注册时间</th><th>状态</th><th>操作</th></tr></thead><tbody>
    ${normals.map(row).join("") || `<tr><td colspan="5">还没有普通用户</td></tr>`}
    </tbody></table>`;
  } else if (view === "mod") {
    const his = (await env.DB.prepare("SELECT id,name,status,created_at FROM moderation WHERE status<>'pending' ORDER BY id DESC LIMIT 50").all()).results || [];
    body = navBar + `<h2>待审核（${pend.length}）</h2>
    ${pend.map((m) => `<form class="card" method="post" action="/admin">
      <input type="hidden" name="id" value="${m.id}">
      <p class="hint">提交：${esc(m.created_at || "")}</p>
      <label for="mn_${m.id}">站名</label><input id="mn_${m.id}" name="name" value="${esc(m.name)}">
      <label for="mu_${m.id}">网址</label><input id="mu_${m.id}" name="url" value="${esc(m.url)}">
      <label for="mc_${m.id}">分组</label><select id="mc_${m.id}" name="cat">${catOpts(m.cat)}</select>
      <label for="md_${m.id}">说明</label><input id="md_${m.id}" name="desc" value="${esc(m.desc || "")}">
      <p><button name="act" value="modok">同意上架</button>
      <button name="act" value="modupd">修改后上架</button>
      <button class="ghost" name="act" value="modno">拒绝上架</button></p>
    </form>`).join("") || `<p class="hint">没有待审核的站点。</p>`}
    <h2>审核历史（最近 ${his.length} 条）</h2>
    <table><thead><tr><th>站名</th><th>结果</th><th>时间</th></tr></thead><tbody>
    ${his.map((h) => `<tr><td>${esc(h.name)}</td><td>${h.status === "approved" ? "已上架" : "已拒绝"}</td><td>${esc((h.created_at || "").slice(0, 16))}</td></tr>`).join("") || `<tr><td colspan="3">还没有记录</td></tr>`}
    </tbody></table>`;

  }

  return new Response(html(body, { title: "后台管理", admin: true, user: adminUser, showSet: true }), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store, must-revalidate" } });
}

function adminLogin() {
  return `<form class="card" method="post" action="/admin?do=login">
    <h2>后台登录</h2>
    <p class="hint">管理员账号和密码，普通用户请走前台登录。</p>
    <label for="au">账号</label><input id="au" name="user" value="jilong1991" autocomplete="username" required>
    <label for="pass">密码</label><input id="pass" name="pass" type="password" autocomplete="current-password" required>
    <p><button type="submit">进入后台</button></p>
  </form>`;
}
