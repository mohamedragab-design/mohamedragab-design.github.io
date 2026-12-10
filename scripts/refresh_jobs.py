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

# 2-letter lowercase code -> country, only for codes the sources actually emit.
_CC = {'us': 'US', 'gb': 'GB', 'ca': 'CA', 'au': 'AU', 'de': 'DE', 'fr': 'FR', 'nl': 'NL',
       'es': 'ES', 'it': 'IT', 'pt': 'PT', 'ie': 'IE', 'be': 'BE', 'at': 'AT', 'ch': 'CH',
       'se': 'SE', 'no': 'NO', 'dk': 'DK', 'fi': 'FI', 'pl': 'PL', 'cz': 'CZ', 'ro': 'RO',
       'gr': 'GR', 'tr': 'TR', 'ua': 'UA', 'in': 'IN', 'pk': 'PK', 'bd': 'BD', 'lk': 'LK',
       'cn': 'CN', 'hk': 'HK', 'tw': 'TW', 'jp': 'JP', 'kr': 'KR', 'sg': 'SG', 'my': 'MY',
       'id': 'ID', 'th': 'TH', 'vn': 'VN', 'ph': 'PH', 'ae': 'AE', 'sa': 'SA', 'qa': 'QA',
       'kw': 'KW', 'bh': 'BH', 'om': 'OM', 'jo': 'JO', 'eg': 'EG', 'ma': 'MA', 'tn': 'TN',
       'dz': 'DZ', 'ly': 'LY', 'sd': 'SD', 'iq': 'IQ', 'lb': 'LB', 'sy': 'SY', 'ye': 'YE',
       'ir': 'IR', 'il': 'IL', 'za': 'ZA', 'ng': 'NG', 'ke': 'KE', 'gh': 'GH', 'br': 'BR',
       'mx': 'MX', 'ar': 'AR', 'cl': 'CL', 'co': 'CO', 'pe': 'PE', 'nz': 'NZ', 'ru': 'RU',
       'kz': 'KZ', 'ge': 'GE', 'am': 'AM', 'az': 'AZ', 'cy': 'CY', 'mt': 'MT', 'lu': 'LU'}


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
    code = _CC.get(m.group(1))
    if not code:
        return city
    return c[:m.start()].strip() or city


def fix_country(city, country):
    m = CITY_CC_RE.search((city or '').strip())
    if not m:
        return country
    return _CC.get(m.group(1)) or country


def key(url):
    return (url or '').split('?')[0].rstrip('/')


def compact(r):
    out = {k: r[k] for k in ('company', 'title', 'country', 'city', 'url', 'posted', 'source') if r.get(k)}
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
    added = 0
    rows = list(old)
    for r in fresh:
        k = key(r.get('url'))
        if not k or k in seen:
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
    print('new rows %d, total %d, flagged old %d, sources %d' % (added, len(db['rows']), flagged, len(by)))
    print('top sources: %s' % ', '.join('%s %d' % kv for kv in sorted(by.items(), key=lambda x: -x[1])[:8]))


if __name__ == '__main__':
    main()
