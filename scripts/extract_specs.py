from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
import re
ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
def text(e):
 return ''.join(t.text or '' for t in e.findall('.//w:t',ns))
for path in Path('.').rglob('*.docx'):
 with ZipFile(path) as z:
  root=ET.fromstring(z.read('word/document.xml'))
  lines=[]
  for e in root.find('w:body',ns):
   if e.tag.endswith('}p'):
    t=text(e)
    if t: lines.append(('# ' if not lines else '## ' if re.match(r'^\d+\. ',t) else '')+t)
   elif e.tag.endswith('}tbl'):
    rows=[[text(c).replace('|','\\|') for c in r.findall('w:tc',ns)] for r in e.findall('w:tr',ns)]
    table=[]
    for i,r in enumerate(rows):
     table.append('| '+' | '.join(r)+' |')
     if i==0: table.append('| '+' | '.join(['---']*len(r))+' |')
    lines.append('\n'.join(table))
  out=Path('docs/specifications')/(path.stem+'.md')
  out.write_text('\n\n'.join(lines)+'\n',encoding='utf-8')
  print(path, len(lines), 'blocks')
