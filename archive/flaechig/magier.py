# Zauberer (Königreich, Stufe 0): Robe, Spitzhut, langer Bart, Kristallstab. Aufruf siehe stil.py.
from mensch import *
schmal(); stehend()
R=Rahmen((0,0,14),yaw=8)
def robe(P): return smax(smax(rumpf(P,[-14,-8,1,3,7.5,10,11.6,12.6],[9.4,7.9,5.4,5.1,5.5,5.3,4.2,2.6],[8.0,6.8,4.3,4.0,4.3,3.9,3.1,2.4],0,lambda t,z:np.clip((1-z)/13,0,1)*.42*np.cos(8*t+.7)),-13.4-P[2],.3),P[2]-12.2,.5)
iso('robe',robe,(-11,-9.5,-14),(11,9.5,13),'blau',R=R); iso('robensaum',lambda P:smax(robe(P)-.22,np.abs(P[2]+12.7)-.75,.15),(-11.5,-9.8,-14),(11.5,9.8,-11.5),'gold',.9,R)
if ab(1): iso('robensaum',lambda P:smax(robe(P)-.20,np.abs(P[2]+10.6)-.28,.1),(-11.5,-9.8,-11.5),(11.5,9.8,-9.8),'gold',.8,R)
if ab(4):   # Schulterkragen mit Goldrand
    sk=lambda P:rumpf(P,[5.6,9.4,11.4,13.0],[8.4,7.3,4.6,2.8],[6.2,5.3,3.6,2.6]); iso('mantel',lambda P:smax(smax(sk(P)-.2,5.9-P[2],.3),P[2]-12.4,.3),(-9.5,-7.5,5),(9.5,7.5,13),'umhang' if ab(5) else 'blau',.9,R); iso('mantelrand',lambda P:smax(sk(P)-.45,np.abs(P[2]-6.2)-.5,.15),(-9.8,-7.8,5.2),(9.8,7.8,7.2),'gold',.9,R)
if ab(5):   # Erzmagier: Sterne auf der Robe
    for i,(x,z) in enumerate(((-3.6,-2.5),(3.9,-4.2),(-5.2,-7.2),(5.6,-8.6),(-3.0,-9.4))): iso('rstern%d'%i,lambda P,x=x,z=z:smax(smax(robe(P)-.14,(np.abs(P[0]-x)**.6+np.abs(P[2]-z)**.6-1.15)*.5,.03),P[1],.05),(x-1.6,-9.8,z-1.6),(x+1.6,0,z+1.6),'stern',.35,R)
iso('bahn',lambda P:smax(smax(robe(P)-.16,np.abs(P[0])-1.25-np.clip(1-P[2],0,15)*.05,.05),P[1],.05),(-2.4,-9.5,-11.9),(2.4,0,1.8),'saum',.7,R)
iso('gurt',lambda P:smax(robe(P)-.38,np.abs(P[2]-2.2)-.85,.2),(-7,-6,1),(7,6,3.5),'dunkel',R=R); iso('schnalle',lambda P:smax(np.maximum(np.abs(P[0])-1.2,np.abs(P[2]-2.2)-1.2),np.abs(P[1]+4.5)-.45,.12),(-1.6,-5.4,.6),(1.6,-3.8,3.8),'gold',.5,R)
iso('kragen',lambda P:smax(np.abs(rumpf(P,[10.2,11.6,13.0],[5.1,3.7,2.8],[4.0,3.1,2.6])-.25)-.35,np.maximum(10.6-P[2],P[2]-12.8),.2),(-6,-5,10),(6,5,13.3),'gold',.8,R)
K=Kopf(R.w(0,-.9,17.2),36,1.,R.w(0,.2,11.5)); K.baue(ohren=True,braue='bart'); KR=K.R
# Bart, Schnurrbart, Haar
iso('bart',lambda Q:smin(smin(smin(kette((Q[0],Q[1]*(.95),Q[2]),[(1.7,0,-2.9),(2.9,0,-6.6),(3.3,0,-10.6),(3.0,0,-14.4)],[3.3,2.7,1.9,.15],1.)-.14*np.cos(5.5*Q[1]),smin(kette(Q,[(.6,-3.3,.4),(1.3,-2.9,-2.6)],[.9,1.5],.5),kette(Q,[(.6,3.3,.4),(1.3,2.9,-2.6)],[.9,1.5],.5),.1),.7),9+0*Q[0],.1),np.minimum(*[kette(Q,[(4.2,.45*k,-1.75),(3.95,1.5*k,-2.0),(3.2,2.9*k,-3.3)],[.5,.62,.3],.3) for k in(-1,1)]),.25),(-1.6,-5,-15),(7,5,1.6),'bart',.8,KR)
iso('haar',lambda Q:smax(ell(Q,(-1.0,0,-.6),(3.9,4.15,4.6)),Q[0]-.2,.3),(-5.5,-4.8,-5.6),(1,4.8,3),'bart',.8,KR)
# Hut: Krempe, geknickter Kegel, Goldband, Sterne
hut=lambda Q:kette(Q,[(-.3,0,2.6),(-.6,-.4,7.0),(-1.0,-1.6,11.6),(-1.2,-4.6,16.2)],[4.55,3.1,1.75,.2],1.)
iso('hut',lambda Q:smin(smax(hut(Q),2.0-Q[2],.2),smax(ell(Q,(-.3,0,2.3),(7.4,7.6,1.0)),-9+0*Q[0],.1),.9),(-8.4,-8.4,.9),(8,8.4,17),'blau',.8,KR); iso('hutband',lambda Q:smax(hut(Q)-.32,np.abs(Q[2]-4.3)-.75,.15),(-6,-6,3.2),(6,6,5.4),'gold',.7,KR)
for i,(s_,h_,r_) in enumerate(((.9,7.6,.62),(-1.7,9.6,.5),(-.6,12.0,.45),(-2.4,6.6,.42))): iso('stern%d'%i,lambda Q,s_=s_,h_=h_,r_=r_:smax(smax(hut(Q)-.1,np.sqrt((Q[1]-s_)**2+(Q[2]-h_)**2)-r_,.03),-Q[0]-.6,.05),(-1,s_-1,h_-1),(4,s_+1,h_+1),'stern',.35,KR)
# Stab mit Kristall
SX=12.6; stab('stab',(SX,-7.0,-7.6),(SX,-7.0,39.5),.85); H=(SX,-7.0,21.0)
for k in(-1,1): rohr(kurve([(SX,-7,38.5),(SX+2.1*k,-7,40.6),(SX+2.3*k,-7,43.4),(SX+1.1*k,-7,45.4)],20),np.linspace(.75,.25,len(kurve([(0,0,0)]*4,20))),'gold' if ab(4) else 'holz','gabel')
kk=1.3 if ab(2) else 1.; iso('kristall',lambda P:(np.sqrt(P[0]**2+P[1]**2)/1.75+np.abs(P[2])/3.3-1)*1.3,(-2.2,-2.2,-3.7),(2.2,2.2,3.7),'kristall',.5,Rahmen((SX,-7,44.0+(kk-1)*3),s=kk))
# Ärmel: weite Trichter; eine Hand am Stab, die andere offen erhoben
def aermel(n,S0,E,W,lo_=0):
    d=nrm(W-E); pts=[R.w(S0[0]*.72,S0[1],S0[2]-.5),R.w(*S0),E,W+d*.1]; iso(n,lambda P:smax(kette(P,pts,[2.2,2.3,2.15,2.55],.8),sum((P[i]-W[i])*d[i] for i in range(3))-.3,.2),np.min(pts,0)-3.2,np.max(pts,0)+3.2,'blau'); iso(n+'rand',lambda P:smax(kette(P,pts[2:],[2.35,2.8],.3),np.abs(sum((P[i]-W[i])*d[i] for i in range(3))+.1)-.55,.15),W-3.6,W+3.6,'gold',.8)
E1=A(9.0,-2.6,17.2); W1=faust('handL',H,(0,0,1),A(*H)-E1); aermel('armL',(4.7,0,9.6),E1,W1-nrm(W1-E1)*.3)
E2=A(-9.6,-3.0,18.6); W2=A(-9.4,-6.0,25.0); aermel('armR',(-4.7,0,9.6),E2,W2)
def offen(P):
    d=smin(cap(P,(0,0,-1.4),(0,0,.6),1.0,1.1),ell(P,(0,0,1.9),(1.7,.85,1.6)),.5)
    for i,x in enumerate((-1.35,-.45,.45,1.3)): d=smin(d,kette(P,[(x,0,2.8),(x*1.35,-.1,4.5),(x*1.5,-.75,5.7+(.3 if 0<i<3 else 0))],[.52,.47,.38],.2),.15)
    return smin(d,kette(P,[(1.0,-.2,1.2),(2.4,-.6,2.3),(2.8,-.9,3.6)],[.62,.52,.42],.3),.25)
iso('handR',offen,(-3.2,-2.4,-2.6),(3.6,1.6,7),'haut',.6,Rahmen(W2+A(0,-.3,.9),yaw=12))
gf='#ff9440' if zweig('a') else '#ffe04a' if zweig('b') else '#8ff0ff'; GLUT+=[((SX,-7,44.0+(kk-1)*3),8.5*(1+(kk-1)*.35)*(1.15 if zweig('a') else 1),gf),((-9.6,-7.4,33.6),4.6*(1.2 if ab(3) else 1),gf)]; OHNE|={'hut','hutband','stab','bart'}
ausgabe()
