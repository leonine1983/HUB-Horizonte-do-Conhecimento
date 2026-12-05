import re,json
s=open('/mnt/user-data/outputs/HUB_ECO_E33_leve.html',encoding='utf-8').read()
items=json.load(open('items.json'))
def body(i): return s[items[i]['start']:items[i]['end']]
for i in (10,15,16):
    b=body(i); print('=== script',i,len(b))
    print('inicio:',repr(b[:250]))
# data URIs / blobs base64 gigantes por script
for i in (15,16):
    b=body(i)
    tot=0
    for m in re.finditer(r'data:([a-z/+.-]+);base64,([A-Za-z0-9+/=]{5000,})',b):
        tot+=len(m.group(2)); pre=b[max(0,m.start()-90):m.start()].replace('\n',' ')[-80:]
        print(' data',m.group(1),len(m.group(2)),'|',pre)
    print(' total base64',tot,'=',round(100*tot/len(b),1),'%')
    # strings longas sem data: (ex. JSON/base64 sem prefixo)
    big=[(m.start(),len(m.group(0))) for m in re.finditer(r'"[A-Za-z0-9+/=]{100000,}"',b)]
    print(' strings >100KB',big[:10])
