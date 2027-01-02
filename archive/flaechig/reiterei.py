# Leichter Reiter (Königreich, Stufe 0): Speer, Kapuze, braunes Pferd. Aufruf siehe stil.py.
from stil import *
VERLAUF.update(fell=('#c98e58','#8f5a30','#4a2a12'),maehne=('#8a7466','#54413a','#241814'),feder=('#fff4dc','#dccba8','#96835e'))
from pferd import *; from mensch import *
sx=schmal(-.6,{'zuegel'})
R,K=reiter((-.6,-.4,30.0),40,.92,58,haar=False,farbe='leder',schoss='blau',loewe=False,saum=False,kragen=False); kapuze(R,K,4.4)
for i in range(3): z=8.0-i*1.5; rohr([R.w(-.9,-4.62,z+.32),R.w(0,-4.72,z),R.w(.9,-4.62,z-.32)],.15,'naht','naht')
bein('n',(-.2,-3.6,28.6),(4.6,-7.2,22.6),(3.0,-7.4,15.2)); rohr([(1.6,-7.5,13.0),(5.2,-8.1,13.1)],.34,'stahl','buegel')
a,b=A(-8.0,-9.6,26.0),A(24.5,-9.6,52.5); z=nrm(b-a); SP=speer(a,b,.78,8.8,2.1)
for i in(-1,0,1): rohr([SP.w(.9*math.cos(t),.9*math.sin(t),-2.6+i*.55) for t in np.linspace(0,2*math.pi,25)],.16,'weiss','wickel')
arm('R',R,(-4.7,0,9.6),(-3.4,-8.0,31.0),a+z*16.5,z,schulter=False); arm('L',R,(4.7,0,9.6),(7.4,-3.8,34.0),(9.8,-5.2,31.2),(.5,-.2,1),schulter=False)
rohr(kurve([(23.2,-2.3,29.7),(17,-5.0,27.6),(sx(9.8),-5.2,31.2)],30),.30,'dunkel','zuegel'); OHNE|={'zuegel','schaft','blatt','blatt2','tuelle'}
ausgabe(-25,35,-2.5,61,14)
