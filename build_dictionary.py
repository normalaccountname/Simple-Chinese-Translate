#!/usr/bin/env python3
"""
Build data/dictionary.json for the Chinese Reader site.

Sources
  * CC-CEDICT (Chinese-English dictionary), downloaded from MDBG.
    Falls back to the copy bundled in the `pycccedict` package if the download fails
    (pip install pycccedict).
  * HSK word levels from the open "complete-hsk-vocabulary" list (MIT licence).

Run from the repo root:   python tools/build_dictionary.py

Output format (data/dictionary.json): an object keyed by simplified word. Each value is a
list of entries, one per reading:
    [traditional, pinyin, definitions, hsk3, hsk2, freq]
  traditional  "" when identical to the simplified form
  pinyin       syllables separated by spaces, with tone marks (xué xí)
  definitions  senses joined by "/" (CC-CEDICT's own separator)
  hsk3         HSK 3.0 level 1-7 (7 means the combined 7-9 band), 0 = not in the list
  hsk2         HSK 2.0 level 1-6, 0 = not in the list
  freq         frequency rank from the HSK list (lower = more common), 0 = unknown
Trailing zero/empty fields are dropped to keep the file small; treat missing as 0.
"""
import gzip, io, json, os, re, sys, unicodedata, urllib.request, zipfile

CEDICT_URL = "https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.zip"
HSK_URL = "https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/complete.json"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "data")

TONES = {"a": "āáǎà", "e": "ēéěè", "i": "īíǐì", "o": "ōóǒò", "u": "ūúǔù", "ü": "ǖǘǚǜ"}


def fetch(url, timeout=60):
    req = urllib.request.Request(url, headers={"User-Agent": "chinese-reader-build/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def get_cedict_text():
    try:
        print("Downloading CC-CEDICT from MDBG ...")
        z = zipfile.ZipFile(io.BytesIO(fetch(CEDICT_URL)))
        name = [n for n in z.namelist() if n.endswith(".u8") or n.endswith(".txt")][0]
        return z.read(name).decode("utf-8")
    except Exception as e:
        print("  download failed (%s); trying the pycccedict package ..." % e)
    try:
        import pycccedict
        path = os.path.join(list(pycccedict.__path__)[0], "data", "cedict_1_0_ts_utf-8_mdbg.txt.gz")
        with gzip.open(path, "rt", encoding="utf-8") as f:
            return f.read()
    except Exception as e:
        sys.exit("Could not get CC-CEDICT (%s). Install it with: pip install pycccedict" % e)


def mark_syllable(s):
    """'xue2' -> 'xué', 'lu:4' -> 'lǜ', 'ma5' -> 'ma'. Anything else is returned unchanged."""
    m = re.fullmatch(r"([A-Za-züÜ:]+)([1-5])", s)
    if not m:
        return s
    letters = m.group(1).replace("u:", "ü").replace("U:", "Ü")
    tone = int(m.group(2))
    if tone == 5:
        return letters
    low = letters.lower()
    idx = None
    if "a" in low:
        idx = low.index("a")
    elif "e" in low:
        idx = low.index("e")
    elif "ou" in low:
        idx = low.index("o")
    else:
        for i in range(len(low) - 1, -1, -1):
            if low[i] in "aeiouü":
                idx = i
                break
    if idx is None:
        return letters
    v = letters[idx]
    marked = TONES[v.lower()][tone - 1]
    return letters[:idx] + (marked.upper() if v.isupper() else marked) + letters[idx + 1:]


def mark_pinyin(p):
    return " ".join(mark_syllable(s) for s in p.split(" "))


def toneless(p):
    """Key for matching: lower-case, no spaces, no tone marks (ü -> u)."""
    p = p.replace("u:", "ü")
    p = unicodedata.normalize("NFD", p)
    p = "".join(c for c in p if not unicodedata.combining(c))
    return re.sub(r"[^a-z]", "", p.lower())


def parse_cedict(text):
    entries, header = [], {}
    pat = re.compile(r"^(\S+) (\S+) \[(.+?)\] /(.*)/\s*$")
    for line in text.splitlines():
        if line.startswith("#!"):
            k, _, v = line[2:].strip().partition("=")
            header[k.strip()] = v.strip()
            continue
        if not line or line.startswith("#"):
            continue
        m = pat.match(line)
        if m:
            trad, simp, pin, defs = m.groups()
            entries.append((trad, simp, pin, defs))
    return entries, header


def load_hsk():
    print("Downloading HSK vocabulary list ...")
    data = json.loads(fetch(HSK_URL, 120).decode("utf-8"))
    by_pin, by_simp = {}, {}

    def merge(d, k, v):
        old = d.get(k)
        if old is None:
            d[k] = list(v)
        else:  # keep the lowest (easiest) non-zero value
            for i in range(3):
                if v[i] and (not old[i] or v[i] < old[i]):
                    old[i] = v[i]

    for it in data:
        lv = it.get("level", [])
        new = [int(l.split("-")[1]) for l in lv if l.startswith("new-")]
        old = [int(l.split("-")[1]) for l in lv if l.startswith("old-")]
        val = (min(new) if new else 0, min(old) if old else 0, it.get("frequency") or 0)
        if not (val[0] or val[1]):
            continue
        simp = it["simplified"]
        merge(by_simp, simp, val)
        for f in it.get("forms", []):
            pin = f.get("transcriptions", {}).get("pinyin", "")
            if pin:
                merge(by_pin, (simp, toneless(pin)), val)
    return by_pin, by_simp


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    entries, header = parse_cedict(get_cedict_text())
    print("CC-CEDICT entries:", len(entries), header)
    by_pin, by_simp = load_hsk()

    # If at least one reading of a word matches the HSK list by pinyin, only those readings get the
    # level (so an archaic second reading is not tagged). Otherwise every reading gets it.
    matched = {simp for _, simp, pin, _ in entries if (simp, toneless(pin)) in by_pin}

    out, tagged = {}, 0
    for trad, simp, pin, defs in entries:
        if simp in matched:
            lv = by_pin.get((simp, toneless(pin))) or [0, 0, 0]
        else:
            lv = by_simp.get(simp) or [0, 0, 0]
        if lv[0] or lv[1]:
            tagged += 1
        row = ["" if trad == simp else trad, mark_pinyin(pin), defs, lv[0], lv[1], lv[2]]
        while row and row[-1] in (0, ""):
            row.pop()
        out.setdefault(simp, []).append(row)

    path = os.path.join(OUT_DIR, "dictionary.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    size = os.path.getsize(path)
    gz = len(gzip.compress(open(path, "rb").read(), 6))
    print("Words (unique simplified): %d, entries: %d, tagged with HSK level: %d" % (len(out), len(entries), tagged))
    print("dictionary.json: %.1f MB (about %.1f MB gzipped, which is what GitHub Pages sends)" % (size / 1e6, gz / 1e6))

    with open(os.path.join(OUT_DIR, "NOTICE.txt"), "w", encoding="utf-8") as f:
        f.write(
            "Dictionary data for Chinese Reader\n\n"
            "CC-CEDICT (c) MDBG and contributors, released under the Creative Commons\n"
            "Attribution-ShareAlike 4.0 licence: https://creativecommons.org/licenses/by-sa/4.0/\n"
            "Source: https://cc-cedict.org/ (file version/date: %s). Pinyin was converted to tone marks\n"
            "and entries were merged with HSK levels. This derived data is shared under the same licence.\n\n"
            "HSK levels: complete-hsk-vocabulary by Yanis Zafiropulos, MIT licence:\n"
            "https://github.com/drkameleon/complete-hsk-vocabulary\n"
            "hsk3 = HSK 3.0 level (7 = the combined 7-9 band), hsk2 = HSK 2.0 level.\n"
            % header.get("date", header.get("version", "unknown"))
        )
    print("Wrote", path)


if __name__ == "__main__":
    main()
