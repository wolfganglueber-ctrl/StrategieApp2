# Ritter zu Pferd (Königreich, Stufe 0: Schwert und Schild) im flächigen Stil. Aufruf siehe stil.py.
from stil import *; from pferd import *; from reiter import *
# ---------- Reiter ----------
sx=schmal(-.6,{'zuegel'})
R,K=reiter((-.6,-.4,30.0))
bein('n',(-.2,-3.6,28.6),(4.6,-7.2,22.6),(3.0,-7.4,15.2)); rohr([(1.6,-7.5,13.0),(5.2,-8.1,13.1)],.34,'stahl','buegel')
H=A(9.6,-7.4,38.4); sr=nrm((.30,-.05,1)); arm('L',R,(4.7,0,9.6),(8.2,-6.8,33.2),H,sr)
# Schwert
M=np.stack([nrm(np.cross(A(0,1,0),sr)),np.cross(sr,nrm(np.cross(A(0,1,0),sr))),sr],1); SW=Rahmen(H,M)
platte('klinge',[(-1.15,2.4),(1.15,2.4),(1.0,15.2),(0,18.2),(-1.0,15.2)],0,.3,'stahl',SW); platte('klinge2',[(.02,2.4),(1.15,2.4),(1.0,15.2),(0.02,18.1)],-.06,.32,'stahl2',SW,rund=.03)
rohr([SW.w(-3.1,0,2.1),SW.w(-1.5,0,1.9),SW.w(1.5,0,1.9),SW.w(3.1,0,2.1)],[.75,.55,.55,.75],'gold','parier'); rohr([SW.w(0,0,-2.6),SW.w(0,0,2)],.55,'dunkel','heft'); kugel(SW.w(0,0,-2.9),.95,'gold','knauf')
# Schild am anderen Arm
SC=A(-8.6,-8.2,32.6); arm('R',R,(-4.7,0,9.6),(-9.4,-4.2,32.5),(-6.6,-6.6,31.0),(0,0,1),schulter=True)
SR_=Rahmen(SC,yaw=-14); f0=rund([(-4.7,6.3,1),(-4.6,0),(-3.4,-3.9),(0,-7.6,1),(3.4,-3.9),(4.6,0),(4.7,6.3,1)])
platte('rand',f0,0,.55,'stahl',SR_,.035); platte('feld',[(x*.80,z*.83+.1) for x,z in f0],-.35,.42,'blau',SR_,.035)
platte('sparren',[(-3.3,-2.2),(-3.3,.2),(0,3.3),(3.3,.2),(3.3,-2.2),(0,.9)],-.62,.35,'gold',SR_,.035)
# Zügel zur Hand hin
rohr(kurve([(23.2,-2.3,29.7),(16,-5.2,26.0),(sx(9),-5.6,27.6),(sx(4),-4.6,30.2)],40),.30,'dunkel','zuegel')
OHNE|={'zuegel','klinge','klinge2','parier'}
ausgabe(-25,29,-2.5,59.5,14)
