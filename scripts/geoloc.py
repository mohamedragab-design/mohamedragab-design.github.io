#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Country and region for a free-text job location.

Matching is on whole names only: the location is split on separators, each
piece is compared against a known list of country names, aliases and cities.
No substring matching, so "Romania" is never read as "Oman" and "Georgia"
is not read as a US state.
"""
import re

# code -> (region, names/aliases)
COUNTRIES = {
    'EG': ('مصر', ['egypt', 'misr', 'مصر']),
    'SA': ('الخليج', ['saudi arabia', 'saudi', 'ksa', 'kingdom of saudi arabia', 'السعودية']),
    'AE': ('الخليج', ['united arab emirates', 'uae', 'u.a.e.', 'emirates', 'الإمارات']),
    'KW': ('الخليج', ['kuwait', 'الكويت']),
    'QA': ('الخليج', ['qatar', 'قطر']),
    'BH': ('الخليج', ['bahrain', 'البحرين']),
    'OM': ('الخليج', ['oman', 'عمان']),
    'JO': ('الخليج', ['jordan', 'الأردن']),
    'LB': ('الخليج', ['lebanon']),
    'GB': ('أوروبا', ['united kingdom', 'uk', 'u.k.', 'great britain', 'england', 'scotland', 'wales']),
    'IE': ('أوروبا', ['ireland', 'republic of ireland']),
    'DE': ('أوروبا', ['germany', 'deutschland']),
    'FR': ('أوروبا', ['france']),
    'NL': ('أوروبا', ['netherlands', 'the netherlands', 'holland']),
    'BE': ('أوروبا', ['belgium']),
    'LU': ('أوروبا', ['luxembourg']),
    'ES': ('أوروبا', ['spain']),
    'PT': ('أوروبا', ['portugal']),
    'IT': ('أوروبا', ['italy']),
    'CH': ('أوروبا', ['switzerland']),
    'AT': ('أوروبا', ['austria']),
    'PL': ('أوروبا', ['poland']),
    'CZ': ('أوروبا', ['czech republic', 'czechia']),
    'SK': ('أوروبا', ['slovakia']),
    'HU': ('أوروبا', ['hungary']),
    'RO': ('أوروبا', ['romania']),
    'BG': ('أوروبا', ['bulgaria']),
    'GR': ('أوروبا', ['greece']),
    'HR': ('أوروبا', ['croatia']),
    'RS': ('أوروبا', ['serbia']),
    'SI': ('أوروبا', ['slovenia']),
    'BA': ('أوروبا', ['bosnia and herzegovina', 'bosnia']),
    'AL': ('أوروبا', ['albania']),
    'AD': ('أوروبا', ['andorra']),
    'MT': ('أوروبا', ['malta']),
    'CY': ('أوروبا', ['cyprus']),
    'DK': ('أوروبا', ['denmark']),
    'NO': ('أوروبا', ['norway']),
    'SE': ('أوروبا', ['sweden']),
    'FI': ('أوروبا', ['finland']),
    'IS': ('أوروبا', ['iceland']),
    'EE': ('أوروبا', ['estonia']),
    'LV': ('أوروبا', ['latvia']),
    'LT': ('أوروبا', ['lithuania']),
    'UA': ('أوروبا', ['ukraine']),
    'BY': ('أوروبا', ['belarus']),
    'MD': ('أوروبا', ['moldova']),
    'TR': ('أوروبا', ['turkey', 'türkiye', 'turkiye']),
    'US': ('أمريكا', ['united states', 'united states of america', 'usa', 'u.s.', 'u.s.a.', 'us']),
    'CA': ('أمريكا', ['canada']),
    'MX': ('أمريكا', ['mexico']),
    'BR': ('أمريكا', ['brazil', 'brasil']),
    'AR': ('أمريكا', ['argentina']),
    'CL': ('أمريكا', ['chile']),
    'CO': ('أمريكا', ['colombia']),
    'PE': ('أمريكا', ['peru']),
    'UY': ('أمريكا', ['uruguay']),
    'EC': ('أمريكا', ['ecuador']),
    'VE': ('أمريكا', ['venezuela']),
    'CR': ('أمريكا', ['costa rica']),
    'PA': ('أمريكا', ['panama']),
    'GT': ('أمريكا', ['guatemala']),
    'DO': ('أمريكا', ['dominican republic']),
    'PR': ('أمريكا', ['puerto rico']),
    'BO': ('أمريكا', ['bolivia']),
    'PY': ('أمريكا', ['paraguay']),
    'IN': ('آسيا وأفريقيا', ['india']),
    'PK': ('آسيا وأفريقيا', ['pakistan']),
    'BD': ('آسيا وأفريقيا', ['bangladesh']),
    'LK': ('آسيا وأفريقيا', ['sri lanka']),
    'NP': ('آسيا وأفريقيا', ['nepal']),
    'SG': ('آسيا وأفريقيا', ['singapore']),
    'MY': ('آسيا وأفريقيا', ['malaysia']),
    'ID': ('آسيا وأفريقيا', ['indonesia']),
    'PH': ('آسيا وأفريقيا', ['philippines', 'the philippines']),
    'VN': ('آسيا وأفريقيا', ['vietnam', 'viet nam']),
    'TH': ('آسيا وأفريقيا', ['thailand']),
    'JP': ('آسيا وأفريقيا', ['japan']),
    'KR': ('آسيا وأفريقيا', ['south korea', 'korea', 'republic of korea']),
    'CN': ('آسيا وأفريقيا', ['china']),
    'HK': ('آسيا وأفريقيا', ['hong kong']),
    'TW': ('آسيا وأفريقيا', ['taiwan']),
    'AU': ('آسيا وأفريقيا', ['australia']),
    'NZ': ('آسيا وأفريقيا', ['new zealand']),
    'ZA': ('آسيا وأفريقيا', ['south africa']),
    'NG': ('آسيا وأفريقيا', ['nigeria']),
    'KE': ('آسيا وأفريقيا', ['kenya']),
    'GH': ('آسيا وأفريقيا', ['ghana']),
    'UG': ('آسيا وأفريقيا', ['uganda']),
    'RW': ('آسيا وأفريقيا', ['rwanda']),
    'TZ': ('آسيا وأفريقيا', ['tanzania']),
    'ET': ('آسيا وأفريقيا', ['ethiopia']),
    'MA': ('آسيا وأفريقيا', ['morocco']),
    'TN': ('آسيا وأفريقيا', ['tunisia']),
    'DZ': ('آسيا وأفريقيا', ['algeria']),
}

CITIES = {
    'cairo': 'EG', 'alexandria': 'EG', 'giza': 'EG', 'new cairo': 'EG',
    'riyadh': 'SA', 'jeddah': 'SA', 'dammam': 'SA', 'khobar': 'SA', 'neom': 'SA',
    'dubai': 'AE', 'abu dhabi': 'AE', 'sharjah': 'AE', 'ajman': 'AE',
    'doha': 'QA', 'kuwait city': 'KW', 'manama': 'BH', 'muscat': 'OM', 'amman': 'JO', 'beirut': 'LB',
    'london': 'GB', 'manchester': 'GB', 'edinburgh': 'GB', 'birmingham': 'GB', 'leeds': 'GB',
    'dublin': 'IE', 'berlin': 'DE', 'munich': 'DE', 'hamburg': 'DE', 'frankfurt': 'DE', 'cologne': 'DE',
    'paris': 'FR', 'lyon': 'FR', 'amsterdam': 'NL', 'rotterdam': 'NL', 'madrid': 'ES', 'barcelona': 'ES',
    'lisbon': 'PT', 'porto': 'PT', 'milan': 'IT', 'rome': 'IT', 'zurich': 'CH', 'geneva': 'CH',
    'vienna': 'AT', 'warsaw': 'PL', 'krakow': 'PL', 'bucharest': 'RO', 'athens': 'GR', 'sofia': 'BG',
    'stockholm': 'SE', 'copenhagen': 'DK', 'oslo': 'NO', 'helsinki': 'FI', 'tallinn': 'EE',
    'vilnius': 'LT', 'riga': 'LV', 'istanbul': 'TR', 'prague': 'CZ', 'budapest': 'HU',
    'new york': 'US', 'san francisco': 'US', 'austin': 'US', 'seattle': 'US', 'boston': 'US',
    'chicago': 'US', 'los angeles': 'US', 'miami': 'US', 'denver': 'US', 'atlanta': 'US',
    'washington': 'US', 'dallas': 'US', 'houston': 'US', 'phoenix': 'US', 'san diego': 'US',
    'toronto': 'CA', 'vancouver': 'CA', 'montreal': 'CA', 'ottawa': 'CA',
    'mexico city': 'MX', 'sao paulo': 'BR', 'são paulo': 'BR', 'buenos aires': 'AR',
    'bangalore': 'IN', 'bengaluru': 'IN', 'mumbai': 'IN', 'delhi': 'IN', 'new delhi': 'IN',
    'hyderabad': 'IN', 'pune': 'IN', 'chennai': 'IN', 'gurgaon': 'IN', 'noida': 'IN',
    'jakarta': 'ID', 'manila': 'PH', 'kuala lumpur': 'MY', 'hanoi': 'VN', 'ho chi minh city': 'VN',
    'tokyo': 'JP', 'seoul': 'KR', 'karachi': 'PK', 'lahore': 'PK', 'islamabad': 'PK', 'dhaka': 'BD',
    'sydney': 'AU', 'melbourne': 'AU', 'auckland': 'NZ', 'cape town': 'ZA', 'johannesburg': 'ZA',
    'lagos': 'NG', 'nairobi': 'KE', 'casablanca': 'MA', 'tunis': 'TN',
}

REMOTE_WORDS = ('remote', 'anywhere', 'worldwide', 'global', 'distributed', 'work from home',
                'home-based', 'home based', 'hybrid', 'emea', 'mena', 'apac', 'telecommute')

_NAMES = {}
for _code, (_region, _names) in COUNTRIES.items():
    for _n in _names:
        _NAMES[_n] = _code


def _pieces(loc):
    """Split a location into candidate names, keeping multi-word ones together."""
    out = []
    for chunk in re.split(r'[,;|/()\[\]]', (loc or '').lower()):
        c = re.sub(r'[^a-z\u0600-\u06ff0-9 .\'-]', ' ', chunk)
        c = re.sub(r'\s+', ' ', c).strip(' .-')
        if not c:
            continue
        out.append(c)
        # "london uk" / "dubai uae": also try the trailing token as a country alias
        parts = c.split()
        for i in range(1, len(parts)):
            out.append(' '.join(parts[i:]))
    return out


def parse(loc):
    """-> (iso_code or None, region or 'عن بعد'/'أخرى')"""
    text = (loc or '').lower()
    for piece in _pieces(loc):
        if piece in _NAMES:
            code = _NAMES[piece]
            return code, COUNTRIES[code][0]
        if piece in CITIES:
            code = CITIES[piece]
            return code, COUNTRIES[code][0]
    # nothing matched: fall back to whole-word names anywhere in the string
    for name, code in _NAMES.items():
        if re.search(r'(?<![a-z])' + re.escape(name) + r'(?![a-z])', text):
            return code, COUNTRIES[code][0]
    for name, code in CITIES.items():
        if re.search(r'(?<![a-z])' + re.escape(name) + r'(?![a-z])', text):
            return code, COUNTRIES[code][0]
    if any(w in text for w in REMOTE_WORDS):
        return 'REMOTE', 'عن بعد'
    return None, 'أخرى'
