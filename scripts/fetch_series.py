#!/usr/bin/env python3
"""Sync series from Series Graph into the site.

Fetches the public watchlist for a username and writes _data/series.json for
the Binge page. Live snapshot: every run reflects the current watchlist
exactly (series removed on Series Graph disappear from the page).

Flow:
  1. GET /api/users/resolve/<username>  -> user UUID
  2. GET /api/users/<uuid>/watchlist    -> list of tracked series
  3. Download posters (TMDB CDN) into assets/binge/series/<tmdbId>.jpg

Usage: python3 scripts/fetch_series.py [username]
"""

import json
import sys
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
POSTER_DIR = ROOT / "assets/binge/series"
DATA_PATH = ROOT / "_data/series.json"

API_BASE = "https://seriesgraph.com/api"
PROFILE_BASE = "https://seriesgraph.com/u"
TMDB_IMAGE = "https://image.tmdb.org/t/p/w500"
TMDB_SHOW = "https://www.themoviedb.org/tv"
HEADERS = {
    "User-Agent": "sravanthkod.github.io series sync",
    "Accept": "application/json",
}

# Display order and labels for watch statuses.
STATUS_ORDER = ["watching", "completed", "paused", "dropped", "plan_to_watch"]
STATUS_LABELS = {
    "watching": "Watching",
    "completed": "Completed",
    "paused": "Paused",
    "dropped": "Dropped",
    "plan_to_watch": "Plan to Watch",
}


def fetch(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def fetch_json(url):
    return json.loads(fetch(url).decode("utf-8"))


def resolve_user(username):
    data = fetch_json(f"{API_BASE}/users/resolve/{urllib.parse.quote(username)}")
    user_id = data.get("id")
    if not user_id:
        raise SystemExit(f"could not resolve user {username!r}")
    return user_id


def poster_for(tmdb_id, poster_path):
    """Download the poster once; reuse the cached file on later runs."""
    if not poster_path:
        return None
    target = POSTER_DIR / f"{tmdb_id}.jpg"
    if target.exists():
        return target
    try:
        target.write_bytes(fetch(f"{TMDB_IMAGE}{poster_path}"))
        return target
    except Exception as e:
        print(f"  poster download failed for tmdb {tmdb_id}: {e}")
        return None


def status_rank(status):
    return STATUS_ORDER.index(status) if status in STATUS_ORDER else len(STATUS_ORDER)


def main():
    username = sys.argv[1] if len(sys.argv) > 1 else "sravanthkod"
    POSTER_DIR.mkdir(parents=True, exist_ok=True)

    user_id = resolve_user(username)
    watchlist = fetch_json(f"{API_BASE}/users/{user_id}/watchlist").get("watchlist", [])

    series = []
    for item in watchlist:
        status = item.get("status") or "unknown"
        tmdb_id = item.get("tmdbId")
        series.append({
            "title": item.get("showName"),
            "tmdb_id": tmdb_id,
            "status": status,
            "status_label": STATUS_LABELS.get(status, status.replace("_", " ").title()),
            "show_status": item.get("showStatus"),
            "times_completed": item.get("timesCompleted") or 0,
            "rewatch": item.get("rewatchState") == "rewatching",
            "added": (item.get("addedAt") or "")[:10] or None,
            "url": f"{TMDB_SHOW}/{tmdb_id}" if tmdb_id else f"{PROFILE_BASE}/{username}",
            "poster_path": item.get("posterPath"),
        })

    series.sort(key=lambda s: (status_rank(s["status"]), (s["title"] or "").lower()))

    used = set()
    for show in series:
        poster = poster_for(show.pop("tmdb_id"), show.pop("poster_path"))
        show["poster"] = f"/assets/binge/series/{poster.name}" if poster else None
        if poster:
            used.add(poster.name)

    # Live snapshot: drop posters no longer referenced.
    for stale in POSTER_DIR.glob("*.jpg"):
        if stale.name not in used:
            stale.unlink()

    out = {
        "username": username,
        "profile_url": f"{PROFILE_BASE}/{username}",
        "fetched_at": date.today().isoformat(),
        "series_count": len(series),
        "series": series,
    }
    DATA_PATH.write_text(json.dumps(out, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"{len(series)} series synced -> _data/series.json")


if __name__ == "__main__":
    main()
