"""Partite e gol: dati aperti (football-data di D. Schoch, ODC-BY; international_results di M. Jürisoo, CC0) incrociati con le fiches."""
import pandas as pd,json,os,unicodedata,re,collections,sys
QUI=os.path.dirname(os.path.abspath(__file__))+'/';B=QUI+'fonti/';F=json.load(open(QUI+__import__('os').environ.get('FICHE','fiches.json')))
def norma(t):
    t=unicodedata.normalize('NFD',str(t).replace('ł','l').replace('Ł','L').replace('ı','i').replace('đ','d').replace('Đ','D').replace('ø','o').replace('Ø','O').replace('ß','ss'))
    return re.sub(r'[^a-z ]','',''.join(c for c in t if unicodedata.category(c)!='Mn').lower().replace('-',' ')).strip()
IT={'AC Milan':'Milan','Lazio Roma':'Lazio','AS Roma':'Roma','SSC Napoli':'Napoli','ACF Fiorentina':'Fiorentina','AC Cesena':'Cesena','AC Monza':'Monza','AC Perugia':'Perugia','AC Reggiana':'Reggiana','AC Siena':'Siena','AC Venezia':'Venezia','Venezia FC':'Venezia','AS Bari':'Bari','AS Livorno':'Livorno','Ancona Calcio':'Ancona','Ascoli Calcio':'Ascoli','Benevento Calcio':'Benevento','Bologna FC':'Bologna','Brescia Calcio':'Brescia','Cagliari Calcio':'Cagliari','Calcio Catania':'Catania','Calcio Padova':'Padova','Carpi FC':'Carpi','Chievo Verona':'Chievo','Como 1907':'Como','Como Calcio':'Como','Delfino Pescara':'Pescara','Pescara Calcio':'Pescara','Empoli FC':'Empoli','FC Crotone':'Crotone','FC Messina':'Messina','Frosinone Calcio':'Frosinone','Genoa CFC':'Genoa','Hellas Verona':'Verona','Modena FC':'Modena','Novara Calcio':'Novara','Parma AC':'Parma','Parma Calcio 1913':'Parma','Parma FC':'Parma','Piacenza Calcio':'Piacenza','Pisa SC':'Pisa','Reggina Calcio':'Reggina','SPAL 2013 Ferrara':'SPAL','Salernitana Sport':'Salernitana','US Salernitana 1919':'Salernitana','Sassuolo Calcio':'Sassuolo','Spezia Calcio':'Spezia','Torino FC':'Torino','Treviso FBC':'Treviso','US Cremonese':'Cremonese','US Foggia':'Foggia','US Lecce':'Lecce','US Palermo':'Palermo','Udinese Calcio':'Udinese','Vicenza Calcio':'Vicenza',
'AFC Ajax':'Ajax','Bor. Mönchengladbach':'Mönchengladbach','1. FC Union Berlin':'Union Berlino','Sporting Braga':'Braga','Hertha BSC':'Hertha Berlino','FC Barcelona':'Barcellona','Bayern München':'Bayern Monaco','AS Monaco':'Monaco','Arsenal FC':'Arsenal','Chelsea FC':'Chelsea','Liverpool FC':'Liverpool','FC Porto':'Porto','FC Schalke 04':'Schalke 04','SL Benfica':'Benfica','Sevilla FC':'Siviglia','Valencia CF':'Valencia','Villarreal CF':'Villarreal','Olympique Lyonnais':'Lione','Olympique Marseille':'Marsiglia','PSV Eindhoven':'PSV','Paris Saint-Germain':'Paris Saint-Germain','Tottenham Hotspur':'Tottenham','Newcastle United':'Newcastle','Leeds United':'Leeds','RSC Anderlecht':'Anderlecht','Celtic FC':'Celtic','Rangers FC':'Rangers Glasgow','Sporting CP':'Sporting Lisbona','Shakhtar Donetsk':'Shakhtar Donetsk','Spartak Moskva':'Spartak Mosca','CSKA Moskva':'CSKA Mosca','Lokomotiv Moskva':'Lokomotiv Mosca','Werder Bremen':'Werder Brema','Hamburger SV':'Amburgo','FC Nantes':'Nantes','IFK Göteborg':'Göteborg','AEK Athen':'AEK Atene','Olympiakos Piraeus':'Olympiakos','RC Celta':'Celta Vigo','RCD Mallorca':'Maiorca','RB Leipzig':'Lipsia','RB Salzburg':'Salisburgo','SV Austria Salzburg':'Salisburgo','VfB Stuttgart':'Stoccarda','VfL Wolfsburg':'Wolfsburg','Eintracht Frankfurt':'Eintracht Francoforte','FC Basel 1893':'Basilea','Rosenborg BK':'Rosenborg','FC København':'Copenaghen','Club Brugge KV':'Club Brugge','Dinamo Zagreb':'Dinamo Zagabria','Croatia Zagreb':'Dinamo Zagabria','Girondins Bordeaux':'Bordeaux','Lille OSC':'Lilla','CSA Steaua București':'Steaua Bucarest','FC Steaua Bucureşti':'Steaua Bucarest','AC Sparta Praha':'Sparta Praga','Slavia Praha':'Slavia Praga','Crvena Zvezda':'Stella Rossa','Málaga CF':'Málaga','Standard Liège':'Standard Liegi','Hajduk Split':'Hajduk Spalato','Beşiktaş':'Besiktas','1. FC Kaiserslautern':'Kaiserslautern','BSC Young Boys':'Young Boys','Zenit St. Petersburg':'Zenit','Ferencvárosi TC':'Ferencváros','Feyenoord':'Feyenoord','APOEL Nikosia':'APOEL','Panathinaikos':'Panathinaikos','BATE Borisov':'BATE'}
T=lambda t:IT.get(t.strip(),t.strip())
ALIAS={}
try:ALIAS=json.load(open(QUI+'alias.json'))
except OSError:pass
ind=collections.defaultdict(list)
for i,f in enumerate(F):ind[norma(f[0])].append(i)
for a,b in ALIAS.items():
    for i,f in enumerate(F):
        if f[0]==b:ind[norma(a)].append(i)
def gioca(f,sq,anno,tol=1):return any(p[0]==sq and (p[1] or p[2])-tol<=anno<=(p[2] or 2026)+tol for p in f[7])
def chi(nome,sq,anno):
    c=[i for i in ind.get(norma(nome),[]) if 15<=anno-F[i][1]<=45]
    ok=[i for i in c if gioca(F[i],sq,anno)]
    return ok[0] if len(ok)==1 else None
def leggi(p):
    d=pd.read_csv(p);d['game']=d.game.str.replace(r'\s+',' ',regex=True);m=d.game.str.extract(r'^(.*?) vs\. (.*?) (\d+):(\d+)(.*)$');d['h'],d['a']=m[0].map(lambda t:T(str(t))),m[1].map(lambda t:T(str(t)));d['gh'],d['ga'],d['x']=m[2],m[3],m[4].fillna('');d['sq']=d.scoring_team.map(T);d=d[d.gh.notna()];d['time']=d.time.astype(str);return d
if __name__=='__main__':
    for p in('ita-serie-a','champions-league'):
        d=leggi(B+f'sch/data/goals_time/{p}.csv');n=collections.Counter();ok=0
        for r in d.itertuples():
            i=chi(r.scoring_player,r.sq,int(r.date[:4]))
            if i is None:n[r.scoring_player,r.sq]+=1
            else:ok+=1
        print(p,len(d),ok);G={'Inter','Milan','Lazio','Juventus','Roma','Napoli'}
        print([k+(v,) for k,v in n.most_common(3000) if k[1] in G][:110])
        q=collections.Counter(len(g)-(int(g.gh.iloc[0])+int(g.ga.iloc[0])) for _,g in d.groupby(['date','game']));print(q.most_common(6))
