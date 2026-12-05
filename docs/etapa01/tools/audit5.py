import re,json
from collections import Counter,defaultdict
s=open('/mnt/user-data/outputs/HUB_ECO_E33_leve.html',encoding='utf-8').read()
items=json.load(open('items.json'))
def body(i): return s[items[i]['start']:items[i]['end']]
scripts=[i for i,it in enumerate(items) if it['tag']=='script']
mod=16
# nomes window.X atribuídos em cada script
asg={}; 
for i in scripts:
    b=body(i)
    asg[i]=set(re.findall(r'window\.([A-Za-z_$][\w$]*)\s*=[^=]',b))
refs={}
for i in scripts:
    b=body(i)
    refs[i]=set(re.findall(r'window\.([A-Za-z_$][\w$]*)',b))
mod_def=asg[mod]
small=[i for i in scripts if i not in (15,16)]
# classic -> módulo: o que scripts pequenos usam e o módulo define
used_by_small=defaultdict(set)
for i in small:
    for n in refs[i]&mod_def: used_by_small[n].add(i)
# módulo -> pequenos: o que o módulo usa e pequenos definem
def_small=set().union(*[asg[i] for i in small])
used_by_mod=refs[mod]&def_small
print('scripts',len(scripts),'pequenos',len(small))
print('window.* definidos no módulo',len(mod_def),'| usados por scripts pequenos',len(used_by_small))
print('window.* definidos em pequenos',len(def_small),'| usados pelo módulo',len(used_by_mod))
print('ex mod->peq',sorted(used_by_mod)[:25])
print('ex peq->mod',sorted(used_by_small)[:25])
# ordem e ids
print('\nORDEM dos scripts (idx, linha, bytes, id, 1a linha util)')
for i in scripts:
    it=items[i]; b=body(i).strip()
    first=re.sub(r'\s+',' ',b[:70])
    print(i,it['line'],it['bytes'],it['attrs'].get('id',''),'|',first)
