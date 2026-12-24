"""Prépare les fiches : noms de clubs courts, carrières propres, joueurs fiables seulement."""
import json,re,collections,sys
D=json.load(open('joueurs.json'));D.update({k:v for k,v in json.load(open('joueurs3.json')).items() if k not in D})
FISSI={'FC Inter':'Inter','AC Milan':'Milan','SS Lazio':'Lazio','AS Roma':'Roma','SSC Napoli':'Napoli','Juventus FC':'Juventus','F.C. Barcelona':'Barcellona','Real Madrid Club de Fútbol':'Real Madrid','Club Atlético de Madrid':'Atlético Madrid'}
VIA=r"\b(Associazione Sportiva Dilettantistica|Associazione Sportiva|Associazione Calcio|Associazione Calcistica|Società Sportiva Calcio|Società Sportiva|Società Polisportiva|Società|Unione Sportiva Dilettantistica|Unione Sportiva|Unione Calcio|Football Club|Futbol Club|Fútbol Club|Fußballclub|Fussballclub|Fußball-Club|Futebol Clube|Futebol Clube|Sport Club|Sporting Club|Sport-Club|Sportclub|Sportverein|Clube de Regatas do|Clube de Regatas|Sociedade Esportiva|Esporte Clube|Club de Fútbol|Club de Futbol|Club de Foot-ball|Balompié|Calcio|Football|Voetbal|SpA|S\.p\.A\.|S\.r\.l\.|srl|Srl|FC|F\.C\.|CF|C\.F\.|AC|A\.C\.|AS|A\.S\.|US|U\.S\.|SS|S\.S\.|SSC|SSD|ASD|UC|SC|S\.C\.|AFC|A\.F\.C\.|GC|BC|CFC|FBC|SV|VfB|VfL|TSV|RC|OGC|LOSC|SK|FK|NK|GNK|IF|BK|IFK|KV|RSC|RCD|UD|CD|CA|SE|EC|ACF|ACR|AJ|EA|SD|PFC|1\.|1909|1913|1919|1907|1899|1900|1893|1928|1912|1911|1906|1908|1905|1904|1846|1896|1898|1903|1920|1926|1929|1945|1963|1970)\b\.?"
A_MANO=json.load(open('club.json'))
def corto(t):
    if t in FISSI:return FISSI[t]
    if t in A_MANO:return A_MANO[t]
    s=re.sub(VIA,' ',t);s=re.sub(r'\s+',' ',s).strip(' -.,()');return s or t
if __name__=='__main__':
    c=collections.Counter(k.split('|')[0] for x in D.values() if x['k']>=20 for k,y in x.get('c',{}).items() if 'azionale' not in k)
    for t,n in c.most_common(int(sys.argv[1])):print(n,'|',t,'|',corto(t))
def ultimo(s):
    s=re.sub(r"\b(Spor Kulübü|Kulübü|Futbol'nyj Klub|Fudbalski klub|Nogometni klub|Nogometni Klub|Fotbollförening|Fotboll|Sports Club|Idrottsförening|Club Deportivo|Club Atlético|Clube Atlético|Atlético Clube|Deportivo Club|Podosfairiki Anonymi Etaireia|Association Sportive de|Association Sportive|Foot Ball Club|Foot-Ball|Association)\b",' ',s) if len(s)>16 else s
    s=re.sub(r'\b(18|19|20)\d\d\b',' ',s);return re.sub(r'\s+',' ',s).strip(' -.,')
