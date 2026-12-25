#!/usr/bin/env python3
"""launch-board 的资料工具，只用 Python 标准库（3.9 以上）。

  python3 board.py init  <资料夹> [--demo]            建立新的排程台；--demo 放 12 支虚构的示范视频
  python3 board.py sync  <资料夹>                     检查 videos.csv，生成网页要的资料
  python3 board.py mark  <资料夹> <ID> <平台> <状态> [时间]   改一格，例：mark . v01 抖音 排程 "2026-01-02 21:00"
  python3 board.py site  <资料夹>                     用新版网页覆盖 index.html、app.css、app.js

只读写 <资料夹> 里的文件，不连网络，不上传任何东西。
"""
import csv, datetime as dt, hashlib, io, json, pathlib, re, shutil, sys
from zoneinfo import ZoneInfo

ASSETS = pathlib.Path(__file__).resolve().parent.parent / "assets"
SITE = ("index.html", "app.css", "app.js")
BASE = ["ID", "类型", "标题", "分类", "系列", "时长", "时效", "观看", "链接", "备注"]
WORDS = {"已发": "done", "排程": "sched", "等平台": "wait", "该发": "todo", "可发": "ok", "改版": "fix", "不发": "no", "待定": "ask"}
TIMED = ("已发", "排程")
LIMIT = 256 * 1024  # claude.ai 资料库单份上限


def stop(msg):
    sys.exit("错误：" + msg)


def load(d):
    f = d / "config.json"
    if not f.exists():
        stop(f"{f} 不存在，先跑 init")
    try:
        c = json.loads(f.read_text(encoding="utf-8"))
    except ValueError as e:
        stop(f"config.json 格式不对：{e}")
    names = [p.get("name", "") for p in c.get("platforms", [])]
    if not names or len(set(names)) != len(names):
        stop("config.json 的 platforms 是空的，或名字重复")
    for n in names:
        if not n or re.search(r"""[<>"'&|,/\\]""", n) or n in BASE:
            stop(f"平台名字不能用：{n!r}")
    for p in c["platforms"]:
        if p.get("url") and not p["url"].startswith("https://"):
            stop(f"{p['name']} 的 url 要以 https:// 开头")
    slots = c.get("slots") or stop("config.json 没有 slots")
    for t in [s.get("t", "") for s in slots] + [t for p in c["platforms"] for t in p.get("extraSlots", [])]:
        if not re.fullmatch(r"([01]\d|2[0-3]):[0-5]\d", t):
            stop(f"时段要写成 HH:MM：{t!r}")
    try:
        ZoneInfo(c.get("timezone", ""))
    except Exception:
        stop(f"不认识的时区 {c.get('timezone')!r}（例：Asia/Shanghai；Windows 可能要先 pip install tzdata）")
    return c


def now(c):
    return dt.datetime.now(ZoneInfo(c["timezone"])).replace(tzinfo=None, second=0, microsecond=0)


def stamp(s):
    """'2026-01-02 21:00' → '2026-01-02T21:00'；格式不对回传 None"""
    try:
        return dt.datetime.strptime(s.strip().replace("T", " "), "%Y-%m-%d %H:%M").strftime("%Y-%m-%dT%H:%M")
    except ValueError:
        return None


def key(i):
    return i if re.fullmatch(r"[A-Za-z0-9_-]{1,64}", i) else "k-" + hashlib.sha1(i.encode()).hexdigest()[:12]


def cell(v, p, long):
    v = v.strip()
    if not v:
        return {"s": "no" if p.get("longOnly") and not long else "todo"}, None
    w, _, t = v.partition(" ")
    if w not in WORDS:
        return None, f"看不懂「{v}」，只能用：{'、'.join(WORDS)}"
    if w in TIMED:
        at = stamp(t)
        return ({"s": WORDS[w], "at": at}, None) if at else (None, f"「{v}」缺时间，写成「{w} 2026-01-02 21:00」")
    return {"s": WORDS[w]}, None


def number(v):
    v = re.sub(r"[,\s]", "", v or "")
    return int(v) if v.isdigit() else (None if not v else "bad")


def read(d, c):
    f = d / "videos.csv"
    if not f.exists():
        stop(f"{f} 不存在")
    r = csv.DictReader(io.StringIO(f.read_text(encoding="utf-8-sig")))
    head, need = r.fieldnames or [], BASE + [p["name"] for p in c["platforms"]]
    miss = [h for h in need if h not in head]
    if miss:
        stop("videos.csv 少了这些栏：" + "、".join(miss))
    return head, list(r)


def save(path, text):
    """先写旁边的暂存档再换过去，写到一半断掉也不会弄坏原档"""
    t = path.with_name(path.name + ".tmp")
    t.write_text(text, encoding="utf-8", newline="")
    t.replace(path)


def write_csv(d, head, rows):
    b = io.StringIO()
    w = csv.DictWriter(b, head, lineterminator="\n", extrasaction="ignore")
    w.writeheader()
    w.writerows(rows)
    save(d / "videos.csv", "\ufeff" + b.getvalue())


def sync(d):
    c = load(d)
    _, src = read(d, c)
    long, short = c.get("longName", "长片"), c.get("shortName", "短片")
    rows, bad, seen, soon = [], [], set(), {}
    t = now(c).strftime("%Y-%m-%dT%H:%M")
    cov = d / "site" / "covers"
    cov.mkdir(parents=True, exist_ok=True)
    for n, r in enumerate(src, 2):
        r = {k: (v or "").strip() for k, v in r.items() if k}
        if not any(r.values()):
            continue
        say = lambda m: bad.append(f"第 {n} 行（{r['ID'] or r['标题'] or '空白'}）：{m}")
        i = r["ID"]
        if not i or i in seen:
            say("ID 空白" if not i else "ID 重复")
            continue
        seen.add(i)
        if r["类型"] not in (long, short):
            say(f"类型要写「{long}」或「{short}」")
        if not r["标题"]:
            say("没有标题")
        o = {"k": key(i), "id": i, "l": int(r["类型"] == long), "t": r["标题"], "c": r["分类"], "g": r["系列"], "n": r["备注"], "p": {}}
        for name, k in (("时长", "dur"), ("观看", "v")):
            x = number(r[name])
            if x == "bad":
                say(f"{name}要写整数")
            elif x is not None:
                o[k] = x
        if r["时效"]:
            o["deadline"] = stamp(r["时效"]) or say("时效要写成 2026-01-02 21:00")
        if r["链接"]:
            if r["链接"].startswith("https://"):
                o["url"] = r["链接"]
            else:
                say("链接要以 https:// 开头")
        for p in c["platforms"]:
            x, err = cell(r[p["name"]], p, o["l"])
            if err:
                say(f"{p['name']}：{err}")
                continue
            o["p"][p["name"]] = x
            if x["s"] == "sched":
                if x["at"] <= t:
                    soon.setdefault("到点", []).append(f"{r['标题']}（{p['name']}）")
                k2 = (p["name"], x["at"])
                if k2 in soon:
                    soon.setdefault("撞片", []).append(f"{p['name']} {x['at'].replace('T', ' ')}：{soon[k2]}、{r['标题']}")
                soon[k2] = r["标题"]
        o["at"] = min((x["at"] for x in o["p"].values() if x.get("at")), default=None)
        for e in ("jpg", "jpeg", "png", "webp"):
            f = d / "covers" / f"{i}.{e}"
            if "/" not in i and "\\" not in i and f.is_file():
                o["cv"] = f"{o['k']}.{e}"
                g = cov / o["cv"]
                if not g.exists() or g.stat().st_mtime < f.stat().st_mtime:
                    shutil.copy2(f, g)
                break
        rows.append(o)
    if bad:
        stop("videos.csv 有问题，没有更新网页：\n  " + "\n  ".join(bad))
    rows.sort(key=lambda o: o["at"] or "9", reverse=True)

    f = d / "stats.json"
    st = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
    plat, trend = st.setdefault("platforms", {}), st.setdefault("trend", {})
    for k, x in plat.items():  # 今天读到的数字记一笔，画曲线用
        if (x.get("read") or "")[:10] == t[:10] and (x.get("fans") is not None or x.get("views") is not None):
            trend.setdefault(k, {})[t[:10]] = [x.get("fans"), x.get("views")]
    save(f, json.dumps(st, ensure_ascii=False, indent=1))
    curve = {}
    for k, x in trend.items():
        if x:
            a, z = dt.date.fromisoformat(min(x)), dt.date.fromisoformat(max(x))
            ds = [str(a + dt.timedelta(n)) for n in range((z - a).days + 1)]
            curve[k] = {"d0": str(a), "f": [x.get(q, [None, None])[0] for q in ds], "v": [x.get(q, [None, None])[1] for q in ds]}
    main = {"sync": t, "rows": rows}
    stats = {"sync": t, "plat": {k: {("x" if q == "note" else q): v for q, v in x.items()} for k, x in plat.items()}, "trend": curve}
    (d / "data").mkdir(exist_ok=True)
    dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    for name, o in (("main", main), ("stats", stats)):
        s = dump(o)
        save(d / "data" / f"{name}.json", s)
        if len(s.encode()) > LIMIT:
            print(f"注意：data/{name}.json 超过 256 KB，写不进 claude.ai 资料库；把旧视频移到别的表再同步")
    save(d / "site" / "config.js", "window.BOARD = " + json.dumps(c, ensure_ascii=False, indent=1) + ";\n")
    save(d / "site" / "data.js", "/* 本机模式的资料，不要发布到网上 */\nwindow.BOARD_DATA = " + dump({"ledger/main": main, "ledger/stats": stats}) + ";\n")
    print(f"已同步 {len(rows)} 支视频，{sum(not o['at'] for o in rows)} 支还没排程，{sum(1 for o in rows if o.get('cv'))} 支有封面。")
    for k in ("撞片", "到点"):
        if soon.get(k):
            print({"撞片": "同平台同时间撞片：", "到点": "排程时间已过，请到后台确认后改成「已发」："}[k] + "；".join(soon[k]))
    print(f"本机打开：{(d / 'site' / 'index.html').resolve()}")


def mark(d, i, p, w, t=""):
    c = load(d)
    head, rows = read(d, c)
    if p not in [x["name"] for x in c["platforms"]]:
        stop(f"没有「{p}」这个平台")
    v = (w + " " + t).strip()
    x, err = cell(v, {}, 1)
    if err or not v:
        stop(err or "状态不能空白")
    hit = [r for r in rows if (r["ID"] or "").strip() == i]
    if len(hit) != 1:
        stop(f"找到 {len(hit)} 支 ID 是「{i}」的视频")
    old, hit[0][p] = hit[0][p] or "（空白）", v if not x.get("at") else f"{w} {x['at'].replace('T', ' ')}"
    write_csv(d, head, rows)
    print(f"{hit[0]['标题']}，{p}：{old} → {hit[0][p]}")


def site(d):
    (d / "site").mkdir(parents=True, exist_ok=True)
    for f in SITE:
        shutil.copy2(ASSETS / "site" / f, d / "site" / f)


def init(d, demo):
    if (d / "config.json").exists() or (d / "videos.csv").exists():
        stop(f"{d} 里已经有排程台，不覆盖")
    d.mkdir(parents=True, exist_ok=True)
    (d / "covers").mkdir(exist_ok=True)
    c = json.loads((ASSETS / "config.json").read_text(encoding="utf-8"))
    st = {"platforms": {}, "trend": {}}
    rows = []
    if demo:
        c.update(id="demo-board", brand="示范厨房")
        rows, st = example(c)
    save(d / "config.json", json.dumps(c, ensure_ascii=False, indent=2) + "\n")
    save(d / "stats.json", json.dumps(st, ensure_ascii=False, indent=1))
    write_csv(d, BASE + [p["name"] for p in c["platforms"]], rows)
    site(d)
    print(f"已建立 {d.resolve()}")
    sync(d)


def example(c):
    """虚构的频道、视频和数字；日期从今天算，什么时候打开都不会过期"""
    n = now(c)
    T = lambda day, hm: f"{(n + dt.timedelta(day)).date()} {hm}"
    D, S = (lambda day, hm: "已发 " + T(day, hm)), (lambda day, hm: "排程 " + T(day, hm))
    names = [p["name"] for p in c["platforms"]]
    V = [
        ("d01", "长片", "一口铁锅用三十年：开锅、养锅、除锈全讲清楚", "器具", "铁锅", 742, "", 48200, "", [D(-5, "20:00"), D(-5, "21:00"), D(-4, "20:00"), D(-4, "20:00"), D(-4, "20:00"), "该发"]),
        ("d02", "短片", "隔夜饭为什么更适合做炒饭？", "原理", "米饭", 51, "", 126400, "", [D(-3, "21:00"), D(-3, "21:00"), "", D(-3, "21:00"), D(-3, "21:00"), D(-3, "21:00")]),
        ("d03", "短片", "切洋葱不流泪，先做这一步", "技巧", "刀工", 47, "", 83100, "", [D(-2, "18:00"), D(-2, "18:00"), "", D(-2, "18:00"), "该发", "该发"]),
        ("d04", "短片", "米饭夹生还能救：加这一勺水", "技巧", "米饭", 45, "", 39700, "", [D(-1, "21:00"), D(-1, "22:30"), "", D(-1, "21:00"), D(-1, "21:00"), "可发"]),
        ("d05", "短片", "煎鱼不粘锅的三个温度", "技巧", "铁锅", 53, "", None, "", [S(1, "12:00"), S(1, "12:00"), "", S(1, "12:00"), S(1, "18:00"), "该发"]),
        ("d06", "短片", "冰箱门上最不该放鸡蛋", "原理", "储存", 49, "", None, "", [S(1, "21:00"), S(1, "21:00"), "", S(1, "21:00"), "该发", S(1, "21:00")]),
        ("d07", "长片", "一把盐的旅程：从盐田到餐桌", "故事", "盐", 905, "", None, "", [S(2, "20:00"), "该发", S(2, "20:00"), "该发", "该发", "不发"]),
        ("d08", "短片", "牛排静置五分钟，肉汁去哪了？", "原理", "肉类", 52, "", None, "", ["该发", "该发", "", "该发", "该发", "该发"]),
        ("d09", "短片", "冬至饺子：一张图学会五种包法", "节日", "饺子", 58, T(3, "21:00"), None, "过了节日就没人看", ["该发", "该发", "", "该发", "该发", "该发"]),
        ("d10", "短片", "刀不用买贵的，磨对就好", "器具", "刀工", 46, "", None, "", ["该发", "该发", "", "该发", "可发", "该发"]),
        ("d11", "长片", "跟着面馆老板凌晨四点揉面", "故事", "面食", 1126, "", None, "抖音要剪成 5 分钟版", ["该发", "可发", "该发", "改版", "该发", "不发"]),
        ("d12", "短片", "网红空气炸锅食谱，我试了十道", "评测", "空气炸锅", 57, "", None, "提到品牌，小红书先确认能不能发", ["该发", "该发", "", "该发", "该发", "待定"]),
    ]
    rows = [dict(zip(BASE, (i, ty, t, cat, g, dur, dl, "" if v is None else v, "", nt)), **dict(zip(names, p))) for i, ty, t, cat, g, dur, dl, v, nt, p in V]
    st, seed = {"platforms": {}, "trend": {}}, [(18400, 2210000, 61, 380), (6200, 940000, 118, 410), (9100, 720000, 22, 90), (31800, 5480000, 402, 1250), (4300, 610000, 38, 120), (12700, 1330000, 96, 310)]
    for (f, v, df, w), k in zip(seed, names):
        for q in range(30, -1, -1):
            wob = (q * 7 + w) % 11 / 10
            st["trend"].setdefault(k, {})[str((n - dt.timedelta(q)).date())] = [int(f - df * q * (.7 + wob * .25)) if q else f, int(v - w * 38 * q * (.75 + wob * .2)) if q else v]
        s = st["trend"][k]
        for a, b in zip(list(s)[1:], list(s)[:-1]):  # 累计数只会往上
            s[a] = [max(x, y) for x, y in zip(s[a], s[b])]
        x = s[max(s)]
        st["platforms"][k] = {"name": "示范厨房", "fans": x[0], "views": x[1], "n": 60 + w % 40, "read": n.strftime("%Y-%m-%dT%H:%M"), "note": "虚构数字"}
    return rows, st


if __name__ == "__main__":
    a = sys.argv[1:]
    flags, a = [x for x in a if x.startswith("--")], [x for x in a if not x.startswith("--")]
    if len(a) < 2 or a[0] not in ("init", "sync", "mark", "site") or (a[0] == "mark" and len(a) not in (5, 6)) or set(flags) - {"--demo"}:
        sys.exit(__doc__)
    d = pathlib.Path(a[1]).expanduser()
    if a[0] == "init":
        init(d, "--demo" in flags)
    elif a[0] == "sync":
        sync(d)
    elif a[0] == "site":
        load(d)
        site(d)
        print("网页文件已换成新版；config.js、资料和封面没动。")
    else:
        mark(d, *a[2:])
