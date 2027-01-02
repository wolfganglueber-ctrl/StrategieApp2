# Schwarzer Troll, mit RIESE=1 der zweiköpfige Riesentroll. Stufen: 1 Kriegsbemalung, 2 Schulterplatte und schwere Kette, 3a Dornenkeule mit roten Augen, 3b Steinhaut, 4 schwarzer Stahl, 5 Krone. Aufruf siehe stil.py.
from grob import *
RIESE=os.environ.get('RIESE')=='1'; R=Rahmen((0,0,0),yaw=18); L=R.l
def leib0(P): # örtlich
    d=smin(ell(P,(0,0,23),(11.4,8.8,10.5)),ell(P,(0,-.6,34.5),(13.6,8.8,9.0)),5.); d=smin(d,ell(P,(-.5,3.5,38.5),(11.5,7.0,6.6)),4.)
    for k in(-1,1): d=smin(d,ell(P,(4.9*k,-6.6,34.6),(5.2,2.6,3.9)),1.6)   # Brustmuskeln
    for k in(-1,1): d=smin(d,kette(P,[(5.6*k,0,17),(7.8*k,-1.4,10),(7.6*k,.6,3.4)],[5.6,4.5,3.7],1.5),2.2)
    for k in(-1,1): d=smin(d,ell(P,(8.0*k,-3.2,2.3),(4.4,6.2,2.9)),1.6)
    return d
hk=[(5.2,-7.0,42.6)] if not RIESE else [(-1.6,-7.4,44.5),(11.0,-6.4,41.0)]
def leib(P):
    d=leib0(P)
    for c in hk: d=smin(d,kette(P,[(c[0]*.55,-1,37),(c[0],c[1]+2.5,c[2]-2)],[6.2,4.6],1.),2.6)
    return smax(d,-P[2],.3)
iso('leib',leib,(-15.5,-11.5,-.3),(17.5,12.5,47),'troll',1.3,R); lw=lambda P:leib(L(P))
for k in(-1,1):
    for j in(-1,0,1): p=R.w(8.0*k+j*2.3,-8.6+abs(j)*.5,1.9); q=R.w(8.0*k+j*2.7,-11.4+abs(j)*.5,.5); rohr([p,q],[1.0,.08],'zahn','kralle')
# Lendentuch mit Zacken, Gürtel
iso('tuch',lambda P:(lambda w:smax(smax(np.abs(rumpf(P,[7,13,18.5],[12.6,11.6,10.6],[10.2,9.2,8.6],0,lambda t,z:.35*np.cos(9*t)*np.clip((18-z)/8,0,1))-.25)-.4,P[2]-19,.2),8.6+4.2*np.abs(((w*9/np.pi)%2)-1)-P[2],.25))(np.arctan2(P[1],P[0])),(-15,-12.5,7),(15,12.5,19.8),'blau',1.,R)
iso('gurt',lambda P:smax(rumpf(P,[16,21],[11.0,11.4],[8.9,9.0])-.25,np.abs(P[2]-18.9)-1.5,.4),(-13,-11,16.5),(13,11,21.5),'dunkel',1.,R); iso('schnalle',lambda P:ell(P,(0,-9.3,18.9),(1.9,1.0,1.9)),(-2.6,-11,16.5),(2.6,-7.5,21.5),'stahl',.7,R)
# Arme: einer hält die Keule, einer hängt
a,b=A(4.5,-13.5,6.5),A(-19.5,-13.5,52.0); z=nrm(b-a); H=a+z*20.5; fs=2.35
E=R.w(-20.5,-2.5,24.5); S0=R.w(-13.2,0,36.5); W=faust('handR',H,z,H-E,'troll',fs); rohr([a,b+z*3],1.75,'holz','stiel')
iso('armR',lambda P:smin(kette(P,[R.w(-8,1,36.5),S0,E,W],[6.0,5.9,4.4,3.3],1.6),ell(P,(S0+E)/2+A(-.8,0,0),(4.9,4.9,5.4)),1.5),np.min([S0,E,W],0)-7.5,np.maximum(np.max([S0,E,W],0),R.w(-8,1,36.5))+7,'troll',1.1)
S1,E1,W1=R.w(13.4,0,36.5),R.w(19.2,-1.5,25.5),R.w(18.4,-5.0,15.0); iso('armL',lambda P:smin(kette(P,[R.w(8,1,36.5),S1,E1,W1],[6.0,5.9,4.3,3.3],1.6),ell(P,(S1+E1)/2+A(.8,0,0),(4.9,4.9,5.4)),1.5),np.minimum(np.min([S1,E1,W1],0),R.w(8,1,36.5))-7,np.max([S1,E1,W1],0)+7.5,'troll',1.1)
HL=Rahmen(W1,yaw=14)
def hand(P):
    d=smin(ell(P,(0,-.4,-3.2),(3.3,2.3,3.9)),cap(P,(0,0,1),(0,-.2,-2),3.1,2.9),1.)
    for i in range(4): x=-2.5+i*1.7; d=smin(d,kette(P,[(x,-1.2,-5.4),(x*1.02,-2.1,-8.2),(x*.98,-1.2,-10.2)],[1.12,1.05,.9],.3),.35)
    return smin(d,kette(P,[(-2.6,-1.4,-2.0),(-4.0,-3.0,-4.8),(-3.0,-3.6,-7.0)],[1.25,1.1,.9],.4),.5)
iso('handL',hand,(-6,-6,-12),(5,4,3.5),'troll',.8,HL)
# Keule: Steinblock mit Stahlband und Dornen
KB=Rahmen(b,achse(a,b)[0].M); n_=1.15 if zweig('a') else 1.
iso('block',lambda P:smax(smax(smax(np.abs(P[0])-9.4*n_,np.abs(P[1])-5.4,1.8),np.abs(P[2])-5.6*n_,1.8),np.abs(P[0]*.5+P[2])-9.4*n_,1.)+.35*np.exp(-((P[0]-4.5-P[2]*.35)/.35)**2)+.35*np.exp(-((P[0]+5.0-P[2]*.4)/.35)**2),(-11.5,-6.5,-7.5),(11.5,6.5,7.5),'stein',1.1,KB)
iso('blockband',lambda P:smax(smax(np.abs(P[1])-5.8,np.abs(P[2])-6.0*n_,1.6),np.abs(P[0])-2.1,.3),(-3,-7,-8),(3,7,8),'stahl',.9,KB)
for k in(-1,1):
    for zz in((-3.2,3.2) if not zweig('a') else (-4.4,0,4.4)): rohr([KB.w(9.0*n_*k,-1,zz),KB.w((13.6 if not zweig('a') else 16.5)*k,-1,zz*1.1)],[1.5,.05],'weissstahl','dorn')
# Köpfe
def kopf(n,c,yaw,s=1.):
    a_=math.radians(yaw); Q_=Rahmen(R.w(*c),np.array([[math.sin(a_),math.cos(a_),0],[-math.cos(a_),math.sin(a_),0],[0,0,1]]),s)
    def f(Q):
        d=smin(ell(Q,(-.2,0,1.2),(5.0,4.6,4.5)),ell(Q,(1.7,0,-3.0),(4.9,4.7,3.1)),1.4); d=smin(d,kette(Q,[(3.6,-3.2,2.9),(4.6,0,2.7),(3.6,3.2,2.9)],[.95,1.1,.95],.3),.7)
        for k in(-1,1): d=smax(d,-ell(Q,(5.4,1.9*k,1.5),(1.5,1.1,.75)),.4)
        for k in(-1,1): d=smin(d,smax(kette(Q,[(-.6,4.0*k,.8),(-2.4,7.2*k,2.4),(-4.4,10.0*k,4.6)],[1.7,1.35,.1],.5),-kette(Q,[(.6,5.0*k,1.0),(-1.6,7.6*k,2.6)],[.8,.3],.3),.3),.5)
        return smin(d,ell(Q,(5.9,0,-.3),(2.1,1.9,1.75)),.5)
    iso('kopf'+n,f,(-6.5,-11,-7),(8.8,11,6.8),'troll',.9,Q_)
    iso('maul'+n,lambda Q:smax(smax(f(Q)-.12,np.abs(Q[2]+2.5-.03*Q[1]**2)-.3,.05),1.6-Q[0],.1),(1.4,-5.2,-4),(7.5,5.2,-1),'iris',.45,Q_)
    for k in(-1,1):
        iso('auge%s%d'%(n,k),lambda Q,k=k:smax(f(Q)-.12,ell(Q,(4.4,1.95*k,1.55),(2,.95,.55)),.03),(2,1.95*k-1.5,.6),(7,1.95*k+1.5,2.6),'rot' if zweig('a') else 'gelb',.3,Q_)
        rohr([Q_.w(5.6-abs(0),2.5*k,-3.4),Q_.w(6.5,2.75*k,-1.4),Q_.w(6.3,2.9*k,1.0)],[1.05*s,.75*s,.05],'zahn','hauer')
        rohr(kurve([Q_.w(-.6,2.6*k,4.4),Q_.w(-2.0,5.0*k,8.0),Q_.w(-3.2,6.0*k,12.5),Q_.w(-2.6,5.4*k,17.5)],24),np.interp(np.linspace(0,1,len(kurve([(0,0,0)]*4,24))),[0,.5,1],[1.9*s,1.25*s,.06]),'horn','hornt')
        if ab(1): iso('bem%s%d'%(n,k),lambda Q,k=k:smax(f(Q)-.10,ell(Q,(2.6,3.9*k,.1),(3,.9,.5)),.03),(0,3.9*k-1.6,-1.2),(6,3.9*k+1.6,1.4),'blau',.35,Q_)
    if ab(5): krone(Rahmen(Q_.w(-.3,0,3.6),Q_.M,s),4.4,4.2)
    else: iso('schopf'+n,lambda Q:smax(smax(ell(Q,(-.6,0,1.5),(5.3,4.95,4.7)),2.6+1.1*np.abs(((np.arctan2(Q[1],Q[0]+1)*4/np.pi)%2)-1)-Q[2],.2),Q[0]-4.2,.3),(-6.5,-5.6,2),(4.8,5.6,7),'quaste',.8,Q_)
if RIESE: kopf('1',hk[0],28,1.02); kopf('2',hk[1],52,1.02)
else: kopf('1',hk[0],44,1.)
# Kette über die Brust
kettenglieder(lw,[(-9.5,40),(-3.5,32.5),(4,25.5),(12.0,19.5)],1.75 if ab(2) else 1.45,.55 if ab(2) else .42)
def fleck(n,x,zz,rx,rz,w,m,t=.10): # Farbstreifen auf der Brust
    c,s_=math.cos(w),math.sin(w); y=auf_flaeche(lw,x,zz); iso(n,lambda P:smax(smax(lw(P)-t,np.sqrt((((P[0]-x)*c+(P[2]-zz)*s_)/rx)**2+((-(P[0]-x)*s_+(P[2]-zz)*c)/rz)**2)*rz-rz,.03),P[1]-y-5,.1),(x-rx-.5,y-2,zz-rx-.5),(x+rx+.5,y+5,zz+rx+.5),m,.45)
if ab(1):
    for i in range(3): fleck('bem%d'%i,7.6-i*.5,34.5-i*2.9,3.6,.62,.42,'blau')
if ab(2) or RIESE:   # Schulterplatte mit Dornen
    c=S0+A(-.3,-.4,1.2); iso('schulter',lambda P:smax(np.abs(ell(P,c,(7.3,7.2,6.6)))-.5,c[2]+.6-P[2]+(P[0]-c[0])*.15,.3),c-8.5,c+8.5,'stahl',1.); iso('schulterrand',lambda P:smax(np.abs(ell(P,c,(7.5,7.4,6.8)))-.6,np.abs(c[2]+1.0-P[2]+(P[0]-c[0])*.15)-.7,.2),c-9,c+9,'gold' if ab(5) else 'stahl2',1.)
    for dx,l in((-4.2,5.0),(-.6,7.0),(3.0,5.6)): p=c+A(dx,-2.0,math.sqrt(max(0,1-(dx/7.3)**2-.08))*6.4); rohr([p,p+A(dx*.35,-.4,l)],[1.5,.05],'weissstahl','dorn')
if RIESE:   # Bauchplatte
    y=auf_flaeche(lw,4.5,26); BP=Rahmen((4.5,y-.5,26.5),yaw=12); q=rund([(-7.2,6.2),(0,7.4),(7.2,6.2),(6.6,-4),(0,-8.2),(-6.6,-4)],2); platte('platte',q,0,.6,'stahl',BP,.03,g=.8)
    for x,zz in((-5.6,4.8),(5.6,4.8),(-4.6,-4.2),(4.6,-4.2)): kugel(BP.w(x,-.9+.03*x*x,zz),.55,'weissstahl','niete')
if zweig('b'):   # Steinhaut: Platten aus Stein
    for i,(x,zz,r) in enumerate(((7.5,37.5,2.9),(-3.0,37.8,2.3),(8.6,27.8,2.6),(-1.0,24.0,2.2),(3.4,31.8,1.9),(-8.4,10.5,2.2),(9.4,8.5,2.3))):
        y=auf_flaeche(lw,x,zz)
        if y is not None: iso('stein%d'%i,lambda P,x=x,zz=zz,r=r,y=y:smax(lw(P)-.75,np.sqrt(((P[0]-x)*.85)**2+(P[2]-zz)**2+((P[1]-y)*.3)**2)-r+.25*np.cos(5*np.arctan2(P[2]-zz,P[0]-x)),.3),(x-r-1.2,y-2,zz-r-1),(x+r+1.2,y+5,zz+r+1),'stein',.7)
    for i,(p,r) in enumerate(((S1+A(1,-5.0,-3),2.6),(E1+A(.5,-4.0,1),2.2),(S0+A(-2,-5.2,-5),2.4))): iso('steina%d'%i,lambda P,p=p,r=r:ell(P,p,(r,1.4,r*.9)),p-r-1,p+r+1,'stein',.7)
OHNE|={'stiel'}
ausgabe()
