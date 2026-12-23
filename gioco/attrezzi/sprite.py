"""Fabrique les grands sprites : corps modelé en trois tons puis réduit à la grille, tête posée au pixel près, contour d'encre d'un pixel."""
import numpy as np, math
from PIL import Image,ImageDraw
SS=6;LW,LH=200,184;OX,OY=100,170   # cellule ; origine = sol sous le bassin
# --- palette indexée : (nom -> index). Les couleurs de tenue sont échangées dans le jeu.
NOMI=['-','ink','s0','s1','s2','h0','h1','h2','a0','a1','a2','b0','b1','b2','p0','p1','p2','c0','c1','c2','g0','g1','g2','w0','w1','r','d']
I={n:i for i,n in enumerate(NOMI)}
COL={'-':(0,0,0,0),'ink':'#0a0b14','s0':'#ffd9a0','s1':'#f0ab6a','s2':'#b8663c','h0':'#5a6488','h1':'#262b44','h2':'#11131f','a0':'#4f97ff','a1':'#0a5bd3','a2':'#063a8c','b0':'#343a52','b1':'#1a1d2b','b2':'#0d0f18','p0':'#343a52','p1':'#1a1d2b','p2':'#0d0f18','c0':'#343a52','c1':'#1a1d2b','c2':'#0d0f18','g0':'#ffe9a6','g1':'#e0b85c','g2':'#9a6f24','w0':'#ffffff','w1':'#c3cbe0','r':'#c9202f','d':'#7a3b22'}
def rgba(v):return v if isinstance(v,tuple) else tuple(int(v[i:i+2],16) for i in(1,3,5))+(255,)
PAL=np.array([rgba(COL[n]) for n in NOMI],np.uint8)
rad=math.radians
pt=lambda p,a,l:(p[0]+math.sin(rad(a))*l,p[1]+math.cos(rad(a))*l)
YY,XX=np.mgrid[0:LH*SS,0:LW*SS];XX=(XX+.5)/SS-OX;YY=(YY+.5)/SS-OY
LUCE=(.52,-.85)
class Tela:
    k=1
    def __init__(s):s.col=np.zeros((LH*SS,LW*SS),np.uint8);s.gr=np.zeros((LH*SS,LW*SS),np.uint8)
    def metti(s,m,col,g):
        s.col[m]=col[m] if isinstance(col,np.ndarray) else col;s.gr[m]=g
    def arto(s,a,b,prof,tinta,g,scuro=0,righe=None,soglie=(.30,-.28),curva=0):
        """Membre : prof = [(t, demi-largeur gauche, droite)]."""
        dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1;ux,uy=dx/l,dy/l
        t=((XX-a[0])*ux+(YY-a[1])*uy)/l;v=-(XX-a[0])*uy+(YY-a[1])*ux
        if curva:v=v-curva*np.sin(np.clip(t,0,1)*np.pi)
        T=[p[0] for p in prof];wl=np.interp(t,T,[p[1] for p in prof]);wr=np.interp(t,T,[p[2] for p in prof])
        m=(t>=T[0])&(t<=T[-1])&(v>-wl)&(v<wr);u=np.where(v<0,v/np.maximum(wl,.01),v/np.maximum(wr,.01))
        nl=-uy*LUCE[0]+ux*LUCE[1];k=u*nl
        i=I[tinta+'1'] if tinta in 'shabpcgw'[:7] else I[tinta];base=np.full(m.shape,I[tinta+'1'],np.uint8);base[k>soglie[0]]=I[tinta+'0'];base[k<soglie[1]]=I[tinta+'2']
        if righe:
            rt,f=righe;z=f(t,v,u);bb=np.full(m.shape,I[rt+'1'],np.uint8);bb[k>soglie[0]]=I[rt+'0'];bb[k<soglie[1]]=I[rt+'2'];base[z]=bb[z]
        if scuro:base=np.where(np.isin(base,[I[x+'0'] for x in 'sabpcg']),base+1,np.where(np.isin(base,[I[x+'1'] for x in 'sabpcg']),base+1,base)).astype(np.uint8)
        s.metti(m,base,g);return m
    def poli(s,P,col,g):
        im=Image.new('1',(LW*SS,LH*SS));ImageDraw.Draw(im).polygon([((x*s.k+OX)*SS,(y*s.k+OY)*SS) for x,y in P],fill=1);s.metti(np.array(im),I[col],g)
    def disco(s,p,r,tinta,g,scuro=0):
        d=np.hypot(XX-p[0],YY-p[1]);m=d<r;k=((XX-p[0])*LUCE[0]+(YY-p[1])*LUCE[1])/r;b=np.full(m.shape,I[tinta+'1'],np.uint8);b[k>.35]=I[tinta+'0'];b[k<-.3]=I[tinta+'2']
        if scuro:b=np.minimum(b+1,I[tinta+'2']).astype(np.uint8)
        s.metti(m,b,g)
    def riduci(s):
        c=s.col.reshape(LH,SS,LW,SS).transpose(0,2,1,3).reshape(LH,LW,-1);g=s.gr.reshape(LH,SS,LW,SS).transpose(0,2,1,3).reshape(LH,LW,-1);n=len(NOMI)
        C=np.zeros((LH,LW,n),np.int16)
        for i in range(n):C[...,i]=(c==i).sum(-1)
        vuoto=C[...,0];C[...,0]=0;o=C.argmax(-1).astype(np.uint8);o[vuoto>SS*SS*.52]=0
        G=np.zeros((LH,LW,12),np.int16)
        for i in range(12):G[...,i]=(g==i).sum(-1)
        G[...,0]=0;gg=G.argmax(-1);gg[o==0]=0;return o,gg
# --- profils anatomiques (t, gauche, droite) ; gauche = avant quand le membre descend
COSCIA=[(-.08,6,6),(.1,7.6,7.4),(.35,7.8,7),(.7,6,5.4),(.95,4.6,4.6),(1.06,4.3,4.2)]
STINCO=[(-.06,4.2,4.3),(.08,4.2,5),(.3,3.9,6.6),(.55,3.3,5.2),(.85,2.7,2.9),(1.02,2.8,3)]
BRACCIO=[(-.08,3.4,3.4),(.15,4.2,4),(.45,4.1,3.8),(.8,3,3),(1.05,2.8,2.8)]
AVAMB=[(-.08,2.9,2.9),(.2,3.5,3.4),(.6,2.7,2.6),(1,2,2)]
L_COS,L_STI,L_BUS,L_BR,L_AV=30,30,35,17,16
FACCE={ # 16 colonnes : s0 clair .=vide s=s1 l=s0 S=s2 k=encre w=blanc r=rouge d=brun
'calma':['....lllllll.....','...lllllllll....','..slllllllllll..','..sslllllllllll.','..ssllllllllll..','..Sskkkkkllkkkk.','..Ssslkkkklkkkk.','.SSssswkklswkl..','.SkSssswwllwwl..','.SSSsslllllllll.','..SSssllllllSs..','..SSSssllllll...','..SSSSsslkkk....','...SSSSsslll....','....SSSSslll....','.....SSSSl......'],
'urla':['....lllllll.....','...lllllllll....','..slllllllllll..','..sslllllllllll.','..ssllllllllll..','..Sskkkkkllkkkk.','..Ssslkkkklkkkk.','.SSssswkklswkl..','.SkSssswwllwwl..','.SSSsslllllllll.','..SSssllkkkkks..','..SSSssskwwwwk..','..SSSSsskrrrk...','...SSSSsskkkl...','....SSSSslll....','.....SSSSl......']}
MF={'l':'s0','s':'s1','S':'s2','k':'ink','w':'w0','r':'r','d':'d'}
import re
def path(d):
    """Polygone à partir d'un tracé SVG simple (M L C Z absolus)."""
    P=[];cur=(0,0)
    for cmd,arg in re.findall(r'([MLCZ])([^MLCZ]*)',d):
        n=[float(x) for x in re.findall(r'-?\d+\.?\d*',arg)]
        if cmd in 'ML':
            for i in range(0,len(n),2):cur=(n[i],n[i+1]);P.append(cur)
        elif cmd=='C':
            for i in range(0,len(n),6):
                a,b,e=(n[i],n[i+1]),(n[i+2],n[i+3]),(n[i+4],n[i+5])
                for k in range(1,9):
                    t=k/8;P.append(tuple((1-t)**3*cur[j]+3*(1-t)**2*t*a[j]+3*(1-t)*t*t*b[j]+t**3*e[j] for j in(0,1)))
                cur=e
    return P
# chevelures : repère de la tête, 1 unité = 1 pixel, (0,0) = centre du crâne, visage vers la droite
CAPELLI=[
 'M8 -3L6 -7L4 -3L1 -6L-1 -1L-3 -3L-4 4L-7 9L-11 4L-17 6L-13 1L-21 0L-14 -4L-23 -9L-14 -9L-19 -17L-10 -14L-10 -22L-3 -16L2 -21L4 -14L10 -14L9 -8Z',
 'M9 -4L7 -7L5 -4L2 -7L0 -3L-3 -5L-4 2L-6 7L-9 3L-11 -4L-14 -9L-10 -11L-12 -17L-6 -15L-5 -22L0 -16L4 -22L6 -15L12 -16L10 -10Z',
 'M10 -1L9 -5L6 -7L2 -5L-2 -6L-4 -1L-4 5L-7 9L-10 5L-13 -2L-13 -9L-9 -15L-2 -18L6 -17L11 -12L12 -6Z',
 'M8 -4L5 -7L2 -4L-1 -6L-3 -1L-4 5L-5 12L-9 9L-14 14L-15 7L-22 9L-17 2L-26 -1L-17 -4L-21 -11L-12 -10L-10 -17L-2 -18L6 -15L9 -9Z',
 'M8 -5L5 -7L0 -7L-4 -5L-5 0L-5 5L-8 5L-11 0L-11 -7L-8 -13L-2 -15.500L4 -14.500L8 -10Z']
CAPELLI+=[
 # 5 rasé : une fine calotte
 'M7 -5L4 -7L-1 -7L-5 -4L-6 1L-6 4L-8 3L-9.500 -2L-9 -8L-5 -12L1 -13.200L6 -11.500L8.500 -8Z',
 # 6 boucles
 'M9 -5L6 -7L2 -6L-2 -7L-4 -3L-5 2L-6 6L-9 6L-10 3L-12.500 2L-12 -2L-14 -5L-12 -8L-13 -12L-9.500 -13L-9 -17L-5 -16.500L-2 -19L1 -17L5 -18.500L7 -15.500L11 -15L10.500 -11.500L12.500 -9L10 -7.500Z',
 # 7 houppe
 'M8 -5L6 -8L1 -7L-4 -6L-5 0L-5 5L-8 5L-10.500 0L-11 -7L-8.500 -13L-3 -16L2 -17L6 -20L12 -19.500L10.500 -16.500L13 -14L9.500 -11Z',
 # 8 chauve
 '',
 # 9 court, un peu ébouriffé
 'M9 -5L6 -8L3 -6.500L0 -8L-3 -6L-5 -1L-5 5L-8 6L-10.500 2L-11.500 -5L-10 -11L-8 -12.500L-7.500 -16L-3.500 -15.500L-1 -18L2 -16L6 -17.500L7.500 -14.500L11 -13L9.500 -9Z']
def fai(P,capelli=0,urla=False,guanti=False,ruota=0,gira=0,scala=1):
    global XX,YY
    YY,XX=np.mgrid[0:LH*SS,0:LW*SS];XX=((XX+.5)/SS-OX)/scala;YY=((YY+.5)/SS-OY)/scala
    t=Tela();t.k=scala;rot=lambda a:a
    basso=lambda G:max(pt(pt((0,0),G[0],L_COS),G[1],L_STI)[1]+4,pt(pt(pt((0,0),G[0],L_COS),G[1],L_STI),G[2],11)[1]+3)
    h=(0,-(max(basso(P['gn']),basso(P['gf']),P.get('min',0))+P.get('aria',0)));b=P['b'];n=pt(h,180-b,L_BUS);sp=pt(h,180-b,L_BUS-4.5);dx,dy=math.cos(rad(b)),math.sin(rad(b));off=lambda p,k:(p[0]+dx*k,p[1]+dy*k)
    def gamba(an,G,g,lon):
        k=pt(an,G[0],L_COS);f=pt(k,G[1],L_STI);tt=pt(f,G[2],12);t.arto(an,k,COSCIA,'s',g,lon);t.arto(k,f,STINCO,'c',g,lon,righe=('a',lambda T,v,u:(T>.10)&(T<.2)));t.arto(an,k,[(.86,4.700,4.700),(1.05,4.4,4.4)],'s',g,lon)
        a=(f[0]-math.sin(rad(G[2]))*4,f[1]-math.cos(rad(G[2]))*4);t.arto(a,tt,[(0,2.6,2.6),(.12,3.6,3.2),(.4,4.3,3.2),(.7,2.6,3.2),(.93,1.6,3.2),(1,.8,2.4)],'g',g,lon,soglie=(.2,-.55));t.arto(a,tt,[(0,-2,3.4),(1,-2,3.4)],'w',g,0) if 0 else None
        su=lambda x,y:(a[0]+(tt[0]-a[0])*x+(-(tt[1]-a[1])/16)*y,a[1]+(tt[1]-a[1])*x+((tt[0]-a[0])/16)*y)
        t.poli([su(-.02,1.9),su(1,1.9),su(.98,3.4),su(-.02,3.6)],'w1' if lon else 'w0',g)
        return k,f
    def corto(an,G,g,lon):
        k=pt(an,G[0],L_COS);t.arto(an,k,[(-.16,7.5,7.5),(0,9,8.8),(.25,10.2,9.8),(.5,10.8,10.6),(.585,10.6,11)],'p',g,lon,righe=('a',lambda T,v,u:(T>.52)|((v>-2)&(v<0)&(T>.1)&False)),soglie=(.42,-.12))
    def braccio(sp,A,g,lon):
        e=pt(sp,A[0],L_BR);m=pt(e,A[1],L_AV);t.arto(sp,e,BRACCIO,'s',g,lon);t.arto(e,m,AVAMB,'s',g,lon)
        if guanti:
            u=pt(m,A[1],7);t.arto(m,u,[(-.45,3.6,3.6),(0,4.2,4.2),(.6,5.4,5),(1.15,4.8,4.4),(1.3,3,3)],'w' if 0 else 'g',g,0);t.disco(pt(m,A[1],5),4.6,'g',g)
        else:t.disco(pt(m,A[1],2.6),3.5,'s',g,lon)
        t.arto(sp,e,[(-.22,4.4,4.4),(0,6,5.6),(.35,6.6,6.2),(.74,6.6,6.8)],'a',g,lon,righe=('b',lambda T,v,u:T>.62),soglie=(.36,-.2));return m
    an,af=off(sp,-4.5),off(sp,5.5);gn,gf=off(h,-2.2),off(h,2.8)
    braccio(af,P['bf'],1,1);gamba(gf,P['gf'],2,1);corto(gf,P['gf'],3,1);corto(gn,P['gn'],4,0)
    # buste : maillot ample, taille marquée, rayures qui suivent le corps
    colmo=pt(h,180-b,-3);RIG=lambda T,v,u:((v+40)%8.4<4.2)
    t.arto(colmo,pt(h,180-b,L_BUS),[(0,8.6,9),(.1,8.8,9.4),(.35,8.4,9.2),(.62,10.8,10.6),(.8,12,11),(.93,10,8),(1.0,5.5,4)],'a',5,0,righe=('b',RIG),soglie=(.44,-.22))
    # cou
    hh=pt(n,180-(b*.55+P['t']*.5),7);t.arto(n,hh,[(-.35,3.6,3.6),(1.1,3.4,3.4)],'s',5,1)
    gamba(gn,P['gn'],6,0);corto(gn,P['gn'],7,0)
    from scipy.ndimage import label
    def netto(t):
        o,g=t.riduci();r=o.copy()
        for d in((0,1),(0,-1),(1,0),(-1,0)):
            v=np.roll(g,d,(0,1));m=(g>0)&(v>g)&~((g==3)&(v==4))&~((g==6)&(v==7))&~((g==2)&(v==3));r[m]=I['ink']
        m=r>0;bd=np.zeros_like(m)
        for d in((0,1),(0,-1),(1,0),(-1,0)):bd|=np.roll(m,d,(0,1))
        r[bd&~m]=I['ink'];L,k=label(r>0,np.ones((3,3)))
        if k>1:
            z=np.bincount(L.ravel());z[0]=0;r[L!=z.argmax()]=0
        return r
    corpo=netto(t);t=Tela();t.k=scala;mn=braccio(an,P['bn'],9,0);braccio_=netto(t)
    inc=b+P['t']+gira;q=pt(n,180-(b*.6+P['t']*.4),14.5/scala if scala<1 else 14.5)
    return dict(corpo=corpo,braccio=braccio_,testa=(round(q[0]*scala),round(q[1]*scala)),inc=inc,mano=(round(mn[0]*scala),round(mn[1]*scala)),busto=(round((colmo[0]+n[0])/2*scala),round((colmo[1]+n[1])/2*scala)-1,round(b)))
def testa(capelli,urla,ang,barba=0):
    """La tête seule, tournée proprement (agrandie, tournée, puis réduite par majorité)."""
    tw=56;c=tw//2;fa=np.zeros((tw,tw),np.uint8);F=FACCE['urla' if urla else 'calma']
    for y,r in enumerate(F):
        for x,ch in enumerate(r):
            if ch!='.':fa[y+c-7,x+c-8]=I[MF[ch]]
    if barba:
        for y in range(9,16):
            for x in range(16):
                v=fa[y+c-7,x+c-8]
                if v in(I['s0'],I['s1'],I['s2']) and x>=(3 if y<12 else 4) and (y>=12 or x<=6 or (y>=11 and False)):fa[y+c-7,x+c-8]=I['h1'] if (x+y)%3 else I['h2']
    sh=Image.new('L',(tw*8,tw*8));len(CAPELLI[capelli])>9 and ImageDraw.Draw(sh).polygon([((x+c)*8,(y+c)*8) for x,y in path(CAPELLI[capelli])],fill=255);H=np.array(sh).reshape(tw,8,tw,8).mean((1,3))>120
    Y,X=np.mgrid[0:tw,0:tw];X=X-c;Y=Y-c;ton=np.full((tw,tw),I['h1'],np.uint8);ton[(Y>-2)|(X<-13)]=I['h2'];arco=np.hypot(X+1,(Y+4)*1.15);ton[(arco>8.6)&(arco<11)&(Y<-5)&(X>-10)&((X+Y*2)%5!=0)]=I['h0'];fa[H]=ton[H]
    if ang%90==0:fa=np.rot90(fa,-(ang//90))
    else:
        g=np.array(Image.fromarray(fa).resize((tw*6,tw*6),0).rotate(-ang,0));g=g.reshape(tw,6,tw,6).transpose(0,2,1,3).reshape(tw,tw,36);C=np.stack([(g==i).sum(-1) for i in range(len(NOMI))],-1);v=C[...,0].copy();C[...,0]=0;fa=C.argmax(-1).astype(np.uint8);fa[v>19]=0
    m=fa>0;bd=np.zeros_like(m)
    for d in((0,1),(0,-1),(1,0),(-1,0)):bd|=np.roll(m,d,(0,1))
    fa=fa.copy();fa[bd&~m]=I['ink'];return fa,c

# ================= de face : le gardien dans sa cage =================
FRONTE={'calma':['....llllllll....','..llllllllllll..','.sllllllllllllS.','.sllllllllllllS.','.sllllllllllllS.','.skkkkkllkkkkkS.','SslkkkkllkkkklSS','SslwkkwllwkkwlSS','SslwwwwllwwwwlSS','.sslllllllllsS..','.ssllllssllllS..','..sslllllllsSS..','..ssslkkkklsS...','...sssllllsS....','....sssssSS.....','.....sSSSS......'],
'urla':['....llllllll....','..llllllllllll..','.sllllllllllllS.','.sllllllllllllS.','.sllllllllllllS.','.skkkkkllkkkkkS.','SslkkkkllkkkklSS','SslwkkwllwkkwlSS','SslwwwwllwwwwlSS','.sslllllllllsS..','.sslllkkkklllS..','..sslkwwwwklSS..','..ssskrrrrksS...','...ssslkklsS....','....sssssSS.....','.....sSSSS......']}
CIUFFI=[ # chevelures de face, mêmes numéros
 'M-8 0L-8 -5L-5 -3L-3 -7L0 -4L3 -7L5 -3L8 -5L8 0L11 4L12 -3L16 -6L11 -8L14 -14L8 -13L7 -20L2 -15L-3 -21L-5 -14L-12 -17L-10 -10L-16 -9L-11 -4L-12 4Z',
 'M-8 0L-7 -6L-4 -4L-2 -7L1 -4L4 -7L7 -5L8 0L10 -2L11 -8L14 -12L9 -13L9 -19L4 -15L0 -21L-4 -15L-10 -18L-9 -12L-14 -10L-10 -6L-10 -1Z',
 'M-8 3L-8 -3L-4 -6L3 -5L8 -2L8 4L11 2L12 -6L9 -14L2 -17L-6 -16L-11 -10L-12 -3L-10 4Z',
 'M-8 2L-7 -5L-1 -7L0 -8L1 -7L7 -5L8 2L9 11L13 12L13 0L12 -8L8 -15L0 -17L-8 -15L-12 -8L-13 0L-13 12L-9 11Z',
 'M-8 0L-7 -5L0 -7L7 -5L8 0L10 -1L10 -8L7 -13L0 -15.500L-7 -13L-10 -8L-10 -1Z',
 'M-8 -2L-7 -6L0 -8L7 -6L8 -2L9 -3L9 -8L6 -12L0 -13.200L-6 -12L-9 -8L-9 -3Z',
 'M-8 0L-7 -5L-3 -7L1 -6L5 -7L8 -4L8 1L11 0L13 -4L11 -7L13 -11L9 -13L9 -17L4 -16L1 -19L-3 -16.500L-7 -18L-9 -14L-13 -13L-11 -8L-13 -4L-11 0Z',
 'M-8 0L-7 -6L0 -7L7 -7L8 0L10 -1L10 -8L8 -13L9 -18L3 -17L-2 -19L-6 -16L-8 -12L-10 -8L-10 -1Z','',
 'M-8 0L-7 -6L-3 -6L0 -8L3 -6L7 -6L8 0L10 -1L11 -7L9 -11L9 -15L5 -14.500L2 -17.500L-2 -15.500L-6 -17L-8 -13L-10 -10L-10 -1Z']
def testa_f(capelli,urla,ang,barba=0):
    tw=56;c=tw//2;fa=np.zeros((tw,tw),np.uint8);F=FRONTE['urla' if urla else 'calma']
    for y,r in enumerate(F):
        for x,ch in enumerate(r):
            if ch!='.':fa[y+c-9,x+c-8]=I[MF[ch]]
    if barba:
        for y in range(9,16):
            for x in range(16):
                v=fa[y+c-9,x+c-8]
                if v in(I['s0'],I['s1'],I['s2']) and (y>=12 or x<3 or x>11):fa[y+c-9,x+c-8]=I['h1'] if (x+y)%3 else I['h2']
    if len(CIUFFI[capelli])>9:
        sh=Image.new('L',(tw*8,tw*8));ImageDraw.Draw(sh).polygon([((x+c)*8,(y+c)*8) for x,y in path(CIUFFI[capelli])],fill=255);H=np.array(sh).reshape(tw,8,tw,8).mean((1,3))>120
        Y,X=np.mgrid[0:tw,0:tw];X=X-c;Y=Y-c;ton=np.full((tw,tw),I['h1'],np.uint8);ton[(Y>-3)|(X<-8)]=I['h2'];arco=np.hypot(X-1,(Y+3)*1.1);ton[(arco>8.6)&(arco<10.8)&(Y<-6)&((X+Y*2)%5!=0)]=I['h0'];fa[H]=ton[H]
    if ang:
        g=np.array(Image.fromarray(fa).resize((tw*6,tw*6),0).rotate(-ang,0));g=g.reshape(tw,6,tw,6).transpose(0,2,1,3).reshape(tw,tw,36);C=np.stack([(g==i).sum(-1) for i in range(len(NOMI))],-1);v=C[...,0].copy();C[...,0]=0;fa=C.argmax(-1).astype(np.uint8);fa[v>19]=0
    m=fa>0;bd=np.zeros_like(m)
    for d in((0,1),(0,-1),(1,0),(-1,0)):bd|=np.roll(m,d,(0,1))
    fa=fa.copy();fa[bd&~m]=I['ink'];return fa,c
def fronte(P,scala=1):
    """Gardien de face. b = inclinaison (positif = vers la droite de l'image), s/d = côté gauche/droit : jambes et bras [angle, angle], accorciate = raccourcis."""
    global XX,YY
    YY,XX=np.mgrid[0:LH*SS,0:LW*SS];XX=((XX+.5)/SS-OX)/scala;YY=((YY+.5)/SS-OY)/scala
    b=P['b'];ka,ki=P.get('ka',1),P.get('ki',1);dx,dy=math.cos(rad(b)),math.sin(rad(b));off=lambda p,k:(p[0]+dx*k,p[1]+dy*k)
    def giu(q,G):
        k=pt(q,G[0],L_COS*ka);return k,pt(k,G[1],L_STI*ki)
    basso=max(giu((0,0),P['gs'])[1][1],giu((0,0),P['gd'])[1][1])+6;h=(0,-(basso+P.get('aria',0)))
    n=pt(h,180-b,L_BUS-1);sp=pt(h,180-b,L_BUS-6)
    def strato(f):
        t=Tela();t.k=scala;f(t);o,g=t.riduci();r=o.copy()
        for d in((0,1),(0,-1),(1,0),(-1,0)):
            v=np.roll(g,d,(0,1));m=(g>0)&(v>g);r[m]=I['ink']
        m=r>0;bd=np.zeros_like(m)
        for d in((0,1),(0,-1),(1,0),(-1,0)):bd|=np.roll(m,d,(0,1))
        r[bd&~m]=I['ink'];return r
    def corpo(t):
        for lato,G,g in((-1,P['gs'],2),(1,P['gd'],2)):
            a=off(h,lato*5);k,f=giu(a,G);t.arto(a,k,[(-.05,6.6,6.6),(.3,7,7),(.95,4.8,4.8),(1.05,4.6,4.6)],'s',g);t.arto(k,f,[(-.06,4.6,4.6),(.3,5.4,5.4),(.6,4.6,4.6),(1.02,3,3)],'c',g,righe=('a',lambda T,v,u:(T>.1)&(T<.2)))
            q=(f[0]+lato*2.4,f[1]+4.6);t.arto((f[0]-lato*.6,f[1]-2),q,[(-.1,3.4,3.4),(.5,4.4,4.4),(1,4.4,4.4),(1.16,3,3)],'g',g,soglie=(.2,-.55))
            t.arto(a,k,[(-.12,7,7),(.2,8.6,8.6),(.62,9.6,9.6)],'p',3,righe=('a',lambda T,v,u:T>.55),soglie=(.42,-.12))
        t.arto(pt(h,180-b,-4),pt(h,180-b,L_BUS-1),[(0,9.8,9.8),(.12,10,10),(.4,9.4,9.4),(.68,12.2,12.2),(.86,13,13),(.95,11,11),(1,6,6)],'a',4,righe=('b',lambda T,v,u:np.zeros(v.shape,bool)),soglie=(.44,-.3))
        t.arto(n,pt(n,180-b,6),[(-.4,4.2,4.2),(1.1,3.8,3.8)],'s',4,1)
    def braccia(t):
        for lato,A in((-1,P['bs']),(1,P['bd'])):
            a=off(sp,lato*11.5);e=pt(a,A[0],L_BR);m=pt(e,A[1],L_AV);t.arto(a,e,BRACCIO,'s',6);t.arto(e,m,AVAMB,'s',6);t.arto(a,m if 0 else e,[(-.24,4.6,4.6),(0,6.2,6.2),(.5,5.8,5.8),(1.02,4.6,4.6)],'a',6,soglie=(.36,-.2));t.arto(e,m,[(-.1,4.4,4.4),(.45,4,4)],'a',6)
            u=pt(m,A[1],9);t.arto(m,u,[(-.35,3.6,3.6),(0,4.6,4.6),(.5,6.6,6.2),(1,6,5.6),(1.2,4.4,4)],'g',7)
            for i in(-1,1):t.arto(pt(m,A[1]+i*18,9),pt(m,A[1]+i*20,12.5),[(0,1.8,1.8),(1,1.5,1.5)],'g',7)
    q=pt(n,180-b*.92,10.5/scala if scala<1 else 10.5);return dict(corpo=strato(corpo),braccio=strato(braccia),testa=(round(q[0]*scala),round(q[1]*scala)),inc=b*.92,mano=(round(pt(sp,180-b,40)[0]*scala),round(pt(sp,180-b,40)[1]*scala)),busto=(0,0,90))
