#!/usr/bin/env python3
"""Servidor local sin base de datos: sirve el prototipo y agrega RSS + buscadores públicos on-demand."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlencode
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import datetime as dt
import html
import json
import re
import threading
import time
import unicodedata
import urllib.request
import urllib.error
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
HOST, PORT = '0.0.0.0', 8002
UA = 'ExploradorEscenariosHipotesis/1.3 (+public-source-monitor; user-triggered)'
CACHE_TTL = 300
FEED_TTL = 180
MAX_BODY = 16000
_lock = threading.Lock()
_news_cache = {}
_feed_cache = {}
_last_gdelt_call = 0.0

def prune_caches(now):
    for cache, ttl in ((_news_cache,CACHE_TTL),(_feed_cache,FEED_TTL)):
        for key,value in list(cache.items()):
            if now-value[0]>ttl: cache.pop(key,None)

BOE_FEEDS = [
    ('BOE · diario oficial', 'https://www.boe.es/rss/boe.php'),
    ('BOE · ayudas y subvenciones', 'https://www.boe.es/rss/canal.php?c=ayudas'),
]
AEMET_BASE = 'https://www.aemet.es/documentos_d/eltiempo/prediccion/avisos/rss/'
AEMET_NATIONAL = AEMET_BASE + 'CAP_AFAE_RSS.xml'
AEMET_REGION_FEEDS = [
    (('bilbao','bilbo','bizkaia','vizcaya','barakaldo','getxo','galdakao','basauri'), 'AEMET · avisos para Bizkaia', AEMET_BASE+'CAP_AFAP7548_RSS.xml'),
    (('gipuzkoa','guipuzcoa','donostia','san sebastian','eibar','irun'), 'AEMET · avisos para Gipuzkoa', AEMET_BASE+'CAP_AFAP7520_RSS.xml'),
    (('araba','alava','vitoria','gasteiz'), 'AEMET · avisos para Álava', AEMET_BASE+'CAP_AFAP7501_RSS.xml'),
]
STOP = {'para','desde','sobre','entre','durante','segun','según','como','este','esta','estos','estas','proyecto','variable','impacto','posible','posibles','personas','poblacion','población','del','las','los','por','con','sin','una','uno','que','mas','más','todo','toda','nivel','grupo','area','área','municipio','ciudad','comarca','provincia','region','región'}
SYNONYMS = {
    'inmigracion': ['migración','migrantes','extranjería','acogida','refugiados'],
    'vivienda': ['alquiler','arrendamiento','hogares','viviendas','urbanismo'],
    'empleo': ['trabajo','laboral','paro','salarios','contratación'],
    'salarios': ['rentas','ingresos','salario','remuneración'],
    'educacion': ['educación','enseñanza','alumnado','formación','becas'],
    'subvenciones': ['ayudas','subvención','convocatoria','financiación'],
    'subvencion': ['ayudas','subvenciones','convocatoria','financiación'],
    'clima': ['lluvias','temperatura','viento','inundaciones','sequía','meteorología'],
    'meteorologicos': ['lluvias','temperatura','viento','inundaciones','meteorología'],
    'legal': ['ley','decreto','normativa','regulación','legislación'],
    'legales': ['ley','decreto','normativa','regulación','legislación'],
    'salud': ['sanidad','hospital','cuidados','epidemia'],
}

def norm(s):
    s = unicodedata.normalize('NFD', str(s or '').lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()

def text_only(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', str(s or '')))).strip()

def tags(parent, name):
    return [el for el in parent.iter() if el.tag.split('}')[-1].lower() == name.lower()]

def field_text(item, name):
    nodes = tags(item, name)
    if not nodes: return ''
    node = nodes[0]
    if node.text and node.text.strip(): return text_only(node.text)
    return text_only(' '.join(node.itertext()))

def fetch(url, timeout=8, max_bytes=3_000_000):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'application/rss+xml, application/xml, application/json, text/xml, */*'})
    with urllib.request.urlopen(req, timeout=timeout) as res:
        data = res.read(max_bytes + 1)
        if len(data) > max_bytes: raise ValueError('Respuesta externa demasiado grande')
        return data, res.headers.get('Content-Type','')

def feed_items(url, source):
    now = time.time()
    with _lock:
        prune_caches(now)
        cached = _feed_cache.get(url)
        if cached and now-cached[0] < FEED_TTL: return cached[1], None
    try:
        raw, _ = fetch(url)
        root = ET.fromstring(raw)
        nodes = tags(root, 'item') or tags(root, 'entry')
        items=[]
        for node in nodes:
            title=field_text(node,'title')
            link=field_text(node,'link')
            if not link:
                links=tags(node,'link')
                if links: link=links[0].attrib.get('href','')
            if not (link.startswith('https://') and title): continue
            items.append({'source':source,'title':title[:400],'url':link[:1000],
                          'date':field_text(node,'pubDate') or field_text(node,'published') or field_text(node,'updated'), 'dateKind':'Fecha del feed',
                          'summary':field_text(node,'description') or field_text(node,'summary')})
        with _lock: _feed_cache[url]=(now,items)
        return items, None
    except Exception as e:
        return [], f'{source}: {type(e).__name__}: {str(e)[:180]}'

def topic_terms(variables):
    words=[]
    for var in variables:
        n=norm(var)
        for word in n.split():
            if len(word)>=4 and word not in STOP and word not in words: words.append(word)
        for key, extra in SYNONYMS.items():
            if key in n.split():
                for term in extra:
                    w=norm(term)
                    if w and w not in words: words.append(w)
    return words[:24]

def relevant(items, terms, limit=8):
    if not terms: return []
    result=[]
    for item in items:
        hay=norm(item.get('title','')+' '+item.get('summary',''))
        matches=[term for term in terms if term in hay]
        if matches:
            item=dict(item); item['matchedTerms']=matches[:5]; result.append(item)
        if len(result)>=limit: break
    return result

def local_aemet(location):
    n=norm(location)
    for names, source, url in AEMET_REGION_FEEDS:
        if any(norm(name) in n for name in names): return source, url
    return 'AEMET · avisos activos en España (revisar ámbito)', AEMET_NATIONAL

def query_parts(location, variables, terms):
    place_words=[w for w in norm(location).split() if w not in STOP and w not in {'espana','spain'}]
    loc=' OR '.join('"'+w+'"' for w in place_words[:4])[:120]
    topics=[]
    for v in variables[:4]:
        term=' '.join(norm(v).split()[:5])[:60]
        if term and term not in topics: topics.append(term)
    for term in terms[:8]:
        if term and term not in topics: topics.append(term)
    return loc, topics[:12]

def gdelt_search(location, variables, terms, query):
    global _last_gdelt_call
    now=time.time(); cache_key=query
    with _lock:
        prune_caches(now)
        cached=_news_cache.get(('gdelt',cache_key))
        if cached and now-cached[0]<CACHE_TTL: return cached[1], None
        if now-_last_gdelt_call<5.5: return [], 'GDELT aplica un intervalo mínimo entre consultas; vuelve a intentarlo en unos segundos.'
        _last_gdelt_call=now
    url='https://api.gdeltproject.org/api/v2/doc/doc?'+urlencode({'query':query,'mode':'ArtList','format':'json','maxrecords':12,'timespan':'7d','sort':'DateDesc'})
    try:
        raw, ctype=fetch(url,timeout=18,max_bytes=2_000_000)
        if 'json' not in ctype.lower() and not raw.lstrip().startswith(b'{'):
            return [], f'GDELT respondió un formato inesperado ({ctype or "sin tipo indicado"}).'
        data=json.loads(raw.decode('utf-8','replace'))
        articles=[]
        for a in data.get('articles',[])[:12]:
            link=a.get('url','')
            if not link.startswith('https://'): continue
            articles.append({'source':'GDELT · medios indexados','publisher':a.get('domain','Medio no identificado'),
                'title':text_only(a.get('title',''))[:400],'url':link[:1000],'date':a.get('seendate',''),'dateKind':'Fecha de indexación GDELT',
                'summary':'Coincidencia detectada por el índice. Abre el artículo y verifica contenido, editor y fecha del hecho.'})
        with _lock: _news_cache[('gdelt',cache_key)]=(time.time(),articles)
        return articles, None
    except urllib.error.HTTPError as e:
        if e.code==429: return [], 'GDELT limitó temporalmente la consulta; otros feeds pueden seguir disponibles.'
        return [], f'GDELT respondió con error HTTP {e.code}.'
    except Exception as e:
        return [], f'No se pudo consultar GDELT: {type(e).__name__}: {str(e)[:160]}'

def google_news_search(location, variables, terms, loc, topics):
    if not loc or not topics: return [], 'Falta localidad o tema para Google News.'
    query=f'({loc}) ('+' OR '.join('"'+t+'"' for t in topics[:10])+')'
    cache_key=query
    now=time.time()
    with _lock:
        prune_caches(now)
        cached=_news_cache.get(('google',cache_key))
        if cached and now-cached[0]<CACHE_TTL: return cached[1], None
    url='https://news.google.com/rss/search?'+urlencode({'q':query,'hl':'es','gl':'ES','ceid':'ES:es'})
    try:
        raw,_=fetch(url,timeout=15,max_bytes=2_000_000)
        root=ET.fromstring(raw); articles=[]
        for item in tags(root,'item')[:15]:
            title=field_text(item,'title'); link=field_text(item,'link')
            if not title or not link.startswith('https://'): continue
            publisher='Google News'
            if ' - ' in title:
                title,publisher=title.rsplit(' - ',1)
            articles.append({'source':'Google News · agregador','publisher':publisher[:100],
                'title':title[:400],'url':link[:1000],
                'date':field_text(item,'pubDate'),'dateKind':'Fecha del feed Google News',
                'summary':field_text(item,'description')[:500]})
        with _lock: _news_cache[('google',cache_key)]=(time.time(),articles)
        return articles, None
    except Exception as e:
        return [], f'No se pudo consultar Google News RSS: {type(e).__name__}: {str(e)[:160]}'

def build_result(payload):
    location=text_only(payload.get('location',''))[:100]
    variables=[text_only(x)[:100] for x in payload.get('variables',[]) if isinstance(x,str) and text_only(x)][:4]
    if not location: raise ValueError('Indica una localidad')
    if not variables: raise ValueError('No se han podido identificar variables para la búsqueda')
    terms=topic_terms(variables)
    loc,topics=query_parts(location,variables,terms)
    if not loc or not topics: raise ValueError('La localidad o los temas no generan términos de búsqueda válidos')
    query=f'({loc}) ('+' OR '.join('"'+t+'"' for t in topics)+') sourcelang:Spanish'
    warnings=[]; official=[]
    aemet_source,aemet_url=local_aemet(location)
    with ThreadPoolExecutor(max_workers=6) as pool:
        futures=[pool.submit(feed_items,url,source) for source,url in BOE_FEEDS]
        aemet_future=pool.submit(feed_items,aemet_url,aemet_source)
        gdelt_future=pool.submit(gdelt_search,location,variables,terms,query)
        google_future=pool.submit(google_news_search,location,variables,terms,loc,topics)
        for source,future in zip([x[0] for x in BOE_FEEDS],futures):
            items,err=future.result()
            if err: warnings.append(err)
            official.extend(relevant(items,terms,limit=5))
        aemet,err=aemet_future.result()
        if err: warnings.append(err)
        else:
            for item in aemet[:8]:
                item=dict(item); item['matchedTerms']=[]; official.append(item)
        gdelt,gdelt_warning=gdelt_future.result()
        google,google_warning=google_future.result()
    seen=set(); dedup=[]
    for item in official:
        if item['url'] not in seen: seen.add(item['url']); dedup.append(item)
    media=[]; media_seen=set()
    for item in google+gdelt:
        title_key=norm(item.get('title',''))
        key=item.get('url') or title_key
        if key in media_seen or (title_key and title_key in media_seen): continue
        media_seen.add(key)
        if title_key: media_seen.add(title_key)
        media.append(item)
    if gdelt_warning: warnings.append(gdelt_warning)
    if google_warning: warnings.append(google_warning)
    return {'checkedAt':dt.datetime.now(dt.timezone.utc).isoformat(),
            'searchTerms':variables,'official':dedup[:14],'media':media[:20],
            'warnings':warnings,
            'sources':[{'name':'BOE','url':'https://www.boe.es/rss/'},
                       {'name':'AEMET','url':'https://www.aemet.es/es/rss_info/avisos/esp'},
                       {'name':'Google News RSS','url':'https://news.google.com/'},
                       {'name':'GDELT','url':'https://api.gdeltproject.org/api/v2/doc/doc'}]}

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,fmt,*args): pass
    def send_json(self,status,obj):
        data=json.dumps(obj,ensure_ascii=False).encode('utf-8')
        self.send_response(status); self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Content-Length',str(len(data))); self.send_header('Cache-Control','no-store')
        self.end_headers(); self.wfile.write(data)
    def do_GET(self):
        if self.path.split('?',1)[0]=='/api/health': return self.send_json(200,{'ok':True,'service':'public-news-connector','persistence':'none'})
        return super().do_GET()
    def do_POST(self):
        if self.path!='/api/news': return self.send_json(404,{'error':'Not found'})
        try:
            length=int(self.headers.get('Content-Length','0'))
            if length<1 or length>MAX_BODY: return self.send_json(413,{'error':'Solicitud vacía o demasiado grande'})
            payload=json.loads(self.rfile.read(length).decode('utf-8'))
            result=build_result(payload)
            return self.send_json(200,result)
        except ValueError as e: return self.send_json(400,{'error':str(e)})
        except Exception as e: return self.send_json(500,{'error':f'No se pudo preparar la búsqueda: {type(e).__name__}'})

if __name__=='__main__':
    print(f'Explorador de escenarios e hipótesis sirviendo en http://0.0.0.0:{PORT}')
    ThreadingHTTPServer((HOST,PORT),Handler).serve_forever()
