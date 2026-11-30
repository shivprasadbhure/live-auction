"""One-time online import. Run from frontend; the generated JSON is used offline."""
import collections, io, json, pathlib, re, urllib.request, zipfile, unicodedata, argparse
ROOT=pathlib.Path(__file__).resolve().parents[1]
SOURCE="https://cricsheet.org/downloads/ipl_json.zip"
def norm(n):
    return ''.join(c for c in unicodedata.normalize('NFKD',n.lower()) if c.isascii() and c.isalnum())
names=re.findall(r'new Engine.Player\("([^"]+)"', (ROOT.parent/'backend/src/main/java/com/iplauction/Players.java').read_text(encoding='utf-8'))
parser=argparse.ArgumentParser()
parser.add_argument('--zip',type=pathlib.Path,help='Use a previously downloaded Cricsheet ZIP')
args=parser.parse_args()
if args.zip:
    archive=zipfile.ZipFile(args.zip)
else:
    with urllib.request.urlopen(SOURCE,timeout=120) as response:
        archive=zipfile.ZipFile(io.BytesIO(response.read()))
stats=collections.defaultdict(collections.Counter)
seen=collections.defaultdict(set)
for filename in archive.namelist():
    if not filename.endswith('.json'): continue
    match=json.loads(archive.read(filename)); info=match['info']
    if str(info.get('season'))!='2024': continue
    for players in info.get('players',{}).values():
        for name in players: seen[name].add(filename)
    for innings in match.get('innings',[]):
        if innings.get('super_over'): continue
        for over in innings.get('overs',[]):
            for ball in over['deliveries']:
                b=stats[ball['batter']]; w=stats[ball['bowler']]
                extra=ball.get('extras',{}); runs=ball['runs']
                b['runs']+=runs['batter']
                if not extra.get('wides'): b['balls']+=1
                if not extra.get('wides') and not extra.get('noballs'): w['legal']+=1
                w['conceded']+=runs['batter']+extra.get('wides',0)+extra.get('noballs',0)
                w['wickets']+=sum(x['kind'] in {'bowled','caught','caught and bowled','lbw','stumped','hit wicket'} for x in ball.get('wickets',[]))
aliases={'Shreyas Iyer':'SS Iyer','Ruturaj Gaikwad':'RD Gaikwad','Rinku Singh':'RK Singh','Yashasvi Jaiswal':'YBK Jaiswal','Rajat Patidar':'RM Patidar','Travis Head':'TM Head','Aiden Markram':'AK Markram','David Warner':'DA Warner','Prithvi Shaw':'PP Shaw','Shimron Hetmyer':'SO Hetmyer','Tim David':'TH David','Tilak Varma':'NT Tilak Varma','Phil Salt':'PD Salt','Jonny Bairstow':'JM Bairstow','Glenn Maxwell':'GJ Maxwell','Cameron Green':'C Green','Andre Russell':'AD Russell','Axar Patel':'AR Patel','Mitchell Marsh':'MR Marsh','Sam Curran':'SM Curran','Liam Livingstone':'LS Livingstone','Mitchell Starc':'MA Starc','Trent Boult':'TA Boult','Yuzvendra Chahal':'YS Chahal','Ishan Kishan':'Ishan Kishan','Sanju Samson':'SV Samson','Heinrich Klaasen':'H Klaasen','Will Jacks':'WG Jacks','Nehal Wadhera':'N Wadhera','Riyan Parag':'R Parag','MS Dhoni':'MS Dhoni','Rohit Sharma':'RG Sharma','Virat Kohli':'V Kohli','Jasprit Bumrah':'JJ Bumrah','Rishabh Pant':'RR Pant','Ravindra Jadeja':'RA Jadeja','Pat Cummins':'PJ Cummins','Sunil Narine':'SP Narine','Jos Buttler':'JC Buttler','Hardik Pandya':'HH Pandya','T Natarajan':'T Natarajan','Faf du Plessis':'F du Plessis','Dinesh Karthik':'KD Karthik','Bhuvneshwar Kumar':'B Kumar','Ravichandran Ashwin':'R Ashwin','Matheesha Pathirana':'M Pathirana','Jake Fraser-McGurk':'J Fraser-McGurk','Shikhar Dhawan':'S Dhawan','Rachin Ravindra':'R Ravindra','Devon Conway':'DP Conway','Suryakumar Yadav':'SA Yadav','Varun Chakravarthy':'CV Varun','Mohammed Siraj':'Mohammed Siraj','Tristan Stubbs':'T Stubbs','Nitish Kumar Reddy':'K Nitish Kumar Reddy','Prabhsimran Singh':'Prabhsimran Singh'}
lookup={norm(n):n for n in set(seen)|set(stats)}
out={}
missing=[]
for name in names:
    key=lookup.get(norm(aliases.get(name,name))) or lookup.get(norm(name))
    if not key:
        parts=name.split()
        candidates=[n for n in lookup.values() if norm(n.split()[-1])==norm(parts[-1]) and n[0].lower()==name[0].lower()]
        if len(candidates)==1: key=candidates[0]
    if not key: missing.append(name); continue
    s=stats[key]
    out[name]={'matches':len(seen[key]),'runs':s['runs'],'strikeRate':round(100*s['runs']/s['balls'],2) if s['balls'] else None,'wickets':s['wickets'],'economy':round(6*s['conceded']/s['legal'],2) if s['legal'] else None}
target=ROOT/'public/player-data.json'
target.parent.mkdir(exist_ok=True)
old=json.loads(target.read_text(encoding='utf-8')).get('players',{}) if target.exists() else {}
if not seen:
    raise SystemExit('No IPL 2024 matches found; existing catalog preserved.')
for name in names:
    d=out.setdefault(name,{})
    for field in ('image','credit','imageSource','imageLicense'):
        if old.get(name,{}).get(field): d[field]=old[name][field]
    d['statsSource']=SOURCE if name not in missing else None
temp=target.with_suffix('.tmp')
temp.write_text(json.dumps({'season':2024,'source':SOURCE,'players':out},indent=2),encoding='utf-8')
temp.replace(target)
print(f'Imported {len(names)-len(missing)}/{len(names)} players. Review unresolved names: {missing}')
