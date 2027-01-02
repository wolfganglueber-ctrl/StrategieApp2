# Wächter (Königreich, Stufe 0): hoher Schild mit Kreuz, Speer, Spitzhelm. Aufruf siehe stil.py.
from mensch import *
schmal(); stehend()
R,K=reiter((0,0,14),10,1.,40,haar=False,farbe='kette',loewe=False,saum=False); waffenrock(R); umhang(R,-18.6); beine(hosenfarbe='dunkel'); helm(K)
SP=speer((12.2,-7.6,-7.6),(12.2,-7.6,47.5),.85,9.6,2.3); H=(12.2,-7.6,21.5); arm('L',R,(4.7,0,9.6),(9.0,-2.6,17.6),H,(0,0,1),m='kette')
for i in(-1,0,1): rohr([SP.w(.95*math.cos(t),.95*math.sin(t),-2.6+i*.55) for t in np.linspace(0,2*math.pi,25)],.16,'dunkel','wickel')
platte('band',[(-.2,-3.6),(.9,-3.4),(2.9,-6.6),(2.6,-9.6),(1.6,-8.2),(.9,-9.9),(.2,-7.4)],-.9,.2,'blau',SP,g=.4)
arm('R',R,(-4.7,0,9.6),(-9.0,-3.6,19.0),(-6.0,-7.0,17.0),(0,0,1),m='kette')
SR_=Rahmen((-5.0,-9.4,11.6),yaw=-8,s=1.06); f0=rund([(-7.4,12.0,1),(-7.4,1.0),(-6.3,-5.0),(-3.8,-9.6),(0,-13.0,1),(3.8,-9.6),(6.3,-5.0),(7.4,1.0),(7.4,12.0,1)])
platte('rand',f0,0,.55,'stahl',SR_,.022); platte('feld',[(x*.84,z*.89+.2) for x,z in f0],-.35,.42,'blau',SR_,.022)
platte('kreuz',[(-1.15,8.8),(1.15,8.8),(1.15,4.2),(4.4,4.2),(4.4,1.6),(1.15,1.6),(1.15,-7.6),(-1.15,-7.6),(-1.15,1.6),(-4.4,1.6),(-4.4,4.2),(-1.15,4.2)],-.66,.35,'gold',SR_,.022)
for x,z in((-6.75,11.3),(0,11.4),(6.75,11.3),(-6.7,1),(6.7,1),(-4.6,-6.9),(4.6,-6.9)): kugel(SR_.w(x,-.75+.022*x*x,z),.42,'stahl','niete')
OHNE|={'schaft'}
ausgabe(-16,26,-2.4,60)
