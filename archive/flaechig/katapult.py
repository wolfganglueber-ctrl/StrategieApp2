# Katapult (Königreich). Stufen: 1 stärkeres Spannwerk, 2 Eisenbeschlag, 3a große glatte Kugel, 3b Streugeschosse, 4 Feldlafette, 5 Brandgeschoss. Aufruf siehe stil.py.
from grob import *
VERLAUF['holz']=HOLZ; VERLAUF['stahl2']=('#8a93a0','#555d69','#23272e')
r=6.6 if ab(4) else 6.0
for n,x,y in(('radvf',12.6,6.2),('radhf',-9.4,6.2)): rad('fern'+n,(x+1.5,y,r),r,ab(2))
for y,n in((4.3,'fern'),(-4.3,'nah')): balken(n+'holm',(-15.5,y,9.6),(18.5,y,9.6),1.9,1.5); balken(n+'holm2',(-13.5,y,13.2),(16.5,y,13.2),1.3,1.2)
for x in(-13.0,2.0,15.5): balken('quer%d'%x,(x,-5.4,11.4),(x,5.4,11.4),1.2,1.2)
for x in(-7.5,5.0,12.5) if ab(2) else (-7.0,4.5): iso('beschlag%d'%x,lambda P,x=x:smax(smax(np.abs(P[0]-x)-.8,np.abs(P[1]+4.3)-1.9,.2),np.abs(P[2]-11.2)-3.9,.2),(x-1.5,-7,6.6),(x+1.5,-2,15.8),'stahl2',.7)
# Bock mit Polster
for y,n in((4.0,'fern'),(-4.0,'nah')): balken(n+'bock1',(-4.6,y,13),(1.6,y,29),1.5,1.3); balken(n+'bock2',(8.4,y,13),(2.2,y,29),1.4,1.2)
iso('polster',lambda P:smax(np.sqrt((P[0]-1.9)**2+(P[2]-29.2)**2)-2.3,np.abs(P[1])-6.4,.7),(-1,-7.5,26),(5,7.5,32.5),'polster',.8)
for y in(-5.6,5.6): iso('kappe%d'%y,lambda P,y=y:smax(np.sqrt((P[0]-1.9)**2+(P[2]-29.2)**2)-2.6,np.abs(P[1]-y)-.6,.2),(-1.5,y-1.5,26),(5.3,y+1.5,32.6),'gold' if ab(5) else 'stahl2',.7)
# Spannbündel aus Seil, Wurfarm mit Löffel
for y in((-4.4,4.4) if not ab(1) else (-5.0,0.,5.0)): iso('buendel%d'%y,lambda P,y=y:smax(np.sqrt((P[0]-10.6)**2+(P[2]-14.4)**2)-3.1-(.35 if ab(1) else 0)-.24*np.cos(4.6*(P[1]+.25*P[0])),np.abs(P[1]-y)-1.9,.4),(6.6,y-2.6,10.4),(14.6,y+2.6,18.4),'seil',.6)
a,b=A(10.6,0,14.6),A(-12.6,0,42.0); balken('arm',a,b,1.5,1.5); z=nrm(b-a)
for t in((.30,.62,.90) if ab(2) else (.90,)): band('armband%d'%int(t*100),a,b,t,1.5,1.5,'gold' if ab(5) else 'stahl2')
for s in(-1,1): rohr([(10.6,1.4*s,17.0),A(*(a+z*13))+A(0,1.5*s,.6)],.38,'seil','zug')
LF=achse(b,b+z)[0]; iso('loeffel',lambda P:smax(smax(ell(P,(0,0,2.0),(4.2,4.2,4.6)),-ell(P,(2.0,0,2.2),(3.3,3.3,3.7)),.3),P[0]-1.0,.3),(-5,-5,-3.5),(3,5,7.5),'leder',.7,LF)
c=LF.w(1.1,0,2.4); q=A(1.2,0,1.0)
if zweig('b'):
    for i,(dx,dy,dz) in enumerate(((-1.9,-1.6,.2),(1.4,-2.0,.1),(-.2,-2.2,2.3),(-2.4,.8,2.0),(2.0,.6,2.2),(0,.4,3.9),(.2,-.6,.2))): kugel(c+q+A(dx,dy,dz),1.75,'stein','steinchen%d'%(i%4))
else:
    kr=4.3 if zweig('a') else 3.5; kk=c+q+A(.2,0,kr*.35); iso('kugel',lambda P:ell(P,kk,(kr,kr,kr))+(0 if zweig('a') else .18*np.sin(1.3*P[0]+.4)*np.sin(1.5*P[2])*np.cos(1.1*P[1])),kk-kr-1,kk+kr+1,'stein',.7)
    if zweig('a'): iso('kugelring',lambda P:smax(ell(P,kk,(kr+.3,)*3),np.abs(P[2]-kk[2]+(P[0]-kk[0])*.5)-.55,.1),kk-kr-1.2,kk+kr+1.2,'stahl2',.7)
if ab(5):
    p=c+q+A(0,0,3); iso('flamme',lambda P:smin(kette(P,[p+A(-2.2,1,-1),p+A(-2.9,.6,3.5),p+A(-1.6,.4,7.5)],[2.6,1.7,.1],.8),smin(kette(P,[p+A(1.4,1,-1),p+A(2.2,.6,3.5),p+A(1.2,.4,9.5)],[2.8,1.9,.1],.8),kette(P,[p+A(3.6,.8,-2),p+A(5.2,.4,1.5),p+A(5.4,.3,4.5)],[1.9,1.2,.1],.6),.8),.8),p-A(7,4,6),p+A(8,5,11),'feuer',.7); GLUT.append((tuple(c+q+A(.5,-3,3)),9.5,'#ff8a2a'))
# Räder vorn, Fahne, Spannhebel, Bedienung
for n,x in(('radvn',12.6),('radhn',-9.4)): rad(n,(x,-7.4,r),r,ab(2))
fahne(16.8,-4.2,13,33); rohr([(-15.0,-5.2,13.2),(-19.3,-6.0,18.6)],.6,'stahl2','hebel'); kugel((-15.0,-5.6,13.0),1.5,'stahl2','hebelnabe')
OHNE|={'flamme','zug'}
knecht_=__import__('belagerung').knecht; knecht_((7.6,-6.0,21.6),-25.0,-1.0)
ausgabe(8)
