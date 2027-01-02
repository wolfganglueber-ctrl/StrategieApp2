# Leichter Reiter (Königreich): Speer, Kapuze. Stufen: 1 Umhang, 2 Rundschild, 3a Säbel, 3b Wurfspeere, 4 Kette und Eisenhut auf dunklem Pferd, 5 Gold. Aufruf siehe stil.py.
from stil import *
VERLAUF.update(fell=('#84685a','#4c382e','#1e1410'),maehne=('#5c5250','#2e2624','#120d0c'),feder=('#d8ccb8','#a5967c','#5f543f')) if ab(4) else VERLAUF.update(fell=('#c98e58','#8f5a30','#4a2a12'),maehne=('#8a7466','#54413a','#241814'),feder=('#fff4dc','#dccba8','#96835e'))
from pferd import *; from mensch import *
sx=schmal(-.6,{'zuegel'})
pl=ab(4); R,K=reiter((-.6,-.4,30.0),40,.92,58,haar=False,farbe='kette' if pl else 'leder',schoss='kette' if pl else 'blau',loewe=False,saum=False,kragen=pl); AM='kette' if pl else 'blau'
if pl: eisenhut(K,'gold' if ab(5) else None); waffenrock(R)
else:
    kapuze(R,K,4.4)
    for i in range(3): z=8.0-i*1.5; rohr([R.w(-.9,-4.62,z+.32),R.w(0,-4.72,z),R.w(.9,-4.62,z-.32)],.15,'naht','naht')
bein('n',(-.2,-3.6,28.6),(4.6,-7.2,22.6),(3.0,-7.4,15.2),ruest=ab(5)); rohr([(1.6,-7.5,13.0),(5.2,-8.1,13.1)],.34,'stahl','buegel')
if ab(1): reitumhang()
if ab(2):   # Rundschild am Sattel
    S0=Rahmen((-8.6,-8.2,24.6),yaw=-10); rr=lambda P:np.sqrt(P[0]**2+P[2]**2)
    iso('rand',lambda P:smax(rr(P)-4.9,np.abs(P[1]-.02*rr(P)**2)-.5,.2),(-5.6,-2,-5.6),(5.6,2.5,5.6),'gold' if ab(5) else 'stahl',.7,S0); iso('feld',lambda P:smax(rr(P)-4.0,np.abs(P[1]+.3-.02*rr(P)**2)-.45,.15),(-5,-2,-5),(5,2,5),'blau',.7,S0); iso('buckel',lambda P:ell(P,(0,-.5,0),(1.5,1.2,1.5)),(-2,-2.4,-2),(2,1.4,2),'gold',.6,S0)
if zweig('a'):   # Säbel in der erhobenen Hand, Zügel in der anderen
    H=A(9.6,-7.4,38.4); z=nrm((.30,-.05,1)); arm('L',R,(4.7,0,9.6),(8.2,-6.8,33.2),H,z,m=AM,schulter=pl); SW=Rahmen(H,stange(H-z,H).M)
    b=[A(x,0,zz) for x,zz in((0,2.0),(1.0,6.5),(1.3,11),(.6,15.5),(-1.6,20.5))]; b=kurve(b,24); n=len(b); w=np.interp(np.linspace(0,1,n),[0,.6,.85,1],[.95,1.15,1.0,.05]); po=[(q[0]-.9*v,q[2]) for q,v in zip(b,w)]+[(q[0]+.9*v,q[2]) for q,v in zip(b[::-1],w[::-1])]; platte('klinge',po,0,.3,'stahl',SW,g=.4); platte('klinge2',[(q[0]+.05,q[2]) for q in b]+[(q[0]+.9*v,q[2]) for q,v in zip(b[::-1],w[::-1])],-.06,.32,'weissstahl',SW,rund=.03,g=.4)
    rohr([SW.w(-2.4,0,1.7),SW.w(0,0,1.9),SW.w(2.4,0,2.2)],[.7,.5,.7],'gold','parier'); rohr([SW.w(0,0,-2.6),SW.w(0,0,2)],.55,'dunkel','heft'); kugel(SW.w(0,0,-2.9),.9,'gold','knauf')
    zh=(6.4,-7.6,31.4); arm('R',R,(-4.7,0,9.6),(-4.4,-7.2,31.0),zh,(.3,-.1,1),m=AM,schulter=pl)
else:
    a,b=A(-8.0,-9.6,26.0),A(24.5,-9.6,52.5); z=nrm(b-a); SP=speer(a,b,.78,8.8,2.1)
    for i in(-1,0,1): rohr([SP.w(.9*math.cos(t),.9*math.sin(t),-2.6+i*.55) for t in np.linspace(0,2*math.pi,25)],.16,'weiss','wickel')
    arm('R',R,(-4.7,0,9.6),(-3.4,-8.0,31.0),a+z*16.5,z,m=AM,schulter=pl); zh=(9.8,-5.2,31.2); arm('L',R,(4.7,0,9.6),(7.4,-3.8,34.0),zh,(.5,-.2,1),m=AM,schulter=pl)
if zweig('b'):   # Wurfspeere auf dem Rücken
    for i,(x,d) in enumerate(((-9.4,-1.6),(-8.0,0),(-6.6,1.6))): u,o=A(x,3.2+i*.3,27.5),A(x+1.2+d,3.2+i*.3,50.5); rohr([u,o],.5,'holz','wurf'); q=nrm(o-u); rohr([o-q*.3,o+q*1.4,o+q*4.6],[.55,1.05,.03],'stahl','wurfspitze')
    rohr([(-10.6,2.6,33),(-5.0,2.6,33.6)],.7,'dunkel','riemen')
rohr(kurve([(23.2,-2.3,29.7),(17,-5.4,27.6),(sx(zh[0]),zh[1],zh[2])],30),.30,'dunkel','zuegel'); OHNE|={'zuegel','schaft','blatt','blatt2','tuelle','klinge','klinge2','parier'}
ausgabe(14)
