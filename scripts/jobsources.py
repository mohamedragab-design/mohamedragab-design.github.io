#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Public job sources shared by refresh_jobs.py and refresh_social.py.

Every source here is a public JSON API or public RSS feed that companies and
job boards publish for syndication / embedding. Nothing is scraped from a site
whose terms forbid it, and nothing is invented: a row exists only if the source
returned it with its own apply URL and posting date.
"""
import concurrent.futures as cf
import email.utils
import html
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone

UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
                    '(KHTML, like Gecko) Chrome/124.0 Safari/537.36'}

COUNTRIES = [
    (r'egypt|cairo|alexandria|giza|مصر', 'EG'),
    (r'saudi|riyadh|jeddah|dammam|السعودية', 'SA'),
    (r'emirates|dubai|abu dhabi|sharjah|uae|الإمارات', 'AE'),
    (r'kuwait|الكويت', 'KW'),
    (r'qatar|doha|قطر', 'QA'),
    (r'bahrain|manama|البحرين', 'BH'),
    (r'\boman\b|muscat|عمان', 'OM'),
    (r'jordan|amman', 'JO'),
    (r'morocco|casablanca|rabat', 'MA'),
    (r'united states|usa|u\.s\.|\bus\b|new york|san francisco|austin|seattle|boston|chicago|los angeles|miami|denver|atlanta', 'US'),
    (r'canada|toronto|vancouver|montreal', 'CA'),
    (r'united kingdom|\buk\b|london|manchester|edinburgh', 'GB'),
    (r'germany|deutschland|berlin|munich|hamburg|frankfurt|köln|cologne', 'DE'),
    (r'france|paris|lyon', 'FR'),
    (r'netherlands|amsterdam|rotterdam', 'NL'),
    (r'spain|madrid|barcelona', 'ES'),
    (r'italy|milan|rome', 'IT'),
    (r'portugal|lisbon|porto', 'PT'),
    (r'poland|warsaw|krakow', 'PL'),
    (r'ireland|dublin', 'IE'),
    (r'sweden|stockholm', 'SE'),
    (r'switzerland|zurich|geneva', 'CH'),
    (r'austria|vienna', 'AT'),
    (r'belgium|brussels', 'BE'),
    (r'turkey|istanbul|ankara', 'TR'),
    (r'india|bangalore|bengaluru|mumbai|delhi|hyderabad|pune|chennai', 'IN'),
    (r'singapore', 'SG'),
    (r'indonesia|jakarta', 'ID'),
    (r'philippines|manila', 'PH'),
    (r'malaysia|kuala lumpur', 'MY'),
    (r'vietnam|hanoi|ho chi minh', 'VN'),
    (r'japan|tokyo', 'JP'),
    (r'pakistan|karachi|lahore|islamabad', 'PK'),
    (r'australia|sydney|melbourne', 'AU'),
    (r'brazil|sao paulo|são paulo', 'BR'),
    (r'mexico|mexico city', 'MX'),
    (r'argentina|buenos aires', 'AR'),
    (r'south africa|cape town|johannesburg', 'ZA'),
    (r'nigeria|lagos', 'NG'),
    (r'kenya|nairobi', 'KE'),
]

REGIONS = [
    ('مصر', r'egypt|cairo|alexandria|giza'),
    ('الخليج', r'saudi|riyadh|jeddah|uae|dubai|abu dhabi|qatar|doha|kuwait|bahrain|manama|oman|muscat|jordan|amman|lebanon|beirut'),
    ('أوروبا', r'united kingdom|london|germany|berlin|munich|hamburg|france|paris|netherlands|amsterdam|spain|madrid|barcelona|italy|milan|portugal|lisbon|poland|warsaw|ireland|dublin|sweden|stockholm|switzerland|zurich|austria|vienna|belgium|brussels|denmark|copenhagen|norway|oslo|finland|helsinki|czech|prague|greece|athens|romania|bucharest|estonia|tallinn|lithuania|vilnius|latvia|riga|cyprus|malta|turkey|istanbul|europe|emea'),
    ('أمريكا', r'united states|usa|u\.s\.|canada|toronto|new york|san francisco|austin|seattle|boston|chicago|los angeles|miami|denver|atlanta|brazil|mexico|argentina|colombia|chile|latam|americas'),
    ('آسيا وأفريقيا', r'india|singapore|indonesia|jakarta|philippines|manila|malaysia|vietnam|thailand|bangkok|japan|tokyo|china|hong kong|taiwan|pakistan|karachi|lahore|bangladesh|dhaka|sri lanka|australia|sydney|melbourne|new zealand|south africa|nigeria|kenya|nairobi'),
]
REMOTE_WORDS = ('remote', 'anywhere', 'worldwide', 'global', 'distributed', 'work from home',
                'home-based', 'home based', 'hybrid', 'emea', 'mena', 'apac')


def get_json(url, timeout=30, tries=2):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return json.load(r)
        except Exception as e:  # a dead source must never fail the run
            last = e
            time.sleep(1 + i)
    raise last


def get_text(url, timeout=30):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read().decode('utf-8', 'ignore')


def clean(s, n=140):
    s = re.sub(r'\s+', ' ', html.unescape(str(s or ''))).strip()
    return s[:n]


def iso_date(v):
    if not v:
        return ''
    if isinstance(v, (int, float)):
        try:
            return datetime.fromtimestamp(v, timezone.utc).strftime('%Y-%m-%d')
        except Exception:
            return ''
    s = str(v)
    m = re.match(r'^(\d{4}-\d{2}-\d{2})', s)
    if m:
        return m.group(1)
    try:
        return email.utils.parsedate_to_datetime(s).strftime('%Y-%m-%d')
    except Exception:
        return ''


def country_code(loc):
    t = (loc or '').lower()
    for pat, code in COUNTRIES:
        if re.search(pat, t):
            return code
    return 'REMOTE' if any(w in t for w in REMOTE_WORDS) else 'OTHER'


def region_of(loc):
    t = (loc or '').lower()
    for name, pat in REGIONS:
        if re.search(pat, t):
            return name
    return 'عن بعد' if any(w in t for w in REMOTE_WORDS) else 'أخرى'


def is_remote(loc):
    t = (loc or '').lower()
    return any(w in t for w in REMOTE_WORDS)


def level_of(title):
    t = (title or '').lower()
    if re.search(r'intern|trainee|entry.level|graduate|werkstudent|mini job|mini-job', t):
        return 'مبتدئ'
    if re.search(r'head|director|vp |vice president|chief|principal|\blead\b', t):
        return 'قيادة'
    if re.search(r'senior|sr\.?\s', t):
        return 'خبير'
    if re.search(r'junior|jr\.?\s|assistant|coordinator|associate|specialist', t):
        return 'مبتدئ'
    if re.search(r'manager', t):
        return 'مدير'
    return 'غير محدد'


def base_row(title, company, loc, posted, url, source):
    title, company, url = clean(title), clean(company, 80), (url or '').strip()
    if not title or not url.startswith('http'):
        return None
    return {'company': company, 'title': title, 'country': country_code(loc),
            'city': clean(loc, 40), 'url': url, 'posted': iso_date(posted), 'source': source}


# ---------------------------------------------------------------- ATS boards

def _ashby(tok):
    d = get_json('https://api.ashbyhq.com/posting-api/job-board/%s' % tok)
    out = []
    for j in d.get('jobs', []):
        if j.get('isListed') is False:
            continue
        r = base_row(j.get('title'), tok, j.get('location'), j.get('publishedAt'),
                     j.get('jobUrl'), 'Ashby')
        if r:
            out.append(r)
    return out


def _greenhouse(tok):
    d = get_json('https://boards-api.greenhouse.io/v1/boards/%s/jobs' % tok)
    out = []
    for j in d.get('jobs', []):
        loc = (j.get('location') or {}).get('name', '')
        r = base_row(j.get('title'), tok, loc, j.get('updated_at'),
                     j.get('absolute_url'), 'Greenhouse')
        if r:
            out.append(r)
    return out


def _lever(tok):
    d = get_json('https://api.lever.co/v0/postings/%s?mode=json' % tok)
    out = []
    for j in (d or []):
        cats = j.get('categories') or {}
        r = base_row(j.get('text'), tok, cats.get('location'), j.get('createdAt'),
                     j.get('hostedUrl'), 'Lever')
        if r:
            out.append(r)
    return out


def _smartrecruiters(tok):
    d = get_json('https://api.smartrecruiters.com/v1/companies/%s/postings?limit=100' % tok)
    out = []
    for j in d.get('content', []):
        l = j.get('location') or {}
        loc = ((l.get('city') or '') + ', ' + (l.get('country') or '')).strip(', ')
        r = base_row(j.get('name'), tok, loc, j.get('releasedDate'),
                     'https://jobs.smartrecruiters.com/%s/%s' % (tok, j.get('id')), 'SmartRecruiters')
        if r:
            out.append(r)
    return out


def _workable(tok):
    d = get_json('https://apply.workable.com/api/v1/widget/accounts/%s?details=true' % tok)
    out = []
    for j in d.get('jobs', []):
        r = base_row(j.get('title'), tok, '%s, %s' % (j.get('city') or '', j.get('country') or ''),
                     j.get('published_on'), j.get('url'), 'Workable')
        if r:
            out.append(r)
    return out


ATS = [('ashby', _ashby), ('greenhouse', _greenhouse), ('lever', _lever),
       ('smartrecruiters', _smartrecruiters), ('workable', _workable)]


def ats_jobs(tokens, workers=16):
    out = []
    for name, fn in ATS:
        toks = tokens.get(name) or []
        if not toks:
            continue
        ok = 0
        with cf.ThreadPoolExecutor(workers) as ex:
            futs = {ex.submit(fn, t): t for t in toks}
            for f in cf.as_completed(futs):
                try:
                    rows = f.result()
                except Exception:
                    continue
                ok += 1
                out.extend(rows)
        print('  ats %-15s boards %3d/%3d rows %4d' % (name, ok, len(toks), len(out)))
    return out


def tokens_from_rows(rows):
    pats = {'greenhouse': r'greenhouse\.io/([^/]+)/', 'ashby': r'jobs\.ashbyhq\.com/([^/]+)/',
            'lever': r'jobs\.lever\.co/([^/]+)/', 'smartrecruiters': r'smartrecruiters\.com/([^/]+)/',
            'workable': r'workable\.com/([^/]+)/'}
    toks = {k: set() for k in pats}
    for r in rows:
        u = r.get('url') or ''
        for k, p in pats.items():
            m = re.search(p, u)
            if m:
                toks[k].add(m.group(1))
    return {k: sorted(v) for k, v in toks.items()}


# ------------------------------------------------------------- aggregators

def jobicy(tags=None, industries=None, pages=3):
    out = []
    for kind, vals in (('tag', tags or []), ('industry', industries or [])):
        for v in vals:
            for page in range(1, pages + 1):
                u = 'https://jobicy.com/api/v2/remote-jobs?count=50&%s=%s&page=%d' % (
                    kind, urllib.parse.quote(str(v)), page)
                try:
                    d = get_json(u)
                except Exception:
                    break
                for j in d.get('jobs') or []:
                    r = base_row(j.get('jobTitle'), j.get('companyName'), j.get('jobGeo'),
                                 j.get('pubDate'), j.get('url'), 'jobicy.com')
                    if r:
                        out.append(r)
                if not d.get('hasMore'):
                    break
    return out


def remotive(categories=('software-dev', 'design', 'marketing', 'customer-support'), searches=()):
    out = []
    for cat in categories:
        try:
            d = get_json('https://remotive.com/api/remote-jobs?category=%s&limit=100' % cat)
        except Exception:
            continue
        for j in d.get('jobs') or []:
            r = base_row(j.get('title'), j.get('company_name'), j.get('candidate_required_location'),
                         j.get('publication_date'), j.get('url'), 'remotive.com')
            if r:
                out.append(r)
    for q in searches:
        try:
            d = get_json('https://remotive.com/api/remote-jobs?search=%s&limit=100' % urllib.parse.quote(q))
        except Exception:
            continue
        for j in d.get('jobs') or []:
            r = base_row(j.get('title'), j.get('company_name'), j.get('candidate_required_location'),
                         j.get('publication_date'), j.get('url'), 'remotive.com')
            if r:
                out.append(r)
    return out


def arbeitnow(pages=6):
    out = []
    for page in range(1, pages + 1):
        try:
            d = get_json('https://www.arbeitnow.com/api/job-board-api?page=%d' % page)
        except Exception:
            break
        rows = d.get('data') or []
        if not rows:
            break
        for j in rows:
            r = base_row(j.get('title'), j.get('company_name'),
                         'Remote' if j.get('remote') else j.get('location'),
                         j.get('created_at'), j.get('url'), 'arbeitnow.com')
            if r:
                out.append(r)
    return out


def remoteok():
    out = []
    try:
        d = get_json('https://remoteok.com/api')
    except Exception:
        return out
    for j in d if isinstance(d, list) else []:
        if not isinstance(j, dict):
            continue
        r = base_row(j.get('position'), j.get('company'), j.get('location') or 'Remote',
                     j.get('date'), j.get('url'), 'remoteok.com')
        if r:
            out.append(r)
    return out


def himalayas(pages=60, workers=8):
    out = []

    def one(off):
        try:
            return get_json('https://himalayas.app/jobs/api?limit=20&offset=%d' % off).get('jobs') or []
        except Exception:
            return []

    with cf.ThreadPoolExecutor(workers) as ex:
        for chunk in ex.map(one, [i * 20 for i in range(pages)]):
            for j in chunk:
                loc = ','.join(j.get('locationRestrictions') or []) or ('Remote' if j.get('remote') else '')
                r = base_row(j.get('title'), j.get('companyName'), loc, j.get('pubDate'),
                             j.get('guid') or j.get('applicationLink'), 'himalayas.app')
                if r:
                    out.append(r)
    return out


def workingnomads():
    out = []
    try:
        d = get_json('https://www.workingnomads.com/api/exposed_jobs/')
    except Exception:
        return out
    for j in d if isinstance(d, list) else []:
        r = base_row(j.get('title'), j.get('company_name') or j.get('company'),
                     j.get('location') or 'Remote', j.get('pub_date') or j.get('created_at'),
                     j.get('url'), 'workingnomads.com')
        if r:
            out.append(r)
    return out


WWR_CATS = ('remote-design-jobs', 'remote-programming-jobs', 'remote-sales-and-marketing-jobs',
            'remote-copywriting-jobs', 'remote-product-jobs', 'remote-customer-support-jobs')


def weworkremotely():
    out = []
    for cat in WWR_CATS:
        try:
            rss = get_text('https://weworkremotely.com/categories/%s.rss' % cat)
        except Exception:
            continue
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
            r = base_row(title, comp, html.unescape(reg.group(1)) if reg else '',
                         d.group(1) if d else '', html.unescape(l.group(1)).strip(), 'weworkremotely.com')
            if r:
                out.append(r)
    return out


def all_aggregators(pages_himalayas=60):
    out = []
    jobs = [
        ('jobicy', lambda: jobicy(tags=['social media', 'marketing', 'content', 'copywriting',
                                        'digital marketing', 'communications', 'design'],
                                  industries=['marketing', 'design', 'engineering'])),
        ('remotive', lambda: remotive(searches=('social media', 'community manager', 'content marketing',
                                                'paid social', 'influencer', 'graphic design', 'video editing'))),
        ('arbeitnow', arbeitnow),
        ('remoteok', remoteok),
        ('workingnomads', workingnomads),
        ('weworkremotely', weworkremotely),
        ('himalayas', lambda: himalayas(pages=pages_himalayas)),
    ]
    for name, fn in jobs:
        try:
            got = fn() or []
        except Exception as e:
            print('  agg %-16s failed: %s' % (name, e))
            continue
        print('  agg %-16s rows %4d' % (name, len(got)))
        out.extend(got)
    return out
