# Chinese Reader

A static site: paste Chinese, click words for meanings, save them as flashcards. No build step.

## Files
- `index.html`, `style.css`, `app.js` : the site
- `data/dictionary.json` : dictionary (CC-CEDICT + HSK levels), built by `tools/build_dictionary.py`
- `data/NOTICE.txt` : data credits (keep this file)

## Run it
The site loads `data/dictionary.json`, so it must be served over http. Opening `index.html` by double-click will not work.
- Locally: open a terminal in this folder, run `python -m http.server`, then visit http://localhost:8000
- Online: push the folder to GitHub, then Settings > Pages > Deploy from branch (main, /root)

## Library photos
Tiles show a colour gradient until you add photos. Put JPEGs in an `img/` folder with these names:
`news.jpg`, `technology.jpg`, `business-economy.jpg`, `science-health.jpg`, `culture-lifestyle.jpg`, `sports.jpg`, `my-texts.jpg`.
Use free-to-use photos (Unsplash, Pexels, Pixabay), check each licence, and keep them under about 300 KB each (roughly 1200 px wide).

## Sync between devices (free)
Settings > Sync across devices. Create a GitHub token at https://github.com/settings/tokens/new?scopes=gist (tick only "gist"), paste it into Settings on each device, and press Connect. The site keeps your deck, library, review history and settings in a private Gist named `chinese-reader.json` and merges changes item by item (newest change wins, deletions are remembered). It syncs on load, when you return to the tab, and a few seconds after any change.
The token is stored in that browser only. Disconnect removes it from the device; revoke it in GitHub to cut access completely. A secret Gist is unlisted, not locked, so anyone with its link could read it.

## News feed (optional, free)
A scheduled GitHub job (`.github/workflows/feed.yml`, running `tools/fetch_feed.py`) collects headlines and one-sentence summaries from BBC 中文's own RSS feed every 6 hours and stores them in a **private Gist** (not in this public repo, so other people's content is never republished). The library imports the newest ones as articles, sorted into categories by keywords (you can move them), with a link to the original and an "HSK 5-7: n%" badge. Full articles are not downloaded automatically. To study one in depth, open it and press **Add full text**: open the original link, copy the article text yourself, and paste it below the summary. The text is saved with the article (and synced).
Setup, once:
1. Turn on sync in Settings (it needs a GitHub token with the "gist" scope).
2. In your repo: Settings > Secrets and variables > Actions > New repository secret. Name `GIST_TOKEN`, value: the same token.
3. Actions tab > "Update news feed" > Run workflow (it then runs by itself every 6 hours).
4. In the site, Library > Refresh news.
Notes: GitHub pauses scheduled jobs in repos with no activity for 60 days (just run it manually again). The `.github` folder is hidden on some systems; in the GitHub web UI use Add file > Create new file and type `.github/workflows/feed.yml`, or drag the whole folder in. To add more feeds, edit `FEEDS` in `tools/fetch_feed.py`. Check each publisher's terms before adding a feed.
The Library also has a "Random Wikipedia article" button: it fetches a passage from Chinese Wikipedia (CC BY-SA 4.0, credited in the reader) for longer reading practice.

## Update the dictionary
`python tools/build_dictionary.py` downloads the latest CC-CEDICT and rebuilds `data/dictionary.json`.

## Your data
Saved words, review history and settings live in your browser (localStorage). Use Settings > Export deck to back up or move to another device.

## Keys
Library: tiles open category lists; paste a text and pick its category. Read: P pinyin, T traditional, Esc close panels. Dictionary: / focus search. Flashcards: Space flip, 1 forgot, 2 understood, T traditional, S sentence.
