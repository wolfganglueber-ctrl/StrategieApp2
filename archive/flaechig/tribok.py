# Tribok (Königreich). Stufen: 1 verstärkter Arm, 2 Schutzschirm, 3a Sprengkugel, 3b Riesenkugel, 4 Bleigewicht, 5 Gold. Aufruf siehe stil.py.
from grob import *
VERLAUF['holz']=HOLZ; VERLAUF['stahl2']=('#8a93a0','#555d69','#23272e'); rm='gold' if ab(5) else 'stahl2'
for y,n in((6.6,'fern'),(-6.6,'nah')): balken(n+'schwelle',(-21,y,2.4),(22,y,2.4),2.3,1.9); balken(n+'schwelle2',(-17,y,7.4),(18.5,y,7.4),1.5,1.4)
for x in(-16,0,17): balken('quer%d'%x,(x,-8,5.0),(x,8,5.0),1.4,1.4)
for x in(-13.0,0.5,13.0): iso('beschlag%d'%x,lambda P,x=x:smax(smax(np.abs(P[0]-x)-.85,np.abs(P[1]+6.6)-2.3,.2),np.abs(P[2]-4.6)-4.7,.2),(x-1.6,-10,-.6),(x+1.6,-3.6,10),'stahl2',.7)
# zwei A-Böcke, Achse
T=51.5
for y,n in((6.0,'fern'),(-6.0,'nah')): balken(n+'bein1',(-11.0,y,7.5),(-.6,y*.72,T+1),2.0,1.6); balken(n+'bein2',(12.0,y,7.5),(1.2,y*.72,T+1),2.0,1.6); balken(n+'riegel',(-8.0,y*.93,27.5),(8.6,y*.93,27.5),1.5,1.2)
iso('achse',lambda P:smax(np.sqrt(P[0]**2+(P[2]-T)**2)-2.4,np.abs(P[1])-7.0,.5),(-3.2,-8,T-3.2),(3.2,8,T+3.2),'stahl2',.8); kugel((0,-7.0,T),1.1,rm,'achskopf')
# Wurfarm, Schlinge, Geschoss
a,b=A(13.5,0,40.6),A(-31.0,0,T+25.3); d=nrm(b-a); balken('arm',a,b,2.1 if ab(1) else 1.8,1.9)
for t in((.06,.20,.45,.62,.80,.97) if ab(1) else (.06,.97)): band('armband%d'%int(t*100),a,b,t,2.1 if ab(1) else 1.8,1.9,rm)
kr=5.2 if zweig('b') else 3.5; kc=A(-32.0,0,T+1.0-(1.5 if zweig('b') else 0))
for s in(-1,1): rohr(kurve([tuple(b+d*-.8),(-32.2+4.2*s,-.5*s,T+15),(-32+kr*.86*s,-.3*s,kc[2]+kr*.35)],24),.42,'seil','schlinge')
iso('tasche',lambda P:smax(np.abs(ell(P,kc,(kr+.5,)*3))-.35,np.maximum(P[2]-kc[2]+.6+((P[0]-kc[0])**2)*-.06,np.abs(P[1]-kc[1])-kr*.55),.2),kc-kr-1.5,kc+kr+1.5,'leder',.7)
iso('kugel',lambda P:ell(P,kc,(kr,kr,kr))+(.15*np.sin(1.3*P[0]+.4)*np.sin(1.5*P[2]) if not zweig('a') else 0),kc-kr-1,kc+kr+1,'kugel' if zweig('a') else 'stein',.7)
if zweig('a'): rohr(kurve([tuple(kc+A(2.0,-1,2.6)),tuple(kc+A(3.8,-1,4.6)),tuple(kc+A(5.6,-1,4.4))],12),.35,'seil','lunte'); GLUT.append((tuple(kc+A(5.8,-1,4.6)),4.6,'#ff8a2a'))
# Gegengewicht
gx=17.5; G=Rahmen((gx,0,26.0)); mg='stahl' if ab(4) else 'holz'
for s in(-1,1): rohr([(13.0,1.2*s,41.0),(gx-4.0*s,1.5*s,33.6)],.7,'stahl2','gehaenge')
iso('kasten',lambda P:smax(smax(np.abs(P[0])-6.3-P[2]*.10,np.abs(P[1])-5.6-P[2]*.08,.5),np.maximum(-7.2-P[2],P[2]-6.8),.5)+(0 if ab(4) else .22*np.exp(-(((P[0]+20)%2.6-1.3)/.16)**2)),(-8.2,-7.4,-8),(8.2,7.4,7.6),mg,.8,G)
for zz in(-4.6,3.4): iso('kastenband%d'%zz,lambda P,zz=zz:smax(smax(np.abs(P[0])-6.65-P[2]*.10,np.abs(P[1])-5.95-P[2]*.08,.5),np.abs(P[2]-zz)-.95,.2),(-8.6,-7.8,zz-1.6),(8.6,7.8,zz+1.6),rm,.8,G)
if not ab(4):
    for i,(x,y,rr) in enumerate(((-3.6,-2.5,2.4),(.4,-3.0,2.9),(4.2,-2.3,2.3),(-1.6,2,2.6),(3,2.2,2.6))): kugel(G.w(x,y,6.9),rr,'stein','brocken%d'%i)
# Schutzschirm
if ab(2):
    S_=Rahmen((-12.5,-10.8,11.2),yaw=-4); po=[(-6.8,-10.6),(6.8,-10.6),(6.8,7.2),(3.4,10.6),(0,8.6),(-3.4,10.6),(-6.8,7.2)]; iso('schirm',lambda P,f=vieleck([po]):smax(f(P[0],P[2]),np.abs(P[1])-.7,.2)+.2*np.exp(-(((P[0]+20.4)%3.4-1.7)/.16)**2),(-7.6,-1.6,-11.4),(7.6,1.6,11.6),'holz',.8,S_)
    for zz in(-7.0,4.4): platte('schirmband%d'%zz,[(-7.1,zz-.8),(7.1,zz-.8),(7.1,zz+.8),(-7.1,zz+.8)],-.7,.4,rm,S_)
    platte('schirmzeichen',rund([(-3.0,3.0,1),(3.0,3.0,1),(2.8,-1.6),(0,-5.4,1),(-2.8,-1.6)]),-.95,.4,'blau',S_)
fahne(21.0 if ab(2) else -15.5,-7.6,4,31 if ab(2) else 33,10,6.5)
rohr([(-21.6,-5.8,21.6),(-15.5,-5.0,18.4),(-11.0,-4.6,14.0)],.42,'seil','leine')
OHNE|={'schlinge','leine'}
knecht_=__import__('belagerung').knecht; knecht_((7.6,-6.0,21.6),-27.0,-1.0)
ausgabe(8)
