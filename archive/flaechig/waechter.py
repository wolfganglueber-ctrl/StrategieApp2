# Wächter (Königreich): hoher Schild mit Kreuz, Speer, Spitzhelm. Stufen: 1 größerer Schild, 2 Hellebarde, 3a Schildwall, 3b lange Pike, 4 schwarze Platten und Topfhelm, 5 Gold. Aufruf siehe stil.py.
from mensch import *
schmal(); stehend()
pl=ab(4); R,K=reiter((0,0,14),10,1.,40,haar=False,farbe='stahl' if pl else 'kette',loewe=False,saum=False,kopf=not pl); waffenrock(R); umhang(R,-18.6); beine(hosenfarbe='dunkel',ruest=ab(3))
topfhelm(K,'gold' if ab(5) else 'blau') if pl else helm(K)
o=(60 if zweig('b') else 47.5); a,b=(12.2,-7.6,-7.6),(12.2,-7.6,o)
if ab(2): SP=stange(a,b); stab('schaft',a,b,.85); axtkopf(SP,False,1.1 if ab(5) else 1.)
else: SP=speer(a,b,.85,9.6,2.3)
H=(12.2,-7.6,21.5); arm('L',R,(4.7,0,9.6),(9.0,-2.6,17.6),H,(0,0,1),m='kette',ruest=ab(3))
if not ab(2):
    for i in(-1,0,1): rohr([SP.w(.95*math.cos(t),.95*math.sin(t),-2.6+i*.55) for t in np.linspace(0,2*math.pi,25)],.16,'dunkel','wickel')
t=-5.5 if ab(2) else 0
platte('band',[(x,z+t) for x,z in((-.2,-3.6),(.9,-3.4),(2.9,-6.6),(2.6,-9.6),(1.6,-8.2),(.9,-9.9),(.2,-7.4))],-.9,.2,'blau',SP,g=.4)
arm('R',R,(-4.7,0,9.6),(-9.0,-3.6,19.0),(-6.0,-7.0,17.0),(0,0,1),m='kette',ruest=ab(3))
k=1.06*(1.08 if ab(1) else 1)*(1.12 if zweig('a') else 1); schild((-5.0-(k-1.06)*4,-9.4,11.6-(k-1.06)*4),s=k)
OHNE|={'schaft'}
ausgabe()
