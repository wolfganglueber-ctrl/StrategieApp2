# Werkzeug für Maschinen und Ungeheuer: Balken, Räder, Fahne, Krone, Ketten auf einer Oberfläche.
from stil import *
def achse(a,b):
    z=nrm(A(*b)-A(*a)); y=A(0,1,0); x=np.cross(y,z); x=nrm(x) if np.linalg.norm(x)>.05 else A(1,0,0); return Rahmen(a,np.stack([x,np.cross(z,x),z],1)),float(np.linalg.norm(A(*b)-A(*a)))
def balken(n,a,b,w=1.6,h=1.6,m='holz',r=.5):
    """Kantholz von a nach b mit halber Breite w (Bildebene) und h (Tiefe)."""
    R,L=achse(a,b); iso(n,lambda P:smax(smax(np.abs(P[0])-w,np.abs(P[1])-h,r),np.abs(P[2]-L/2)-L/2,r),(-w-.6,-h-.6,-.6),(w+.6,h+.6,L+.6),m,.9,R)
def band(n,a,b,t,w,h,m='stahl2',l=.8):
    """Eisenband um einen Balken a→b an der Stelle t (0–1)."""
    R,L=achse(a,b); iso(n,lambda P:smax(smax(np.abs(P[0])-w-.3,np.abs(P[1])-h-.3,.4),np.abs(P[2]-L*t)-l,.2),(-w-1,-h-1,L*t-l-.6),(w+1,h+1,L*t+l+.6),m,.7,R)
def rad(n,c,r,eisen=False):
    """Speichenrad in der x/z-Ebene."""
    R=Rahmen(c); q=lambda P:np.sqrt(P[0]**2+P[2]**2); lo,hi=(-r-1,-2.6,-r-1),(r+1,2.6,r+1)
    iso(n,lambda P:smax(q(P)-r+.7,np.abs(P[1])-.55,.15),lo,hi,'holz',.9,R); iso(n+'reif',lambda P:smax(np.abs(q(P)-r+.55)-.75,np.abs(P[1])-1.15,.25),lo,hi,'stahl' if eisen else 'stahl2',.9,R)
    iso(n+'speiche',lambda P:(lambda w:smax(smax(np.abs(q(P)*np.sin(((w+np.pi/8)%(np.pi/4))-np.pi/8))-.55,np.abs(P[1])-.95,.2),q(P)-r+1.2,.2))(np.arctan2(P[2],P[0])),lo,hi,'dunkel',.8,R); iso(n+'nabe',lambda P:ell(P,(0,0,0),(1.7,2.0,1.7)),(-2.2,-2.5,-2.2),(2.2,2.5,2.2),'gold' if ab(5) else 'stahl2',.8,R)
def fahne(x,y,z0,z1,l=9.,b=5.5):
    rohr([(x,y,z0),(x,y,z1)],.5,'dunkel','mast'); kugel((x,y,z1+.5),.85,'gold','mast'); platte('fahne',[(x+.3,z1-.3),(x+l*.5,z1-.9),(x+l,z1-b*.5),(x+l*.5,z1-b*.85),(x+.3,z1-b)],y,.25,'blau',g=.5)
def auge(n,f,c,r,v,pup=True,m='gelb',t=.10):
    """Flaches Auge auf der Oberfläche f: Mitte c, Radien r, Pupille senkrecht geschlitzt."""
    c=A(*c); iso(n,lambda P:smax(f(P)-t,ell(P,c,r),.03),c-A(*r)-.5,c+A(*r)+.5,m,.35)
    if pup: p=(r[0]*.28,r[1],r[2]*.82); iso(n+'p',lambda P:smax(f(P)-t-.08,ell(P,c+A(*v),p),.03),c-A(*r)-.5,c+A(*r)+.5,'iris',.3)
def krone(R,r,h=3.4,m='krone',z=0.):
    """Zackenkrone: Ring mit Halbmesser r im Rahmen R, Zacken nach oben."""
    def f(P): q=np.sqrt(P[0]**2+P[1]**2); w=np.arctan2(P[1],P[0]); return smax(np.abs(q-r-.06*(P[2]-z))-.32,np.maximum(z-P[2],P[2]-z-h*.45-h*.55*np.abs(((w*5/np.pi)%2)-1)),.12)
    iso('krone',f,(-r-1,-r-1,z-.6),(r+1,r+1,z+h+.6),m,.6,R)
def auf_flaeche(f,x,z,y0=-30.,y1=10.):
    """Vorderster Punkt der Oberfläche f bei (x,z)."""
    y=np.linspace(y0,y1,800); d=f((0*y+x,y,0*y+z)); i=np.where(d<0)[0]; return float(y[i[0]]) if len(i) else None
def kettenglieder(f,pts,r=1.5,d=.42,m='stahl'):
    """Kette über die Oberfläche f entlang der Punkte (x,z)."""
    q=np.array(kurve([(x,0,z) for x,z in pts],80)); s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]); n=int(s[-1]/(r*1.35))
    for i in range(n+1):
        t=s[-1]*i/n; x,z=np.interp(t,s,q[:,0]),np.interp(t,s,q[:,2]); x2,z2=np.interp(t+.4,s,q[:,0]),np.interp(t+.4,s,q[:,2]); y=auf_flaeche(f,x,z)
        if y is None: continue
        u=A(x2-x,0,z2-z); u=nrm(u) if np.linalg.norm(u)>1e-3 else A(1,0,0); v=np.cross(A(0,1,0),u); k=.62 if i%2==0 else .30; c=A(x,y-.35-(.25 if i%2 else 0),z); rohr([c+u*r*math.cos(w)+v*r*k*math.sin(w) for w in np.linspace(0,2*math.pi,21)],d,m,'glied%d'%(i%2))
