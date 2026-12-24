import dati as d,json,re,collections,os
D=d.D;RU={'portiere':'P','difensore':'D','difensore centrale':'D','terzino':'D','libero':'D','centrocampista':'C','mezzala':'C','mediano':'C','regista':'C','trequartista':'C','ala':'A','attaccante':'A','centravanti':'A','seconda punta':'A','punta centrale':'A','punta':'A','ala sinistra':'A','ala destra':'A','terzino sinistro':'D','terzino destro':'D','centromediano':'C','centromediano metodista':'C','ala piccola':'A','stopper':'D','centrocampista centrale':'C','centrocampista esterno':'C','difensore laterale':'D'}
NM={'Paulo Vitor Barreto De Souza':'Barreto','Judilson Mamadu Tuncara Gomes':'Pelé Gomes','Luciano Siqueira de Oliveira':'Luciano','Athirson Mazzoli e Oliveira':'Athirson','Matheus Pereira da Silva':'Matheus Pereira','Claiton Machado dos Santos':'Claiton','Amarildo Souza do Amaral':'Amarildo Souza','José Germano de Sales':'Germano','Oscar López Hernández':'Óscar López','Dino Fava Passaro':'Dino Fava','Nikolai Baden Frederiksen':'Nikolai Frederiksen','Jacob Barrett Laursen':'Jacob Laursen','Virgilio Felice Levratto':'Virgilio Levratto','Christian Thielsen Keller':'Christian Keller','Patricio Gabarrón':'Patric','Tiago Mendes':'Tiago',"Henrix Mxit'aryan":'Henrikh Mkhitaryan','Gleison Bremer':'Bremer','Wesley França':'Wesley','Elif Elmas':'Eljif Elmas','Vasilīs Torosidīs':'Vasilis Torosidis','Kōstas Tsimikas':'Kostas Tsimikas',"Igor' Šalimov":'Igor Shalimov','José María Callejón':'José Callejón','Daniel Alves':'Dani Alves','Andrij Ševčenko':'Andriy Shevchenko','Samir Handanovič':'Samir Handanović','Rubén Sosa Ardaiz':'Rubén Sosa',"Khvicha K'varatskhelia":'Khvicha Kvaratskhelia','Brahim Abdelkader Díaz':'Brahim Díaz','Emerson Ferreira da Rosa':'Emerson','Juan Silveira dos Santos':'Juan','Joubert Araújo Martins':'Beto','Allan Marques Loureiro':'Allan','Gilberto da Silva Melo':'Gilberto','Cristian Daniel Ledesma':'Cristian Ledesma','Gérson Santos da Silva':'Gerson','Luiz Felipe Ramos Marchi':'Luiz Felipe','Jonathan Cícero Moreira':'Jonathan','Natan Bernardo de Souza':'Natan','Vítor Hugo Gomes Passos':'Vitinho','Danilo Luiz da Silva':'Danilo','Marcos Aoás Corrêa':'Marquinhos','Fabián Ruiz Peña':'Fabián Ruiz','Neto Murara':'Neto','Diego Ribas da Cunha':'Diego','Alisson Becker':'Alisson',"K'akhaber K'aladze":'Kakha Kaladze','Giōrgos Karagkounīs':'Giorgos Karagounis','Sjarhej Alejnikaŭ':'Sergei Aleinikov','Diego Armando Maradona':'Diego Maradona','Julio Cesar Soares Espíndola':'Júlio César','Leonardo Nascimento de Araújo':'Leonardo','Lucimar Ferreira da Silva':'Lúcio','Sokratis Papastathopoulos':'Sokratis','Alex Rodrigo Dias da Costa':'Alex','André-Frank Zambo Anguissa':'Zambo Anguissa','Maxwell Scherrer Cabelino Andrade':'Maxwell','Doniéber Alexander Marangon':'Doni','Luis Alberto Romero Alconchel':'Luis Alberto','Amarildo Tavares da Silveira':'Amarildo','Alessandro Faioli Amantino':'Mancini','José Rodolfo Pires Ribeiro':'Dodô','Gabriel Vasconcelos Ferreira':'Gabriel','Rômulo Souza Orestes Caldeira':'Rômulo','Wallace Oliveira dos Santos':'Wallace','Maurício dos Santos Nascimento':'Maurício','Marco Antônio de Mattos Filho':'Marquinho','Wallace Fortuna dos Santos':'Wallace','Jonathan Rodríguez Menéndez':'Jony','Adriano Leite Ribeiro':'Adriano','Pedro Rodríguez Ledesma':'Pedro','Claudio Olinto de Carvalho':'Nenê','César Aparecido Rodrigues':'César'}
VIA_NM={'Júlio César Santos Correa','Leonardo Bonatini Lohner Maia'}
out=[];sc=collections.Counter();
def I(v):
    try:return int(float(v or 0))
    except ValueError:return 0
for x in D.values():
    c=x.get('c',{})
    if x.get('n') in VIA_NM:continue
    if any('femminile' in (k+v).lower() for k,v in c.items()):sc['f']+=1;continue
    sp=[];naz=None;SD=[]
    for k,ty in c.items():
        t,i,f,m,g=k.rsplit('|',4)
        if t.startswith('nazionale di calcio'):
            if m and (not naz or I(m)>naz[1]):naz=[t.replace('nazionale di calcio ',''),I(m),I(g)]
            continue
        if re.search(r'nazionale|rappresentativ|selezione',t,re.I) or ty in('archivio','cognome','razza suina','capoluogo di contea','lista di un progetto Wikimedia') or 'riserve' in ty:continue
        n=d.corto(t)
        if t not in d.A_MANO and (n==t or len(n)>14):n=d.ultimo(n)
        n=re.sub(r'^(de|do|of|del) ','',n)
        if len(n)>24 or re.search(r'Anonymi|Klub|klub|Verein|Kulüb|Julebu|Vereni|förening|Omilos',n):n='' 
        if n:
            a,z=(v if v>1850 else 0 for v in (I(i),I(f)))
            if a or z:sp.append([n,a,z,I(m),I(g)])
            else:SD.append(n)
    P=[]
    for s in sorted(sp,key=lambda s:(s[1] or s[2],s[2] or 9999)):
        q=next((p for p in P if p[0]==s[0] and s[1]<=(p[2] or 9999)),None)
        if q:q[2]=0 if not s[2] or not q[2] else max(q[2],s[2]);q[3]=max(q[3],s[3]);q[4]=max(q[4],s[4])
        else:P.append(s)
    # passages de jeunes écartés, buts invraisemblables effacés
    AN=int(x['nato'][:4]) if 'nato' in x else 0
    P=[p for p in P if not (p[1]-AN<16 and (p[2] and p[2]-AN<18 or not p[3]))]
    for p in P:
        if p[4]>p[3]*1.3 or p[3]>800:p[3]=p[4]=0
        if p[1]-AN<15:p[1]=0
    if not P and not SD:continue
    ru=x.get('ruolo',[]);cat=[RU[q] for q in ru if q in RU];pt=sum(p[3] for p in P if p[4]<=p[3]);gl=sum(p[4] for p in P)
    r=cat[0] if cat else {"Henrix Mxit'aryan":'C','Héctor Scarone':'A','Alcides Ghiggia':'A','Filip Kostić':'C','Roberto Tricella':'D','Fisayo Dele-Bashiru':'C','Samuel Iling-Junior':'C','Wesley França':'D','Benjamin Tahirović':'C'}.get(x['n'])
    if 'P' in cat and gl<15:r='P'
    elif len(set(cat))>1:
        media=gl/pt if pt else 0
        if 'A' in cat and (media>=.2 or 'C' not in cat and media>=.12):r='A'
        elif 'C' in cat and 'terzino' not in ru:r='C'
        elif 'D' in cat:r='D'
    ru=[q for q in ru if RU.get(q)==r]
    y=int(x['nato'][:4]) if 'nato' in x else 0
    if not r or not y or (len({p[0] for p in P}|set(SD))<2 and max([(p[2] or 2026)-(p[1] or p[2]-1) for p in P]+[0])<9):sc['pochi']+=1;continue
    if not any(p[0] in ('Inter','Milan','Lazio','Juventus','Roma','Napoli') for p in P) and not set(SD)&{'Inter','Milan','Lazio','Juventus','Roma','Napoli'}:sc['mai']+=1;continue
    cm=float(x.get('cm') or 0);cm=round(cm*100 if cm<3 else cm)
    nm=NM.get(x['n'],x['n'])
    if x['k']<18 and len(nm.split())>3:continue
    out.append([nm,y,x.get('luogo',''),x['naz'],r,(['terzino'] if 'terzino' in ru else ru or [''])[0],x['k'],P,naz,[a for a in("Pallone d'oro","Scarpa d'oro","Giocatore dell'anno FIFA") if a in x.get('premi',{})],1 if y>=1984 and any(not p[2] for p in P) else 0,cm if 150<cm<210 else 0,SD])
vis=set();out=[o for o in sorted(out,key=lambda o:-o[6]) if not (o[0],o[1]) in vis and not vis.add((o[0],o[1]))]
out.sort(key=lambda o:-o[6]);TR=str.maketrans('ŁłĐđıİøØ','LlDdiIøØ')
import unicodedata
C2=dict(x.split('=') for x in "Hannoverscher von=Hannover;Alkmaar Zaanstreek=AZ Alkmaar;Strasbourg Alsace=Strasburgo;En avant Guingamp=Guingamp;1. Fußball- und Mainz 05=Mainz;Krefelder Uerdingen 05=Uerdingen;Berner Young Boys=Young Boys;Athletic Club Ajaccien=Ajaccio;Havre Athletic Club=Le Havre;Club Ferro Carril Oeste=Ferro Carril Oeste;Angers de l'Ouest=Angers;Stade Brestois 29=Brest;Stade Malherbe Caen=Caen;Vitória Sport Clube=Vitória Guimarães;Fotbal Club CFR Cluj=CFR Cluj;Professional'nyj Soci=Soci;Aarhus Gymnastikforening=Aarhus;Willem II Tilburg=Willem II;Clermont Foot Auvergne=Clermont;Betaald De Graafschap=De Graafschap;Istres Ouest Provence=Istres;Nogometno Drustvo Gorica=Gorica;Jong Alkmaar Zaanstreek=AZ Alkmaar B;Orlando City Soccer Club=Orlando City;Club Recreativo Granada=Granada B;Athletic Club=Athletic Bilbao;Lokomotiva Zagreb=Lokomotiva Zagabria;Hrvatski dragovoljac=Dragovoljac;Alma Juventus Fano=Fano;Club Sporting Cristal=Sporting Cristal;Stella Club d'Adjamé=Stella Adjamé;Athlitiki Enosi Larisas=Larissa;D. Boca Ascesa Val Liona=Ascesa Val Liona;Huddersfield Town A.F.C=Huddersfield;A.S. Fortis Spoleto F.C=Spoleto;Sport Clube Beira-Mar=Beira-Mar;Sporting Clube Olhanense=Olhanense;Juventus Next Gen=Juventus B".split(';'))
def piano(t):
    t=t.translate(TR);return ''.join(c if ord(c)<256 else unicodedata.normalize('NFD',c)[0] for c in unicodedata.normalize('NFC',t))
for o in out:
    o[2]=re.sub(r'^(comune|municipio|distretto) di ','',piano(o[2]))
    for p in o[7]:p[0]=C2.get(piano(p[0]),piano(p[0]))
    o[12]=[C2.get(piano(p),piano(p)) for p in o[12]]
json.dump(out,open('fiches0.json','w'),ensure_ascii=False,separators=(',',':'))
if __name__=='__main__':
    print(len(out),dict(sc));n=collections.Counter(p[0] for o in out for p in o[7]);print(len(n),'club');print('; '.join(k for k in n if len(k)>19)[:2500]);print(os.path.getsize('fiches0.json')//1024,'Ko')
    for z in('Pavel Nedvěd','Alessandro Nesta','Francesco Totti','Ronaldo','Javier Zanetti','Zlatan Ibrahimović','Paolo Di Canio'):print([o for o in out if o[0]==z])
    print(collections.Counter(t for o in out for t in o[3]).most_common(60));print(collections.Counter(o[8][0] for o in out if o[8]).most_common(12))
