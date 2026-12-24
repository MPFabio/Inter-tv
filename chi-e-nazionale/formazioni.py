"""Formazioni storiche: righe dal portiere all'attacco, da destra a sinistra come in tabellino."""
import json,gol as g
F=g.F
T='''Inter|Coppa dei Campioni, finale|1964-05-27|Inter-Real Madrid 3-1|Giuliano Sarti;Tarcisio Burgnich,Aristide Guarneri,Armando Picchi,Giacinto Facchetti;Carlo Tagnin,Luis Suárez;Jair da Costa,Sandro Mazzola,Aurelio Milani,Mario Corso
Inter|Coppa dei Campioni, finale|1965-05-27|Inter-Benfica 1-0|Giuliano Sarti;Tarcisio Burgnich,Aristide Guarneri,Armando Picchi,Giacinto Facchetti;Gianfranco Bedin,Luis Suárez;Jair da Costa,Sandro Mazzola,Joaquín Peiró,Mario Corso
Inter|L'Inter dei record|1989-05-28|Scudetto 1988-89|Walter Zenga;Giuseppe Bergomi,Riccardo Ferri,Andrea Mandorlini,Andreas Brehme;Alessandro Bianchi,Gianfranco Matteoli,Lothar Matthäus,Nicola Berti;Ramón Díaz,Aldo Serena
Inter|Coppa UEFA, finale di andata|1991-05-08|Inter-Roma 2-0|Walter Zenga;Giuseppe Bergomi,Riccardo Ferri,Sergio Battistini,Antonio Paganin,Andreas Brehme;Alessandro Bianchi,Nicola Berti,Lothar Matthäus;Jürgen Klinsmann,Aldo Serena
Inter|Coppa UEFA, finale|1998-05-06|Lazio-Inter 0-3|Gianluca Pagliuca;Francesco Colonnese,Salvatore Fresi,Taribo West;Javier Zanetti,Aron Winter,Zé Elias,Diego Simeone;Youri Djorkaeff;Ronaldo,Iván Zamorano
Inter|Champions League, finale|2010-05-22|Bayern Monaco-Inter 0-2|Júlio César;Maicon,Lúcio,Walter Samuel,Cristian Chivu;Javier Zanetti,Esteban Cambiasso;Samuel Eto'o,Wesley Sneijder,Goran Pandev;Diego Milito
Inter|Champions League, finale|2023-06-10|Manchester City-Inter 1-0|André Onana;Matteo Darmian,Francesco Acerbi,Alessandro Bastoni;Denzel Dumfries,Nicolò Barella,Marcelo Brozović,Hakan Çalhanoğlu,Federico Dimarco;Edin Džeko,Lautaro Martínez
Lazio|Lo scudetto del 1974|1974-05-12|La formazione tipo|Felice Pulici;Sergio Petrelli,Giuseppe Wilson,Giancarlo Oddi,Luigi Martini;Franco Nanni,Luciano Re Cecconi,Mario Frustalupi;Renzo Garlaschelli,Giorgio Chinaglia,Vincenzo D'Amico
Lazio|Coppa UEFA, finale|1998-05-06|Lazio-Inter 0-3|Luca Marchegiani;Alessandro Grandoni,Alessandro Nesta,Paolo Negro,Giuseppe Favalli;Diego Fuser,Giorgio Venturin,Vladimir Jugović,Pavel Nedvěd;Pierluigi Casiraghi,Roberto Mancini
Lazio|Coppa delle Coppe, finale|1999-05-19|Maiorca-Lazio 1-2|Luca Marchegiani;Giuseppe Pancaro,Alessandro Nesta,Siniša Mihajlović,Giuseppe Favalli;Dejan Stanković,Matías Almeyda,Roberto Mancini,Pavel Nedvěd;Christian Vieri,Marcelo Salas
Lazio|Supercoppa europea|1999-08-27|Manchester United-Lazio 0-1|Luca Marchegiani;Paolo Negro,Alessandro Nesta,Siniša Mihajlović,Giuseppe Pancaro;Dejan Stanković,Matías Almeyda,Juan Sebastián Verón,Pavel Nedvěd;Roberto Mancini,Simone Inzaghi
Lazio|Coppa Italia, finale|2013-05-26|Roma-Lazio 0-1|Federico Marchetti;Abdoulay Konko,Giuseppe Biava,Lorik Cana,Ștefan Radu;Cristian Ledesma;Antonio Candreva,Ogenyi Onazi,Hernanes,Senad Lulić;Miroslav Klose
Lazio|Coppa Italia, finale|2019-05-15|Atalanta-Lazio 0-2|Thomas Strakosha;Luiz Felipe,Francesco Acerbi,Bastos;Adam Marušić,Marco Parolo,Lucas Leiva,Luis Alberto,Senad Lulić;Joaquín Correa,Ciro Immobile
Milan|Coppa dei Campioni, finale|1969-05-28|Milan-Ajax 4-1|Fabio Cudicini;Angelo Anquilletti,Roberto Rosato,Saul Malatrasi,Karl-Heinz Schnellinger;Giovanni Lodetti,Giovanni Trapattoni,Gianni Rivera;Kurt Hamrin,Angelo Sormani,Pierino Prati
Milan|Coppa dei Campioni, finale|1989-05-24|Steaua Bucarest-Milan 0-4|Giovanni Galli;Mauro Tassotti,Alessandro Costacurta,Franco Baresi,Paolo Maldini;Angelo Colombo,Frank Rijkaard,Carlo Ancelotti,Roberto Donadoni;Ruud Gullit,Marco van Basten
Milan|Coppa dei Campioni, finale|1990-05-23|Milan-Benfica 1-0|Giovanni Galli;Mauro Tassotti,Alessandro Costacurta,Franco Baresi,Paolo Maldini;Angelo Colombo,Frank Rijkaard,Carlo Ancelotti,Alberico Evani;Ruud Gullit,Marco van Basten
Milan|Champions League, finale|1994-05-18|Milan-Barcellona 4-0|Sebastiano Rossi;Mauro Tassotti,Filippo Galli,Paolo Maldini,Christian Panucci;Zvonimir Boban,Demetrio Albertini,Marcel Desailly,Roberto Donadoni;Dejan Savićević,Daniele Massaro
Milan|Champions League, finale|2003-05-28|Juventus-Milan 0-0, 2-3 ai rigori|Dida;Alessandro Costacurta,Alessandro Nesta,Paolo Maldini,Kakha Kaladze;Gennaro Gattuso,Andrea Pirlo,Clarence Seedorf;Rui Costa;Andriy Shevchenko,Filippo Inzaghi
Milan|Champions League, finale|2005-05-25|Milan-Liverpool 3-3, 2-3 ai rigori|Dida;Cafu,Jaap Stam,Alessandro Nesta,Paolo Maldini;Gennaro Gattuso,Andrea Pirlo,Clarence Seedorf;Kaká;Andriy Shevchenko,Hernán Crespo
Milan|Champions League, finale|2007-05-23|Milan-Liverpool 2-1|Dida;Massimo Oddo,Alessandro Nesta,Paolo Maldini,Marek Jankulovski;Gennaro Gattuso,Andrea Pirlo,Massimo Ambrosini;Kaká,Clarence Seedorf;Filippo Inzaghi
Italia|Mondiali 1970, finale|1970-06-21|Brasile-Italia 4-1|Enrico Albertosi;Tarcisio Burgnich,Pierluigi Cera,Roberto Rosato,Giacinto Facchetti;Mario Bertini,Sandro Mazzola,Giancarlo De Sisti;Angelo Domenghini,Roberto Boninsegna,Gigi Riva
Italia|Mondiali 1982, finale|1982-07-11|Italia-Germania Ovest 3-1|Dino Zoff;Claudio Gentile,Gaetano Scirea,Fulvio Collovati,Antonio Cabrini;Giuseppe Bergomi,Gabriele Oriali,Marco Tardelli;Bruno Conti,Paolo Rossi,Francesco Graziani
Italia|Mondiali 1994, finale|1994-07-17|Brasile-Italia 0-0, 3-2 ai rigori|Gianluca Pagliuca;Roberto Mussi,Franco Baresi,Paolo Maldini,Antonio Benarrivo;Nicola Berti,Dino Baggio,Demetrio Albertini,Roberto Donadoni;Roberto Baggio,Daniele Massaro
Italia|Europei 2000, finale|2000-07-02|Francia-Italia 2-1|Francesco Toldo;Fabio Cannavaro,Alessandro Nesta,Mark Iuliano;Gianluca Pessotto,Demetrio Albertini,Luigi Di Biagio,Paolo Maldini;Stefano Fiore;Francesco Totti,Marco Delvecchio
Italia|Mondiali 2006, finale|2006-07-09|Italia-Francia 1-1, 5-3 ai rigori|Gianluigi Buffon;Gianluca Zambrotta,Fabio Cannavaro,Marco Materazzi,Fabio Grosso;Gennaro Gattuso,Andrea Pirlo;Mauro Camoranesi,Francesco Totti,Simone Perrotta;Luca Toni
Italia|Europei 2020, finale|2021-07-11|Italia-Inghilterra 1-1, 3-2 ai rigori|Gianluigi Donnarumma;Giovanni Di Lorenzo,Leonardo Bonucci,Giorgio Chiellini,Emerson Palmieri;Nicolò Barella,Jorginho,Marco Verratti;Federico Chiesa,Ciro Immobile,Lorenzo Insigne'''
CORTO={'Paolo Maldini':'Maldini','Luis Suárez':'Suárez','Jair da Costa':'Jair','Roberto Baggio':'R. Baggio','Dino Baggio':'D. Baggio','Marco van Basten':'Van Basten','Luiz Felipe':'Luiz Felipe','Lucas Leiva':'Leiva','Luis Alberto':'Luis Alberto','Rui Costa':'Rui Costa','Zé Elias':'Zé Elias','Júlio César':'Júlio César','Luciano Re Cecconi':'Re Cecconi',"Vincenzo D'Amico":"D'Amico",'Giancarlo De Sisti':'De Sisti','Luigi Di Biagio':'Di Biagio','Giovanni Di Lorenzo':'Di Lorenzo','Emerson Palmieri':'Emerson','Filippo Galli':'F. Galli','Giovanni Galli':'G. Galli'}
EXTRA={'La formazione tipo':['Mario Facco','Luigi Polentes','Paolo Franzoni','Pierpaolo Manservisi','Fausto Inselvini'],'Scudetto 1988-89':['Pietro Fanna','Corrado Verdelli','Dario Morello'],'Milan-Ajax 4-1':['Nello Santin','Luigi Maldera','Giorgio Rognoni']}
def trova(n,sq,y):
    c=[i for i in g.ind.get(g.norma(n),[]) if 16<=y-F[i][1]<=43]
    if sq!='Italia':c=[i for i in c if g.gioca(F[i],sq,y)] or ([i for i in c if any(p[0]==sq for p in F[i][7])])
    return c[0] if c else None
NW=dict.fromkeys(['Inter','Lazio','Milan','Italia'],0);out=[];manca=[];tot={}
for r in T.split('\n'):
    sq,ti,dt,par,ri=r.split('|');y=int(dt[:4]);R=[[ [n,CORTO.get(n,n.split()[-1]),trova(n,sq,y)] for n in x.split(',')] for x in ri.split(';')]
    assert sum(map(len,R))==11,par
    dentro={p[2] for x in R for p in x if p[2] is not None};n11={g.norma(p[0]) for x in R for p in x}
    if sq=='Italia':C=[i for i,f in enumerate(F) if i not in dentro and g.norma(f[0]) not in n11 and f[8] and 'Italia' in f[8][0] and f[8][1]>=8 and 21<=y-f[1]<=35]
    else:C=[i for i,f in enumerate(F) if i not in dentro and g.norma(f[0]) not in n11 and any(p[0]==sq and p[1] and p[1]<=y+1 and (p[2] or 2026)>=y-1 for p in f[7])]
    manca+=[(p[0],par[:22]) for x in R for p in x if p[2] is None]
    for a,x in enumerate(R):
        for b,p in enumerate(x):p.append(0 if (a*5+b*3+len(out))%2 else 1+NW[sq]);NW[sq]+=(0 if (a*5+b*3+len(out))%2 else 1)
    ruoli='';out.append([sq,ti,dt,par,[[[p[1],p[2] if p[2] is not None else p[0],p[3]] for p in x] for x in R],C+EXTRA.get(par,[])]);tot[sq]=tot.get(sq,0)+len(dentro)
    if len(C)<8:print('pochi',par,len(C),[F[i][0] for i in C])
json.dump(out,open('formazioni.json','w'),ensure_ascii=False,separators=(',',':'));print(len(out),tot);print(manca)
