# Krieger (Königreich, Stufe 0): Streitaxt in beiden Händen, Kettenhemd, Umhang. Aufruf siehe stil.py.
from stil import *
VERLAUF['haar']=('#9a6a3c','#6b4522','#38210e')
from mensch import *
schmal(); stehend()
R,K=reiter((0,0,14),8,1.,40,farbe='kette',loewe=False,saum=False); waffenrock(R); umhang(R,-18.6); beine(hosenfarbe='dunkel')
a,b=A(-1.6,-8.3,12.6),A(13.0,-8.3,47.0); z=nrm(b-a); AX=Rahmen(b,np.stack([nrm(np.cross(A(0,1,0),z)),np.cross(z,nrm(np.cross(A(0,1,0),z))),z],1)); p=lambda t:a+z*t
stab('stiel',a,b,.82); kugel(a,1.0,'dunkel','knauf')
arm('R',R,(-4.7,0,9.6),(-8.6,-4.6,18.2),p(8.5),z,m='kette'); arm('L',R,(4.7,0,9.6),(11.0,-3.6,20.6),p(18.5),z,m='kette')
KL=[(7.3,3.0,1),(8.9,.2),(9.0,-4.8),(6.4,-8.2,1)]
platte('axt',rund([(.3,-1.0,1),(3.8,-1.0),(7.3,3.0,1),(8.9,.2),(9.0,-4.8),(6.4,-8.2,1),(4.0,-5.0),(.3,-4.8,1)]),0,.42,'stahl2',AX,g=.4); platte('schneide',rund([*KL,(7.4,-4.6),(7.4,.2)]),-.1,.45,'stahl',AX,g=.4)
platte('dorn',rund([(-.3,-1.4,1),(-.3,-4.4,1),(-3.6,-4.8),(-6.0,-2.0),(-6.2,2.2,1),(-3.8,-1.2)]),0,.42,'stahl',AX,g=.4)
iso('spitze',lambda P:smax(np.sqrt(P[0]**2+P[1]**2)-np.interp(P[2],[-1,0,8.8],[1.05,1.0,.02]),np.maximum(-1-P[2],P[2]-8.7),.05),(-1.6,-1.6,-1.5),(1.6,1.6,9),'stahl',.5,AX)
iso('zwinge',lambda P:smax(np.sqrt(P[0]**2+P[1]**2)-1.15,np.abs(P[2]+3.1)-2.5,.15),(-1.6,-1.6,-6),(1.6,1.6,0),'stahl2',.6,AX)
OHNE|={'stiel'}
ausgabe(-16,26,-2.4,58)
