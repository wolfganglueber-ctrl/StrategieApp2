# Drache (Königreich). Stufen: 1 Brustpanzer, 2 Glutatem, 3a Flammenstrahl, 3b Panzer an Hals und Stirn, 4 größere Schwingen, 5 Ahnendrache mit Goldhörnern. Aufruf siehe stil.py.
from grob import *
HK=[(5.5,0,21.5),(10.2,0,29.5),(11.4,0,37.5),(14.6,0,44.2)]
def hals(P): return kette((P[0],P[1]*1.12,P[2]),HK,[7.4,5.0,3.9,3.7],2.2)
def kopfo(P): # Oberkopf mit Schnauze
    Q=(P[0],P[1]*1.05,P[2]); d=smin(ell(Q,(15.6,0,45.6),(4.9,4.3,3.9)),kette(Q,[(17.5,0,45.2),(23.0,0,43.8),(26.6,0,43.0)],[3.5,2.6,2.0],1.),1.5)
    for k in(-1,1): d=smin(d,kette(P,[(15.0,3.4*k,47.6),(18.6,3.1*k,48.0),(21.0,2.1*k,46.4)],[.9,1.0,.5],.4),.7); d=smin(d,ell(P,(26.4,1.2*k,44.2),(1.3,.9,.9)),.5)
    return d
def leib(P):
    d=smin(ell(P,(-6.5,0,14.5),(10.5,7.2,8.6)),ell(P,(4.5,0,18.5),(8.6,7.0,8.4)),4.); d=smin(d,hals(P),2.5); d=smin(d,smax(kopfo(P),41.6-P[2]-(P[0]-20)*.10,.4),1.2)
    return smin(d,kette((P[0],P[1]*1.05,P[2]),[(-12,0,12.0),(-21.5,-.5,5.0),(-30.5,-1.5,4.2),(-36.0,-2.0,10.5),(-35.4,-2.0,19.5)],[6.0,3.8,2.6,1.8,1.1],3.),3.)
iso('leib',leib,(-39.5,-8.5,1),(29.5,8.5,50),'drache',1.35)
iso('unterkiefer',lambda P:smax(kette((P[0],P[1]*1.05,P[2]),[(15.4,0,41.4),(20.0,0,38.9),(24.6,0,37.6)],[2.8,2.1,1.5],.8),P[2]-40.9+(P[0]-16)*.34,.35),(12,-4,34.5),(27,4,43.5),'drache',.9)
# heller Bauch: Streifen vorn am Hals und an der Brust, mit Rillen
iso('bauch',lambda P:smax(smax(leib(P)-.28+.16*np.exp(-(((P[2]*.95-P[0]*.25)%2.6-1.3)/.22)**2),-(P[0]-np.interp(P[2],[10,16,22,30,38,41],[7.5,9.6,10.8,12.6,13.6,16.0])),.3),np.maximum(P[2]-40.6,9-P[2]),.3),(5,-8,8),(20,8,42),'dbauch',.9)
# Zähne, Auge, Nüstern, Hörner
for x in(19.4,21.9,24.4,26.4):
    for k in(-1,1): z0=41.8+(x-20)*.1; rohr([(x,(2.6-(x-19)*.16)*k,z0+.3),(x+.2,(2.6-(x-19)*.16)*k,z0-2.0)],[.62,.05],'zahn','zahn')
for x in(20.6,23.2): rohr([(x,-1.9,38.9-(x-20.6)*.35),(x+.2,-1.95,41.0-(x-20.6)*.35)],[.55,.05],'zahn','zahn')
auge('auge',leib,(18.6,-3.5,46.2),(1.25,1.6,.85),(.15,0,0)); iso('nuester',lambda P:smax(leib(P)-.1,ell(P,(26.9,-1.8,44.3),(.6,1.2,.38)),.03),(25.5,-3.5,43.2),(28.3,0,45.4),'iris',.35)
for k in(-1,1):
    hk=kurve([(13.4,2.4*k,48.6),(10.4,3.9*k,51.4),(6.6,4.9*k,55.6),(5.4,5.2*k,60.5)],24); rohr(hk,np.interp(np.linspace(0,1,len(hk)),[0,.5,1],[1.75,1.15,.06]),'gold' if ab(5) else 'horn','horn')
    rohr([(12.6,3.6*k,44.6),(9.2,5.0*k,45.6),(6.6,5.6*k,47.6)],[1.2,.8,.05],'gold' if ab(5) else 'horn','horn2')
# Rückenzacken vom Nacken bis zum Schwanz, Schwanzspitze
rk=kurve([(11.0,0,47.6),(7.6,0,39.0),(5.4,0,31.5),(0,0,26.8),(-7,0,23.4),(-14,0,17.4),(-21.5,-.5,8.8),(-29.5,-1.4,6.8),(-34.2,-2,10.8)],160); rk=np.array(rk)
for i,t in enumerate(np.linspace(.04,.97,15)):
    j=int(t*(len(rk)-1)); p=rk[j]; d=nrm(rk[min(j+2,len(rk)-1)]-rk[max(j-2,0)]); q=A(d[2],0,-d[0]); q=q if q[2]>0 or j<60 else -q; q=-q if (q@A(-.5,0,1))<0 else q; l=3.6 if t<.6 else 2.8
    R=Rahmen(p-q*.9,np.stack([d,A(0,1,0),q],1)); platte('zacke%d'%i,[(-1.9,0),(1.5,0),(1.9,l+.6)],0,.55,'gold' if ab(5) and i%2==0 else 'knochen',R,rund=.25,g=.6)
SP=Rahmen((-35.3,-2,19.0),yaw=0); platte('schwanzspitze',[(0,-1.2),(4.6,1.0),(.2,10.0),(-4.6,1.0)],0,.7,'gold' if ab(5) else 'knochen',SP,rund=.3,g=.7)
# Beine
def fuss(P,x,y):
    d=ell(P,(x+1.2,y,1.7),(3.2,2.5,1.8))
    for a,l in((-30,5.2),(0,5.8),(30,5.2)): w=math.radians(a); d=smin(d,cap(P,(x+1,y,1.6),(x+math.cos(w)*l,y+math.sin(w)*l*.8,1.15),1.3,1.05),.5)
    return d
for n,k,dx in(('vf',1,3.2),('hf',1,3.0),('vn',-1,0),('hn',-1,0)):
    y=6.0*k
    if n[0]=='h': x=-5.0+dx; f=lambda P,x=x,y=y,k=k:smin(smin(ell(P,(x-3.4,y,12.0),(6.6,3.7,8.6)),kette(P,[(x+.5,y+.6*k,7.5),(x-4.6,y+.9*k,5.2),(x-1.8,y+.9*k,2.2)],[3.9,2.6,2.0],1.),1.2),fuss(P,x-.4,y+.9*k),.8); lo,hi=(x-11.5,y-5.5,-.2),(x+8,y+5.5,22)
    else: x=10.2+dx; f=lambda P,x=x,y=y,k=k:smin(kette(P,[(x-3.2,y*.72,19.5),(x-.6,y+.3*k,11.0),(x-1.2,y+.3*k,2.6)],[4.4,2.9,2.1],1.2),fuss(P,x-1.2,y+.3*k),.8); lo,hi=(x-9,y-6,-.2),(x+7.5,y+6,25)
    iso('bein'+n,lambda P,f=f:smax(f(P),-P[2],.2),lo,hi,'drache',1.1); fx=(x-.4) if n[0]=='h' else x-1.2; fy=y+(.9*k if n[0]=='h' else .3*k)
    for a,l in((-30,5.2),(0,5.8),(30,5.2)): w=math.radians(a); rohr([(fx+math.cos(w)*(l+.5),fy+math.sin(w)*(l+.5)*.8,1.5),(fx+math.cos(w)*(l+2.6),fy+math.sin(w)*(l+2.6)*.8,.4)],[.8,.05],'zahn','kralle')
# Schwingen: Arm, Finger und gespannte Haut mit eingezogenem Rand
gs=1.16 if ab(4) else 1.
def schwinge(n,y,dx,dz):
    W=lambda x,z:(2+dx+(x-2)*gs,25+dz+(z-25)*gs); wz,el=W(2,25),W(-1.0,45); sp=[W(-29,56),W(-32.5,38.5),W(-21.5,22.5),W(-6,19)]
    rand=[el]
    for i,q in enumerate(sp):
        v=rand[-1] if i==0 else sp[i-1]; m=(A(*v)+A(*q))/2; zi=A(*el); e=m+(zi-m)*(.10 if i==0 else .24); rand+=([tuple(v)] if 0 else [])+[tuple((A(*v)*(1-t)**2+2*e*t*(1-t)+A(*q)*t*t)) for t in np.linspace(0,1,9)[1:]]
    po=rand+[wz]; b=lambda P:-.008*((P[0]-el[0])**2)*.25
    f=vieleck([po]); iso(n+'haut',lambda P:smax(f(P[0],P[2]),np.abs(P[1]-y-np.sign(y)*.9*np.cos(.42*(P[0]*.5+P[2])))-.35,.12),(min(q[0] for q in po)-1,y-2.2,min(q[1] for q in po)-1),(max(q[0] for q in po)+1,y+2.2,max(q[1] for q in po)+1),'haut2',.8)
    fy=y-.9; p3=lambda q,o=0.:(q[0],fy+o,q[1])
    rohr([(wz[0]+1.5,y*.45,wz[1]-4.5),p3(wz),p3(((wz[0]+el[0])/2+1.1,(wz[1]+el[1])/2)),p3(el)],[2.6,2.0,1.55,1.35],'drache',n+'arm')
    for q in sp[:3]: m=(A(*el)+A(*q))/2+A(0,1.6); rohr(kurve([p3(el),p3(m),p3(q)],20),np.linspace(1.05,.32,len(kurve([(0,0,0)]*3,20))),'knochen',n+'finger')
    rohr([p3(el),p3((el[0]+2.2,el[1]+3.8))],[1.1,.05],'gold' if ab(5) else 'zahn',n+'klaue')
schwinge('fern',5.2,6.5,2.0); schwinge('nah',-7.4,0,0)
# Feueratem
k=1.0+(.35 if ab(2) else 0)+(.35 if zweig('a') else 0); fm=A(25.6,-.4,39.9)
if zweig('a'):
    fk=lambda P,s:smin(kette(P,[(23.5,-.6,40.0),(30,-.8,39.6),(36.5,-1.0,41.4),(42.0,-1.0,45.4)],[1.5*s,2.7*s,2.1*s,.1],1.),kette(P,[(29,-.8,38.8),(35.0,-.9,37.2),(40.0,-.9,38.4)],[2.1*s,1.5*s,.1],.8),.8)
    iso('flamme',lambda P:fk(P,1.15),(20,-5,33),(43.5,4,47),'feuer',.7); iso('flamme2',lambda P:fk((P[0]*1.06-1.4,P[1]+2.6,P[2]),.62),(20,-7,34),(42,2,46),'feuer2',.6); GLUT.append(((31,-1.5,40),11,'#ff7a1a'))
else:
    iso('flamme',lambda P:ell(P,fm,(2.9*k,2.2*k,2.3*k)),fm-5*k,fm+5*k,'feuer',.6); iso('flamme2',lambda P:ell(P,fm+A(.3,-1.6*k,0),(1.7*k,1.0*k,1.35*k)),fm-5*k,fm+5*k,'feuer2',.5); GLUT.append((tuple(fm+A(0,-1,0)),7.0*k,'#ff7a1a'))
# Rüstung
rm='gold' if ab(5) else 'stahl2'
if ab(1):   # Brustpanzer
    pz=lambda P:smax(-(P[0]-2.6-(P[2]-20)*-.22),np.maximum(13.2-P[2],(P[2]-27.5)*.9+(P[0]-9)*.45),.3)
    iso('panzer',lambda P:smax(np.abs(leib(P)-.55)-.5,pz(P),.25)-.13*np.cos(2.0*(P[2]+P[0]*.35)),(-1,-9,11),(18,9,31),'stahl',1.); iso('panzerrand',lambda P:smax(np.abs(leib(P)-.65)-.6,np.abs(pz(P)+.45)-.45,.2),(-1.5,-9.5,11),(18.5,9.5,31.5),rm,1.)
if zweig('b'):   # Halsringe und Stirnplatte
    for i,t in enumerate((.36,.50,.64,.78)):
        q=kurve(HK,60); j=int(t*(len(q)-1)); c=A(*q[j]); d=nrm(A(*q[min(j+11,len(q)-1)])-A(*q[max(j-11,0)])); iso('halsring%d'%i,lambda P,c=c,d=d:smax(np.abs(hals(P)-.55)-.5,np.abs(sum((P[m]-c[m])*d[m] for m in range(3)))-1.45,.25),c-8,c+8,'stahl',.9)
    iso('stirn',lambda P:smax(kopfo(P)-.45,1.9-((P[0]-20)*.28+(P[2]-44.6)*.96),.25),(12,-4.6,44),(29,4.6,51),'stahl',.8)
OHNE|={'flamme','flamme2'}
ausgabe(10)
