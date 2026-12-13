#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Refresh numbers/data/jobs.json from public job APIs.

Runs unattended in GitHub Actions (see .github/workflows/refresh-jobs.yml).
Every row comes from a public JSON API or public RSS feed, with the source's own
apply URL and posting date. Nothing is typed by hand and nothing is invented.

What is kept: any posting in Egypt or the Gulf, plus postings anywhere whose
title fits Mohamed's fields (design, video, social, marketing, web/app). Old
rows stay until they are 210 days old, so the list only grows with real jobs.
"""
import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import jobsources as S  # noqa: E402
import socialfeed  # noqa: E402

PATH = 'numbers/data/jobs.json'
MAX_ROWS = 9000
MAX_AGE_DAYS = 210

# Titles worth showing him. His fields first, then anything web/app related.
FIELD_RE = re.compile(
    r'design|graphic|visual|brand|creative|video|motion|animat|photo|illustrat|'
    r'social|media|content|marketing|seo|copywrit|\bui\b|\bux\b|user experience|'
    r'frontend|front-end|web |website|mobile|android|\bios\b|flutter|react native|'
    r'art director|community|wordpress|shopify', re.I)
GULF = {'EG', 'SA', 'AE', 'KW', 'QA', 'BH', 'OM', 'JO'}

# Sources that still update. Anything else in the file is kept and flagged old,
# never deleted: Mohamed's rule is that nothing is removed from the list.
LIVE_SOURCES = {'greenhouse', 'ashby', 'lever', 'smartrecruiters', 'workable', 'arbeitnow.com',
                'weworkremotely.com', 'himalayas.app', 'jobicy.com', 'remoteok.com',
                'remotive.com', 'workingnomads.com'}

# Seed boards: keep working even when the stored file has been pruned.
SEED = {
    'ashby': ['ramp', 'notion', 'linear', 'supabase', 'openai', 'posthog', 'vanta', 'cohere',
              'replit', 'synthesia', 'perplexity', 'watershed', 'mollie', 'deel', 'jellyfishcareers'],
    'greenhouse': ['stripe', 'coinbase', 'figma', 'anthropic', 'datadog', 'gitlab', 'canonical',
                   'cloudflare', 'reddit', 'vercel', 'duolingo', 'klaviyo', 'braze', 'later',
                   'careem', 'tamara', 'pinterest', 'lyft', 'dropbox', 'twilio', 'affirm',
                   'brex', 'monzo', 'n26', 'mercury', 'gympass', 'databricks', 'elastic'],
    'lever': ['gohighlevel', 'pattern', 'bloom', 'vo2-group', 'mars-men'],
    'smartrecruiters': ['asos', 'gameloft', 'HMGroup', 'Iliad-Free'],
    'workable': [],
}


CITY_CC_RE = re.compile(r'\s*,\s*([a-z]{2})$')
CITY_CC_SET = set('ad ae af ag al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq br bs bt bv bw by bz ca cc cd cf cg ch ci ck cl cm cn co cr cu cv cw cx cy cz de dj dk dm do dz ec ee eg eh er es et fi fj fk fm fo fr ga gb gd ge gf gg gh gi gl gm gn gp gq gr gs gt gu gw gy hk hm hn hr ht hu id ie il im in io iq ir is it je jm jo jp ke kg kh ki km kn kp kr kw ky kz la lb lc li lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx my mz na nc ne nf ng ni nl no np nr nu nz om pa pe pf pg ph pk pl pm pn pr ps pt pw py qa re ro rs ru rw sa sb sc sd se sg sh si sj sk sl sm sn so sr ss st sv sx sy sz tc td tf tg th tj tk tl tm tn to tr tt tv tw tz ua ug um us uy uz va vc ve vg vi vn vu wf ws ye yt za zm zw'.split())


def clean_city(city, country=None):
    """Fix the location strings some sources hand over.

    'Shenzhen, cn' becomes 'Shenzhen' (the country already shows as its own tag),
    and when the trailing code contradicts the row's country ('South Jordan, us'
    filed under Jordan because the city name contains "Jordan") the code wins,
    because it is the only part of the string the source actually stated.
    Uppercase suffixes are US/CA state codes and are left alone.
    """
    c = (city or '').strip()
    m = CITY_CC_RE.search(c)
    if not m:
        return city
    code = m.group(1)
    if code not in CITY_CC_SET:
        return city
    return c[:m.start()].strip() or city


def fix_country(city, country):
    m = CITY_CC_RE.search((city or '').strip())
    if not m:
        return country
    code = m.group(1)
    return code.upper() if code in CITY_CC_SET else country


# Company names some sources hand over with the words glued together
# ('AccorHotel', 'DeliveryHero'). Only split a trailing word we know, and only
# when the name has no spaces at all, so real brands (ResMed, NoGigiddy) stay as they are.
COMPANY_TAIL_WORDS = ('Group', 'Hotel', 'Hotels', 'Inc', 'Interactive', 'Astro', 'Hero',
                      'Bull', 'Solutions', 'Ventures', 'Partners', 'Resorts', 'Industries',
                      'Consulting', 'Logistics', 'Aviation', 'Insurance', 'Realty', 'Properties',
                      'Careers', 'Motors', 'Foods', 'Retail', 'Design', 'Media', 'Agency',
                      'Studio', 'Sports', 'Travel', 'Fashion', 'Beauty')


def clean_company(name):
    n = (name or '').strip()
    if not n or ' ' in n:
        return name
    for w in COMPANY_TAIL_WORDS:
        if n.endswith(w) and len(n) > len(w) + 2 and n[-len(w) - 1].islower():
            return n[:-len(w)] + ' ' + w
    return name


LOCATION_LIST_WORDS = ('متعدد المدن', 'متعدد الدول')


def tidy_city(city):
    """Some boards hand over a whole location list as the city
    ('Bulgaria,Czechia,Estonia,...' or 'Abu Dhabi, UAE; Kuala Lumpur, Malaysia'),
    and others 'City, State, Country'. Keep the city when there is one, and say
    plainly when a posting covers several places.
    """
    c = (city or '').strip()
    if not c:
        return city
    if ';' in c or '|' in c:
        return 'متعدد المدن'
    parts = [p.strip() for p in c.split(',') if p.strip()]
    if len(parts) >= 4:
        return 'متعدد الدول'
    if len(parts) in (2, 3):
        return parts[0]
    return c


def key(url):
    return (url or '').split('?')[0].rstrip('/')


def compact(r):
    out = {k: r[k] for k in ('company', 'title', 'country', 'city', 'url', 'posted', 'source') if r.get(k)}
    for k in ('title', 'company'):
        if out.get(k):
            out[k] = ' '.join(out[k].split())
    if out.get('city'):
        out['city'] = tidy_city(out['city'])
    if out.get('company'):
        out['company'] = clean_company(out['company'])
    if out.get('city'):
        cc = fix_country(out['city'], out.get('country'))
        if cc:
            out['country'] = cc
        out['city'] = clean_city(out['city'], cc)
    for k in ('c', 'company_site', 'contact', 'old'):
        if r.get(k):
            out[k] = r[k]
    return out


def wanted(r):
    if r.get('country') in GULF:
        return True
    return bool(FIELD_RE.search(r.get('title') or ''))


def main():
    db = json.load(open(PATH))
    old = db.get('rows') or []
    print('existing rows %d' % len(old))

    tokens = S.tokens_from_rows(old)
    for k, v in SEED.items():
        tokens[k] = sorted(set(tokens.get(k) or []) | set(v))
    print('boards: ' + ', '.join('%s %d' % (k, len(v)) for k, v in tokens.items() if v))

    fresh = S.ats_jobs(tokens)
    fresh += S.all_aggregators(pages_himalayas=60)

    seen = {key(r.get('url')) for r in old}
    existing = {key(r.get('url')): r for r in old}
    added = 0
    backfilled = 0
    rows = list(old)
    for r in fresh:
        k = key(r.get('url'))
        if not k or k in seen:
            # fill in a posting date we missed the first time round.
            # NOTE: a duplicate URL inside the same fresh batch is already in
            # `seen` but not in `existing` (existing is built from the stored
            # rows only) - guard against that or the whole run crashes.
            cur = existing.get(k)
            if cur is not None and r.get('posted') and not cur.get('posted'):
                cur['posted'] = r['posted']
                backfilled += 1
            continue
        if not wanted(r):
            continue
        seen.add(k)
        rows.append(compact(r))
        added += 1

    # Nothing is ever dropped. Rows past MAX_AGE_DAYS and rows from sources that
    # stopped updating are only flagged (old=1) so the app can filter them.
    cutoff = (datetime.now(timezone.utc) - timedelta(days=MAX_AGE_DAYS)).strftime('%Y-%m-%d')
    flagged = 0
    for r in rows:
        p = r.get('posted') or ''
        if (p and p < cutoff) or (r.get('source') or '').lower() not in LIVE_SOURCES:
            if not r.get('old'):
                flagged += 1
            r['old'] = 1
    rows.sort(key=lambda r: (r.get('posted') or ''), reverse=True)
    if len(rows) > MAX_ROWS:
        print('warning: %d rows, past the %d soft cap (nothing dropped)' % (len(rows), MAX_ROWS))

    db['rows'] = [compact(r) for r in rows]
    db['generated'] = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    db['count'] = len(db['rows'])

    # Same harvest feeds the social media tab (one file, one commit, one refresh).
    social, s_added = socialfeed.build((db.get('social') or {}).get('jobs'), fresh, db['rows'])
    social['generated'] = db['generated']
    db['social'] = social
    print('social jobs %d (+%d this run)' % (social['count'], s_added))
    with open(PATH, 'w') as f:
        json.dump(db, f, ensure_ascii=False, separators=(',', ':'))
    by = {}
    for r in db['rows']:
        by[r['source']] = by.get(r['source'], 0) + 1
    print('new rows %d, dates backfilled %d, total %d, flagged old %d, sources %d' % (added, backfilled, len(db['rows']), flagged, len(by)))
    print('top sources: %s' % ', '.join('%s %d' % kv for kv in sorted(by.items(), key=lambda x: -x[1])[:8]))


if __name__ == '__main__':
    main()
