# Fußvolk: Beine mit Stiefeln, Umhang, Waffenrock, Kapuze.
from stil import *; from reiter import *
STAND=dict(L=(A(-2.3,.2,12.5),A(-3.2,-2.0,7.4),A(-3.9,.9,1.9),A(.62,-.78,0)),R=(A(2.4,.2,12.5),A(4.3,-1.6,7.3),A(3.9,.5,1.9),A(.86,-.51,0)))
def beine(B=STAND,hosenfarbe='hose',ruest=False):
    hosenfarbe,stf,kf=('stahl','stahl','stahl2') if ruest else (hosenfarbe,'stiefel','leder')
    for n,(h,k,a,v) in B.items():
        iso('hose'+n,lambda P,h=h,k=k,a=a:kette(P,[h,k,a],[2.3,1.65,1.3],.5),np.minimum(h,a)-A(3,5,-3),np.maximum(h,a)+A(3,3,2),hosenfarbe)
        def st(P,k=k,a=a,v=v):
            o=k+(a-k)*.14; d=smax(kette(P,[o,k+(a-k)*.45,a,a-A(0,0,.6)],[1.9,1.85,1.35,1.3],.5),P[2]-6.5,.25); z0=A(a[0],a[1],1.05)
            d=smin(d,kette(P,[z0-v*.5,z0+v*1.6+A(0,0,-.05),z0+v*2.9-A(0,0,.15)],[1.25,1.22,1.05],.6),.7); return smax(d,.0-P[2],.2)
        c=A(a[0],a[1],0)+v*1.4; iso('stiefel'+n,st,(c[0]-4.2,c[1]-4.2,-.3),(c[0]+4.2,c[1]+4.2,7),stf)
        def sohle(P,a=a,v=v): z0=A(a[0],a[1],.2); return smax(kette([P[0],P[1],0*P[2]+.2],[z0-v*.5,z0+v*1.6,z0+v*2.9],[1.38,1.36,1.2],.6),np.abs(P[2]-.12)-.3,.12)
        iso('sohle'+n,sohle,(c[0]-4.2,c[1]-4.2,-.4),(c[0]+4.2,c[1]+4.2,.7),'dunkel')
        def krempe(P,k=k,a=a): o=k+(a-k)*.12; return smax(np.sqrt((P[0]-o[0])**2+(P[1]-o[1])**2)-2.2,np.abs(P[2]-6.2)-.5,.3)
        iso('krempe'+n,krempe,(k[0]-2.8,k[1]-2.8,5.4),(k[0]+2.8,k[1]+2.8,7),kf,.8)
        if ruest: iso('krempeknie'+n,lambda P,k=k:ell(P,k+A(0,-.8,.9),(2.0,1.9,1.7)),k-A(3,4,2),k+A(3,3,4),'stahl2',.8)

def umhang(R,unten=-11.5):
    """Umhang hinter dem Körper (örtlich, Hüfte = 0)."""
    def f(P):
        d=rumpf(P,[unten,-2,7,10.5,12],[8.6,7.4,6.3,5.4,3.6],[7.4,6.4,5.2,4.2,3.0],.4,lambda t,z:np.clip((9-z)/16,0,1)*.45*np.cos(9*t)); return smax(smax(smax(d,-(d+.55),.1),.2-P[1]-np.clip(8-P[2],0,20)*.10,.2),np.maximum(unten-P[2],P[2]-11.6),.2)
    iso('umhang',f,(-10.5,-4,unten-.5),(10.5,9.5,12.2),'umhang',R=R)
def waffenrock(R,vor=0.,lang=0.):
    """Blauer Überwurf mit Goldsaum vorn auf dem Kettenhemd, unten als Lappen."""
    d0=lambda P:rumpf(P,[-3,1,3,7.5,10,11.6,12.6],[6.4,5.5,5.0,5.5,5.4,4.3,2.6],[5.0,4.2,3.8,4.3,3.9,3.1,2.4])
    for n,b,t,m in(('ueber',0,.34,'blau'),('ueberrand',.5,.20,'gold')): iso(n,lambda P,b=b,t=t:smax(smax(d0(P)-t,np.maximum(np.abs(P[0])-3.3-b,np.maximum(2.0-P[2],P[2]-7.6-b)),.1),P[1]+.5,.1),(-4.6,-6,1.5),(4.6,0,9),m,.7,R)
    fl=[(-3.5,2.4),(3.5,2.4),(4.1,-5.0-lang),(0,-6.6-lang),(-4.1,-5.0-lang)]; platte('lappenrand',[(x*1.14,z*1.09 if z<0 else z) for x,z in fl],-5.0-vor,.25,'gold',R); platte('lappen',fl,-5.25-vor,.28,'blau',R)
def kapuze(R,K,spitz=5.3):
    k=K.R.s/R.s
    def f(P):
        Q=K.R.l(P); L=R.l(P); aus=ell(Q,(-.35,0,.45),(4.75,4.55,5.15)); aus=smin(aus,kette(Q,[(-.6,0,2.6),(-1.5,0,spitz)],[3.6,1.0]),2.2)*k
        h=rumpf(L,[10,11.2,12.5,14.5],[5.6,4.9,4.1,3.9],[4.1,3.9,3.7,3.7],.2); aus=smin(aus,np.maximum(h,np.maximum(10.0-L[2],L[2]-15.2)),1.3)
        o=smin(ell(Q,(4.4,0,-.9),(4.3,3.35,3.9)),ell(Q,(4.4,0,-3.2),(4.0,3.2,3.0)),.8)*k; return smax(smax(aus,-(aus+.55),.1),-o,.38)*R.s
    c=K.R.c; iso('kapuze',f,c-A(7,7,9.5)*R.s,c+A(7,7,8)*R.s,'blau',.8); OHNE.add('kapuze')
def helm(K,haar=True,band='gold',rund_=False,busch=None):
    """Spitzhelm mit Goldreif und Nasenschutz."""
    R=K.R; f=lambda Q:smin(ell(Q,(-.15,0,.7),(4.25,4.1,4.9)),kette(Q,[(-.2,0,3.0),(-.3,0,3.6)] if rund_ else [(-.2,0,4.2),(-.3,0,6.3)],[2.2,2.2] if rund_ else [2.2,.3]),1.4)
    iso('helm',lambda Q:smax(f(Q),1.35-Q[2],.1),(-5,-5,1),(5,5,7.2),'stahl',.7,R); iso('reif',lambda Q:smax(f(Q)-.25,np.abs(Q[2]-1.75)-.5,.12),(-5.2,-5,.9),(5.2,5,2.6),band,.6,R)
    if busch: federbusch(K,busch,5.6)
    if haar: iso('haar',lambda Q:smax(smax(ell(Q,(-.5,0,.2),(4.0,3.95,4.3)),smin(Q[0]-.5,9+0*Q[2],.1),.2),-3.0-Q[2]+.25*np.cos(5*Q[1]),.3),(-5,-4.6,-3.8),(1.2,4.6,2),'haar',.7,R)
    iso('nase',lambda Q:smax(smax(K.gesicht(Q)-.45,np.maximum(np.abs(Q[1])-.42,np.maximum(-1.5-Q[2],Q[2]-1.8)),.08),2-Q[0],.05),(2,-1,-2),(6,1,2.2),'stahl',.4,R)
def stab(n,a,b,r,m='holz'): rohr([A(*a)+(A(*b)-A(*a))*t for t in np.linspace(0,1,6)],r,m,n)
def speer(a,b,r=.72,l=8.6,br=2.0):
    """Speer von a zum Schaftende b mit Blatt darüber. Rückgabe: Rahmen an der Spitze (z = Schaftrichtung)."""
    z=nrm(A(*b)-A(*a)); x=nrm(np.cross(A(0,1,0),z)); R=Rahmen(b,np.stack([x,np.cross(z,x),z],1)); stab('schaft',a,b,r)
    iso('tuelle',lambda P:smax(np.sqrt(P[0]**2+P[1]**2)-np.interp(P[2],[-2.6,1.6],[1.0,.6]),np.abs(P[2]+.5)-2.1,.1),(-1.5,-1.5,-3),(1.5,1.5,2),'stahl',.5,R)
    bl=rund([(.25,.8,1),(br*1.1,2.4),(br*1.05,4.6),(br*.42,6.8),(0,l,1),(-br*.42,6.8),(-br*1.05,4.6),(-br*1.1,2.4),(-.25,.8,1)]); platte('blatt',bl,0,.32,'stahl',R,g=.4); platte('blatt2',[p for p in bl if p[0]>=0]+[(0.02,1.0)],-.1,.33,'stahl2',R,rund=.03,g=.4); return R
def federbusch(K,m,h=5.4):
    """Feder, die vom Scheitel nach hinten weht."""
    iso('busch',lambda Q:smax(kette((Q[0],Q[1]*1.6,Q[2]),[(.3,0,h-.5),(-1.6,0,h+2.6),(-5.4,0,h+3.5),(-9.4,0,h+.4)],[.55,1.25,1.5,.1],.9)-.10*np.cos(3.2*(Q[0]+Q[2])),-9+0*Q[0],.1),(-10.5,-2,h-1.8),(1.6,2,h+6),m,.6,K.R)
def topfhelm(K,busch='blau'):
    """Geschlossener Topfhelm mit Goldkreuz, Sehschlitz und Atemlöchern."""
    R=K.R; f=lambda Q:smax(rumpf(Q,[-5.2,-2,2,4.2,5.4,6.0],[4.2,4.5,4.5,4.25,3.4,2.2],[3.9,4.15,4.15,3.9,3.1,2.0]),np.maximum(-5.2-Q[2],Q[2]-5.6),.5)
    iso('helm',f,(-5.2,-5,-5.8),(5.4,5,6.4),'stahl',.7,R); iso('kreuz',lambda Q:smax(smax(f(Q)-.26,np.abs(Q[1])-.55,.08),-Q[0],.05),(-.4,-1,-5.6),(5.6,1,6.6),'gold',.5,R)
    iso('reif',lambda Q:smax(f(Q)-.22,np.abs(Q[2]-2.35)-.42,.08),(-5.4,-5,1.6),(5.6,5,3.1),'gold',.6,R)
    for k in(-1,1):
        iso('schlitz%d'%k,lambda Q,k=k:smax(smax(f(Q)-.10,np.maximum(np.abs(Q[1]-2.3*k)-1.6,np.abs(Q[2]-.9)-.58),.05),-Q[0],.05),(0,2.2*k-2,.2),(5.6,2.2*k+2,1.8),'iris',.35,R)
        for z in(-1.2,-2.5,-3.8):
            for y in(1.3,2.4): iso('loch',lambda Q,y=y*k,z=z:smax(smax(f(Q)-.08,np.sqrt((Q[1]-y)**2+(Q[2]-z)**2)-.27,.03),-Q[0],.05),(1,y*k-.7,z-.7),(5.6,y*k+.7,z+.7),'iris',.3,R)
    if busch: federbusch(K,busch,6.0)
def eisenhut(K,busch=None):
    """Eisenhut mit breiter Krempe, darunter Haar."""
    R=K.R; iso('helm',lambda Q:smin(smax(ell(Q,(-.15,0,1.6),(4.35,4.2,4.5)),1.6-Q[2],.1),ell(Q,(0,0,1.9),(7.3,7.1,.85)),.7),(-8,-7.8,.8),(8,7.8,6.6),'stahl',.7,R)
    iso('reif',lambda Q:smax(ell(Q,(-.15,0,1.6),(4.35,4.2,4.5))-.25,np.abs(Q[2]-3.1)-.45,.1),(-5,-5,2.3),(5,5,4),'gold' if ab(5) else 'leder',.6,R)
    iso('haar',lambda Q:smax(smax(ell(Q,(-.5,0,.2),(4.0,3.95,4.3)),Q[0]-.5,.2),-3.0-Q[2]+.25*np.cos(5*Q[1]),.3),(-5,-4.6,-3.8),(1.2,4.6,2),'haar',.7,R)
    if busch: federbusch(K,busch,5.6)
def stange(a,b):
    """Rahmen am Ende b eines Stiels von a nach b (z = Stielrichtung)."""
    z=nrm(A(*b)-A(*a)); x=nrm(np.cross(A(0,1,0),z)); return Rahmen(b,np.stack([x,np.cross(z,x),z],1))
def axtkopf(AX,doppel=False,k=1.):
    """Streitaxt/Hellebarde: Blatt rechts, links Dorn oder zweites Blatt, oben Spitze."""
    AX=Rahmen(AX.c,AX.M,k); v=[(-1,)*0]
    for n,q in(('',1),('b',-1)) if doppel else (('',1),):
        m=lambda p:[(x*q,*r) for x,*r in p]
        platte('axt'+n,rund(m([(.3,-1.0,1),(3.8,-1.0),(7.3,3.0,1),(8.9,.2),(9.0,-4.8),(6.4,-8.2,1),(4.0,-5.0),(.3,-4.8,1)])),0,.42,'stahl2',AX,g=.4); platte('schneide'+n,rund(m([(7.3,3.0,1),(8.9,.2),(9.0,-4.8),(6.4,-8.2,1),(7.4,-4.6),(7.4,.2)])),-.1,.45,'weissstahl',AX,g=.4)
    if not doppel: platte('dorn',rund([(-.3,-1.4,1),(-.3,-4.4,1),(-3.6,-4.8),(-6.0,-2.0),(-6.2,2.2,1),(-3.8,-1.2)]),0,.42,'stahl',AX,g=.4)
    iso('spitze',lambda P:smax(np.sqrt(P[0]**2+P[1]**2)-np.interp(P[2],[-1,0,8.8],[1.05,1.0,.02]),np.maximum(-1-P[2],P[2]-8.7),.05),(-1.6,-1.6,-1.5),(1.6,1.6,9),'stahl',.5,AX)
    iso('zwinge',lambda P:smax(np.sqrt(P[0]**2+P[1]**2)-1.15,np.abs(P[2]+3.1)-2.5,.15),(-1.6,-1.6,-6),(1.6,1.6,0),'gold' if ab(5) else 'stahl2',.6,AX)
WAPPEN=[(-7.4,12.0,1),(-7.4,1.0),(-6.3,-5.0),(-3.8,-9.6),(0,-13.0,1),(3.8,-9.6),(6.3,-5.0),(7.4,1.0),(7.4,12.0,1)]
def schild(c,yaw=-8,s=1.,zeichen='kreuz'):
    """Großer Schild mit Kreuz oder Sparren; ab Stufe 5 Goldrand."""
    R=Rahmen(c,yaw=yaw,s=s); f0=rund(WAPPEN); platte('rand',f0,0,.55,'gold' if ab(5) else 'stahl',R,.022); platte('feld',[(x*.84,z*.89+.2) for x,z in f0],-.35,.42,'blau',R,.022)
    if zeichen=='kreuz': z=[(-1.15,8.8),(1.15,8.8),(1.15,4.2),(4.4,4.2),(4.4,1.6),(1.15,1.6),(1.15,-7.6),(-1.15,-7.6),(-1.15,1.6),(-4.4,1.6),(-4.4,4.2),(-1.15,4.2)]
    else: z=[(-5.3,-2.4),(-5.3,1.4),(0,6.8),(5.3,1.4),(5.3,-2.4),(0,2.8)]
    platte('kreuz',z,-.66,.35,'gold',R,.022)
    for x,z in((-6.75,11.3),(0,11.4),(6.75,11.3),(-6.7,1),(6.7,1),(-4.6,-6.9),(4.6,-6.9)): kugel(R.w(x,-.75+.022*x*x,z),.42*s,'stahl','niete')
def reitumhang():
    """Umhang, der hinter dem Reiter weht."""
    platte('umhang',rund([(1.5,40.5),(-4,40.5),(-10,36.0),(-16.5,32.5,1),(-15.0,28.0),(-16.2,25.0,1),(-9,26.0),(-1,29)]),3.4,.45,'umhang',WELT,-.006,g=.9)
