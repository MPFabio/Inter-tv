"""Corregge le carriere con i gol veri di Serie A: passaggi senza date o troppo corti."""
import os;os.environ['FICHE']='fiches0.json'
import gol as g,json,collections
d=g.leggi(g.B+'sch/data/goals_time/ita-serie-a.csv');H=collections.defaultdict(lambda:[9999,0,0])
nomi=collections.Counter(g.norma(f[0]) for f in g.F)
for r in d.itertuples():
    c=[i for i in g.ind.get(g.norma(r.scoring_player),[]) if 15<=int(r.season[:4])-g.F[i][1]<=42]
    if len(c)==1 and (' ' in g.norma(r.scoring_player) or r.sq in g.F[c[0]][12] or any(p[0]==r.sq for p in g.F[c[0]][7])):
        s=int(r.season[:4]);v=H[c[0],r.sq];v[0]=min(v[0],s);v[1]=max(v[1],s+1);v[2]+=1
MANO={'Pavel Nedvěd':[['Dukla Praga',1991,1992,19,3],['Sparta Praga',1992,1996,97,23],['Lazio',1996,2001,138,33],['Juventus',2001,2009,247,51]],
'Nicolò Zaniolo':[['Entella',2017,2017,0,0],['Inter',2017,2018,0,0],['Roma',2018,2023,94,16],['Galatasaray',2023,2023,10,5],['Aston Villa',2023,2024,25,2],['Atalanta',2024,2025,0,0],['Fiorentina',2025,2025,0,0],['Udinese',2025,0,0,0]],
'Bryan Cristante':[['Milan',2011,2014,3,1],['Benfica',2014,2016,7,0],['Palermo',2016,2016,0,0],['Pescara',2016,2017,0,0],['Atalanta',2017,2018,0,0],['Roma',2018,0,0,0]]}
n1=n2=n3=0;out=[]
for i,f in enumerate(g.F):
    if f[0] in MANO:f[7]=[p+[0] for p in MANO[f[0]]];f[12]=[]
    else:
        for p in f[7]:p.append(0)
        for (j,sq),(a,b,n) in list(H.items()):
            if j!=i:continue
            sp=[p for p in f[7] if p[0]==sq]
            if sq in f[12] or n>=2 and not sp:f[7].append([sq,a,b,0,0,1]);n1+=1
            elif n>=3 and sp and max(p[2] or 2026 for p in sp)<b-1:
                q=sp[-1];q[2]=b;q[3]=q[4]=0;q[5]=1;n2+=1
        manca=[c for c in f[12] if not any(p[0]==c for p in f[7])]
        if any(c in('Inter','Milan','Lazio','Juventus','Roma','Napoli') for c in manca):
            for c in manca:f[7].append([c,0,0,0,0,1])
            n3+=1
        f[7].sort(key=lambda p:(p[1] or p[2] or 9998,p[2] or 9999))
    f.pop(12)
    if f[7] and f[0] not in('Herbert Kilpin','Rodrigo Nascimento França'):out.append(f)
json.dump(out,open('fiches.json','w'),ensure_ascii=False,separators=(',',':'));print(len(out),'aggiunti',n1,'allungati',n2,'senza date',n3)
