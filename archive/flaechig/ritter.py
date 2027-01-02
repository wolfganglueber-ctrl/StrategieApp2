# Ritter zu Pferd (Königreich). Stufen: 0 Schwert, 1 Lanze, 2 Topfhelm, Platten und Rossharnisch, 3a überlange Lanze, 3b größerer Schild, 4 schwarze Rüstung, 5 Ordensritter mit Gold. Aufruf siehe stil.py.
from stil import *
ROSS['harnisch']=ab(2)
if ab(4): VERLAUF.update(fell=('#7c7c88','#3d3d46','#141418'),maehne=('#55555f','#26262c','#0c0c10'),feder=('#8a8a94','#4a4a52','#1c1c22'))
from pferd import *; from mensch import *
# ---------- Reiter ----------
pl=ab(2); sx=schmal(-.6,{'zuegel'}|LANZE)
R,K=reiter((-.6,-.4,30.0),haar=False,farbe='blau',kopf=not pl)
topfhelm(K,'gold' if ab(5) else 'blau') if pl else helm(K,busch='blau',rund_=True)
bein('n',(-.2,-3.6,28.6),(4.6,-7.2,22.6),(3.0,-7.4,15.2),ruest=pl); rohr([(1.6,-7.5,13.0),(5.2,-8.1,13.1)],.34,'stahl','buegel')
sk=1.3 if zweig('b') else 1.
if not ab(1):
    H=A(9.6,-7.4,38.4); sr=nrm((.30,-.05,1)); arm('L',R,(4.7,0,9.6),(8.2,-6.8,33.2),H,sr)
    # Schwert
    M=np.stack([nrm(np.cross(A(0,1,0),sr)),np.cross(sr,nrm(np.cross(A(0,1,0),sr))),sr],1); SW=Rahmen(H,M)
    platte('klinge',[(-1.15,2.4),(1.15,2.4),(1.0,15.2),(0,18.2),(-1.0,15.2)],0,.3,'stahl',SW); platte('klinge2',[(.02,2.4),(1.15,2.4),(1.0,15.2),(0.02,18.1)],-.06,.32,'stahl2',SW,rund=.03)
    rohr([SW.w(-3.1,0,2.1),SW.w(-1.5,0,1.9),SW.w(1.5,0,1.9),SW.w(3.1,0,2.1)],[.75,.55,.55,.75],'gold','parier'); rohr([SW.w(0,0,-2.6),SW.w(0,0,2)],.55,'dunkel','heft'); kugel(SW.w(0,0,-2.9),.95,'gold','knauf')
    zh=(4,-4.6,30.2); SC=A(-8.6,-8.2,32.6); arm('R',R,(-4.7,0,9.6),(-9.4,-4.2,32.5),(-6.6,-6.6,31.0),(0,0,1))
else:
    L0,L1=A(-15,-10.2,32.2),A(36,-10.2,35.0); ld=nrm(L1-L0); H=L0+ld*23.5; lanze(L0,L1,58. if zweig('a') else 46.,ab(5)); arm('R',R,(-4.7,0,9.6),(-4.6,-9.4,32.0),H,ld,ruest=pl)
    zh=(9.8,-5.4,31.0); arm('L',R,(4.7,0,9.6),(7.6,-4.0,33.8),zh,(.5,-.2,1),ruest=pl); SC=A(-11.4,-6.9,30.4)
# Schild
SR_=Rahmen(SC,yaw=-14,s=sk); f0=rund([(-4.7,6.3,1),(-4.6,0),(-3.4,-3.9),(0,-7.6,1),(3.4,-3.9),(4.6,0),(4.7,6.3,1)])
platte('rand',f0,0,.55,'gold' if ab(5) else 'stahl',SR_,.035); platte('feld',[(x*.80,z*.83+.1) for x,z in f0],-.35,.42,'blau',SR_,.035)
platte('sparren',[(-3.3,-2.2),(-3.3,.2),(0,3.3),(3.3,.2),(3.3,-2.2),(0,.9)],-.62,.35,'gold',SR_,.035)
# Zügel zur Hand hin
rohr(kurve([(23.2,-2.3,29.7),(16,-5.6,26.6),(sx(zh[0]),zh[1],zh[2])],40),.30,'dunkel','zuegel')
OHNE|={'zuegel','klinge','klinge2','parier'}
ausgabe(14)
