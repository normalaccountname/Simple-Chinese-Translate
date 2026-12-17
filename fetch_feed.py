#!/usr/bin/env python3
"""
Fetch Chinese news headlines and summaries and store them in a private GitHub Gist
(file chinese-reader-feed.json). The Chinese Reader site reads that Gist when sync is connected.

Why a Gist and not the repo: GitHub Pages sites are public, and the headlines are other
publishers' content. Keeping them in your private Gist means they are never republished.
Only the headline and the short summary from the publisher's own RSS feed are stored, plus a
link to the original article. Full article text is not downloaded.

Needs the environment variable GIST_TOKEN (a classic personal access token with the "gist" scope).
Add or remove feeds in FEEDS below.
"""
import email.utils, html, json, os, re, sys, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone

FEEDS = [("BBC 中文", "https://feeds.bbci.co.uk/zhongwen/simp/rss.xml")]
FEED_FILE = "chinese-reader-feed.json"
KEEP_DAYS, KEEP_MAX = 30, 120
KEYWORDS = {
    "Sports": "足球 篮球 网球 奥运 世界杯 比赛 冠军 运动员 联赛 马拉松 赛事 球队 体育",
    "Technology": "科技 人工智能 AI 芯片 手机 互联网 软件 机器人 社交媒体 电动车 无人机 算法 数据 网络 苹果 谷歌 特斯拉",
    "Business & Economy": "经济 股市 市场 贸易 关税 银行 公司 企业 通胀 投资 货币 利率 就业 出口 价格 财政 增长 破产",
    "Science & Health": "科学 研究 疫苗 医疗 健康 疾病 病毒 医院 气候 太空 癌症 科学家 药 卫生 地震 环境",
    "Culture & Lifestyle": "电影 音乐 文化 艺术 作家 小说 旅游 美食 节日 展览 时尚 演唱会 歌手 博物馆 文学 教育",
}


def http(method, url, token=None, body=None):
    headers = {"User-Agent": "chinese-reader-feed/1.0"}
    if token:
        headers.update({"Authorization": "token " + token, "Accept": "application/vnd.github+json", "Content-Type": "application/json"})
    req = urllib.request.Request(url, data=body, method=method, headers=headers)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def categorize(text):
    best, top = "News", 0
    for cat, words in KEYWORDS.items():
        n = sum(text.count(w) for w in words.split())
        if n > top:
            best, top = cat, n
    return best


def parse_feed(xml_bytes, name):
    out = []
    for it in ET.fromstring(xml_bytes).iter("item"):
        title = (it.findtext("title") or "").strip()
        link = (it.findtext("link") or "").strip()
        if not title or not link or not re.search(r"[\u4e00-\u9fff]", title):
            continue
        summary = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", html.unescape(it.findtext("description") or ""))).strip()
        try:
            dt = email.utils.parsedate_to_datetime(it.findtext("pubDate") or "")
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
        except Exception:
            dt = datetime.now(timezone.utc)
        out.append({"title": title, "summary": summary, "link": link, "date": dt.astimezone(timezone.utc).isoformat(),
                    "src": name, "cat": categorize(title + summary)})
    return out


def find_gist(token):
    for page in range(1, 6):
        data = json.loads(http("GET", "https://api.github.com/gists?per_page=100&page=%d" % page, token))
        if not data:
            return None
        for g in data:
            if FEED_FILE in g.get("files", {}):
                return g["id"]
    return None


def read_existing(token, gid):
    g = json.loads(http("GET", "https://api.github.com/gists/" + gid, token))
    f = g["files"].get(FEED_FILE)
    if not f:
        return []
    text = http("GET", f["raw_url"]).decode("utf-8") if f.get("truncated") else f["content"]
    try:
        return json.loads(text).get("items", [])
    except Exception:
        return []


def main():
    token = os.environ.get("GIST_TOKEN")
    if not token:
        sys.exit("GIST_TOKEN is not set. Add it as a repository secret (see README).")
    fresh = []
    for name, url in FEEDS:
        try:
            fresh += parse_feed(http("GET", url), name)
            print("%s: ok" % name)
        except Exception as e:
            print("%s: failed (%s)" % (name, e))
    gid = find_gist(token)
    old = read_existing(token, gid) if gid else []
    merged = {i["link"]: i for i in old}
    merged.update({i["link"]: i for i in fresh})
    cutoff = (datetime.now(timezone.utc) - timedelta(days=KEEP_DAYS)).isoformat()
    items = sorted((i for i in merged.values() if i["date"] >= cutoff), key=lambda i: i["date"], reverse=True)[:KEEP_MAX]
    if not items:
        sys.exit("No items to store (all feeds failed?).")
    payload = json.dumps({"updated": datetime.now(timezone.utc).isoformat(), "items": items}, ensure_ascii=False)
    files = {FEED_FILE: {"content": payload}}
    if gid:
        http("PATCH", "https://api.github.com/gists/" + gid, token, json.dumps({"files": files}).encode())
    else:
        http("POST", "https://api.github.com/gists", token,
             json.dumps({"description": "Chinese Reader news feed", "public": False, "files": files}).encode())
    print("Stored %d items (%d new this run)." % (len(items), len([i for i in items if i["link"] not in {o["link"] for o in old}])))


if __name__ == "__main__":
    main()
