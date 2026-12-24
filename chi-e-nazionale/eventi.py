import gol as g,pandas as pd,json,collections,re
F=g.F;B=g.B;GR=['Inter','Milan','Lazio','Juventus','Roma','Napoli'];M=[];Mi={};E=[]
def minuto(t):
    t=str(t).split('.')[0];return t if re.match(r'^\d+(\+\d+)?$',t) else ''
def num(t):return int(t.split('+')[0]) if t else 0
# turni di Champions
r=pd.read_parquet(B+'sch/data/results/games.parquet');r=r[r.competition=='UEFA CL'].copy();r['date']=r.date.astype(str).str[:10];TU={}
for a in range(1995,2024):
    if a==2020:continue
    x=r[(r.date>=f'{a}-02-01')&(r.date<=f'{a}-06-14')].sort_values('date');d=list(x.date)
    if len(d)<13:continue
    TU[d[-1]]='finale'
    for k in d[-5:-1]:TU[k]='semifinale'
    for k in d[-13:-5]:TU[k]='quarti di finale'
    if a>=2004:
        for k in d[-29:-13]:TU[k]='ottavi di finale'
for k,v in {'2024-06-01':'finale','2024-04-30':'semifinale','2024-05-01':'semifinale','2024-05-07':'semifinale','2024-05-08':'semifinale','2024-04-09':'quarti di finale','2024-04-10':'quarti di finale','2024-04-16':'quarti di finale','2024-04-17':'quarti di finale','2020-08-23':'finale','2020-08-18':'semifinale','2020-08-19':'semifinale'}.items():TU[k]=v
from datetime import date,timedelta
def turno(s):
    if s in TU:return TU[s]
    y,m,d=map(int,s.split('-'));q=[TU.get(str(date(y,m,d)+timedelta(k))) for k in(-1,1)]
    return next((t for t in q if t),'') if m in(2,3,4,5,6,8) else ''
def partita(k,riga):
    if k not in Mi:Mi[k]=len(M);M.append(riga)
    return Mi[k]
RIV=[{'Inter','Milan'},{'Lazio','Roma'},{'Inter','Juventus'},{'Milan','Juventus'},{'Roma','Juventus'},{'Napoli','Juventus'}]
def fai(p,comp):
    d=g.leggi(B+f'sch/data/goals_time/{p}.csv');SC=collections.defaultdict(set);righe=[]
    for q in d.itertuples():
        i=g.chi(q.scoring_player,q.sq,int(q.date[:4]));righe.append(i)
        if i is not None:SC[q.sq,int(q.season[:4])].add(i)
    d['i']=righe;n=0;QG=collections.defaultdict(collections.Counter)
    for q in d.itertuples():QG[q.scoring_player][q.sq]+=1
    def auto(nome,sq,altra,anno):
        if g.chi(nome,sq,anno) is not None:return 0
        if g.chi(nome,altra,anno) is not None:return 1
        c=QG[nome]
        if c[sq]>1:return 0
        return 1 if c[altra] else 2   # 2 = non verificabile
    for (dt,_),x in d.groupby(['date','game'],sort=False):
        a=x.iloc[0];h,w,gh,ga,se=a.h,a.a,int(a.gh),int(a.ga),int(a.season[:4])
        if len(x)!=gh+ga or 'n.V' in a.x or 'n.E' in a.x or 'i.E' in a.x:rig=True
        else:rig=False
        if len(x)!=gh+ga:continue
        if comp=='S':tur='Serie A'
        else:
            t=turno(dt);tur='Champions League'+(', '+t if t else '')
        if comp=='C' and not(set((h,w))&set(GR)) and not any(i==i and i is not None for i in x.i):continue
        gruppi=collections.OrderedDict()
        for q in x.itertuples():gruppi.setdefault((q.scoring_player,q.sq),[]).append((minuto(q.time),q.i))
        tab=[[(F[int(v[0][1])][0] if v[0][1]==v[0][1] and v[0][1] is not None else k[0]+(' (autogol)' if auto(k[0],k[1],w if k[1]==h else h,int(dt[:4]))==1 else '')),0 if k[1]==h else 1,[z[0] for z in v]] for k,v in gruppi.items()]
        dentro={int(v[0][1]) for v in gruppi.values() if v[0][1] is not None and v[0][1]==v[0][1]}
        ko=comp=='C' and ',' in tur;riv={h,w} in RIV;big=h in GR and w in GR;row=[dt,tur,h,w,gh,ga,tab,0 if any(auto(k[0],k[1],w if k[1]==h else h,int(dt[:4]))==2 for k in gruppi) else 1]
        interesse=False
        for (nome,sq),v in gruppi.items():
            i=v[0][1]
            if i is None or i!=i:continue
            i=int(i);k=len(v);mi=[z[0] for z in v];ult=num(mi[-1]);s=0 if sq==h else 1;vince=(gh-ga)*(1 if s==0 else -1)
            ulti=x.iloc[-1];dec=vince==1 and ulti.scoring_player==nome and ult>=80
            buono=k>=3 or k==2 and(ko or big or comp=='C' or sq=='Lazio' or sq in('Inter','Milan') and ({h,w}&{'Fiorentina','Parma','Sampdoria','Torino','Atalanta'})) or k==1 and(ko and('ottavi' not in tur or dec) or riv and(dec or gh+ga==1) or big and dec)
            extra=not buono
            if extra and sq not in GR[:3]:continue
            C=[j for y in(se,se-1,se+1) for j in sorted(SC[sq,y]-dentro) if g.gioca(F[j],sq,int(dt[:4]),0)]
            C=list(dict.fromkeys(C))
            if len(C)<6:C+=[j for j,f in enumerate(F) if j not in C and j not in dentro and f[4] in 'AC' and g.gioca(f,sq,int(dt[:4]),0)]
            if len(C)<4:continue
            m=partita((dt,h,w),row);E.append([i,m,s,mi,1 if dec else 0,sorted(C[:14],key=lambda j:j),1 if extra or F[i][6]<18 else 0]);n+=1;interesse=interesse or not extra
        if not interesse and row[7] and set((h,w))&set(GR[:3]) and 3<=gh+ga<=8 or not interesse and (riv or ko and set((h,w))&set(GR)) and gh+ga>=2:partita((dt,h,w),row)
    print(p,n)
fai('ita-serie-a','S');fai('champions-league','C')
# nazionali
PA=dict(z.split('=') for z in "Italy=Italia;Argentina=Argentina;Brazil=Brasile;France=Francia;Germany=Germania;West Germany=Germania Ovest;Spain=Spagna;Portugal=Portogallo;Netherlands=Olanda;England=Inghilterra;Uruguay=Uruguay;Croatia=Croazia;Sweden=Svezia;Denmark=Danimarca;Belgium=Belgio;Switzerland=Svizzera;Serbia=Serbia;Serbia and Montenegro=Serbia e Montenegro;Yugoslavia=Jugoslavia;Poland=Polonia;Colombia=Colombia;Chile=Cile;Nigeria=Nigeria;Ghana=Ghana;Senegal=Senegal;Cameroon=Camerun;Ivory Coast=Costa d'Avorio;Algeria=Algeria;Morocco=Marocco;Tunisia=Tunisia;Egypt=Egitto;Turkey=Turchia;Greece=Grecia;Romania=Romania;Bulgaria=Bulgaria;Hungary=Ungheria;Austria=Austria;Czechoslovakia=Cecoslovacchia;Czech Republic=Repubblica Ceca;Slovakia=Slovacchia;Slovenia=Slovenia;Russia=Russia;Soviet Union=Unione Sovietica;Ukraine=Ucraina;Belarus=Bielorussia;Albania=Albania;North Macedonia=Macedonia del Nord;Bosnia and Herzegovina=Bosnia;Montenegro=Montenegro;Scotland=Scozia;Wales=Galles;Northern Ireland=Irlanda del Nord;Republic of Ireland=Irlanda;Norway=Norvegia;Finland=Finlandia;Iceland=Islanda;Israel=Israele;Cyprus=Cipro;Malta=Malta;Luxembourg=Lussemburgo;San Marino=San Marino;Faroe Islands=Isole Faroe;Liechtenstein=Liechtenstein;Andorra=Andorra;Gibraltar=Gibilterra;Estonia=Estonia;Latvia=Lettonia;Lithuania=Lituania;Georgia=Georgia;Armenia=Armenia;Azerbaijan=Azerbaigian;Kazakhstan=Kazakistan;Moldova=Moldavia;Kosovo=Kosovo;United States=Stati Uniti;Mexico=Messico;Costa Rica=Costa Rica;Honduras=Honduras;Jamaica=Giamaica;Panama=Panama;Haiti=Haiti;Ecuador=Ecuador;Peru=Perù;Bolivia=Bolivia;Venezuela=Venezuela;Paraguay=Paraguay;Japan=Giappone;South Korea=Corea del Sud;North Korea=Corea del Nord;China PR=Cina;Iran=Iran;Iraq=Iraq;Saudi Arabia=Arabia Saudita;Australia=Australia;New Zealand=Nuova Zelanda;South Africa=Sudafrica;Togo=Togo;Angola=Angola;Qatar=Qatar;Canada=Canada;DR Congo=RD Congo;Zaire=Zaire;Kuwait=Kuwait;United Arab Emirates=Emirati Arabi;El Salvador=El Salvador;Trinidad and Tobago=Trinidad e Tobago;Bahrain=Bahrein;Oman=Oman;Uzbekistan=Uzbekistan;Mali=Mali;Gabon=Gabon;Guinea=Guinea;Cape Verde=Capo Verde;German DR=Germania Est".split(';'))
NZ=lambda f:re.sub(r"^(della |dell'|dello |degli |dei |delle |del |di )",'',f[8][0]).strip() if f[8] else ''
EQ={'Olanda':['Paesi Bassi','Olanda'],'Germania Ovest':['Germania','Germania Ovest'],'Bosnia':['Bosnia ed Erzegovina'],'Irlanda':['Irlanda','Repubblica d\'Irlanda']}
TOR={'FIFA World Cup':'Mondiali','UEFA Euro':'Europei','Copa América':'Copa América','African Cup of Nations':"Coppa d'Africa",'FIFA World Cup qualification':'Qualificazioni mondiali','UEFA Euro qualification':'Qualificazioni europee','UEFA Nations League':'Nations League','Confederations Cup':'Confederations Cup','Friendly':'Amichevole'}
s=pd.read_csv(B+'martj42_international_results_master_goalscorers.csv');res=pd.read_csv(B+'martj42_international_results_master_results.csv')
RS={(q.date,q.home_team,q.away_team):q for q in res.itertuples()};fin={}
for (t,y),x in res[res.tournament.isin(['FIFA World Cup','UEFA Euro','Copa América'])].groupby(['tournament',res.date.str[:4]]):
    y=int(y);k=x.date.max()
    if (t,y)in(('FIFA World Cup',1950),('FIFA World Cup',2026)) or t=='Copa América' and y<1987 or y in(1989,1991) and t=='Copa América':continue
    if (x.date==k).sum()==1:fin[t,k]=1
def chinaz(nome,paese,y):
    c=[i for i in g.ind.get(g.norma(nome),[]) if 15<=y-F[i][1]<=43 and (NZ(F[i]) in EQ.get(paese,[paese]) or not F[i][8] and any(paese in z for z in F[i][3]))];return c[0] if len(c)==1 else None
by=collections.defaultdict(list);SC=collections.defaultdict(set);rr=[]
for q in s.itertuples():
    p=PA.get(q.team);i=None if q.own_goal else chinaz(q.scorer,p,int(q.date[:4])) if p else None
    if i is not None:SC[p,int(q.date[:4])].add(i)
    by[q.date,q.home_team,q.away_team].append((q,i))
n=0
for k,x in by.items():
    q0=RS.get(k)
    if q0 is None or q0.home_score!=q0.home_score or q0.tournament not in TOR or k[1] not in PA or k[2] not in PA or len(x)!=q0.home_score+q0.away_score:continue
    h,w,y=PA[k[1]],PA[k[2]],int(k[0][:4])
    if q0.tournament=='Friendly' and 'Italia' not in(h,w):continue
    gh,ga=int(q0.home_score),int(q0.away_score);big=q0.tournament in('FIFA World Cup','UEFA Euro','Copa América')
    tur=TOR[q0.tournament]+(f' {y if y!=2021 or q0.tournament!="UEFA Euro" else 2020}' if big or 'Cup' in q0.tournament and 'qual' not in q0.tournament else '')+(', finale' if (q0.tournament,k[0]) in fin else '')
    x=sorted(x,key=lambda z:float(z[0].minute) if z[0].minute==z[0].minute else 0)
    gr=collections.OrderedDict()
    for q,i in x:gr.setdefault((q.scorer,q.team,bool(q.own_goal)),[]).append((minuto(q.minute),i))
    tab=[[(F[v[0][1]][0] if v[0][1] is not None else a[0])+(' (autogol)' if a[2] else ''),0 if a[1]==k[1] else 1,[z[0] for z in v]] for a,v in gr.items()]
    dentro={v[0][1] for v in gr.values() if v[0][1] is not None}
    for a,v in gr.items():
        i=v[0][1]
        if i is None:continue
        p=PA[a[1]];extra=not(big or len(v)>=3)
        if extra and p!='Italia':continue
        C=[j for dy in(0,-1,1,-2,2) for j in sorted(SC[p,y+dy]-dentro) if 17<=y-F[j][1]<=39];C=list(dict.fromkeys(C))
        if len(C)<6:C+=[j for j,f in enumerate(F) if j not in C and j not in dentro and f[4] in 'AC' and NZ(f) in EQ.get(p,[p]) and abs(f[1]-F[i][1])<=6]
        if len(C)<4:continue
        vince=(gh-ga)*(1 if a[1]==k[1] else -1);dec=vince==1 and x[-1][0].scorer==a[0] and num(v[-1][0])>=80
        m=partita(k,[k[0],tur,h,w,gh,ga,tab,1 if 'Italia' in(h,w) else 0]);E.append([i,m,0 if a[1]==k[1] else 1,[z[0] for z in v],1 if dec else 0,C[:14],2 if extra else 1 if F[i][6]<18 else 0]);n+=1
for k,x in by.items():
    q0=RS.get(k)
    if q0 is None or 'Italy' not in(k[1],k[2]) or k in Mi or q0.tournament not in TOR or k[1] not in PA or k[2] not in PA or q0.home_score!=q0.home_score or len(x)!=q0.home_score+q0.away_score or not 3<=len(x)<=8 or k[0]<'1965':continue
    y=int(k[0][:4]);x=sorted(x,key=lambda z:float(z[0].minute) if z[0].minute==z[0].minute else 0);gr=collections.OrderedDict()
    for q,i in x:gr.setdefault((q.scorer,q.team,bool(q.own_goal)),[]).append((minuto(q.minute),i))
    partita(k,[k[0],TOR[q0.tournament]+(f' {y}' if q0.tournament in('FIFA World Cup','UEFA Euro') else ''),PA[k[1]],PA[k[2]],int(q0.home_score),int(q0.away_score),[[(F[v[0][1]][0] if v[0][1] is not None else a[0])+(' (autogol)' if a[2] else ''),0 if a[1]==k[1] else 1,[z[0] for z in v]] for a,v in gr.items()],1])
print('nazionali',n,'eventi',len(E),'partite',len(M))
# uscite settimanali: giocatori, gol e partite tenuti da parte (settimana 0 = subito)
import random as rn
rn.seed(1909);SQ=['Inter','Milan','Lazio'];grandi=set(GR)|{'Fiorentina','Parma','Sampdoria','Torino'}
SG=[0]*len(F)
for c in SQ:
    L=[i for i,f in enumerate(F) if f[6]<18 and any(p[0]==c for p in f[7])];L.sort(key=lambda i:-(F[i][6]+(6 if F[i][1]>=1950 else 0)+(3 if F[i][1]>=1970 else 0)))
    for z,i in enumerate(L):
        w=1+z//4;SG[i]=min(SG[i] or 9999,w)
for i,f in enumerate(F):
    if f[6]<18 and not SG[i]:SG[i]=1+i%50
gia=collections.Counter();base={e[1] for e in E if not e[6]};MS=[0]*len(M);EE=[]
pes=lambda e:(len(e[3])*3+(2 if e[4] else 0)+(3 if {M[e[1]][2],M[e[1]][3]}<=grandi else 0)+(int(M[e[1]][0][:4])-1990)/12+rn.random()*3)
for c in SQ:
    L=[e for e in E if e[6] and M[e[1]][2+e[2]]==c];L.sort(key=pes,reverse=True)
    for z,e in enumerate(L):e[6]=max(1+z//16,SG[e[0]])
L=[e for e in E if M[e[1]][2+e[2]]=='Italia' and e[6]==2];L.sort(key=pes,reverse=True)
for z,e in enumerate(L):e[6]=0 if z<120 and F[e[0]][6]>=18 else max(1+max(0,z-120)//5,SG[e[0]])
for e in E:
    if e[6]==1 and F[e[0]][6]<18:e[6]=max(1,SG[e[0]])
E=[e for e in E if e[6]<=60]
usate=collections.Counter()
for k,m in enumerate(M):
    if len(m)>7 and m[7] and k not in base:
        c=next((q for q in SQ if q in m[2:4]),None)
        if c and 3<=m[4]+m[5]<=8:usate[c]+=1
ord_=[k for k,m in enumerate(M) if len(m)>7 and m[7] and k not in base and 'Italia' not in m[2:4]];ord_.sort(key=lambda k:-((4 if {M[k][2],M[k][3]}<=grandi else 0)+M[k][4]+M[k][5]+(int(M[k][0][:4])-1990)/9+rn.random()*3));cc=collections.Counter()
for k in ord_:
    c=next((q for q in SQ if q in M[k][2:4]),None)
    if not c:continue
    MS[k]=1+cc[c]//12;cc[c]+=1
IT=[k for k,m in enumerate(M) if 'Italia' in m[2:4] and len(m)>7 and m[7] and m[4]+m[5]>=3];IT.sort(key=lambda k:-(int(M[k][0][:4])+(20 if 'finale' in M[k][1] or 'Mondiali' in M[k][1] or 'Europei' in M[k][1] else 0)))
for z,k in enumerate(IT):MS[k]=0 if z<40 else 1+(z-40)//2
# via le partite che non servono
serve={e[1] for e in E}|{k for k,m in enumerate(M) if (len(m)>7 and m[7] and MS[k]<=60)};nm={};N=[]
for k,m in enumerate(M):
    if k in serve:nm[k]=len(N);N.append(m[:8]+([0] if len(m)<8 else [])+[MS[k]])
for e in E:e[1]=nm[e[1]]
M=N
for i,f in enumerate(F):f[13:]=[];
FF=[f[:12]+[SG[i]] for i,f in enumerate(F)];json.dump(FF,open('fiches.json','w'),ensure_ascii=False,separators=(',',':'))
for c in SQ:print(c,'giocatori/sett',collections.Counter(SG[i] for i,f in enumerate(F) if any(p[0]==c for p in f[7])).most_common(3),'max',max(SG[i] for i,f in enumerate(F) if any(p[0]==c for p in f[7])),'gol nuovi',sum(1 for e in E if e[6] and M[e[1]][2+e[2]]==c),'partite nuove',cc[c])
for m in M:
    for z in m[6]:
        if 'Makélél' in z[0]:z[0]='Makélélé'
json.dump({'M':M,'E':E},open('eventi.json','w'),ensure_ascii=False,separators=(',',':'))
import os,random;print(os.path.getsize('eventi.json')//1024,'Ko');random.seed(4)
for c in GR[:3]:print(c,sum(c in [p[0] for p in F[e[0]][7]] for e in E),sum(M[e[1]][2+e[2]]==c for e in E),sum(c in m[2:4] for m in M))
for e in random.sample(E,16):print(F[e[0]][0],M[e[1]][:6],e[3],e[4],[F[j][0] for j in e[5][:6]])
print(collections.Counter(m[1].split(' 1')[0].split(' 2')[0] for m in M).most_common(20))
