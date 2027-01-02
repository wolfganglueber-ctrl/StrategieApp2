# Gepanzerter Schwarzer Ritter (Königreich). Stufen: 1 Höllenstahl (glühende Runen), 2 Dornen, 3a Doppelaxt, 3b Turmschild, 4 glühende Fugen, 5 Dämonenfürst mit Goldhörnern. Aufruf siehe stil.py.
from stil import *
VERLAUF.update(stahl=('#9aa0ac','#454a55','#121419'),stahl2=('#6d7380','#2e323b','#0b0d11'),holz=('#7a5236','#4a2c18','#1f1108'),weissstahl=('#ffffff','#c3c8d2','#6d737f'))
from mensch import *
schmal(f=.90); stehend(hub=4.0,s=.88,b=1.0)
R,K=reiter((0,0,14),14,1.,26,farbe='stahl',loewe=False,saum=False,kopf=False); umhang(R,-17.6); beine(ruest=True)
# Brustplatte mit Grat, Plattenschurz, blauer Gürtel
d0=lambda P:rumpf(P,[-3,1,3,7.5,10,11.6,12.6],[6.4,5.5,5.0,5.5,5.4,4.3,2.6],[5.0,4.2,3.8,4.3,3.9,3.1,2.4])
iso('brust',lambda P:smax(smax(d0(P)-.45+np.abs(P[0])*.10,np.maximum(3.6-P[2],P[2]-10.8),.3),P[1]+.2,.1),(-6.6,-6.4,3),(6.6,1,11.5),'stahl',.8,R)
for i,(z,h) in enumerate(((.6,1.5),(-1.8,1.5),(-4.2,1.6))): iso('schurz%d'%i,lambda P,z=z,h=h,i=i:smax(rumpf(P,[-7,2],[8.2,5.8],[6.6,4.5])-.15*i,np.abs(P[2]-z)-h,.35),(-9,-7.5,z-h-.6),(9,7.5,z+h+.6),'stahl' if i%2 else 'stahl2',.9,R)
iso('guertel',lambda P:smax(d0(P)-.55,np.abs(P[2]-2.3)-.95,.2),(-7,-6,1),(7,6,3.6),'blau',.9,R); iso('guertelschloss',lambda P:ell(P,(0,-4.6,2.3),(1.35,.7,1.35)),(-2,-5.8,.6),(2,-3.4,4),'gold',.5,R)
# Helm mit glühendem Visier und Hörnern
KR=K.R; f=lambda Q:smax(rumpf(Q,[-5.2,-2,2,4.2,5.4,6.0],[4.3,4.6,4.6,4.2,3.2,2.0],[4.0,4.3,4.3,3.9,3.0,1.8]),np.maximum(-5.2-Q[2],Q[2]-5.7),.5)
iso('helm',f,(-5.3,-5.2,-5.8),(5.6,5.2,6.5),'stahl',.7,KR); iso('grat',lambda Q:smax(smax(f(Q)-.32,np.abs(Q[1])-.45,.08),-Q[0],.05),(-.4,-1,-5.6),(5.8,1,6.8),'stahl2',.5,KR)
iso('visier',lambda Q:smax(smax(f(Q)-.14,np.maximum(np.abs(Q[1])-3.4,np.abs(Q[2]-.8)-.62),.05),-Q[0],.05),(0,-4,-.2),(5.8,4,1.9),'rot',.35,KR); GLUT.append((tuple(KR.w(4.4,0,.8)),5.2,'#ff3a2a'))
for k in(-1,1): iso('horn%d'%k,lambda Q,k=k:kette(Q,[(.2,3.4*k,3.0),(-.2,6.4*k,5.2),(-.6,7.8*k,9.2),(-.4,7.2*k,13.6)],[1.5,1.25,.85,.08],.8),(-3,min(1.5*k,9.6*k),1),(2.6,max(1.5*k,9.6*k),14.5),'gold' if ab(5) else 'hornrot',.6,KR)
# Axt
if zweig('b'):   # Turmschild am Arm, Axt in einer Hand
    a,b=A(9.6,-7.4,8.0),A(15.0,-7.4,43.0); AX=stange(a,b); z=nrm(b-a); arm('L',R,(5.3,0,9.6),(11.0,-3.0,17.4),a+z*15.0,z,ruest=True); arm('R',R,(-5.3,0,9.6),(-9.4,-3.6,19.0),(-6.4,-7.0,17.0),(0,0,1),ruest=True)
    T=Rahmen((-6.2,-9.6,13.4),yaw=-8); t0=rund([(-6.6,12.5),(-7.2,0),(-5.6,-12.5),(5.6,-12.5),(7.2,0),(6.6,12.5),(0,14.5)],2); platte('rand',t0,0,.65,'gold' if ab(5) else 'stahl',T,.022); platte('feld',[(x*.86,zz*.91) for x,zz in t0],-.35,.5,'stahl2',T,.022); platte('raute',[(0,8.0),(3.6,0),(0,-8.0),(-3.6,0)],-.75,.4,'blau',T,.022)
    for x,zz in((-5.6,10.5),(5.6,10.5),(-4.9,-10.6),(4.9,-10.6)): platte('dornplatte',[(x-1,zz),(x,zz+1),(x+1,zz),(x,zz-1)],-1.0,.5,'stahl',T,.022)
else:
    a,b=A(-7.5,-8.6,1.5),A(12.5,-8.6,47.0); AX=stange(a,b); z=nrm(b-a); arm('R',R,(-5.3,0,9.6),(-10.2,-4.6,17.6),a+z*14.0,z,ruest=True); arm('L',R,(5.3,0,9.6),(11.8,-3.6,20.2),a+z*27.0,z,ruest=True)
stab('stiel',a,b,.9); kugel(a,1.15,'stahl','knauf'); axtkopf(AX,zweig('a'),1.22)
for i,(x0,z0_,x1,z1_) in enumerate(((2.6,-1.9,5.0,-2.9),(5.0,-2.9,7.2,-1.6),(5.0,-2.9,6.4,-5.0))): rohr([AX.w(x0*1.22,-.72,z0_*1.22),AX.w(x1*1.22,-.72,z1_*1.22)],.26 if ab(1) else .2,'rot','rune')
if ab(1): GLUT.append((tuple(AX.w(5.6,-.9,-3.2)),5.0,'#ff4a2a'))
# Schulterplatten, ab Stufe 2 mit Dornen
for k in(-1,1):
    c=A(6.2*k,-.2,10.6); iso('platte%d'%k,lambda P,c=c:smax(ell(P,c,(3.9,3.8,3.0)),c[2]-1.5-P[2],.4),c-4.6,c+4.6,'stahl',.8,R); iso('plattenrand%d'%k,lambda P,c=c:smax(ell(P,c,(4.15,4.05,3.2)),np.abs(P[2]-c[2]+1.0)-.45,.15),c-4.8,c+4.8,'gold' if ab(5) else 'stahl2',.8,R)
    if ab(2):
        for dx,l in((-1.6,3.4),(.3,4.6),(2.0,3.4)): p=R.w(*(c+A(dx,-.6,2.0))); q=p+A(dx*.35+.5*k,0,l); rohr([p,q],[.95,.04],'stahl','dorn')
# glühende Fugen
if ab(4):
    for i,pts in enumerate((((-.6,9.6),(.5,8.4),(-.3,7.2),(.9,5.8)),((2.6,8.8),(3.4,7.4),(2.8,6.2)),((-2.8,8.2),(-3.5,6.8)))): rohr([R.w(x,-5.15+abs(x)*.30,zz) for x,zz in pts],.17 if not ab(5) else .26,'ader','ader')
    GLUT.append((tuple(R.w(0,-5.4,7.6)),4.5,'#ff5a2a'))
OHNE|={'stiel'}
ausgabe()
