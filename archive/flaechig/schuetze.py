# Bogenschütze (Königreich) im flächigen Stil. Aufruf siehe stil.py.
from stil import *
from mensch import *
schmal(); stehend()
# ---------- Haltung ----------
SR,ER,WR=A(-4.6,-.6,22.9),A(-10.9,-3.4,28.3),A(-2.6,-5.9,27.6)   # Zugarm (Bild links)
SL,EL,WL=A(4.6,.2,24.0),A(10.4,-2.2,24.9),A(14.6,-4.4,26.0)     # Bogenarm
BX,BY,AZ=17.0,-4.6,27.5; NOCK=A(1.6,-5.7,AZ)
HC=A(-.9,-.9,32.0); KO=Kopf(HC,38,1.,(0,.3,24.5)); kopf=KO.R.l
pl=ab(4); AM,BM,HM=('kette','stahl','stahl2') if pl else ('blau','leder','haut'); BL=1.25 if zweig('a') else 1.   # Rüstung ab Stufe 4, Langbogen
# ---------- Kleidung ----------
rock_f=lambda t,z:np.clip((16.2-z)/6,0,1)*(.30*np.cos(6*t+.9))
def rock(P):
    d=rumpf(P,[9,16,18],[7.1,5.5,5.3],[5.3,4.1,4.0],0,rock_f); return smax(smax(d,-(d+.45),.15),np.maximum(10.6-P[2]+.12*np.cos(3*P[0]*.5),P[2]-17),.25)
iso('rock',rock,(-8.5,-7,9.8),(8.5,7,17.5),'kette' if pl else 'blau')
def wams(P):
    d=rumpf(P,[15,17.5,21.5,24.2,25.8,26.8],[5.55,5.2,5.5,5.5,4.5,3.0],[4.15,3.9,4.35,4.0,3.3,2.6],0,None)
    return smax(smax(d,14.9-P[2],.3),P[2]-26.1,.5)
def ausschnitt(P): return np.maximum(np.abs(P[0])*1.0-(P[2]-22.4)*.72,P[1]+1.0)*.8  # V-Ausschnitt vorn
iso('wams',lambda P:smax(wams(P),-ausschnitt(P),.25),(-7,-5.5,14.4),(7,5.5,26.8),'kette' if pl else 'leder')
iso('hemd',lambda P:smax(wams(P)+.28,20.5-P[2],.2),(-7,-5.5,20),(7,5.5,26.8),'blau')
iso('gurt',lambda P:(lambda d:smax(d-.28,np.abs(P[2]-16.3)-.95,.22))(rumpf(P,[15,17.5],[5.6,5.3],[4.15,3.95])),(-7,-5.5,15),(7,5.5,17.7),'dunkel')
def schnalle(P):
    q=np.maximum(np.abs(P[0]-.1)-1.35,np.abs(P[2]-16.3)-1.4); return smax(smax(q,-np.maximum(np.abs(P[0]-.1)-.72,np.abs(P[2]-16.3)-.78),.12),np.abs(P[1]+4.45)-.32,.15)
iso('schnalle',schnalle,(-1.6,-5,14.7),(1.8,-3.9,17.9),'gold',.5)
rohr([(.1,-4.72,16.3),(1.1,-4.72,16.3)],.16,'gold')
if not pl:
    for i in range(3):
        z=21.2-i*1.35; rohr([(-.85,-4.52,z+.32),(0,-4.66,z),(.85,-4.52,z-.32)],.15,'naht')
else: waffenrock(Rahmen((0,0,14)),vor=.9)
# Ärmel: Schulter, Ellenbogen und Handgelenk in einem Stück
iso('armR',lambda P:kette(P,[SR+A(1.2,.2,-.6),SR,ER,WR+A(-.9,.2,0)],[2.2,2.25,1.75,1.3],.7),(-14,-8,20.5),(-1,3.4,29.6),AM)
iso('armL',lambda P:kette(P,[SL+A(-1.2,.2,-.6),SL,EL,WL],[2.2,2.2,1.65,1.3],.8),(2,-7,20.5),(16.3,3.4,28.4),AM)
if pl:
    for n,c in(('R',SR),('L',SL)): iso('schulter'+n,lambda P,c=c:smax(ell(P,c+A(0,-.2,.3),(3.0,3.0,2.7)),c[2]-.7-P[2],.3),c-3.6,c+3.6,'gold' if ab(5) else 'stahl',.8)
if ab(2): umhang(Rahmen((0,3.0,14)),-10.)
for n,(a,b) in dict(bR=(ER,WR+A(-.9,.2,0)),bL=(EL,WL)).items():
    L=np.linalg.norm(b-a); p0=b-(b-a)/L*2.5; p1=b+(b-a)/L*.75
    def f(P,p0=p0,p1=p1):
        d=p1-p0; l=np.linalg.norm(d); d=d/l; t=sum((P[i]-p0[i])*d[i] for i in range(3)); r=np.sqrt(np.maximum(sum((P[i]-p0[i])**2 for i in range(3))-t*t,0)); return smax(r-(1.78-.11*t),np.abs(t-l/2)-l/2,.25)
    lo=np.minimum(p0,p1)-2.2; iso(n,f,lo,np.maximum(p0,p1)+2.2,BM,.8)
# ---------- Hände ----------
def handL(P): # greift den Bogen: Handfläche innen, Finger kommen von rechts um den Griff, Daumen liegt oben
    d=smin(cap(P,WL+A(-.3,0,0),WL+A(.9,0,0),1.05,1.1),ell(P,(15.9,-4.3,25.5),(1.35,1.0,1.75)),.6)
    for i in range(4):
        z=26.55-i*.84; r=.50-.03*i; x=BX
        fg=kette(P,[(x-.3,BY+1.15,z),(x+1.0,BY+.75,z),(x+1.12,BY-.45,z),(x+.25,BY-1.12,z-.03),(x-.55,BY-1.0,z-.05)],[r]*5,.15); d=smin(d,fg,.14)
    return smin(d,kette(P,[(15.3,-5.0,26.3),(16.2,-5.75,26.85),(17.5,-5.75,26.95)],[.62,.55,.45],.3),.25)
iso('handL',handL,(13.6,-7.2,22.6),(19,-2.3,28.3),HM,.6)
def handR(P): # Handrücken zum Betrachter, drei Finger ziehen die Sehne
    x,y,z=NOCK; d=smin(cap(P,WR+A(-.9,.2,0),WR+A(.3,0,0),1.05,1.1),ell(P,(x-3.1,y-.1,z-.15),(1.75,.85,1.6)),.6)
    for i in range(4):
        zz=z+1.15-i*.80-(.05 if i else 0); r=.50-.02*i; e=0 if i<3 else -.5
        d=smin(d,kette(P,[(x-2.6,y-.35,zz),(x-1.1+e,y-.62,zz),(x+.05+e,y-.35,zz),(x+.12+e,y+.55,zz),(x-.8+e,y+.85,zz)],[r]*5,.15),.13)
    return smin(d,kette(P,[(x-3.2,y+.5,z+.9),(x-1.9,y+.5,z+1.55),(x-.9,y+.5,z+1.35)],[.6,.55,.42],.3),.25)
iso('handR',handR,(-5.4,-7.6,24.6),(3,-3.4,30.2),HM,.6)
# ---------- Kopf ----------
KO.baue()
def kapuze_(P):
    Q=kopf(P); f,s,h=Q; aus=ell(Q,(-.35,0,.45),(4.75,4.55,5.15)); aus=smin(aus,kette(Q,[(-.6,0,2.6),(-1.5,0,5.3)],[3.6,1.0]),2.2)*KOPF   # leichter Zipfel hinten
    hals=rumpf(P,[24,25.2,26.5,28.5],[5.6,4.9,4.1,3.9],[4.1,3.9,3.7,3.7],.2); hals=np.maximum(hals,np.maximum(24.3-P[2],P[2]-29.5)); aus=smin(aus,hals,1.3)
    offen=smin(ell(Q,(4.4,0,-.9),(4.3,3.35,3.9)),ell(Q,(4.4,0,-3.2),(4.0,3.2,3.0)),.8)*KOPF; d=smax(aus,-(aus+.55),.1); return smax(d,-offen,.38)
iso('kapuze',kapuze_,(-7.4,-6.4,23.6),(6.2,6,40),'blau',.8)
# ---------- Beine ----------
B=dict(L=(A(-2.3,.2,12.5),A(-3.0,-2.0,7.4),A(-4.6,.9,1.9),A(.86,-.51,0)),R=(A(2.4,.2,12.5),A(4.5,-1.4,7.3),A(4.0,.5,1.9),A(.86,-.51,0)))
for n,(h,k,a,v) in B.items():
    iso('hose'+n,lambda P,h=h,k=k,a=a:kette(P,[h,k,a],[2.3,1.65,1.3],.5),np.minimum(h,a)-A(3,5,-3),np.maximum(h,a)+A(3,3,2),'hose')
    def st(P,k=k,a=a,v=v):
        o=k+(a-k)*.14; d=smax(kette(P,[o,k+(a-k)*.45,a,a-A(0,0,.6)],[1.9,1.85,1.35,1.3],.5),P[2]-6.5,.25); z0=A(a[0],a[1],1.05)
        d=smin(d,kette(P,[z0-v*.5,z0+v*1.6+A(0,0,-.05),z0+v*2.9-A(0,0,.15)],[1.25,1.22,1.05],.6),.7); return smax(d,.0-P[2],.2)
    c=A(a[0],a[1],0)+v*1.4; iso('stiefel'+n,st,(c[0]-4.2,c[1]-4.2,-.3),(c[0]+4.2,c[1]+4.2,7),'stiefel')
    def sohle(P,a=a,v=v): z0=A(a[0],a[1],.2); return smax(kette([P[0],P[1],0*P[2]+.2],[z0-v*.5,z0+v*1.6,z0+v*2.9],[1.38,1.36,1.2],.6),np.abs(P[2]-.12)-.3,.12)
    iso('sohle'+n,sohle,(c[0]-4.2,c[1]-4.2,-.4),(c[0]+4.2,c[1]+4.2,.7),'dunkel')
    def krempe(P,k=k,a=a): o=k+(a-k)*.12; return smax(np.sqrt((P[0]-o[0])**2+(P[1]-o[1])**2)-2.2,np.abs(P[2]-6.2)-.5,.3)
    iso('krempe'+n,krempe,(k[0]-2.8,k[1]-2.8,5.4),(k[0]+2.8,k[1]+2.8,7),'leder',.8)
# ---------- Bogen, Pfeil, Köcher ----------
def bogen(t): # t −1…1: kräftiger Bogen mit sanft zurückgebogenen Enden
    a=abs(t); return A(BX-7.4*a**2.0+.0*a,BY+.0*t,AZ-.9+14.2*BL*t-.0)
ts=np.linspace(-1,1,81); rohr([bogen(t) for t in ts],.55+.35*(1-np.abs(ts)**1.6),'holz','bogen')
rohr([bogen(t) for t in np.linspace(-.13,.10,9)],1.0,'dunkel','griff')
for t in(-1,1): kugel(bogen(t*.995),.85 if ab(1) else .78,'gold' if ab(1) else 'dunkel')
if ab(1):
    for t in(-.55,.55): rohr([bogen(t-.03),bogen(t+.03)],.95,'gold','ring')
for t in(-1,1): rohr([bogen(t*.985),NOCK],.20,'sehne','sehne')
rohr([NOCK,(21.6,-5.55,AZ)],.38,'schaft','pfeil')
iso('spitze',lambda P:np.maximum(np.maximum(np.abs(P[2]-AZ)-(25.0-P[0])*.46,np.abs(P[1]+5.55)-(25.0-P[0])*.22),21.0-P[0])*.85,(20.5,-6.8,25),(25.4,-4.3,30),'stahl',.5)
iso('spitze2',lambda P:smax(np.maximum(np.maximum(np.abs(P[2]-AZ)-(25.0-P[0])*.46,np.abs(P[1]+5.55)-(25.0-P[0])*.22),21.0-P[0])*.85-.06,P[2]-AZ,.02),(20.5,-6.8,25),(25.4,-4.3,30),'stahl2',.5)
def fahne(p,d,m,l=2.6,b=.85):
    d=d/np.linalg.norm(d); w=np.cross(d,A(0,1,0)); w/=np.linalg.norm(w); V=[p+w*b*s*q+d*l*u+A(0,e,0) for e in(-.09,.09) for u,q in((0,.35),(.25,1),(.92,1),(1.0,.55)) for s in(-1,1)]
    me=bpy.data.meshes.new('f'); F=[]
    for e in(0,8): F+=[(e,e+1,e+3,e+2),(e+2,e+3,e+5,e+4),(e+4,e+5,e+7,e+6)]
    for i,j in((0,2),(2,4),(4,6),(6,7),(7,5),(5,3),(3,1),(1,0)): F.append((i,j,j+8,i+8))
    me.from_pydata([tuple(v) for v in V],[],F); obj('feder',me,m)
K0,K1=A(-1.5,5.2,17),A(-7.6,4.6,30.6); kd=(K1-K0)/np.linalg.norm(K1-K0)
def koecher(P):
    t=sum((P[i]-K0[i])*kd[i] for i in range(3)); L=np.linalg.norm(K1-K0); r=np.sqrt(np.maximum(sum((P[i]-K0[i])**2 for i in range(3))-t*t,0)); d=smax(r-(1.5+.035*t),np.abs(t-L/2)-L/2,.2); return smax(d,-np.maximum(r-(1.2+.035*t),2-t),.15)
iso('koecher',koecher,(-10.5,2.4,15.5),(.8,7.6,32),'leder')
for dx,dy,l,m in((-1.1,.3,4.6,'feder'),(.0,-.5,5.2,'blau'),(1.1,.2,4.5,'feder')):
    b_=K1+np.cross(kd,A(0,-1,0))*dx*-1+A(0,dy,0); rohr([b_-kd*3,b_+kd*l],.26,'schaft'); fahne(b_+kd*(l-2.3),kd,m,3.1,.66)
OHNE|={'kapuze','sehne','pfeil','feder'}
if zweig('b'):   # Brandpfeil
    iso('flamme',lambda P:smin(ell(P,(20.3,-5.5,AZ+.3),(2.0,1.5,1.5)),kette(P,[(19.8,-5.5,AZ+.8),(17.6,-5.5,AZ+2.8),(16.4,-5.5,AZ+4.8)],[1.2,.8,.08],.4),.5),(15,-7.5,25),(23,-3.5,33.5),'feuer',.5); iso('flamme2',lambda P:ell(P,(20.6,-6.6,AZ+.1),(1.2,.9,.9)),(19,-8,26),(22.4,-5,29),'feuer2',.4); GLUT.append(((21.5,-5.5,AZ),6.5,'#ff8a2a'))
ausgabe()
