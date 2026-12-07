#!/usr/bin/env python3
"""Refresh numbers/data/jobs.json from public job APIs.

Runs unattended in GitHub Actions (see .github/workflows/refresh-jobs.yml).
Only public, free endpoints are used. LinkedIn's public job search is best
effort: it throttles hard, so a failure there never fails the run.
Existing rows are kept; new ones are merged by URL and old ones pruned.
"""
import json
import re
import html
import time
import urllib.request
import urllib.parse
import email.utils
from datetime import datetime, timezone, timedelta

PATH = 'numbers/data/jobs.json'
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36'}
MAX_ROWS = 6000
MAX_AGE_DAYS = 210

CM = [(r'egypt|مصر', 'EG'), (r'saudi|riyadh|jeddah|السعودية', 'SA'),
      (r'emirates|dubai|abu dhabi|uae|الإمارات', 'AE'), (r'kuwait|الكويت', 'KW'),
      (r'qatar|doha|قطر', 'QA'), (r'bahrain|البحرين', 'BH'), (r'oman|muscat|عمان', 'OM'),
      (r'united states|usa|u\.s\.|\bus\b', 'US'), (r'united kingdom|\buk\b|london', 'GB'),
      (r'germany|deutschland', 'DE'), (r'france', 'FR'), (r'netherlands', 'NL'),
      (r'spain', 'ES'), (r'italy', 'IT'), (r'canada', 'CA'), (r'australia', 'AU')]


def get(u, t=30):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=t).read().decode('utf-8', 'ignore')


def cc(txt):
    t = (txt or '').lower()
    for p, c in CM:
        if re.search(p, t):
            return c
    return 'REMOTE'


def clean(s, n=120):
    s = re.sub(r'\s+', ' ', html.unescape(str(s or ''))).strip()
    return s[:n]


def iso(d):
    if not d:
        return ''
    if isinstance(d, (int, float)):
        try:
            return datetime.fromtimestamp(d, timezone.utc).strftime('%Y-%m-%d')
        except Exception:
            return ''
    d = str(d)
    if re.match(r'^\d{4}-\d{2}-\d{2}', d):
        return d[:10]
    try:
        return email.utils.parsedate_to_datetime(d).strftime('%Y-%m-%d')
    except Exception:
        return ''


def row(title, company, loc, posted, url, source):
    title, company, url = clean(title), clean(company, 80), (url or '').strip()
    if not title or not url.startswith('http'):
        return None
    return {'company': company, 'title': title, 'country': cc(loc), 'city': clean(loc, 40),
            'url': url, 'posted': iso(posted), 'source': source,
            'company_site': '', 'contact': '', 'c': {}}


def fetch_remotive():
    out = []
    for cat in ('software-dev', 'design'):
        try:
            for j in json.loads(get('https://remotive.com/api/remote-jobs?category=%s&limit=100' % cat))['jobs']:
                r = row(j.get('title'), j.get('company_name'), j.get('candidate_required_location'),
                        j.get('publication_date'), j.get('url'), 'remotive.com')
                if r:
                    out.append(r)
        except Exception as e:
            print('remotive', cat, e)
    return out


def fetch_remoteok():
    out = []
    try:
        for j in json.loads(get('https://remoteok.com/api'))[1:]:
            r = row(j.get('position'), j.get('company'), j.get('location'), j.get('date'), j.get('url'), 'remoteok.com')
            if r:
                out.append(r)
    except Exception as e:
        print('remoteok', e)
    return out


def fetch_arbeitnow():
    out = []
    try:
        for j in json.loads(get('https://www.arbeitnow.com/api/job-board-api'))['data']:
            r = row(j.get('title'), j.get('company_name'), 'Remote' if j.get('remote') else j.get('location'),
                    j.get('created_at'), j.get('url'), 'arbeitnow.com')
            if r:
                out.append(r)
    except Exception as e:
        print('arbeitnow', e)
    return out


def fetch_jobicy():
    out = []
    for ind in ('engineering', 'design', 'marketing'):
        try:
            for j in json.loads(get('https://jobicy.com/api/v2/remote-jobs?count=50&industry=' + ind))['jobs']:
                r = row(j.get('jobTitle'), j.get('companyName'), j.get('jobGeo'), j.get('pubDate'),
                        j.get('url'), 'jobicy.com')
                if r:
                    out.append(r)
        except Exception as e:
            print('jobicy', ind, e)
    return out


def fetch_himalayas():
    out = []
    try:
        for j in json.loads(get('https://himalayas.app/jobs/api?limit=100')).get('jobs', []):
            r = row(j.get('title'), j.get('companyName'), ','.join(j.get('locationRestrictions') or []),
                    j.get('pubDate'), j.get('guid'), 'himalayas.app')
            if r:
                out.append(r)
    except Exception as e:
        print('himalayas', e)
    return out


def fetch_wwr():
    out = []
    for path in ('remote-programming-jobs', 'remote-design-jobs'):
        try:
            rss = get('https://weworkremotely.com/categories/%s.rss' % path)
            for it in re.findall(r'<item>(.*?)</item>', rss, re.S):
                t = re.search(r'<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</title>', it, re.S)
                l = re.search(r'<link>(.*?)</link>', it, re.S)
                d = re.search(r'<pubDate>(.*?)</pubDate>', it, re.S)
                reg = re.search(r'<region>(.*?)</region>', it, re.S)
                if not (t and l):
                    continue
                title, comp = html.unescape(t.group(1)).strip(), ''
                if ':' in title:
                    comp, title = title.split(':', 1)
                r = row(title, comp, html.unescape(reg.group(1)) if reg else '', d.group(1) if d else '',
                        html.unescape(l.group(1)).strip(), 'weworkremotely.com')
                if r:
                    out.append(r)
        except Exception as e:
            print('wwr', path, e)
    return out


LINKEDIN = [('web developer', 'Egypt'), ('mobile developer', 'Egypt'), ('web developer', 'Saudi Arabia'),
            ('full stack developer', 'United Arab Emirates'), ('flutter developer', 'Egypt'),
            ('web developer', 'Qatar'), ('mobile developer', 'Saudi Arabia'), ('web developer', 'Kuwait')]


def fetch_linkedin(limit=2):
    """Best effort. LinkedIn throttles per IP; never fail the run over it."""
    out = []
    slot = int(time.time() // 3600) % len(LINKEDIN)
    for i in range(limit):
        kw, loc = LINKEDIN[(slot + i) % len(LINKEDIN)]
        u = 'https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?' + urllib.parse.urlencode(
            {'keywords': kw, 'location': loc, 'start': 0})
        try:
            body = get(u, 25)
        except Exception as e:
            print('linkedin blocked', kw, loc, type(e).__name__)
            continue
        got = 0
        for c in re.findall(r'<li>(.*?)</li>', body, re.S):
            t = re.search(r'class="base-search-card__title">\s*(.*?)\s*<', c, re.S)
            co = re.search(r'class="hidden-nested-link"[^>]*>\s*(.*?)\s*<', c, re.S) or re.search(
                r'base-search-card__subtitle[^>]*>\s*(.*?)\s*<', c, re.S)
            lo = re.search(r'class="job-search-card__location">\s*(.*?)\s*<', c, re.S)
            a = re.search(r'href="(https://[a-z]{0,3}\.?linkedin\.com/jobs/view/[^"?]*)', c)
            d = re.search(r'datetime="([^"]+)"', c)
            if not (t and a):
                continue
            r = row(html.unescape(t.group(1)), html.unescape(co.group(1)) if co else '',
                    html.unescape(lo.group(1)) if lo else '', d.group(1) if d else '', a.group(1), 'linkedin.com')
            if r:
                out.append(r)
                got += 1
        print('linkedin', kw, loc, got)
        time.sleep(4)
    return out


def main():
    db = json.load(open(PATH))
    rows = db['rows']
    seen = {r['url'].split('?')[0].rstrip('/') for r in rows}
    fresh = []
    for fn in (fetch_remotive, fetch_remoteok, fetch_arbeitnow, fetch_jobicy,
               fetch_himalayas, fetch_wwr, fetch_linkedin):
        got = fn() or []
        added = 0
        for r in got:
            k = r['url'].split('?')[0].rstrip('/')
            if k in seen:
                continue
            seen.add(k)
            fresh.append(r)
            added += 1
        print('%-16s fetched %3d new %3d' % (fn.__name__, len(got), added))
    cutoff = (datetime.now(timezone.utc) - timedelta(days=MAX_AGE_DAYS)).strftime('%Y-%m-%d')
    rows = [r for r in rows + fresh if not (r.get('posted') and r['posted'] < cutoff)]
    rows.sort(key=lambda r: r.get('posted') or '', reverse=True)
    db['rows'] = rows[:MAX_ROWS]
    db['generated'] = datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')
    json.dump(db, open(PATH, 'w'), ensure_ascii=False)
    print('total rows %d, added %d' % (len(db['rows']), len(fresh)))


if __name__ == '__main__':
    main()
