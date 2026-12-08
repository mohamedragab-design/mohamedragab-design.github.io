#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Country and region for a free-text job location.

Matching is on whole names only: the location is split on separators, each
piece is compared against a known list of country names, aliases and cities.
No substring matching, so "Romania" is never read as "Oman" and "Georgia"
is not read as a US state.
"""
import re
import unicodedata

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
    'CI': ('آسيا وأفريقيا', ['cote d ivoire', "cote d'ivoire", 'ivory coast']),
    'TJ': ('آسيا وأفريقيا', ['tajikistan']),
    'TM': ('آسيا وأفريقيا', ['turkmenistan']),
    'NE': ('آسيا وأفريقيا', ['niger']),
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

# A location can name a whole area instead of a country.
REGION_WORDS = [
    ('أوروبا', ('europe', 'european union', 'eu', 'western europe', 'nordics', 'benelux', 'cee',
                'central europe', 'eastern europe', 'dach')),
    ('أمريكا', ('americas', 'north america', 'south america', 'latin america', 'latam', 'usa & canada')),
    ('آسيا وأفريقيا', ('asia', 'asia pacific', 'apac', 'southeast asia', 'south asia', 'oceania',
                       'middle east and africa', 'sub-saharan africa')),
    ('الخليج', ('middle east', 'gcc', 'gulf', 'levant')),
]

# More countries: the long tail that used to fall through to "أخرى".
MORE_COUNTRIES = {
    'IL': ('آسيا وأفريقيا', ['israel']),
    'RU': ('أوروبا', ['russia', 'russian federation']),
    'KZ': ('آسيا وأفريقيا', ['kazakhstan']),
    'GE': ('آسيا وأفريقيا', ['georgia']),
    'AM': ('آسيا وأفريقيا', ['armenia']),
    'AZ': ('آسيا وأفريقيا', ['azerbaijan']),
    'MK': ('أوروبا', ['north macedonia', 'macedonia']),
    'ME': ('أوروبا', ['montenegro']),
    'XK': ('أوروبا', ['kosovo']),
    'GI': ('أوروبا', ['gibraltar']),
    'IQ': ('الخليج', ['iraq']),
    'IR': ('آسيا وأفريقيا', ['iran']),
    'YE': ('الخليج', ['yemen']),
    'SY': ('الخليج', ['syria']),
    'PS': ('الخليج', ['palestine', 'palestinian territories']),
    'SD': ('آسيا وأفريقيا', ['sudan']),
    'LY': ('آسيا وأفريقيا', ['libya']),
    'SN': ('آسيا وأفريقيا', ['senegal']),
    'CM': ('آسيا وأفريقيا', ['cameroon']),
    'ZW': ('آسيا وأفريقيا', ['zimbabwe']),
    'MZ': ('آسيا وأفريقيا', ['mozambique']),
    'AO': ('آسيا وأفريقيا', ['angola']),
    'MU': ('آسيا وأفريقيا', ['mauritius']),
    'BW': ('آسيا وأفريقيا', ['botswana']),
    'NA': ('آسيا وأفريقيا', ['namibia']),
    'MN': ('آسيا وأفريقيا', ['mongolia']),
    'MM': ('آسيا وأفريقيا', ['myanmar', 'burma']),
    'KH': ('آسيا وأفريقيا', ['cambodia']),
    'LA': ('آسيا وأفريقيا', ['laos']),
    'UZ': ('آسيا وأفريقيا', ['uzbekistan']),
    'KG': ('آسيا وأفريقيا', ['kyrgyzstan']),
    'JM': ('أمريكا', ['jamaica']),
    'TT': ('أمريكا', ['trinidad and tobago', 'trinidad']),
    'CU': ('أمريكا', ['cuba']),
    'HN': ('أمريكا', ['honduras']),
    'SV': ('أمريكا', ['el salvador']),
    'NI': ('أمريكا', ['nicaragua']),
    'BZ': ('أمريكا', ['belize']),
    'GY': ('أمريكا', ['guyana']),
    'FJ': ('آسيا وأفريقيا', ['fiji']),
}

# US states and the cities that show up most in job feeds.
MORE_CITIES = {
    # United States
    'hawthorne': 'US', 'redmond': 'US', 'palo alto': 'US', 'bastrop': 'US', 'greenville': 'US',
    'irvine': 'US', 'sunnyvale': 'US', 'memphis': 'US', 'pittsburgh': 'US', 'tampa': 'US',
    'nashville': 'US', 'brooklyn': 'US', 'arlington': 'US', 'sacramento': 'US', 'san mateo': 'US',
    'beverly hills': 'US', 'mclean': 'US', 'raleigh': 'US', 'kansas city': 'US', 'starbase': 'US',
    'edmond': 'US', 'westminster': 'US', 'virginia': 'US', 'california': 'US', 'nyc': 'US',
    'new york city': 'US', 'manhattan': 'US', 'san jose': 'US', 'santa clara': 'US', 'oakland': 'US',
    'portland': 'US', 'salt lake city': 'US', 'minneapolis': 'US', 'detroit': 'US', 'philadelphia': 'US',
    'columbus': 'US', 'charlotte': 'US', 'orlando': 'US', 'las vegas': 'US', 'st louis': 'US',
    'saint louis': 'US', 'san antonio': 'US', 'dallas': 'US', 'houston': 'US', 'austin': 'US',
    'cambridge': 'US', 'boulder': 'US', 'ann arbor': 'US', 'madison': 'US', 'palo': 'US',
    'menlo park': 'US', 'mountain view': 'US', 'cupertino': 'US', 'sunrise': 'US', 'hollywood': 'US',
    'washington dc': 'US', 'washington, dc': 'US', 'texas': 'US', 'florida': 'US', 'ohio': 'US',
    'illinois': 'US', 'massachusetts': 'US', 'pennsylvania': 'US', 'michigan': 'US', 'georgia state': 'US',
    'north carolina': 'US', 'south carolina': 'US', 'new jersey': 'US', 'maryland': 'US',
    'colorado': 'US', 'arizona': 'US', 'oregon': 'US', 'utah': 'US', 'nevada': 'US', 'tennessee': 'US',
    'indiana': 'US', 'missouri': 'US', 'minnesota': 'US', 'wisconsin': 'US', 'connecticut': 'US',
    # Germany / Austria / Switzerland
    'dusseldorf': 'DE', 'stuttgart': 'DE', 'nurnberg': 'DE', 'nuremberg': 'DE', 'cologne': 'DE',
    'essen': 'DE', 'dortmund': 'DE', 'leipzig': 'DE', 'dresden': 'DE', 'hanover': 'DE', 'bremen': 'DE',
    'karlsruhe': 'DE', 'mannheim': 'DE', 'freiburg': 'DE', 'bonn': 'DE', 'munster': 'DE',
    'graz': 'AT', 'linz': 'AT', 'salzburg': 'AT', 'elsbethen': 'AT', 'innsbruck': 'AT',
    'basel': 'CH', 'lausanne': 'CH', 'bern': 'CH', 'lucerne': 'CH', 'zug': 'CH',
    # France / Italy / Spain / Portugal / Netherlands / Belgium
    'marseille': 'FR', 'bordeaux': 'FR', 'toulouse': 'FR', 'nantes': 'FR', 'lille': 'FR',
    'saint-denis': 'FR', 'montpellier': 'FR', 'strasbourg': 'FR', 'nice': 'FR',
    'reggio emilia': 'IT', 'turin': 'IT', 'naples': 'IT', 'bologna': 'IT', 'florence': 'IT',
    'valencia': 'ES', 'seville': 'ES', 'bilbao': 'ES', 'malaga': 'ES', 'zaragoza': 'ES',
    'braga': 'PT', 'coimbra': 'PT', 'utrecht': 'NL', 'eindhoven': 'NL', 'the hague': 'NL',
    'hague': 'NL', 'rotterdam': 'NL', 'oud-beijerland': 'NL', 'groningen': 'NL', 'tilburg': 'NL',
    'antwerp': 'BE', 'ghent': 'BE', 'bruges': 'BE', 'leuven': 'BE',
    # Nordics / Baltics / CEE
    'malmo': 'SE', 'gothenburg': 'SE', 'uppsala': 'SE', 'aarhus': 'DK', 'odense': 'DK',
    'bergen': 'NO', 'trondheim': 'NO', 'tampere': 'FI', 'espoo': 'FI', 'tartu': 'EE',
    'kaunas': 'LT', 'klaipeda': 'LT', 'wroclaw': 'PL', 'poznan': 'PL', 'gdansk': 'PL', 'lodz': 'PL',
    'katowice': 'PL', 'brno': 'CZ', 'ostrava': 'CZ', 'bratislava': 'SK', 'debrecen': 'HU',
    'cluj-napoca': 'RO', 'cluj': 'RO', 'timisoara': 'RO', 'iasi': 'RO', 'plovdiv': 'BG', 'varna': 'BG',
    'thessaloniki': 'GR', 'split': 'HR', 'zagreb': 'HR', 'belgrade': 'RS', 'ljubljana': 'SI',
    'sarajevo': 'BA', 'skopje': 'MK', 'tirana': 'AL', 'chisinau': 'MD', 'kyiv': 'UA', 'kiev': 'UA',
    'lviv': 'UA', 'odesa': 'UA', 'odessa': 'UA', 'kharkiv': 'UA', 'minsk': 'BY', 'moscow': 'RU',
    'saint petersburg': 'RU', 'st petersburg': 'RU', 'ankara': 'TR', 'izmir': 'TR', 'antalya': 'TR',
    # Middle East / Africa
    'tel aviv': 'IL', 'jerusalem': 'IL', 'haifa': 'IL', 'herzliya': 'IL',
    'almaty': 'KZ', 'astana': 'KZ', 'nur-sultan': 'KZ', 'tbilisi': 'GE', 'yerevan': 'AM', 'baku': 'AZ',
    'erbil': 'IQ', 'baghdad': 'IQ', 'basra': 'IQ', 'tehran': 'IR', 'sanaa': 'YE', 'damascus': 'SY',
    'ramallah': 'PS', 'khartoum': 'SD', 'tripoli': 'LY', 'benghazi': 'LY', 'dakar': 'SN',
    'douala': 'CM', 'yaounde': 'CM', 'harare': 'ZW', 'maputo': 'MZ', 'luanda': 'AO',
    'port louis': 'MU', 'gaborone': 'BW', 'windhoek': 'NA', 'accra': 'GH', 'kampala': 'UG',
    'kigali': 'RW', 'dar es salaam': 'TZ', 'addis ababa': 'ET', 'algiers': 'DZ', 'oran': 'DZ',
    # Asia / Oceania / Americas
    'shanghai': 'CN', 'beijing': 'CN', 'shenzhen': 'CN', 'guangzhou': 'CN', 'hangzhou': 'CN',
    'busan': 'KR', 'incheon': 'KR', 'osaka': 'JP', 'kyoto': 'JP', 'yokohama': 'JP',
    'bangkok': 'TH', 'chiang mai': 'TH', 'ho chi minh': 'VN', 'da nang': 'VN', 'cebu': 'PH',
    'davao': 'PH', 'surabaya': 'ID', 'bandung': 'ID', 'penang': 'MY', 'johor bahru': 'MY',
    'ahmedabad': 'IN', 'kolkata': 'IN', 'jaipur': 'IN', 'kochi': 'IN', 'coimbatore': 'IN',
    'indore': 'IN', 'chandigarh': 'IN', 'colombo': 'LK', 'kathmandu': 'NP', 'dhaka': 'BD',
    'lahore': 'PK', 'karachi': 'PK', 'islamabad': 'PK', 'ulaanbaatar': 'MN', 'phnom penh': 'KH',
    'yangon': 'MM', 'tashkent': 'UZ', 'bishkek': 'KG', 'brisbane': 'AU', 'perth': 'AU',
    'adelaide': 'AU', 'canberra': 'AU', 'wellington': 'NZ', 'christchurch': 'NZ',
    'bogota': 'CO', 'medellin': 'CO', 'cali': 'CO', 'lima': 'PE', 'santiago': 'CL',
    'montevideo': 'UY', 'quito': 'EC', 'caracas': 'VE', 'havana': 'CU', 'kingston': 'JM',
    'san juan': 'PR', 'santo domingo': 'DO', 'guatemala city': 'GT', 'san salvador': 'SV',
    'san jose costa rica': 'CR', 'panama city': 'PA', 'tijuana': 'MX', 'guadalajara': 'MX',
    'monterrey': 'MX', 'rio de janeiro': 'BR', 'brasilia': 'BR', 'belo horizonte': 'BR',
    'porto alegre': 'BR', 'curitiba': 'BR', 'cordoba': 'AR', 'rosario': 'AR',
    'durban': 'ZA', 'pretoria': 'ZA', 'cairo festival city': 'EG', 'sheikh zayed': 'EG',
}

# Cities and towns that showed up in the feed still landing on "أخرى".
MORE_CITIES_2 = {
 'mesa':'US','bakersfield':'US','calabasas':'US','issaquah':'US','foster city':'US',
 'state college':'US','el segundo':'US','suitland':'US','chantilly':'US','marina del rey':'US',
 'boca raton':'US','schaumburg':'US','woodfield mall':'US','torrance':'US','bellevue':'US',
 'tacoma':'US','spokane':'US','boise':'US','salt lake city':'US','provo':'US','lehi':'US',
 'draper':'US','orem':'US','boulder':'US','fort collins':'US','colorado springs':'US',
 'kansas city':'US','st louis':'US','saint louis':'US','minneapolis':'US','detroit':'US',
 'ann arbor':'US','pittsburgh':'US','philadelphia':'US','baltimore':'US','durham':'US',
 'charlotte':'US','nashville':'US','columbus':'US','madison':'US','des moines':'US','tulsa':'US',
 'little rock':'US','new orleans':'US','orlando':'US','tampa':'US','fort lauderdale':'US',
 'west palm beach':'US','naples':'US','sarasota':'US','clearwater':'US','st petersburg':'US',
 'charleston':'US','columbia':'US','greensboro':'US','norfolk':'US','arlington':'US',
 'alexandria':'US','fairfax':'US','mclean':'US','tysons':'US','rockville':'US','silver spring':'US',
 'annapolis':'US','wilmington':'US','newark':'US','princeton':'US','trenton':'US','portland':'US',
 'eugene':'US','salem':'US','sacramento':'US','san jose':'US','oakland':'US','berkeley':'US',
 'sunnyvale':'US','cupertino':'US','menlo park':'US','redwood city':'US','san mateo':'US',
 'burlingame':'US','south san francisco':'US','emeryville':'US','walnut creek':'US',
 'pleasanton':'US','livermore':'US','irvine':'US','santa ana':'US','anaheim':'US','costa mesa':'US',
 'newport beach':'US','huntington beach':'US','riverside':'US','las vegas':'US','henderson':'US',
 'reno':'US','chandler':'US','gilbert':'US','san antonio':'US','frisco':'US','richardson':'US',
 'omaha':'US','kansas':'US',
 'koln':'DE','cologne':'DE','munchen':'DE','unterfohring':'DE','luneburg':'DE','lingen':'DE',
 'hanau':'DE','moosach':'DE','leipzig':'DE','dresden':'DE','stuttgart':'DE','nuremberg':'DE',
 'nurnberg':'DE','bonn':'DE','essen':'DE','dortmund':'DE','duisburg':'DE','bremen':'DE',
 'hannover':'DE','karlsruhe':'DE','mannheim':'DE','freiburg':'DE','mainz':'DE','wiesbaden':'DE',
 'potsdam':'DE','jena':'DE','ulm':'DE','augsburg':'DE','regensburg':'DE','wuppertal':'DE',
 'bielefeld':'DE','munster':'DE','kiel':'DE','rostock':'DE','erfurt':'DE','magdeburg':'DE',
 'saarbrucken':'DE','kassel':'DE','aachen':'DE','darmstadt':'DE','heidelberg':'DE','tubingen':'DE',
 'konstanz':'DE','passau':'DE','bamberg':'DE','bayreuth':'DE','ingolstadt':'DE','landshut':'DE',
 'annecy':'FR','aix-en-provence':'FR','aix en provence':'FR','bordeaux':'FR','toulouse':'FR',
 'nantes':'FR','lille':'FR','marseille':'FR','strasbourg':'FR','montpellier':'FR','rennes':'FR',
 'nice':'FR','cannes':'FR','grenoble':'FR','dijon':'FR','reims':'FR','rouen':'FR','toulon':'FR',
 'avignon':'FR','biarritz':'FR','la croisette':'FR',
 'valencia':'ES','seville':'ES','sevilla':'ES','malaga':'ES','bilbao':'ES','zaragoza':'ES',
 'granada':'ES','palma':'ES','murcia':'ES','alicante':'ES','san sebastian':'ES',
 'turin':'IT','torino':'IT','naples':'IT','napoli':'IT','florence':'IT','firenze':'IT',
 'bologna':'IT','venice':'IT','venezia':'IT','verona':'IT','genoa':'IT','genova':'IT',
 'palermo':'IT','catania':'IT','bari':'IT','cagliari':'IT','reggio emilia':'IT','modena':'IT',
 'parma':'IT','trieste':'IT','bergamo':'IT','brescia':'IT','padova':'IT','pisa':'IT','siena':'IT',
 'perugia':'IT','lecce':'IT',
 'utrecht':'NL','eindhoven':'NL','the hague':'NL','den haag':'NL','haarlem':'NL','groningen':'NL',
 'tilburg':'NL','breda':'NL','antwerp':'BE','antwerpen':'BE','ghent':'BE','gent':'BE',
 'brussels':'BE','bruxelles':'BE','leuven':'BE','liege':'BE','namur':'BE','bruges':'BE',
 'charleroi':'BE','luxembourg city':'LU',
 'bergen':'NO','trondheim':'NO','stavanger':'NO','gothenburg':'SE','goteborg':'SE','malmo':'SE',
 'uppsala':'SE','linkoping':'SE','aarhus':'DK','odense':'DK','aalborg':'DK','espoo':'FI',
 'tampere':'FI','vantaa':'FI','turku':'FI','oulu':'FI','reykjavik':'IS',
 'kyiv':'UA','kiev':'UA','lviv':'UA','kharkiv':'UA','odessa':'UA','odesa':'UA','dnipro':'UA',
 'wroclaw':'PL','poznan':'PL','gdansk':'PL','katowice':'PL','lodz':'PL','brno':'CZ',
 'bratislava':'SK','kosice':'SK','debrecen':'HU','szeged':'HU','cluj':'RO','cluj-napoca':'RO',
 'timisoara':'RO','iasi':'RO','brasov':'RO','plovdiv':'BG','varna':'BG','burgas':'BG',
 'belgrade':'RS','novi sad':'RS','zagreb':'HR','split':'HR','ljubljana':'SI','maribor':'SI',
 'sarajevo':'BA','skopje':'MK','tirana':'AL','podgorica':'ME','pristina':'XK','chisinau':'MD',
 'minsk':'BY','tartu':'EE','kaunas':'LT','klaipeda':'LT','thessaloniki':'GR','patras':'GR',
 'heraklion':'GR','nicosia':'CY','limassol':'CY','larnaca':'CY','valletta':'MT','gzira':'MT',
 'birkirkara':'MT','sliema':'MT','gibraltar':'GI',
 'cork':'IE','galway':'IE','glasgow':'GB','bristol':'GB','liverpool':'GB','sheffield':'GB',
 'newcastle':'GB','newcastle upon tyne':'GB','nottingham':'GB','leicester':'GB','coventry':'GB',
 'cardiff':'GB','swansea':'GB','belfast':'GB','southampton':'GB','portsmouth':'GB',
 'brighton':'GB','cambridge':'GB','oxford':'GB','reading':'GB','milton keynes':'GB','luton':'GB',
 'watford':'GB','slough':'GB','maidenhead':'GB','warrington':'GB','wantage':'GB','grove':'GB',
 'aberdeen':'GB','dundee':'GB','norwich':'GB','ipswich':'GB','exeter':'GB','plymouth':'GB',
 'bournemouth':'GB','york':'GB','chester':'GB','bath':'GB','guildford':'GB','woking':'GB',
 'egham':'GB','staines':'GB','heathrow':'GB','uxbridge':'GB','croydon':'GB','hammersmith':'GB',
 'makati':'PH','taguig':'PH','pasig':'PH','quezon city':'PH','cebu':'PH','davao':'PH',
 'jecheon':'KR','jecheon-si':'KR','busan':'KR','incheon':'KR','suwon':'KR','seongnam':'KR',
 'pangyo':'KR','osaka':'JP','kyoto':'JP','nagoya':'JP','yokohama':'JP','fukuoka':'JP',
 'sapporo':'JP','taipei':'TW','kaohsiung':'TW','shenzhen':'CN','guangzhou':'CN','beijing':'CN',
 'shanghai':'CN','hangzhou':'CN','chengdu':'CN','wuhan':'CN','ahmedabad':'IN','kolkata':'IN',
 'jaipur':'IN','kochi':'IN','coimbatore':'IN','trivandrum':'IN','colombo':'LK',
 'kathmandu':'NP','yangon':'MM','phnom penh':'KH','siem reap':'KH','bangkok':'TH',
 'chiang mai':'TH','penang':'MY','johor':'MY','kl eco city':'MY','singapore':'SG',
 'batam':'ID','bandung':'ID','surabaya':'ID','bali':'ID','denpasar':'ID','da nang':'VN',
 'ras al-khaimah':'AE','fujairah':'AE','umm al quwain':'AE','al ain':'AE',
 'medina':'SA','mecca':'SA','abha':'SA','dhahran':'SA','jubail':'SA','yanbu':'SA','tabuk':'SA',
 '6th of october city':'EG','el nozha':'EG','nasr city':'EG','maadi':'EG','heliopolis':'EG',
 'smouha':'EG','mansoura':'EG','tanta':'EG','aswan':'EG','luxor':'EG','hurghada':'EG',
 'port said':'EG','suez':'EG','ismailia':'EG','damietta':'EG','zagazig':'EG','beni suef':'EG',
 'minya':'EG','sohag':'EG','qena':'EG','faiyum':'EG','10th of ramadan':'EG','obour':'EG',
 'badr city':'EG',
 'mombasa':'KE','kampala':'UG','kigali':'RW','dar es salaam':'TZ','addis ababa':'ET',
 'accra':'GH','abuja':'NG','port harcourt':'NG','ibadan':'NG','rabat':'MA','marrakech':'MA',
 'tangier':'MA','fes':'MA','agadir':'MA','algiers':'DZ','oran':'DZ','tripoli':'LY',
 'benghazi':'LY','khartoum':'SD','irbid':'JO','zarqa':'JO','aqaba':'JO','aley':'LB',
 'jounieh':'LB','byblos':'LB','damascus':'SY','aleppo':'SY','baghdad':'IQ','erbil':'IQ',
 'basra':'IQ','sulaymaniyah':'IQ','tehran':'IR','isfahan':'IR','mashhad':'IR','shiraz':'IR',
 'tel aviv':'IL','jerusalem':'IL','haifa':'IL','herzliya':'IL','ramat gan':'IL',
 'petah tikva':'IL','netanya':'IL','beer sheva':'IL','tbilisi':'GE','batumi':'GE',
 'yerevan':'AM','baku':'AZ','almaty':'KZ','astana':'KZ','nur-sultan':'KZ','tashkent':'UZ',
 'samarkand':'UZ','bishkek':'KG','dushanbe':'TJ','ashgabat':'TM','ulaanbaatar':'MN',
 'brisbane':'AU','perth':'AU','adelaide':'AU','canberra':'AU','gold coast':'AU','hobart':'AU',
 'darwin':'AU','wollongong':'AU','wellington':'NZ','christchurch':'NZ','hamilton nz':'NZ',
 'tauranga':'NZ','dunedin':'NZ','quebec':'CA','laval':'CA','mississauga':'CA','brampton':'CA',
 'markham':'CA','waterloo':'CA','kitchener':'CA','london ontario':'CA','halifax':'CA',
 'winnipeg':'CA','calgary':'CA','edmonton':'CA','victoria bc':'CA','avenida das nacoes unidas':'BR',
}
MORE_CITIES_2.update({
 'bucuresti':'RO','warszawa':'PL','praha':'CZ','lisboa':'PT','roma':'IT','milano':'IT',
 'munchen':'DE','kobenhavn':'DK','göteborg':'SE','brussel':'BE','wien':'AT','zurich':'CH',
 'genève':'CH','geneve':'CH','athena':'GR','athina':'GR','sofia city':'BG','beograd':'RS',
 'zagrab':'HR','kiyev':'UA','kiev city':'UA','moskva':'RU','sankt peterburg':'RU',
 'st petersburg':'RU','moscow':'RU','north macedonia':'MK','korea republic of':'KR',
 'united states of america':'US','great britain':'GB','türkiye':'TR','cote d ivoire':'CI',
 'ivory coast':'CI','cape town city':'ZA','sao paulo city':'BR','ho chi minh':'VN',
})
CITIES.update(MORE_CITIES_2)

# Two-letter country codes that also name a US state are read as the country
# unless a city above already settled it; the rest of the US state codes are US.
US_STATES = set('''al ak az ar ca co ct de fl ga hi id il in ia ks ky la me md ma mi mn ms mo mt
ne nv nh nj nm ny nc nd oh ok or pa ri sc sd tn tx ut vt va wa wv wi wy dc'''.split())


def _code_hint(loc):
    """A standalone two-letter country/state code: 'annecy fr', 'au - hq - nsw', 'de munchen'."""
    raw = fold(loc).replace('|', ',').replace(';', ',').replace('/', ',')
    for seg in re.split(r'[,()]|\s-\s|\s--\s', raw):
        seg = seg.strip(' .-')
        if len(seg) == 2 and seg.isalpha():
            return seg
    toks = [t.strip(' .-') for t in re.split(r'[\s,]+', raw) if t.strip(' .-')]
    if toks:
        for t in (toks[-1], toks[0]):
            if len(t) == 2 and t.isalpha():
                return t
    return None

# States, provinces and regions that name a country on their own.
STATES = {
 'US': ['alabama','alaska','arizona','arkansas','california','colorado','connecticut','delaware',
        'florida','hawaii','idaho','illinois','indiana','iowa','kansas','kentucky','louisiana',
        'maine','maryland','massachusetts','michigan','minnesota','mississippi','missouri','montana',
        'nebraska','nevada','new hampshire','new jersey','new mexico','north carolina','north dakota',
        'ohio','oklahoma','oregon','pennsylvania','rhode island','south carolina','south dakota',
        'tennessee','texas','utah','vermont','virginia','west virginia','wisconsin','wyoming'],
 'CA': ['ontario','british columbia','alberta','manitoba','saskatchewan','nova scotia',
        'new brunswick','newfoundland','prince edward island','yukon','nunavut',
        'northwest territories'],
 'AU': ['new south wales','queensland','south australia','western australia','tasmania','northern territory'],
 'IN': ['maharashtra','karnataka','telangana','tamil nadu','uttar pradesh','haryana','gujarat',
        'west bengal','kerala','rajasthan','madhya pradesh','andhra pradesh','odisha','bihar','assam',
        'uttarakhand','goa','jharkhand','chhattisgarh','himachal pradesh'],
 'DE': ['baden-wurttemberg','bavaria','bayern','brandenburg','hesse','hessen','mecklenburg-vorpommern',
        'niedersachsen','lower saxony','north rhine-westphalia','nordrhein-westfalen',
        'rhineland-palatinate','rheinland-pfalz','saarland','saxony','sachsen','saxony-anhalt',
        'sachsen-anhalt','schleswig-holstein','thuringia','thuringen'],
 'NL': ['noord-holland','zuid-holland','noord-brabant','gelderland','limburg','friesland','drenthe',
        'flevoland','zeeland','overijssel'],
 'ES': ['andalucia','cataluna','catalonia','galicia','pais vasco','basque country','aragon',
        'castilla y leon','castilla-la mancha','extremadura','navarra','asturias','cantabria',
        'baleares','canarias'],
 'GB': ['northern ireland','isle of man','jersey','guernsey'],
 'BR': ['minas gerais','bahia','parana','rio grande do sul','pernambuco','ceara'],
 'MX': ['jalisco','nuevo leon','cdmx','ciudad de mexico'],
 'ZA': ['gauteng','western cape','kwazulu-natal'],
}
for _c, _list in STATES.items():
    for _s in _list:
        CITIES.setdefault(_s, _c)

MORE_CITIES_2.update({
 'albuquerque':'US','milwaukee':'US','tucson':'US','indianapolis':'US','el paso':'US',
 'oklahoma city':'US','louisville':'US','jacksonville':'US','fort worth':'US','fresno':'US',
 'long beach':'US','corpus christi':'US','culver city':'US','bethesda':'US','irving':'US',
 'framingham':'US','manassas':'US','englewood':'US','aurora':'US','dahlgren':'US',
 'east rutherford':'US','knoxville':'US','wilkes barre':'US','shaw air force base':'US',
 'pinon':'US','milford':'US','lakewood':'US','chelsea':'US','lawrenceville':'US','keystone':'US',
 'santa monica':'US','playa vista':'US','burbank':'US','pasadena':'US','glendale':'US',
 'scottsdale':'US','tempe':'US','plano':'US','reston':'US','herndon':'US','jersey city':'US',
 'hoboken':'US','stamford':'US','providence':'US','new haven':'US','memphis':'US',
 'baton rouge':'US','richmond':'US','buffalo':'US','cleveland':'US','cincinnati':'US','omaha':'US',
 'ludwigshafen':'DE','halle':'DE','wendelsheim':'DE','furth':'DE','lietzow':'DE','wessling':'DE',
 'diemen':'NL','oirschot':'NL','amstelveen':'NL','leiden':'NL',
 'chaponost':'FR','massy':'FR','saint-tropez':'FR','capri':'IT',
 'st gallen':'CH','rapperswil-jona':'CH','rotkreuz':'CH',
 'dokki':'EG','zamalek':'EG','madinah':'SA','madina':'SA','riffa':'BH','lusail':'QA',
 'goyang':'KR','hongkong':'HK','hkg':'HK','wan chai':'HK','sheung wan':'HK',
 'peterborough':'GB','royal leamington spa':'GB','old street':'GB','aldermanbury square':'GB',
 'niger':'NE',
})
CITIES.update(MORE_CITIES_2)

COUNTRIES.update(MORE_COUNTRIES)
CITIES.update(MORE_CITIES)

_NAMES = {}
for _code, (_region, _names) in COUNTRIES.items():
    for _n in _names:
        _NAMES[_n] = _code


def fold(text):
    """Lowercase and strip accents so 'Düsseldorf' matches 'dusseldorf'."""
    t = (text or '').lower()
    for a, b in (('ß', 'ss'), ('ø', 'o'), ('æ', 'ae'), ('ł', 'l'), ('đ', 'd'), ('ı', 'i')):
        t = t.replace(a, b)
    t = unicodedata.normalize('NFKD', t)
    return ''.join(ch for ch in t if not unicodedata.combining(ch))


def _pieces(loc):
    """Split a location into candidate names, keeping multi-word ones together."""
    out = []
    for chunk in re.split(r'[,;|/()\[\]]', fold(loc)):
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
    text = fold(loc)
    for piece in _pieces(loc):
        if piece in _NAMES:
            code = _NAMES[piece]
            return code, COUNTRIES[code][0]
        if piece in CITIES:
            code = CITIES[piece]
            return code, COUNTRIES[code][0]
    hint = _code_hint(loc)
    if hint:
        code = hint.upper()
        if code in COUNTRIES:
            return code, COUNTRIES[code][0]
        if hint in US_STATES:
            return 'US', COUNTRIES['US'][0]
    # nothing matched: fall back to whole-word names anywhere in the string
    for name, code in _NAMES.items():
        if re.search(r'(?<![a-z])' + re.escape(name) + r'(?![a-z])', text):
            return code, COUNTRIES[code][0]
    for name, code in CITIES.items():
        if re.search(r'(?<![a-z])' + re.escape(name) + r'(?![a-z])', text):
            return code, COUNTRIES[code][0]
    for region, words in REGION_WORDS:
        for w in words:
            if re.search(r'(?<![a-z])' + re.escape(w) + r'(?![a-z])', text):
                return None, region
    if any(w in text for w in REMOTE_WORDS):
        return 'REMOTE', 'عن بعد'
    return None, 'أخرى'
