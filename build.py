"""Build self-contained, offline and GitHub Pages compatible HTML. Python is build-time only."""
from pathlib import Path
import json,re,base64
from tools.portrait_catalog import portrait_catalog
ROOT=Path(__file__).resolve().parent
# Explicit destination keeps the portable build independent of Pages deployment.
import sys, shutil, hashlib
from urllib.parse import unquote_to_bytes
pages=None
if '--pages' in sys.argv:
 pages=Path(sys.argv[sys.argv.index('--pages')+1]).resolve()
 if pages==ROOT:
  raise ValueError('Choose a separate Pages output directory')
 (pages/'foto').mkdir(parents=True,exist_ok=True)

def external_image(match):
 uri=match.group(1)
 header,body=uri.split(',',1)
 payload=base64.b64decode(body) if ';base64' in header else unquote_to_bytes(body)
 suffix={'image/png':'png','image/svg+xml':'svg','image/jpeg':'jpg','image/webp':'webp'}[header[5:].split(';')[0]]
 name='foto/ui-'+hashlib.sha256(payload).hexdigest()[:12]+'.'+suffix
 (pages/name).write_bytes(payload)
 return 'url("'+name+'")'

parts=['web/vendor/stronghold/shared/stateDelta.js','web/js/agenda-domains.js','web/js/roles.js','web/js/political-state.js','web/js/sandbox.js','web/js/policy.js','web/js/party-relations.js','web/js/combination-groups.js','web/js/profiles.js','web/js/auction-schedule.js','web/js/deployment-rules.js','web/js/opponent.js','web/js/factions.js','web/js/economy.js','web/js/environment.js','web/js/discipline.js','web/js/organization.js','web/js/personal-links.js','web/js/team-effects.js','web/js/institution-effects.js','web/js/scoring.js','web/js/simulation.js','web/js/recruitment.js','web/js/bonus-auction.js','web/js/controller.js','web/js/i18n.js','web/js/environment-view.js','web/js/replay-view.js','web/js/poll-chart.js','web/js/finale-view.js','web/js/result-view.js','web/js/save-migration.js','web/js/portraits.js','web/js/ui-motion.js','web/js/office-labels.js','web/js/app.js']
parts.insert(parts.index('web/js/sandbox.js'),'web/js/pss-feedback.js')
parts.insert(parts.index('web/js/simulation.js'),'web/js/contribution/group.js')
parts.insert(parts.index('web/js/simulation.js'),'web/js/pss-routing.js')
parts.insert(parts.index('web/js/app.js'),'web/js/week-scoring.js')
parts.insert(parts.index('web/js/app.js'),'web/js/contribution/ballot.js')
parts.insert(parts.index('web/js/opponent.js'),'web/js/opposition-skills.js')
parts.insert(parts.index('web/js/opponent.js'),'web/js/news-effects.js')
parts.insert(parts.index('web/js/controller.js'),'web/js/news-state.js')
parts.insert(parts.index('web/js/app.js'),'web/js/news-view.js')
parts.insert(parts.index('web/js/opponent.js'),'web/js/alliances.js')
parts.insert(parts.index('web/js/opponent.js'),'web/js/hidden-relations.js')
parts.insert(parts.index('web/js/simulation.js'),'web/js/tactical-state.js')
parts.insert(parts.index('web/js/simulation.js'),'web/js/tactical-actions.js')
parts.insert(parts.index('web/js/simulation.js'),'web/js/tactical-settlement.js')
parts.insert(parts.index('web/js/simulation.js'),'web/js/negotiation-phase.js')
parts.insert(parts.index('web/js/app.js'),'web/js/tactical-view.js')
parts.insert(parts.index('web/js/deployment-preview.js') if 'web/js/deployment-preview.js' in parts else parts.index('web/js/app.js'),'web/js/hidden-view.js')
parts.insert(parts.index('web/js/app.js'),'web/js/working-group-icons.js')
parts.insert(parts.index('web/js/app.js'),'web/js/alliance-icon.js')
parts.insert(parts.index('web/js/app.js'),'web/js/deployment-preview.js')
parts.insert(parts.index('web/js/app.js'),'web/js/deployment-view.js')
parts.insert(parts.index('web/js/app.js'),'web/js/state-colors.js')
parts.insert(parts.index('web/js/app.js'),'web/js/card-facts.js')
parts.insert(parts.index('web/js/app.js'),'web/opening-preview/opening.js')
parts.insert(parts.index('web/js/controller.js'),'web/js/crisis.js')
parts.insert(parts.index('web/js/controller.js'),'web/js/network.js')
parts.insert(parts.index('web/js/app.js'),'web/js/network-ui.js')
parts.insert(parts.index('web/js/result-view.js'),'web/js/crisis-view.js')
parts.insert(parts.index('web/js/simulation.js'),'web/js/character-traits.js')
parts.insert(parts.index('web/js/app.js'),'web/js/character-traits-view.js')
parts.insert(parts.index('web/js/app.js'),'web/js/character-speech.js')
parts.insert(parts.index('web/js/negotiation-phase.js'),'web/js/agenda-week.js')
parts[0:0]=['web/js/equipment-data.js','web/js/equipment-shop.js','web/js/equipment-ui.js']
data={k:json.loads((ROOT/'data'/f'{k}.json').read_text()) for k in ['roster','agendas','events','leadership','offices','relationships','backgrounds','policy-platforms','policy-relations','working-groups','regional-links','alliance-definitions','alliance-tags','hidden-relations','negotiation-scenes','news-events','character-traits','crises','tactical-effects','pss-profiles']}
data['gameRecruitmentBans']=True
for key,source in [('contributionRules','contribution-rules'),('effectDefinitions','effect-definitions')]:
 data[key]=json.loads((ROOT/'data'/(source+'.json')).read_text())
data['characterSpeech']=json.loads((ROOT/'data'/'character-speech.json').read_text())
if data['characterSpeech'].get('status')=='deprecated' or data['characterSpeech'].get('productionEnabled') is False:
 data['characterSpeech']={k:v for k,v in data['characterSpeech'].items() if k!='profiles'}|{'profiles':{}}
data['characterTraits']=data.pop('character-traits')
data['pssProfiles']=data.pop('pss-profiles')
data['tacticalEffects']=data.pop('tactical-effects')
data['newsEvents']=data.pop('news-events')
data['hiddenRelations']=data.pop('hidden-relations');data['negotiationScenes']=data.pop('negotiation-scenes')
data['allianceDefinitions']=data.pop('alliance-definitions');data['allianceTags']=data.pop('alliance-tags')
data['workingGroups']=data.pop('working-groups');data['regionalLinks']=data.pop('regional-links')
data['portraits']=portrait_catalog(ROOT,data['roster'])
if pages:
 for key,entry in data['portraits'].items():
  source=ROOT/entry['file']
  if not re.fullmatch(r'[A-Za-z0-9_-]+',key):
   raise ValueError('Invalid portrait ID: '+key)
  entry['file']='foto/'+key+source.suffix.lower()
  shutil.copyfile(source,pages/entry['file'])
data['platforms']=data.pop('policy-platforms');data['policyRelations']=data.pop('policy-relations')
js='let CONTENT='+json.dumps(data,ensure_ascii=False).replace('</','<\\/')+';\n'
parts.insert(0,'web/js/regional.js')
parts.extend(['web/js/week-opponent.js','web/js/week-forecast.js','web/js/week.js'])
# Isolate the PCS modules from legacy globals in the portable build.
pcs_sources=['core/contracts','contribution/formula','contribution/ledger','effects/registry','effects/welle/core','effects/welle/RD-72/implementation','effects/schedule','integration/round-contributions']
js+='const collectRoundContributions=(()=>{\n'
for module in pcs_sources:
 source=(ROOT/'web/js'/(module+'.js')).read_text()
 source=re.sub(r'^import .*?;\s*$','',source,flags=re.M)
 js+=re.sub(r'\bexport (?=(?:function|class|const) )','',source)+'\n'
js+='return collectRoundContributions;})();\n'
for name in parts:
 s=(ROOT/name).read_text();s=re.sub(r'^import .*?;\s*$','',s,flags=re.M);s=re.sub(r'\bexport (?=(const|(?:async )?function|class|let)\b)','',s)
 js+='\n'+s
 if name=='web/js/profiles.js': js+='\nCONTENT=apply_offices(CONTENT);\n'
style_paths=['web/styles/theme.css','web/style.css','web/styles/news.css','web/styles/portraits.css','web/styles/preparation.css','web/styles/cards.css','web/styles/equipment.css','web/opening-preview/opening.css','web/styles/faction-board.css','web/styles/crisis.css','web/styles/week.css']
style_paths.append('web/styles/network.css')
styles=[]
for name in style_paths:
 css=(ROOT/name).read_text()
 if name=='web/styles/news.css':
  for token,filename,mime in [('__NEWS_FONT__','UnifrakturMaguntia-Book.ttf','font/ttf'),('__NEWS_EAGLE__','bundestag-eagle.png','image/png'),('__NEWS_REICHSTAG__','reichstag.svg','image/svg+xml')]:
   encoded=base64.b64encode((ROOT/'web/assets/news'/filename).read_bytes()).decode()
   css=css.replace(token,f'data:{mime};base64,{encoded}')
 if re.search(r'^\s*(?:import|export|const|let|function)\b',css,re.M):
  raise ValueError(f'JavaScript found in stylesheet: {name}; refusing to overwrite index.html')
 if name=='web/style.css':
  for selector in ['.scoreboard{','.workspace{','.card{','.metrics{']:
   if selector not in css: raise ValueError(f'Missing core layout {selector} in {name}')
 if pages:
  css=re.sub(r"""url\(["'](data:image/.*?)["']\)""",external_image,css)
 styles.append(css)
# Keep image bytes out of game state and saves. Bundle only matched local assets.
import mimetypes
from io import BytesIO
from PIL import Image, ImageOps

def portrait_payload(asset):
 # Keep the original files for editing. Only the inline web copy is encoded.
 raw=asset.read_bytes()
 mime=mimetypes.guess_type(asset.name)[0]
 with Image.open(asset) as source:
  image=ImageOps.exif_transpose(source)
  image.thumbnail((1600,1600),Image.Resampling.LANCZOS)
  output=BytesIO()
  image.save(output,'WEBP',quality=90,method=4)
 encoded=output.getvalue()
 return ('image/webp',encoded) if len(encoded)<len(raw) else (mime,raw)

for key,entry in data['portraits'].items():
 if pages:
  url=entry['file']
 else:
  mime,payload=portrait_payload(ROOT/entry['file'])
  blob=base64.b64encode(payload).decode('ascii')
  url=f'data:{mime};base64,{blob}'
 styles.append(f'[data-portrait-id="{key}"] :is(.portrait-ambient,.portrait-photo),[data-face="{key}"]{{background-image:url("{url}")!important}}')
html=(ROOT/'web/template.html').read_text().replace('/*STYLE*/','\n'.join(styles)).replace('/*SCRIPT*/',js.replace('</script','<\\/script'))
if pages and 'data:image/' in html:
 raise ValueError('Unexpected inline image in Pages HTML')
target=(pages or ROOT)/'index.html'
target.write_text(html)
size=target.stat().st_size
print('Built',target,f'({size/1024**2:.2f} MiB)')
if size>=25*1024**2:
 print('Warning: this build may exceed the GitHub browser upload limit.')
