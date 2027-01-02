# Basilisk (Königreich). Stufen: 1 härtere Schuppen (Rückenplatten), 2 Giftzähne, 3a Gorgonenblick, 3b Panzerechse, 4 dunkler und flinker, 5 Urbasilisk mit Goldkrone. Aufruf siehe stil.py.
from grob import *
HK=[(7,0,15.5),(13.0,0,20.5),(13.6,0,28.5),(16.6,0,35.0)]
hals=lambda P:kette((P[0],P[1]*1.1,P[2]),HK,[5.9,4.6,3.5,3.4],2.4)
def kopf(P):
    Q=(P[0],P[1]*1.0,P[2]); d=smin(ell(Q,(17.6,0,37.6),(5.8,4.9,4.5)),kette(Q,[(20.0,0,36.8),(25.4,0,35.6)],[3.7,2.3],1.),1.6)
    for k in(-1,1): d=smin(d,kette(P,[(16.6,3.9*k,40.2),(20.6,3.5*k,40.2),(23.2,2.4*k,38.4)],[.9,1.05,.5],.4),.7)
    return d
def leib(P):
    d=smin(ell(P,(-3.5,0,13.2),(12.0,6.9,6.9)),ell(P,(5.5,0,14.2),(7.4,6.3,6.9)),3.5); d=smin(smin(d,hals(P),2.5),kopf(P),1.5)
    return smin(d,kette(P,[(-12,0,12.5),(-21.5,-.6,8.0),(-28.5,-1,12.0),(-31.0,-1,19.5),(-36.5,-1,22.4)],[5.0,3.2,2.4,1.7,1.0],2.5),2.5)
iso('leib',leib,(-39,-8,4),(29,8,43.5),'basi',1.25)
iso('bauch',lambda P:smax(smax(leib(P)-.25+.15*np.exp(-(((P[0]*.9+P[2]*.55)%2.4-1.2)/.2)**2),np.minimum(P[2]-8.9,-(P[0]-np.interp(P[2],[10,15,20,28,33],[9.5,12.5,16.0,16.3,18.6]))),.3),np.maximum(P[2]-33,np.maximum(-12-P[0],0*P[0]-9)),.3),(-13,-7.5,4.5),(21,7.5,34),'bbauch',1.)
iso('maul',lambda P:smax(smax(leib(P)-.14,np.abs(P[2]-34.5-.06*(P[0]-20)**2*.5)-.28,.05),17.6-P[0],.1),(17,-6,32),(28.5,6,38),'iris',.4)
gz=1.5 if ab(2) else 1.
for x in(19.6,22.0,24.4):
    for k in(-1,1): y=(3.9-(x-19.6)*.30)*k; rohr([(x,y,34.7),(x+.2,y*1.0,34.5-2.0*(gz if x>21 else 1))],[.62*(1.15 if ab(2) else 1),.05],'zahn','zahn')
if ab(2): GLUT.append(((23.6,-3.6,32.6),5.0,'#9dff4a')); kugel((22.3,-3.3,30.6),.5,'gift','tropfen'); kugel((24.7,-2.6,31.0),.38,'gift','tropfen')
auge('auge',leib,(19.9,-4.3,38.4),(1.75,2.0,1.25),(.1,0,0),m='rot' if zweig('a') else 'gelb'); GLUT.append(((19.9,-5.4,38.4),7.5 if zweig('a') else 4.2,'#ff8a2a' if 0 else '#9dff4a' if not zweig('a') else '#ff4a2a'))
for y in(-1.0,1.0): kugel((27.3,y*1.1,36.6),.32,'iris','nase')
rohr(kurve([(27.0,-.3,34.6),(30.0,-.4,34.9),(33.0,-.5,33.4)],20),.55,'zunge','zunge')
for dz in(1.5,-1.5): rohr([(32.8,-.5,33.5),(35.8,-.6,33.3+dz)],[.5,.12],'zunge','zunge')
# Beine: gebeugt, mit Krallen
def zehen(P,x,y):
    d=ell(P,(x,y,1.4),(2.2,2.0,1.4))
    for a,l in((-38,4.3),(0,4.9),(38,4.3)): w=math.radians(a); d=smin(d,cap(P,(x,y,1.3),(x+math.cos(w)*l,y+math.sin(w)*l,1.0),1.05,.85),.4)
    return d
for n,k,dx in(('vf',1,3.0),('hf',1,3.2),('vn',-1,0),('hn',-1,0)):
    y=5.6*k
    if n[0]=='h': x=-7.6+dx; pts=[(x-1.4,y*.85,13.0),(x+3.6,y+2.2*k,8.0),(x-2.4,y+2.4*k,4.6),(x-.8,y+2.4*k,1.7)]; r_=[4.4,2.9,1.9,1.6]
    else: x=8.6+dx; pts=[(x-1.8,y*.8,13.6),(x-3.4,y+2.2*k,8.0),(x+.2,y+2.4*k,3.8),(x+.4,y+2.4*k,1.7)]; r_=[3.8,2.6,1.8,1.5]
    c=pts[-1]; iso('bein'+n,lambda P,pts=pts,r_=r_,c=c:smax(smin(kette(P,pts,r_,1.),zehen(P,c[0],c[1]),.6),-P[2],.2),(x-8.5,min(y*.5,y+9*k),-.2),(x+8.5,max(y*.5,y+9*k),19),'basi',1.)
    for a,l in((-38,4.3),(0,4.9),(38,4.3)): w=math.radians(a); rohr([(c[0]+math.cos(w)*(l+.4),c[1]+math.sin(w)*(l+.4),1.2),(c[0]+math.cos(w)*(l+2.2),c[1]+math.sin(w)*(l+2.2),.3)],[.7,.05],'zahn','kralle')
# Rückensegel, Schwanzspitze, Kopfkamm in Spielerfarbe
m2='gold' if ab(5) else 'blau'
sg=[(-14.5,16.0),(-13.2,24.2),(-9.8,20.6),(-7.6,26.6),(-4.4,21.6),(-1.0,31.5),(2.0,22.0),(4.6,26.8),(6.6,22.4),(9.0,26.0),(9.6,19.0)]; platte('segel',sg,0,.5,'blau',g=.7,rund=.25)
for (x,z),u in zip(sg[1:10:2],(-13.6,-7.9,-1.6,4.0,8.0)): rohr([(u,-.5,17.5),(x,-.5,z-.3)],[.62,.3],'basi' if not ab(5) else 'gold','strahl')
SP=Rahmen((-35.8,-1,22.2),np.stack([nrm(A(.35,0,.94)),A(0,1,0),nrm(A(-.94,0,.35))],1)); platte('spitze',[(-3.9,.2),(0,8.0),(3.9,.2),(0,1.2)],0,.55,m2,SP,rund=.25,g=.6)
if ab(5): krone(Rahmen((16.4,0,41.0),achse((0,0,0),(-.12,0,1))[0].M),3.7,6.2)
else:
    KK=Rahmen((16.0,0,40.6),achse((0,0,0),(-.14,0,1))[0].M); po=[(-4.6,-1.2),(-5.6,7.4),(-2.5,3.2),(0,10.6),(2.5,3.2),(5.6,7.4),(4.6,-1.2)]; platte('kamm',po,0,.6,'blau',KK,rund=.25,g=.6)
    for x,z in((-5.6,7.8),(0,11.2),(5.6,7.8)): kugel(KK.w(x,0,z),.95,'gold','perle')
# Rüstung
if ab(1):   # Rückenplatten
    for i,(x,z) in enumerate(((-10.0,16.9),(-5.4,18.9),(-.8,19.6),(3.8,19.8))): iso('rplatte%d'%i,lambda P,x=x,z=z:smax(smax(np.abs(leib(P)-.45)-.45,np.abs(P[0]-x+(P[2]-15)*.15)-2.1+np.clip(15.5-P[2],0,9)*.45,.3),12.5-P[2],.2),(x-5,-8.5,11),(x+5,8.5,23),'stahl2' if not zweig('b') else 'stahl',.8)
if zweig('b'):   # Panzerechse: Halsringe und Schulterplatte
    for i,t in enumerate((.42,.56,.70,.84)):
        q=kurve(HK,60); j=int(t*(len(q)-1)); c=A(*q[j]); d=nrm(A(*q[min(j+11,len(q)-1)])-A(*q[max(j-11,0)])); iso('halsring%d'%i,lambda P,c=c,d=d:smax(np.abs(hals(P)-.55)-.5,np.abs(sum((P[m]-c[m])*d[m] for m in range(3)))-1.3,.25),c-8,c+8,'gold' if ab(5) and i in(0,3) else 'stahl',.9)
ausgabe(10)
