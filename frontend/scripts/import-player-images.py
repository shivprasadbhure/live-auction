"""Download explicitly approved Wikimedia Commons photos. No automatic identity guessing."""
import argparse, json, pathlib, re, urllib.parse, urllib.request
ROOT=pathlib.Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('--manifest',type=pathlib.Path,default=ROOT/'scripts/player-image-manifest.json')
args=parser.parse_args()
names=re.findall(r'new Engine.Player\("([^"]+)"',(ROOT.parent/'backend/src/main/java/com/iplauction/Players.java').read_text(encoding='utf-8'))
manifest=json.loads(args.manifest.read_text(encoding='utf-8'))
catalog_path=ROOT/'public/player-data.json'
catalog=json.loads(catalog_path.read_text(encoding='utf-8'))
players=catalog.setdefault('players',{})
folder=ROOT/'public/players'
folder.mkdir(parents=True,exist_ok=True)
def get(url):
    req=urllib.request.Request(url,headers={'User-Agent':'LiveAuction/1.0 (offline educational cricket simulator)'})
    return urllib.request.urlopen(req,timeout=45)
for name,title in manifest.items():
    if name not in names or not title.startswith('File:'):
        print('Skipping invalid manifest row:',name); continue
    try:
        query=urllib.parse.urlencode({'action':'query','format':'json','titles':title,'prop':'imageinfo','iiprop':'url|mime|extmetadata','iiurlwidth':480})
        with get('https://commons.wikimedia.org/w/api.php?'+query) as f:
            page=next(iter(json.load(f)['query']['pages'].values()))
        info=page['imageinfo'][0]; meta=info['extmetadata']
        license=meta.get('LicenseShortName',{}).get('value','')
        if not (license.startswith(('CC BY ','CC BY-SA ')) or license in ('CC0','Public domain')):
            raise ValueError('License requires manual review: '+license)
        url=info.get('thumburl',info['url'])
        if urllib.parse.urlparse(url).hostname!='upload.wikimedia.org': raise ValueError('Unexpected image host')
        with get(url) as f:
            mime=f.headers.get_content_type()
            ext={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}.get(mime)
            if not ext: raise ValueError('Unsupported image type: '+mime)
            blob=f.read(5_000_001)
            if len(blob)>5_000_000: raise ValueError('Image too large')
        slug=re.sub(r'[^a-z0-9]+','-',name.lower()).strip('-')
        dest=folder/(slug+ext); dest.write_bytes(blob)
        import html
        artist=html.unescape(re.sub(r'<[^>]+>','',meta.get('Artist',{}).get('value','Unknown')))
        players.setdefault(name,{}).update(image='players/'+dest.name,credit=artist+' · '+license,imageSource=info['descriptionurl'],imageLicense=meta.get('LicenseUrl',{}).get('value',''))
        print('Imported:',name)
    except Exception as ex: print('Review',name,ex)
tmp=catalog_path.with_suffix('.tmp')
tmp.write_text(json.dumps(catalog,indent=2),encoding='utf-8'); tmp.replace(catalog_path)
print('Photos available:',sum(bool(players.get(n,{}).get('image')) for n in names),'/',len(names))
