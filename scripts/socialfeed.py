#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Social media jobs: filter, dedupe and shape rows for the app's social tab.

Fed by the same public sources as refresh_jobs.py, so one harvest serves both
tabs. A title has to be a social/community/content role to get in, and obvious
false positives ("social worker", "social services") are dropped.
"""
import re

CORE_RE = re.compile(
    r'social[\s\-]*media|community\s+manager|community\s+management|content\s+creator|'
    r'content\s+strateg|content\s+market|content\s+manager|paid\s+social|social\s+strateg|'
    r'influencer|social\s+analyst|social\s+market|social\s+content|social\s+coordinator|'
    r'social\s+specialist|tiktok|instagram|creator\s+market|digital\s+creator|'
    r'content\s+producer|social\s+producer', re.I)
NEAR_RE = re.compile(
    r'communications|public\s+relations|\bpr\b|brand\s+manager|brand\s+market|growth\s+market|'
    r'marketing\s+manager|marketing\s+specialist|marketing\s+coordinator|copywriter|'
    r'digital\s+market|content\s+writer', re.I)
BAD_RE = re.compile(r'social\s+worker|social\s+care|social\s+services|social\s+impact|'
                    r'social\s+sector|social\s+science|social\s+research', re.I)

MAX_ROWS = 2500


def key(url):
    return (url or '').split('?')[0].rstrip('/')


def social_row(r):
    title = r.get('title') or ''
    if BAD_RE.search(title):
        return None
    core = bool(CORE_RE.search(title))
    if not core and not NEAR_RE.search(title):
        return None
    return {'t': title, 'c': r.get('company') or '—', 'l': r.get('city') or '—',
            'd': r.get('posted') or '', 'u': r.get('url'), 'src': r.get('source') or '',
            'cat': 'social' if core else 'marketing'}


def build(old_social, fresh_rows, jobs_rows):
    """old_social = previous feed jobs; fresh_rows = this run's harvest;
    jobs_rows = rows kept for the main tab (they are already vetted sources)."""
    old = old_social or []
    seen = {key(j.get('u')) for j in old}
    out = list(old)
    added = 0
    for r in list(fresh_rows) + list(jobs_rows):
        s = social_row(r)
        if not s:
            continue
        k = key(s['u'])
        if not k or k in seen:
            continue
        seen.add(k)
        out.append(s)
        added += 1
    out.sort(key=lambda j: j.get('d') or '', reverse=True)
    srcs = sorted({j['src'].split(' · ')[0] for j in out if j.get('src')})
    if len(out) > MAX_ROWS:
        print('  social: %d rows, past the %d soft cap (nothing dropped)' % (len(out), MAX_ROWS))
    return {'count': len(out), 'sources': srcs, 'jobs': out}, added
