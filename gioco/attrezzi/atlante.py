"""Planche complète : grands sprites (5 têtes), gardiens, petits joueurs. Image à palette + repères."""
import sys,json,base64,io,numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
import math
C1=dict(b=20,t=-6,bn=[-62,20],bf=[52,128],gn=[62,-2,84],gf=[-30,-92,8],aria=3);C2=dict(b=23,t=-8,bn=[-8,74],bf=[2,84],gn=[10,-28,60],gf=[26,-74,20],aria=0)
C3=dict(b=20,t=-6,bn=[52,128],bf=[-62,20],gn=[-30,-92,8],gf=[62,-2,84],aria=3);C4=dict(b=23,t=-8,bn=[2,84],bf=[-8,74],gn=[26,-74,20],gf=[10,-28,60],aria=0)
def tra(a,b,t):
    m=lambda x,y:[p+(q-p)*t for p,q in zip(x,y)] if isinstance(x,list) else x+(y-x)*t
    return {k:m(a.get(k,1 if k in('ka','ki') else 0),b.get(k,1 if k in('ka','ki') else 0)) for k in set(a)|set(b)}
POSE=dict(fermo=dict(b=4,t=0,bn=[-18,20],bf=[16,40],gn=[6,-2,90],gf=[-12,-16,80]),carica=dict(b=-6,t=6,bn=[-96,-70],bf=[86,104],gn=[-74,-142,-60],gf=[14,-4,82]),colpo=dict(b=-20,t=16,bn=[74,96],bf=[-84,-66],gn=[62,58,128],gf=[-6,-14,76]),segue=dict(b=-26,t=22,bn=[100,112],bf=[-92,-70],gn=[100,94,170],gf=[-12,-18,60]),passa=dict(b=8,t=-2,bn=[-58,-20],bf=[48,86],gn=[40,30,112],gf=[-14,-24,72]),finta=dict(b=34,t=-16,bn=[-72,-34],bf=[74,110],gn=[54,4,86],gf=[-52,-66,38]),scivola=dict(b=-52,t=30,bn=[-88,-60],bf=[-30,10],gn=[84,82,172],gf=[74,20,90]),subisce=dict(b=-24,t=14,bn=[100,140],bf=[-104,-140],gn=[52,8,100],gf=[-26,-60,40]),attesa=dict(b=26,t=-14,bn=[40,88],bf=[56,104],gn=[40,-30,86],gf=[-22,-34,80]),salto=dict(b=8,t=14,bn=[-110,-150],bf=[120,160],gn=[-26,-96,0],gf=[24,-46,40],aria=26),esulta=dict(b=-8,t=12,bn=[-168,-150],bf=[160,150],gn=[16,-20,60],gf=[-20,-60,30],aria=12),stop=dict(b=-4,t=4,bn=[-60,-30],bf=[56,84],gn=[54,24,104],gf=[-6,-12,80]),pronto=dict(b=44,t=-30,bn=[-30,10],bf=[30,64],gn=[70,-28,84],gf=[-44,-78,20]),carica2=dict(b=30,t=-16,bn=[-84,-40],bf=[70,128],gn=[66,8,88],gf=[-46,-80,10],aria=3),tuffo=dict(b=98,t=-34,bn=[164,170],bf=[150,158],gn=[-82,-98,-30],gf=[-60,-104,-20],aria=30),presa=dict(b=82,t=-20,bn=[120,150],bf=[112,146],gn=[-70,-112,-20],gf=[-40,-96,-10],aria=20))
# --- la foulée : hanche, flexion du genou et pied sur un cycle, interpolés en douceur
def ciclo(K,f):
    n=len(K);x=(f%1)*n;i=int(x);t=x-i;p=[K[(i+k)%n] for k in(-1,0,1,2)];return .5*((2*p[1])+(-p[0]+p[2])*t+(2*p[0]-5*p[1]+4*p[2]-p[3])*t*t+(-p[0]+3*p[1]-3*p[2]+p[3])*t**3)
ANCA=[44,27,6,-17,-33,-22,14,46];GIN=[20,36,30,16,34,92,112,66];PIE=[98,90,84,66,22,-14,22,78];OMERO=[-58,-38,-6,24,48,34,6,-34]
def corri(f):
    g=lambda f:[ciclo(ANCA,f),ciclo(ANCA,f)-ciclo(GIN,f),ciclo(ANCA,f)-ciclo(GIN,f)+ciclo(PIE,f)*.55+42];o=lambda f:[ciclo(OMERO,f),ciclo(OMERO,f)+84]
    return dict(b=19+2*math.sin(f*4*math.pi),t=-7,gn=g(f),gf=g(f+.5),bn=o(f),bf=o(f+.5),aria=max(0,5.5*math.cos(f*4*math.pi+.5)))
RUN=16
for i in range(RUN):POSE[f'corsa{i}']=corri(i/RUN)
POSE['carica']['bn']=[-96,-70]
# --- passages d'une pose à l'autre, 7 images chacun
PASSI=7;POR=[]
TRA=[('fermo','carica'),('carica','passa'),('corsa0','carica'),('carica','colpo'),('colpo','segue'),('stop','carica'),('corsa4','stop'),('stop','corsa0'),('corsa0','finta'),('finta','stop'),('finta','salto'),('salto','corsa0'),('corsa4','scivola'),('scivola','stop'),('corsa0','subisce')]
TRG=[('attesa','tuffo'),('tuffo','presa'),('attesa','salto'),('attesa','stop')]
# --- le gardien, vu de face
FR=dict(guardia=dict(b=0,gs=[-26,-4],gd=[26,4],bs=[-42,-16],bd=[42,16],ka=.8,ki=.94),
 spinta=dict(b=30,gs=[-46,-40],gd=[34,-14],bs=[128,150],bd=[96,128],ka=.92,ki=1),
 volo=dict(b=76,gs=[-70,-84],gd=[-52,-104],bs=[150,128],bd=[108,104],aria=30),
 steso=dict(b=88,gs=[-86,-94],gd=[-70,-112],bs=[124,112],bd=[96,92],aria=16),
 alza=dict(b=0,gs=[-16,6],gd=[16,-6],bs=[-164,-176],bd=[164,176],aria=22,ka=.94),
 tiene=dict(b=0,gs=[-18,-2],gd=[18,2],bs=[-26,66],bd=[26,-66],ka=.92))
for k in range(12):
    f=k/12*2*math.pi;z=math.sin(f);FR[f'passo{k}']=dict(b=2*z,gs=[-26-9*z,-4+7*z],gd=[26-9*z,4+7*z],bs=[-42-5*z,-16-6*z],bd=[42-5*z,16-6*z],ka=.8+.05*abs(math.cos(f)),ki=.94)
TRF=[('guardia','spinta'),('spinta','volo'),('volo','steso'),('guardia','alza'),('guardia','tiene')]
def posaf(n):
    if '>' in n:
        a,r=n.split('>');b,k=r.split('.');return tra(FR[a],FR[b],int(k)/(PASSI+1))
    if '~' in n:
        a,k=n.split('~');z=math.sin(int(k)/6*math.pi);Q=dict(FR[a]);Q['ka']=Q.get('ka',1)-.035*z;Q['bs']=[Q['bs'][0]-4*z,Q['bs'][1]-7*z];Q['bd']=[Q['bd'][0]+4*z,Q['bd'][1]+7*z];return Q
    return FR[n]
RESPIRO=['pronto','carica2','attesa','finta','stop','corsa4','fermo']
def respira(P,k):
    z=math.sin(k/6*math.pi);Q=dict(P);Q['b']=P['b']+2.2*z;Q['bn']=[P['bn'][0]+3*z,P['bn'][1]+6*z];Q['bf']=[P['bf'][0]-3*z,P['bf'][1]-5*z];Q['gn']=[P['gn'][0]+1.6*z,P['gn'][1]-1.6*z,P['gn'][2]];Q['gf']=[P['gf'][0]-1.2*z,P['gf'][1]-1.2*z,P['gf'][2]];return Q
def posa(n):
    if '>' in n:
        a,r=n.split('>');b,k=r.split('.');return tra(POSE[a],POSE[b],int(k)/(PASSI+1))
    if '~' in n:
        a,k=n.split('~');return respira(POSE[a],int(k))
    return POSE[n]
def ritaglia(r,ox,oy):
    if not (r>0).any():return np.zeros((1,1),np.uint8),0,0
    y,x=np.where(r>0);a,b,c,d=x.min(),y.min(),x.max()+1,y.max()+1;return r[b:d,a:c],int(ox-a),int(oy-b)
def grande(a):
    k,n,sc=a;import sprite as S
    r=S.fai(posa(n),0,0,0) if k=='a' else S.fronte(posaf(n),sc);u=[ritaglia(r[l],S.OX,S.OY) for l in('corpo','braccio')];return f'{k}.{n}',u,[*r['testa'],round(r['inc']),*r['busto'],*r['mano']]
STILI=range(10)
def capo(a):
    v,c,u,b,g=a;import sprite as S
    fa,o=(S.testa if v=='h' else S.testa_f)(c,u,g,b);return f'{v}.{c}.{int(u)}.{b}.{g}',[ritaglia(fa,o,o)],[]
def piccolo(a):
    v,f,cap=a;import piccoli as Q;S=Q.S
    if v in 'df':r=Q.fronte(f,v=='d',cap)
    elif v in 'DF':r=Q.fronte(-1,v=='D',cap,1,f)
    elif v=='l':r=Q.lato(corri(f/12),cap)
    else:r=Q.lato(POSE['scivola'],cap)
    return f'{v}.{f}.{cap}',[ritaglia(r,S.OX,S.OY)],[]
if __name__=='__main__':
    N=[n for n in POSE if n not in('tuffo','presa')]+[f'{x}>{y}.{k}' for x,y in TRA for k in range(1,PASSI+1)]+[f'{x}~{k}' for x in RESPIRO for k in range(1,7) if k!=6]
    NG=list(FR)+[f'{x}>{y}.{k}' for x,y in TRF for k in range(1,PASSI+1)]+[f'guardia~{k}' for k in range(1,6)]
    G=[('a',n,1) for n in N]+[('g',n,1) for n in NG]+[('p',n,.86) for n in NG];T=[('h',c,u,b,g) for c in STILI for u in(False,True) for b in(0,1) for g in range(-60,61,15)]+[('k',c,u,b,g) for c in STILI for u in(False,True) for b in(0,1) for g in(0,15,30,45,60,75,90)]
    P=[(v,f,c) for v in 'df' for f in range(-1,12) for c in range(5)]+[(v,f,c) for v in 'DF' for f in(0,1) for c in range(5)]+[('l',f,c) for f in range(12) for c in range(5)]+[('x',0,c) for c in range(5)]
    with ProcessPoolExecutor(2) as e:R=list(e.map(grande,G,chunksize=8))
    with ProcessPoolExecutor(2) as e:R+=list(e.map(capo,T,chunksize=8))
    with ProcessPoolExecutor(2) as e:R+=list(e.map(piccolo,P,chunksize=8))
    from sprite import PAL,NOMI
    W=1024;L=sorted(((n,i,u) for n,U,_ in R for i,u in enumerate(U)),key=lambda r:-r[2][0].shape[0]);x=y=h=0;pos={}
    for n,i,(m,ox,oy) in L:
        H,w=m.shape
        if x+w>W:x=0;y+=h+1;h=0
        pos[n,i]=(x,y);x+=w+1;h=max(h,H)
    A=np.zeros((y+h,W),np.uint8);J={}
    for n,U,extra in R:
        v=[]
        for i,(m,ox,oy) in enumerate(U):
            X,Y=pos[n,i];A[Y:Y+m.shape[0],X:X+m.shape[1]]=m;v+=[X,Y,m.shape[1],m.shape[0],ox,oy]
        J[n]=v+[int(q) for q in extra]
    im=Image.fromarray(A,'P');im.putpalette(sum(([i*9,64,128] for i in range(len(NOMI))),[]));o=io.BytesIO();im.save(o,'PNG',optimize=True,transparency=0);im.save('atlante.png',transparency=0);print(A.shape,len(R),len(o.getvalue())//1024,'Ko')
    open('sprites.js','w').write("'use strict';\n/** Planche de sprites. Grand personnage : corps, bras proche [x, y, l, h, ox, oy] x2, puis tête (x, y, inclinaison), buste (x, y, angle), main (x, y). */\nconst SPRITES={passi:"+str(PASSI)+",corsa:"+str(RUN)+",img:'data:image/png;base64,"+base64.b64encode(o.getvalue()).decode()+"',nomi:"+json.dumps(NOMI)+",pal:"+json.dumps([[int(v) for v in c[:3]] for c in PAL])+",f:"+json.dumps(J,separators=(',',':'))+"};\n")
