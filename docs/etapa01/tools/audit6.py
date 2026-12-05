import re,json
from collections import Counter
s=open('/mnt/user-data/outputs/HUB_ECO_E33_leve.html',encoding='utf-8').read()
items=json.load(open('items.json'))
b=s[items[16]['start']:items[16]['end']]
names=re.findall(r'^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)',b,re.M)
dom={'ecologia':r'ecolog|solo|vegeta|nutri|chuva|pisot|regenera|fogo|ciclovida|fauna|cadernoEco|observa','arena/chefes':r'arena|chefe|boss','refugio/santuario':r'refugio|santuario|guardia','caverna':r'cavern','submersa/oceano':r'submers|oceano|nadar|agua','avatar':r'avatar|movim|voo|voar|animaç|equip','criaturas/npc':r'criatura|npc|animal|inimigo|lobo|dragao|glub','combate/poderes':r'combate|poder|dano|ataque|magia','missoes':r'missao|missões|acontecimento|desafio|quest','progressao':r'xp|nivel|progress|recurso|inventar|mochila|craft|fabric|constru','interface':r'hud|menu|aviso|toast|painel|botao|joystick|controle|tela','multiplayer':r'coop|multi|webrtc|convite|sincron','audio':r'audio|som|musica|voz|piper|tts','mundo/hub':r'hub|ilha|terreno|rio|casa|vila|mundo|transic','save':r'save|salvar|carregarJogo|persist','diagnostico':r'diagnost|teste|auditor|testar'}
cnt=Counter(); taken=set()
for n in names:
    low=n.lower(); hit=False
    for k,rx in dom.items():
        if re.search(rx,low): cnt[k]+=1; hit=True; break
    if not hit: cnt['(sem padrão no nome)']+=1
print(len(names),'funções top-level'); 
for k,v in cnt.most_common(): print(f' {k}: {v}')
# marcadores de seção
secs=re.findall(r'^// =+\s*\n// ([^\n]{5,90})',b,re.M)
print('marcadores de seção',len(secs)); print(secs[:15])
# ?param=off distintos (top 12)
print(sorted(set(re.findall(r'\?(\w+)=off',b)))[:12])
