# Gesatteltes Pferd (+X vorn), wird durch den Import gebaut. Fellfarbe vorher über VERLAUF['fell'|'maehne'|'feder'] ändern.
from stil import *
# ---------- Pferd (+X vorn) ----------
def leib(P):
    d=smin(ell(P,(0,0,20.6),(11,5.3,6.3)),ell(P,(8.5,0,21),(6.2,5.1,7)),3.); d=smin(d,ell(P,(-9,0,21.6),(6.6,5.5,7)),3.)
    return d
def hals(P):
    Q=(P[0],P[1]*1.35,P[2]); return kette(Q,[(9.5,0,23),(13.5,0,30),(16.6,0,36.2)],[6.0,4.3,3.1],2.)
def haupt(P):
    Q=(P[0],P[1]*1.25,P[2]); d=kette(Q,[(17.0,0,36.6),(20.6,0,33.0),(24.0,0,28.9)],[3.2,2.5,2.05],1.); d=smin(d,ell(Q,(18.6,0,33.6),(2.9,2.6,3.3)),1.); return smin(d,ell(Q,(24.3,0,28.3),(1.9,2.3,1.7)),.8)
def ohr(P,k): return smax(cap(P,(16.0,1.3*k,38.4),(17.1,1.8*k,43.2),1.55,.15),-cap(P,(17.0,1.3*k-.5,38.8),(17.9,1.7*k-.7,42.3),.8,.1),.1)
def bein_v(P,y,dx=0): return kette(P,[(9.2,y*.8,19),(10.4+dx,y,11),(9.9+dx,y,4.6),(10.4+dx,y,2.2)],[3.5,1.95,1.35,1.5],1.)
def bein_h(P,y,dx=0): return kette(P,[(-9.6,y*.75,19.5),(-8.2+dx*.5,y,14.6),(-12.2+dx,y,9.6),(-11.4+dx,y,4.4),(-10.9+dx,y,2.2)],[4.6,3.1,1.8,1.35,1.5],1.)
iso('pferd',lambda P:smin(smin(leib(P),hals(P),2.5),smin(haupt(P),np.minimum(ohr(P,-1),ohr(P,1)),.5),1.5),(-17,-7,11),(27,7,43.5),'fell',1.2)
for n,f,y,dx,x in(('vn',bein_v,-3.3,0,10.4),('vf',bein_v,3.3,3.4,10.4),('hn',bein_h,-3.5,0,-10.9),('hf',bein_h,3.5,2.8,-10.9)):
    iso('bein'+n,lambda P,f=f,y=y,dx=dx:smax(f(P,y,dx),P[2]-(22 if y>0 else 21.5),.8),(x+dx-7.5,y-5,1.2),(x+dx+7.5,y+5,24),'fell',1.1)
    c=x+dx; iso('huf'+n,lambda P,c=c,y=y:smax(np.sqrt((P[0]-c-.35-(1.9-P[2])*.28)**2+(P[1]-y)**2)-(2.25-.28*P[2]),np.abs(P[2]-.95)-.95,.15),(c-3,y-3,-.2),(c+4,y+3,2.2),'huf',.8)
    def behang(P,c=c,y=y): w=np.arctan2(P[1]-y,P[0]-c); return smax(np.sqrt((P[0]-c+.1)**2+(P[1]-y)**2)-np.interp(P[2],[1.2,2.5,5.6],[2.35,2.0,1.2])-.16*np.cos(7*w),np.maximum(1.45-P[2]+.25*np.cos(7*w),P[2]-5.4),.3)
    iso('behang'+n,behang,(c-3.2,y-3.2,.8),(c+3.2,y+3.2,5.8),'feder',.8)
# Mähne: Strähnen fallen auf die Betrachterseite, Schopf zwischen den Ohren
kamm=kurve([(8.0,0,31.2),(10.8,0,34.6),(13.2,0,38.0),(15.6,0,39.9)],30)
def maehne(P):
    d=None
    for i,t in enumerate(np.linspace(0,1,8)):
        q=kamm[int(t*(len(kamm)-1))]; l=5.6-1.6*t; e=cap(P,(q[0]+.6,-.4,q[2]),(q[0]-.9,-2.6,q[2]-.8),1.35,1.3); e=smin(e,kette(P,[(q[0]-.3,-2.2,q[2]-.4),(q[0]+.2,-3.9+.9*t,q[2]-l*.55),(q[0]-1.1,-4.1+1.1*t,q[2]-l)],[1.35,1.05,.12],.4),.4); d=e if d is None else smin(d,e,.18)
    return smin(d,kette(P,[(16.2,-.2,40),(18.2,-1.0,38.8),(19.2,-1.5,36.9)],[1.2,.9,.12],.4),.4)
iso('maehne',maehne,(3.5,-6,24),(20.5,2,42.5),'maehne',.9)
iso('schweif',lambda P:smin(kette(P,[(-14.6,0,25.2),(-18.0,-.3,23.6),(-20.2,-.6,17),(-19.6,-.8,10.5),(-21.2,-.8,5.8)],[1.3,2.0,2.5,1.9,.12],1.),kette(P,[(-18,-.9,20),(-18.2,-1.6,13),(-17.6,-1.4,8.6)],[1.5,1.5,.12],.6),.35),(-24,-4.5,5),(-12.5,3,28),'maehne')
# Auge, Nüster, Maul
def farbfleck(n,f,c,r,m,t=.06,g=.35): iso(n,lambda P:smax(f(P)-t,ell(P,c,r),.03),A(*c)-A(*r)-.4,A(*c)+A(*r)+.4,m,g)
farbfleck('auge',haupt,(19.3,-2.3,35.0),(.78,1.5,.62),'iris'); kugel((19.45,-2.42,35.3),.17,'weiss','glanz')
rohr([(18.2,-2.35,35.6),(19.1,-2.45,36.0),(20.3,-2.2,35.55)],[.1,.2,.1],'maehne','lid')
farbfleck('nuester',haupt,(25.2,-1.5,29.3),(.5,1.2,.38),'iris'); 
farbfleck('maul',haupt,(24.0,-1.6,27.6),(1.7,1.3,.16),'iris')
# Zaumzeug: Ringe um den Kopf, goldene Rosetten, Zügel
def ring(n,f,c,nn,b,m='blau',t=.28,r=6): nn=nrm(nn); iso(n,lambda P:smax(f(P)-t,np.abs(sum((P[i]-c[i])*nn[i] for i in range(3)))-b,.1),A(*c)-r,A(*c)+r,m,.7)
ring('zaum1',haupt,(22.0,0,31.2),(.66,0,-.75),.5,r=3.8); ring('zaum2',haupt,(18.2,0,36.2),(.95,0,.30),.5,r=5)
rohr([(18.0,-2.75,34.2),(19.6,-2.55,32.7),(21.4,-2.25,31.6)],.42,'blau','zaum3')
for c in((17.9,-2.85,34.4),(21.7,-2.2,31.3)): kugel(c,.62,'gold','rosette')
# Satteldecke mit Goldsaum, Brustgurt, Sattel
rumpf2=lambda P:smin(leib(P),hals(P),2.5)
if ROSS.get('harnisch'):   # Rossdecke bis zu den Knien, Stahl an Hals und Stirn
    kl=lambda P:smin(ell(P,(0,0,20.6),(13,6.8,6.6)),smin(ell(P,(8.0,0,21),(7.6,6.0,7.2)),ell(P,(-8.8,0,21.2),(8.0,7.7,7.4)),2.),3.)
    def tuch(P,o=0.): z=np.maximum(P[2],20.5); w=np.arctan2(P[1]*1.8,P[0]); d=kl((P[0]/(1+np.clip(20.5-P[2],0,14)*.008),P[1]/(1+np.clip(20.5-P[2],0,14)*.014),z))-.35-o+np.clip(20.5-P[2],0,1)*0-.22*np.cos(13*w)*np.clip((20-P[2])/12,0,1); return d,w
    zack=lambda w:1.5*np.abs(((w*13/np.pi)%2)-1)
    iso('rossdecke',lambda P:(lambda d,w:smax(smax(np.abs(d+.4)-.4,7.6+zack(w)-P[2],.15),P[0]+(P[2]-20)*.55-12.5,.3))(*tuch(P)),(-19,-11,6.5),(18,11,31),'blau',1.0)
    iso('rossborte',lambda P:(lambda d,w:smax(smax(np.abs(d+.25)-.42,np.abs(P[2]-10.4-zack(w)*.25)-.5,.12),P[0]+(P[2]-20)*.55-12.5,.3))(*tuch(P,.12)),(-19,-11,8),(18,11,12.5),'gold',.9)
    hl=lambda P:smin(hals(P),leib(P),2.5); iso('halsblech',lambda P:smax(smax(np.abs(hl(P)-.3)-.35,-(P[0]-7.5+(P[2]-22)*-.28),.2),(P[2]-35.5)*.8+(P[0]-15)*.55,.2)-.12*np.cos(2.4*(P[2]*.8+P[0]*.6)),(3,-8,14),(21,8,38),'stahl',.9)
    sn=A(.72,0,.69); iso('rosstirn',lambda P:smax(haupt(P)-.38,.9-((P[0]-20.3)*sn[0]+(P[2]-33.0)*sn[2]),.2),(15.5,-4,26.5),(27.5,4,41),'stahl',.7); kugel((20.9,0,36.3),.1,'gold','zier')
else:
    dk=lambda P,a:smax(smax(np.abs(P[0]+1.2)-7.2-a+(P[2]-20)*.05,14.9-a-P[2],.6),0*P[0]+P[2]-40,.1)
    iso('decke',lambda P:smax(np.abs(rumpf2(P)-.35)-.35,dk(P,0),.15),(-10,-7.5,13.5),(8,7.5,30),'blau'); iso('borte',lambda P:smax(np.abs(rumpf2(P)-.25)-.28,dk(P,1.05),.15),(-11,-7.5,12.5),(9,7.5,30),'gold')
    ring('brust',lambda P:smin(leib(P),hals(P),2.5),(10.5,0,22.5),(.55,0,-.84),.75,'dunkel',.3,9.5)
iso('sattel',lambda P:smin(ell(P,(-.5,0,27.6),(5.2,4.0,1.9)),kette(P,[(-5.0,-2.2,28.4),(-5.9,0,30.6),(-5.0,2.2,28.4)],[1.0,1.2,1.0],.6),.9),(-8.5,-5.5,24.8),(6,5.5,33),'leder')
