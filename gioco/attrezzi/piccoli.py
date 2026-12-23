"""Petits joueurs du terrain : de dos, de face et de profil, 36 pixels de haut, course en 6 images."""
import math,numpy as np
import sprite as S
from sprite import I,PAL,pt,rad
from PIL import Image
S.LW,S.LH,S.OX,S.OY,S.SS=38,50,19,46,10
S.YY,S.XX=np.mgrid[0:S.LH*S.SS,0:S.LW*S.SS];S.XX=(S.XX+.5)/S.SS-S.OX;S.YY=(S.YY+.5)/S.SS-S.OY
P2=lambda a,b=None:[(-.1,a,a),(1.05,b or a,b or a)]
def chiudi(t):
    o,g=t.riduci();r=o.copy()
    for d in((0,1),(0,-1),(1,0),(-1,0)):
        v=np.roll(g,d,(0,1));m=(g>0)&(v>g)&(v-g>1);r[m]=I['ink']
    m=r>0;bd=np.zeros_like(m)
    for d in((0,1),(0,-1),(1,0),(-1,0)):bd|=np.roll(m,d,(0,1))
    r[bd&~m]=I['ink'];return r
CAP=[dict(p=1,l=0),dict(p=2,l=0),dict(p=0,l=1),dict(p=0,l=2),dict(p=0,l=0)]
def testa(t,x,y,cap,vista,g=9):
    if vista!='lato':x=round(x)+.5
    q=CAP[cap];R=3.7;t.disco((x,y),3.4,'s',g)
    if vista=='dietro':t.disco((x,y-.9),4,'h',g);t.arto((x-2.4,y+1.4),(x+2.4,y+1.4),P2(1.8 if q['l'] else .9),'h',g)
    elif vista=='davanti':
        t.disco((x,y-1.1),4.1,'h',g);t.poli([(x-2.5,y-1),(x+2.5,y-1),(x+2.5,y+2),(x+1,y+3.5),(x-1,y+3.5),(x-2.5,y+2)],'s0',g);t.poli([(x-2.5,y+1.2),(x-1.5,y+1.2),(x-1,y+3.5),(x-2.5,y+2)],'s1',g)
        for k in(-1,1):t.poli([(x+k*.5,y-.05),(x+k*2.5,y-.05),(x+k*2.5,y+.95),(x+k*.5,y+.95)],'ink',g)
    else:
        t.disco((x-.7,y-.9),4,'h',g);t.poli([(x-.2,y-1.4),(x+3.6,y-1.4),(x+3.8,y+1),(x+3,y+3.2),(x+1.4,y+3.7),(x-.6,y+2.2)],'s0',g);t.poli([(x-.8,y+.4),(x+.6,y+.8),(x+1.6,y+3.7),(x-.6,y+2.4)],'s1',g);t.poli([(x+1.8,y-.05),(x+3.7,y-.05),(x+3.7,y+.95),(x+1.8,y+.95)],'ink',g)
    if q['p']:
        for k,z in((-1.5,1.4),(0,2.2),(1.5,1.6)):
            dx=-1.4 if vista=='lato' else k*.35;t.poli([(x+k*1.7-1.5,y-3.2),(x+k*1.7+dx,y-4.6-z),(x+k*1.7+1.5,y-3.2)],'h1',g)
    if q['l']==2:
        for k in((-1,1) if vista!='lato' else (-1,)):t.arto((x+k*2.8,y),(x+k*(3.4 if vista!='lato' else 5),y+4.4),P2(1.5,.9),'h',g-1 if vista!='dietro' else g)
def fronte(f,dietro,cap,por=0,su=0):
    t=S.Tela();a=f/12*2*math.pi+.26;az=0 if f<0 else 1;ry=abs(math.cos(a))*1.3*az;h=-19-ry;ond=math.sin(a)*.8*az
    for k in(-1,1):
        s=math.sin(a+(0 if k>0 else math.pi))*az;al=max(0,s)*10;an=(k*2.1+ond*.4,h);kn=(k*(2.3+max(0,s)*.9)+ond*.2,h+9-al*.25);fo=(k*(2.1-max(0,s)*.5),-2.2-al);lon=(s>0)==bool(dietro) and abs(s)>.1;g=2 if lon else 3
        t.arto(kn,fo,[(-.05,1.5,1.5),(.35,1.9,1.9),(1.05,1.15,1.15)],'c',g,lon,righe=('a',lambda T,v,u:T<.14));t.arto(an,kn,P2(2.1,1.6),'s',g,lon)
        t.arto((fo[0],fo[1]-.5),(fo[0]+k*.4,fo[1]+(2.4 if al<1 else 1.7)),P2(1.45,1.8),'g',g,lon)
        t.arto((an[0],an[1]-1),(an[0]+(kn[0]-an[0])*.7,an[1]+6.2),[(0,2.5,2.5),(1,2.9,2.9)],'p',4,lon,righe=('a',lambda T,v,u:T>.84))
    sp=h-12
    for k in(-1,1):
        s=math.sin(a+(math.pi if k>0 else 0))*az;S0=(k*3.9+ond,sp+1);e=(k*5.7+ond,sp+6-max(0,s)*.8);m=(k*(5.2-max(0,s)*1.8)+ond,sp+11-max(0,s)*7.2-max(0,-s)*1.6)
        if su:e=(k*5.8,sp-3);m=(k*5.4,sp-9)
        if por and not su:e=(k*6.3,sp+5);m=(k*7,sp+9.5)
        g=1 if (s>.2)==bool(dietro) and az else 6
        t.arto(S0,e,P2(1.4,1.25),'s',g);t.arto(e,m,P2(1.25,1),'s',g);t.disco(m,2.3 if por else 1.3,'g' if por else 's',g);t.arto(S0,(k*5.2+ond,sp+4.4 if not su else sp-1.4),P2(1.9,2.1),'a',g,0,righe=('b',lambda T,v,u:T>.72))
    t.arto((ond*.3,h+1),(ond,sp-.6),[(0,3.7,3.7),(.3,3.5,3.5),(.72,4.7,4.7),(.94,4.2,4.2),(1,2.4,2.4)],'a',5,0,righe=('b',lambda T,v,u:((v+30.9)%4.1<2)),soglie=(.55,-.35))
    t.arto((ond,sp),(ond,sp-2.6),P2(1.35),'s',5,1);testa(t,ond*1.2,sp-5.4,cap,'dietro' if dietro else 'davanti');return chiudi(t)
def lato(P,cap,por=0,rot=0):
    t=S.Tela();k=.285;Lc,Ls,Lb,Lr,La=10.2,10.2,12,5.6,5.2
    basso=lambda G:pt(pt((0,0),G[0],Lc),G[1],Ls)[1];h=(0,-(max(basso(P['gn']),basso(P['gf']))+2.4+P.get('aria',0)*k));b=P['b'];n=pt(h,180-b,Lb);sp=pt(h,180-b,Lb-1.4)
    def gamba(G,g,l):
        a=pt(h,G[0],Lc);f=pt(a,G[1],Ls);t.arto(a,f,[(-.05,1.4,1.4),(.3,1.4,2.1),(1.02,1,1.1)],'c',g,l,righe=('a',lambda T,v,u:T<.16));t.arto(h,a,P2(2.2,1.6),'s',g,l);q=pt(f,G[2],4);t.arto((f[0]-math.sin(rad(G[2]))*1.3,f[1]-math.cos(rad(G[2]))*1.3),q,P2(1.5,1.1),'g',g,l);t.arto(h,a,[(-.2,2.4,2.4),(.6,3,3)],'p',g+1,l,righe=('a',lambda T,v,u:T>.52))
    def braccio(A,g,l):
        e=pt(sp,A[0],Lr);m=pt(e,A[1],La);t.arto(sp,e,P2(1.4,1.3),'s',g,l);t.arto(e,m,P2(1.3,1),'s',g,l);t.disco(m,2.3 if por else 1.3,'g' if por else 's',g,l);t.arto(sp,e,[(-.2,1.8,1.8),(.7,2.1,2.1)],'a',g,l,righe=('b',lambda T,v,u:T>.5))
    braccio(P['bf'],1,1);gamba(P['gf'],2,1);t.arto(pt(h,180-b,-1.2),n,[(0,2.7,2.9),(.4,2.6,2.9),(.78,3.6,3.3),(1,1.8,1.5)],'a',5,0,righe=('b',lambda T,v,u:((v+31)%4<2)),soglie=(.5,-.3));gamba(P['gn'],6,0);braccio(P['bn'],8,0);t.arto(n,pt(n,180-b*.7,3),P2(1.3),'s',5,1);q=pt(n,180-b*.7,5);testa(t,q[0],q[1],cap,'lato');return chiudi(t)
