# Krieger (Königreich): Streitaxt, Kettenhemd, Helm. Stufen: 1 langer Waffenrock, 2 Eisenhut, 3a Doppelaxt, 3b großer Schild, 4 schwarze Platten, 5 Topfhelm. Aufruf siehe stil.py.
from stil import *
VERLAUF['haar']=('#9a6a3c','#6b4522','#38210e')
from mensch import *
schmal(); stehend()
pl=ab(4); R,K=reiter((0,0,14),8,1.,40,haar=False,farbe='stahl' if pl else 'kette',loewe=False,saum=False,kopf=not ab(5)); waffenrock(R,lang=2.2 if ab(1) else 0); umhang(R,-18.6); beine(hosenfarbe='dunkel',ruest=pl)
if ab(1):
    for x in(-1.7,1.7): rohr([R.w(x,-5.62,1.0),R.w(x,-5.62,-7.0)],.14,'gold','naht')
if ab(5): topfhelm(K,'gold')
elif ab(2): eisenhut(K)
else: helm(K,band='leder',rund_=True)
if zweig('b'):   # Schildkämpfer: Axt in einer Hand, Schild am anderen Arm
    a,b=A(9.0,-7.4,11.5),A(15.6,-7.4,44.0); AX=stange(a,b); z=nrm(b-a); arm('L',R,(4.7,0,9.6),(10.6,-3.0,17.4),a+z*11.0,z,m='kette',ruest=pl); arm('R',R,(-4.7,0,9.6),(-9.0,-3.6,19.0),(-6.0,-7.0,17.0),(0,0,1),m='kette',ruest=pl); schild((-5.4,-9.4,13.6),s=.92,zeichen='sparren')
else:
    a,b=A(-1.6,-8.3,12.6),A(13.0,-8.3,47.0); AX=stange(a,b); z=nrm(b-a); arm('R',R,(-4.7,0,9.6),(-8.6,-4.6,18.2),a+z*8.5,z,m='kette',ruest=pl); arm('L',R,(4.7,0,9.6),(11.0,-3.6,20.6),a+z*18.5,z,m='kette',ruest=pl)
stab('stiel',a,b,.82); kugel(a,1.0,'gold' if ab(5) else 'dunkel','knauf'); axtkopf(AX,zweig('a'),1.15 if ab(5) else 1.)
OHNE|={'stiel'}
ausgabe()
