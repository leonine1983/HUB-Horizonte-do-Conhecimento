import re,json,hashlib
from html.parser import HTMLParser
p='/mnt/user-data/outputs/HUB_ECO_E33_leve.html'
s=open(p,encoding='utf-8').read()
# offsets de linha -> absoluto
ls=[0]
for m in re.finditer('\n',s): ls.append(m.end())
def off(l,c): return ls[l-1]+c
class P(HTMLParser):
    def __init__(s_):
        super().__init__(convert_charrefs=False); s_.cur=None; s_.items=[]; s_.comment_bytes=0; s_.ncom=0
    def handle_starttag(s_,tag,attrs):
        if tag in('script','style'):
            l,c=s_.getpos(); raw=s_.get_starttag_text()
            s_.cur=dict(tag=tag,attrs=dict(attrs),start=off(l,c)+len(raw),line=l)
    def handle_endtag(s_,tag):
        if s_.cur and tag==s_.cur['tag']:
            l,c=s_.getpos(); s_.cur['end']=off(l,c); s_.items.append(s_.cur); s_.cur=None
    def handle_comment(s_,d): s_.ncom+=1; s_.comment_bytes+=len(d.encode())
ps=P(); ps.feed(s)
items=ps.items
for it in items: it['bytes']=len(s[it['start']:it['end']].encode())
json.dump([{k:v for k,v in it.items()} for it in items],open('items.json','w'))
print('sha256',hashlib.sha256(s.encode()).hexdigest()[:16],'tags',len(items),'comentarios HTML',ps.ncom,ps.comment_bytes)
tot={'script':0,'style':0}
for it in items: tot[it['tag']]+=it['bytes']
print(tot)
for i,it in enumerate(items):
    if it['bytes']>20000 or it['attrs'].get('src') or it['attrs'].get('type'):
        print(i,it['tag'],it['attrs'],it['bytes'],'L',it['line'])
