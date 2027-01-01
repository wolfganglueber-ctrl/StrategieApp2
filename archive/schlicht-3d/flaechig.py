# Bogenschütze FLÄCHIG: klare Farbflächen mit hartem Schatten, Haltung und Umriss wie die alte Spielfigur, Körper aus einem Stück.
# Aufruf: python flaechig.py AUSGABE.png HÖHE SAMPLES [GITTER .16] → AUSGABE.png (ohne Linien) und AUSGABE_linie.png (nur echte Konturen)
# Achsen: +X Bild rechts, -Y zum Betrachter, +Z oben; 1 Einheit = 1 Spieleinheit, Füße bei z=0.
import sys, os, math, numpy as np, bpy, cv2
from concurrent.futures import ThreadPoolExecutor
from mathutils import Vector
from skimage.measure import marching_cubes
OUT=os.path.abspath(sys.argv[1]); RH=int(sys.argv[2]); SPP=int(sys.argv[3]); G0=float(sys.argv[4]) if len(sys.argv)>4 else .16
A=lambda *a:np.array(a,float)
# ---------- Formen ----------
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def cap(P,a,b,r0,r1=None):
    r1=r0 if r1 is None else r1; a=A(*a); d=A(*b)-a; t=np.clip(sum((P[i]-a[i])*d[i] for i in range(3))/(d@d),0,1)
    return np.sqrt(sum((P[i]-a[i]-t*d[i])**2 for i in range(3)))-(r0+(r1-r0)*t)
def ell(P,c,r): 
    k=np.sqrt(sum(((P[i]-c[i])/r[i])**2 for i in range(3))); k2=np.sqrt(sum(((P[i]-c[i])/r[i]**2)**2 for i in range(3)))+1e-6; return k*(k-1)/k2
def kette(P,pts,rs,k=.5):
    d=cap(P,pts[0],pts[1],rs[0],rs[1])
    for i in range(1,len(pts)-1): d=smin(d,cap(P,pts[i],pts[i+1],rs[i],rs[i+1]),k)
    return d
def rumpf(P,zs,rx,ry,cy=0,falten=None,cx=0):
    x,y,z=P; a=np.interp(z,zs,rx); b=np.interp(z,zs,ry); y=y-cy; x=x-cx
    f=0
    if falten is not None: f=falten(np.arctan2(y/5,x/6),z)
    return (np.sqrt((x/a)**2+(y/b)**2)-1)*np.minimum(a,b)*.9-f
# ---------- Werkstoffe ----------
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'
lin=lambda h:tuple((lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(1,3,5))
def mat(n,h,ro=.6,me=0,sss=0,sheen=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*lin(h),1); b.inputs['Roughness'].default_value=ro; b.inputs['Metallic'].default_value=me
    b.inputs['Specular IOR Level'].default_value=.3
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(1,.35,.2); b.inputs['Subsurface Scale'].default_value=.35
    if sheen: b.inputs['Sheen Weight'].default_value=sheen
    return m
TEAM=os.environ.get('TEAM','#2f6fed')
blau=mat('blau',TEAM,.7); leder=mat('leder','#9a6434',.5); dunkel=mat('dunkel','#4a2c18',.5); stiefel=mat('stiefel','#6e4328',.42); hose=mat('hose','#55683f',.8)
haut=mat('haut','#f0bd96',.5,sss=.25); lippe=mat('lippe','#8a4630',.5); gold=mat('gold','#f0c04a',.28,1); holz=mat('holz','#b0702f',.4); stahl=mat('stahl','#d5dbe2',.25,1); sehne=mat('sehne','#f6f0e0',.7)
weiss=mat('weiss','#fbf7f0',.25); iris=mat('iris','#33200f',.15); braue=mat('braue','#6b4020',.8); feder=mat('feder','#f4f2ee',.8); schaft=mat('schaft','#7a5230',.5); naht=mat('naht','#ecd6aa',.6)
JOBS=[]
def iso(n,f,lo,hi,m,g=1.): JOBS.append((n,f,lo,hi,m,G0*g))
def rechne(j):
    n,f,lo,hi,m,g=j; ax=[np.arange(lo[i],hi[i]+g,g,dtype=np.float32) for i in range(3)]; P=np.meshgrid(*ax,indexing='ij',sparse=True); v=np.broadcast_to(f(P),[len(a) for a in ax]).astype(np.float32)
    V,F,_,_=marching_cubes(v,0); return n,V*g+np.array(lo),F,m
def rohr(pts,r,m,n='rohr'):
    c=bpy.data.curves.new(n,'CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=6; c.use_fill_caps=True; s=c.splines.new('POLY'); s.points.add(len(pts)-1); r=np.broadcast_to(r,len(pts))
    for p,q,w in zip(s.points,pts,r): p.co=(*q,1); p.radius=float(w)
    s.use_smooth=True; o=bpy.data.objects.new(n,c); c.materials.append(m); S.collection.objects.link(o); return o
# ---------- Haltung ----------
SR,ER,WR=A(-4.6,-.6,22.9),A(-10.9,-3.4,28.3),A(-2.6,-5.9,27.6)   # Zugarm (Bild links)
SL,EL,WL=A(4.6,.2,24.0),A(10.4,-2.2,24.9),A(14.6,-4.4,26.0)     # Bogenarm
BX,BY,AZ=17.0,-4.6,27.5; NOCK=A(1.6,-5.7,AZ)
HC=A(-.9,-.9,32.0); YAW=math.radians(38); cy_,sy_=math.cos(YAW),math.sin(YAW); NEIG=math.radians(-2)
def kopf(P):  # Kopf-Koordinaten: f = nach vorn (Gesicht), s = seitlich (Bild rechts), h = hoch
    x,y,z=P[0]-HC[0],P[1]-HC[1],P[2]-HC[2]; return (-sy_*-x-cy_*y, cy_*x+sy_*y, z)
def welt(f,s,h): return A(HC[0]+sy_*f+cy_*s, HC[1]-cy_*f+sy_*s, HC[2]+h)
# ---------- Kleidung ----------
rock_f=lambda t,z:np.clip((16.2-z)/6,0,1)*(.30*np.cos(6*t+.9))
def rock(P):
    d=rumpf(P,[9,16,18],[7.1,5.5,5.3],[5.3,4.1,4.0],0,rock_f); return smax(smax(d,-(d+.45),.15),np.maximum(10.6-P[2]+.12*np.cos(3*P[0]*.5),P[2]-17),.25)
iso('rock',rock,(-8.5,-7,9.8),(8.5,7,17.5),blau)
def wams(P):
    d=rumpf(P,[15,17.5,21.5,24.2,25.8,26.8],[5.55,5.2,5.5,5.5,4.5,3.0],[4.15,3.9,4.35,4.0,3.3,2.6],0,None)
    return smax(smax(d,14.9-P[2],.3),P[2]-26.1,.5)
def ausschnitt(P): return np.maximum(np.abs(P[0])*1.0-(P[2]-22.4)*.72,P[1]+1.0)*.8  # V-Ausschnitt vorn
iso('wams',lambda P:smax(wams(P),-ausschnitt(P),.25),(-7,-5.5,14.4),(7,5.5,26.8),leder)
iso('hemd',lambda P:smax(wams(P)+.28,20.5-P[2],.2),(-7,-5.5,20),(7,5.5,26.8),blau)
iso('gurt',lambda P:(lambda d:smax(d-.28,np.abs(P[2]-16.3)-.95,.22))(rumpf(P,[15,17.5],[5.6,5.3],[4.15,3.95])),(-7,-5.5,15),(7,5.5,17.7),dunkel)
def schnalle(P):
    q=np.maximum(np.abs(P[0]-.1)-1.35,np.abs(P[2]-16.3)-1.4); return smax(smax(q,-np.maximum(np.abs(P[0]-.1)-.72,np.abs(P[2]-16.3)-.78),.12),np.abs(P[1]+4.45)-.32,.15)
iso('schnalle',schnalle,(-1.6,-5,14.7),(1.8,-3.9,17.9),gold,.5)
rohr([(.1,-4.72,16.3),(1.1,-4.72,16.3)],.16,gold)
for i in range(3):
    z=21.2-i*1.35; rohr([(-.85,-4.52,z+.32),(0,-4.66,z),(.85,-4.52,z-.32)],.15,naht)
# Ärmel: Schulter, Ellenbogen und Handgelenk in einem Stück
def falten(P,E,n,a): # weiche Stauchfalten nahe am Ellenbogen
    r=np.sqrt(sum((P[i]-E[i])**2 for i in range(3))); return a*np.cos(r*n)*np.exp(-(r/3.6)**2)
iso('armR',lambda P:kette(P,[SR+A(1.2,.2,-.6),SR,ER,WR+A(-.9,.2,0)],[2.2,2.25,1.75,1.3],.7),(-14,-8,20.5),(-1,3.4,29.6),blau)
iso('armL',lambda P:kette(P,[SL+A(-1.2,.2,-.6),SL,EL,WL],[2.2,2.2,1.65,1.3],.8),(2,-7,20.5),(16.3,3.4,28.4),blau)
def stulp(a,b): d=(b-a)/np.linalg.norm(b-a); return a,d
for n,(a,b) in dict(bR=(ER,WR+A(-.9,.2,0)),bL=(EL,WL)).items():
    L=np.linalg.norm(b-a); p0=b-(b-a)/L*2.5; p1=b+(b-a)/L*.75
    def f(P,p0=p0,p1=p1):
        d=p1-p0; l=np.linalg.norm(d); d=d/l; t=sum((P[i]-p0[i])*d[i] for i in range(3)); r=np.sqrt(np.maximum(sum((P[i]-p0[i])**2 for i in range(3))-t*t,0)); return smax(r-(1.78-.11*t),np.abs(t-l/2)-l/2,.25)
    lo=np.minimum(p0,p1)-2.2; iso(n,f,lo,np.maximum(p0,p1)+2.2,leder,.8)
# ---------- Hände ----------
def handL(P): # greift den Bogen: Handfläche innen, Finger kommen von rechts um den Griff, Daumen liegt oben
    d=smin(cap(P,WL+A(-.3,0,0),WL+A(.9,0,0),1.05,1.1),ell(P,(15.9,-4.3,25.5),(1.35,1.0,1.75)),.6)
    for i in range(4):
        z=26.55-i*.84; r=.50-.03*i; x=BX
        fg=kette(P,[(x-.3,BY+1.15,z),(x+1.0,BY+.75,z),(x+1.12,BY-.45,z),(x+.25,BY-1.12,z-.03),(x-.55,BY-1.0,z-.05)],[r]*5,.15); d=smin(d,fg,.14)
    return smin(d,kette(P,[(15.3,-5.0,26.3),(16.2,-5.75,26.85),(17.5,-5.75,26.95)],[.62,.55,.45],.3),.25)
iso('handL',handL,(13.6,-7.2,22.6),(19,-2.3,28.3),haut,.6)
def handR(P): # Handrücken zum Betrachter, drei Finger ziehen die Sehne
    x,y,z=NOCK; d=smin(cap(P,WR+A(-.9,.2,0),WR+A(.3,0,0),1.05,1.1),ell(P,(x-3.1,y-.1,z-.15),(1.75,.85,1.6)),.6)
    for i in range(4):
        zz=z+1.15-i*.80-(.05 if i else 0); r=.50-.02*i; e=0 if i<3 else -.5
        d=smin(d,kette(P,[(x-2.6,y-.35,zz),(x-1.1+e,y-.62,zz),(x+.05+e,y-.35,zz),(x+.12+e,y+.55,zz),(x-.8+e,y+.85,zz)],[r]*5,.15),.13)
    return smin(d,kette(P,[(x-3.2,y+.5,z+.9),(x-1.9,y+.5,z+1.55),(x-.9,y+.5,z+1.35)],[.6,.55,.42],.3),.25)
iso('handR',handR,(-5.4,-7.6,24.6),(3,-3.4,30.2),haut,.6)
# ---------- Kopf ----------
def gesicht(P):
    f,s,h=Q=kopf(P); d=ell(Q,(0,0,.5),(3.7,3.45,3.9)); d=smin(d,ell(Q,(.75,0,-1.9),(2.75,2.5,2.35)),1.0)
    d=smin(d,ell(Q,(3.0,0,-3.35),(.75,1.0,.75)),.9)                                   # Kinn
    for k in(-1,1):
        d=smin(d,ell(Q,(2.35,1.65*k,-1.05),(1.0,1.05,.95)),.9)                          # Wangen
        d=smax(d,-ell(Q,(4.5,1.42*k,.32),(.85,.95,.62)),.55)                          # Augenhöhlen
    d=smin(d,kette(Q,[(3.4,0,.6),(4.35,0,-.75)],[.42,.68],.3),.42); 
    for k in(-1,1): d=smin(d,ell(Q,(3.85,.42*k,-.85),(.42,.38,.33)),.2)
    d=smin(d,ell(Q,(3.0,0,-2.15),(.55,1.2,.6)),.7)
    return smin(d,cap(P,HC+A(.2,.4,-2.5),A(0,.3,24.5),2.0,2.3),.6)
iso('gesicht',gesicht,(-5.6,-6.6,24),(4.6,4,37),haut,.6)
def lippen(P):
    f,q,h=kopf(P); m=-2.35+.16*q*q-.10*q; return smax(smax(gesicht(P)-.05,np.sqrt((q/1.12)**2+((h-m)/(.20-.08*np.minimum(np.abs(q),1)))**2)*.25-.25,.03),1-f,.1)
iso('lippen',lippen,(-3,-6.6,28.4),(4.6,-.5,31),lippe,.35)
def kugel(c,r,m,sk=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r,location=c); o=bpy.context.object; o.data.materials.append(m); o.scale=sk; bpy.ops.object.shade_smooth(); return o
def auf(s_,h_,r=.0): # Punkt auf der Gesichtsfläche
    f=np.linspace(1,5,400); P=[np.array([welt(x,s_,h_)[i] for x in f]) for i in range(3)]; d=gesicht(P); i=np.where(d>0)[0][0]; return welt(f[i]+r,s_,h_)
rot=np.array([welt(1,0,0)-HC,welt(0,1,0)-HC,A(0,0,1)])
def fleck(n,s_,h_,a,b,m,t=.05): # flacher Farbfleck auf dem Gesicht
    c=auf(s_,h_); iso(n,lambda P:(lambda Q:smax(smax(gesicht(P)-t,(np.sqrt(((Q[1]-s_)/a)**2+((Q[2]-h_)/b)**2)-1)*min(a,b),.02),1-Q[0],.05))(kopf(P)),c-max(a,b)-.8,c+max(a,b)+.8,m,.4)
for k in(-1,1):
    fleck('w%d'%k,1.40*k+.05,.25,.80,.62,weiss,.05); fleck('i%d'%k,1.40*k+.32,.25,.44,.50,iris,.10)
    p=[auf(.62*k,1.28,.05),auf(1.4*k,1.55,.05),auf(2.3*k,1.42,.0)]; rohr(p,[.24,.27,.17],braue)
def kapuze(P):
    Q=kopf(P); f,s,h=Q; aus=ell(Q,(-.35,0,.45),(4.75,4.55,5.15)); aus=smin(aus,kette(Q,[(-.6,0,2.6),(-1.5,0,5.3)],[3.6,1.0]),2.2)   # leichter Zipfel hinten
    hals=rumpf(P,[24,25.2,26.5,28.5],[5.6,4.9,4.1,3.9],[4.1,3.9,3.7,3.7],.2); hals=np.maximum(hals,np.maximum(24.3-P[2],P[2]-29.5)); aus=smin(aus,hals,1.3)
    0 and np.exp(-((P[2]-26.6)/1.3)**2)*np.cos(5*np.arctan2(P[1],P[0])+1)
    offen=smin(ell(Q,(4.4,0,-.9),(4.3,3.35,3.9)),ell(Q,(4.4,0,-3.2),(4.0,3.2,3.0)),.8); d=smax(aus,-(aus+.55),.1); return smax(d,-offen,.38)
iso('kapuze',kapuze,(-7.4,-6.4,23.6),(6.2,6,40),blau,.8)
# ---------- Beine ----------
B=dict(L=(A(-2.3,.2,12.5),A(-3.0,-2.0,7.4),A(-4.6,.9,1.9),A(.86,-.51,0)),R=(A(2.4,.2,12.5),A(4.5,-1.4,7.3),A(4.0,.5,1.9),A(.86,-.51,0)))
for n,(h,k,a,v) in B.items():
    iso('hose'+n,lambda P,h=h,k=k,a=a:kette(P,[h,k,a],[2.3,1.65,1.3],.5),np.minimum(h,a)-A(3,5,-3),np.maximum(h,a)+A(3,3,2),hose)
    def st(P,k=k,a=a,v=v):
        o=k+(a-k)*.14; d=smax(kette(P,[o,k+(a-k)*.45,a,a-A(0,0,.6)],[1.9,1.85,1.35,1.3],.5),P[2]-6.5,.25); z0=A(a[0],a[1],1.05)
        d=smin(d,kette(P,[z0-v*.5,z0+v*1.6+A(0,0,-.05),z0+v*2.9-A(0,0,.15)],[1.25,1.22,1.05],.6),.7); return smax(d,.0-P[2],.2)
    c=A(a[0],a[1],0)+v*1.4; iso('stiefel'+n,st,(c[0]-4.2,c[1]-4.2,-.3),(c[0]+4.2,c[1]+4.2,7),stiefel)
    def sohle(P,a=a,v=v): z0=A(a[0],a[1],.2); return smax(kette([P[0],P[1],0*P[2]+.2],[z0-v*.5,z0+v*1.6,z0+v*2.9],[1.38,1.36,1.2],.6),np.abs(P[2]-.12)-.3,.12)
    iso('sohle'+n,sohle,(c[0]-4.2,c[1]-4.2,-.4),(c[0]+4.2,c[1]+4.2,.7),dunkel)
    def krempe(P,k=k,a=a): o=k+(a-k)*.12; return smax(np.sqrt((P[0]-o[0])**2+(P[1]-o[1])**2)-2.2,np.abs(P[2]-6.2)-.5,.3)
    iso('krempe'+n,krempe,(k[0]-2.8,k[1]-2.8,5.4),(k[0]+2.8,k[1]+2.8,7),leder,.8)
# ---------- Bogen, Pfeil, Köcher ----------
def bogen(t): # t −1…1: kräftiger Bogen mit sanft zurückgebogenen Enden
    a=abs(t); return A(BX-7.4*a**2.0+.0*a,BY+.0*t,AZ-.9+14.2*t-.0)
ts=np.linspace(-1,1,81); rohr([bogen(t) for t in ts],.55+.35*(1-np.abs(ts)**1.6),holz,'bogen')
rohr([bogen(t) for t in np.linspace(-.13,.10,9)],1.0,dunkel,'griff')
for t in(-1,1): kugel(bogen(t*.995),.78,dunkel)
for t in(-1,1): rohr([bogen(t*.985),NOCK],.20,sehne,'sehne')
rohr([NOCK,(21.6,-5.55,AZ)],.38,schaft,'pfeil')
iso('spitze',lambda P:np.maximum(np.maximum(np.abs(P[2]-AZ)-(25.0-P[0])*.46,np.abs(P[1]+5.55)-(25.0-P[0])*.22),21.0-P[0])*.85,(20.5,-6.8,25),(25.4,-4.3,30),stahl,.5)
def fahne(p,d,m,l=2.6,b=.85):
    d=d/np.linalg.norm(d); w=np.cross(d,A(0,1,0)); w/=np.linalg.norm(w); V=[p+w*b*s*q+d*l*u+A(0,e,0) for e in(-.09,.09) for u,q in((0,.35),(.25,1),(.92,1),(1.0,.55)) for s in(-1,1)]
    me=bpy.data.meshes.new('f'); F=[]
    for e in(0,8): F+=[(e,e+1,e+3,e+2),(e+2,e+3,e+5,e+4),(e+4,e+5,e+7,e+6)]
    for i,j in((0,2),(2,4),(4,6),(6,7),(7,5),(5,3),(3,1),(1,0)): F.append((i,j,j+8,i+8))
    me.from_pydata([tuple(v) for v in V],[],F); o=bpy.data.objects.new('feder',me); me.materials.append(m); S.collection.objects.link(o)
K0,K1=A(-1.5,5.2,17),A(-7.6,4.6,30.6); kd=(K1-K0)/np.linalg.norm(K1-K0)
def koecher(P):
    t=sum((P[i]-K0[i])*kd[i] for i in range(3)); L=np.linalg.norm(K1-K0); r=np.sqrt(np.maximum(sum((P[i]-K0[i])**2 for i in range(3))-t*t,0)); d=smax(r-(1.5+.035*t),np.abs(t-L/2)-L/2,.2); return smax(d,-np.maximum(r-(1.2+.035*t),2-t),.15)
iso('koecher',koecher,(-10.5,2.4,15.5),(.8,7.6,32),leder)
for dx,dy,l,m in((-1.1,.3,4.6,feder),(.0,-.5,5.2,blau),(1.1,.2,4.5,feder)):
    b_=K1+np.cross(kd,A(0,-1,0))*dx*-1+A(0,dy,0); rohr([b_-kd*3,b_+kd*l],.26,schaft); fahne(b_+kd*(l-2.3),kd,m,3.1,.66)
rohr([A(-5.6,-1.0,25.6)+A(0,0,0),A(-4.3,-3.6,24.2),A(-1.6,-4.55,21.6),A(1.6,-4.6,19.4),A(4.6,-3.2,17.4)],.0001,dunkel)
with ThreadPoolExecutor(4) as ex:
    for n,V,F,m in ex.map(rechne,JOBS):
        me=bpy.data.meshes.new(n); me.from_pydata(V.tolist(),[],F.tolist()); me.polygons.foreach_set('use_smooth',[True]*len(F)); me.materials.append(m); o=bpy.data.objects.new(n,me); S.collection.objects.link(o)
        if me.polygons and (sum(p.normal.dot(p.center-Vector(V.mean(0))) for p in list(me.polygons)[::97])<0): me.flip_normals()
# ---------- Licht: eine harte Sonne von links oben ----------
l=bpy.data.lights.new('s','SUN'); l.energy=math.pi; l.angle=.01; sonne=bpy.data.objects.new('s',l); S.collection.objects.link(sonne); sonne.rotation_euler=Vector((.62,.62,-.72)).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera=cam; cam.data.type='ORTHO'; HZ,BRT=46.,42.; cam.data.ortho_scale=HZ
el=math.radians(7); zi=Vector((5.0,0,20.6)); cam.location=zi+Vector((0,-math.cos(el),math.sin(el)))*80; cam.rotation_euler=(zi-cam.location).to_track_quat('-Z','Y').to_euler(); cam.data.clip_end=300
SS=2; S.render.resolution_x=int(RH*BRT/HZ)*SS; S.render.resolution_y=RH*SS; S.render.film_transparent=True; S.cycles.use_denoising=False; S.cycles.max_bounces=0; S.render.image_settings.color_mode='RGBA'; S.render.image_settings.color_depth='16'; S.view_settings.view_transform='Raw'; S.cycles.pixel_filter_type='BOX'; S.cycles.filter_width=.01
TEILE=sorted({o.data.materials[0].name for o in bpy.data.objects if o.type in('MESH','CURVE')})
for o in bpy.data.objects:
    if o.type in('MESH','CURVE'): o.pass_index=TEILE.index(o.data.materials[0].name)*20+1+{'armR':1,'armL':2,'handL':1,'handR':2,'hoseL':1,'hoseR':2,'stiefelL':1,'stiefelR':2,'rock':3,'kapuze':4,'hemd':5,'wams':1,'bR':2,'bL':3,'koecher':4,'krempeL':5,'krempeR':6,'sohleL':1,'sohleR':2,'gurt':3}.get(o.name,0)
def gang(name,bau,spp):
    m=bpy.data.materials.new(name); m.use_nodes=True; N,L=m.node_tree.nodes,m.node_tree.links; N.clear(); ou=N.new('ShaderNodeOutputMaterial'); L.new(bau(N,L),ou.inputs[0]); bpy.context.view_layer.material_override=m; S.cycles.samples=spp; f=OUT[:-4]+name; S.render.filepath=f; bpy.ops.render.render(write_still=True); b=cv2.imread(f,-1).astype(np.float32)/65535; os.remove(f); return b
def b_licht(N,L): d=N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(.9,.9,.9,1); return d.outputs[0]
def b_teil(N,L):
    e=N.new('ShaderNodeEmission'); c=N.new('ShaderNodeCameraData'); mr=N.new('ShaderNodeMapRange'); mr.inputs[1].default_value=65; mr.inputs[2].default_value=95; oi=N.new('ShaderNodeObjectInfo'); mu=N.new('ShaderNodeMath'); mu.operation='DIVIDE'; mu.inputs[1].default_value=1000; cb=N.new('ShaderNodeCombineColor')
    L.new(c.outputs['View Z Depth'],mr.inputs[0]); L.new(mr.outputs[0],cb.inputs[0]); L.new(oi.outputs['Object Index'],mu.inputs[0]); L.new(mu.outputs[0],cb.inputs[1]); L.new(cb.outputs[0],e.inputs[0]); return e.outputs[0]
for o in bpy.data.objects:  # Kapuze, Sehne und Pfeil werfen keinen Schatten: sonst fleckiges Gesicht und gestreifter Ärmel
    if o.name.split('.')[0] in('kapuze','sehne','pfeil','feder') or o.name[:5]=='braue': o.visible_shadow=False
li=gang('_l.png',b_licht,SPP)[...,1]/.9; t=gang('_t.png',b_teil,1); al=(t[...,3]>.5).astype(np.float32); D=np.where(al>0,t[...,2]*30,60).astype(np.float32); I=np.rint(t[...,1]*1000).astype(int)*(al>0)
# ---------- Farbflächen: Licht, Grundton, Schatten ----------
TON=dict(blau=(TEAM,),leder=('#a66b38',),dunkel=('#5a3620',),stiefel=('#7a4a2c',),hose=('#5d7444',),haut=('#f6c9a2',),lippe=('#9a4f38',),gold=('#f4c64e',),holz=('#b9742f',),stahl=('#cfd8e2',),sehne=('#f4ecd8',),weiss=('#ffffff',),iris=('#2a1a10',),braue=('#5e381c',),feder=('#f4f2ee',),schaft=('#6b4426',),naht=('#ecd6aa',))
u=RH*SS/1100.; K=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*max(1,int(round(r*u)))+1,)*2); g=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s*u)
rgb=lambda h:np.array([int(h[i:i+2],16)/255 for i in(5,3,1)],np.float32); col=np.zeros((*al.shape,3),np.float32); sch=col.copy(); hel=col.copy(); flach=np.zeros(al.shape,bool)
for i,n in enumerate(TEILE):
    m=(I-1)//20==i; m&=al>0; c=rgb(TON[n][0]); col[m]=c; sch[m]=c*np.array([.66,.50,.47],np.float32) if n not in('haut','feder','sehne','weiss') else c*np.array([.66,.66,.76],np.float32); hel[m]=c+(1-c)*(.5 if n in('gold','stahl') else .24); flach|=m&np.isin(n,['weiss','iris','braue','lippe','naht'])
def weich(L): # Licht je Teil glätten: eine ruhige Schattenkante statt kleiner Flecken
    o=np.zeros_like(L)
    for k in np.unique(I[al>0]): m=(I==k).astype(np.float32); q={'haut':4.5,'blau':6.5,'leder':4.5}.get(TEILE[(k-1)//20],3.2); w=g(m,q); o=np.where(m>0,g(L*m,q)/np.maximum(w,1e-3),o)
    return o
lg=weich(li); s_=np.clip((.30-lg)/.05+.5,0,1); h_=np.clip((lg-.90)/.03+.5,0,1); sp=(I-1)//20==TEILE.index('stahl'); ys=np.where(sp)[0]; s_[sp&(np.arange(al.shape[0])[:,None]>(ys.min()+ys.max())/2)]=1; s_[flach]=0; h_[flach]=0
c=col*(1-h_[...,None])+hel*h_[...,None]; c=c*(1-s_[...,None])+sch*s_[...,None]
# ---------- Konturen: außen kräftig, innen nur wo ein anderes Teil davor liegt ----------
k3=np.ones((3,3),np.uint8); k5=np.ones((5,5),np.uint8); If=I.astype(np.float32); kl=np.isin((I-1)//20,[TEILE.index(n) for n in('weiss','iris','braue','lippe','naht') if n in TEILE])&(al>0)
grenze=(cv2.dilate(If,k3)-cv2.erode(If,k3)>.5)&(cv2.dilate(kl.astype(np.uint8),k5)==0)&(cv2.erode(al,k3)>0)
def putz(b): n,l,st,_=cv2.connectedComponentsWithStats(b,connectivity=8); ok=st[:,cv2.CC_STAT_AREA]>60*u; ok[0]=False; return ok[l].astype(np.float32)
innen=np.clip(g(cv2.dilate(putz(grenze.astype(np.uint8)),K(1.1)),.5),0,1); AUS=float(os.environ.get('AUSSEN','4.2')); aus=np.maximum(g(cv2.dilate(al,K(AUS)),.5),al); T=np.array([12,16,24],np.float32)/255
def spar(n,c,a): h,w=al.shape; b=np.dstack([c*a[...,None],a]); b=cv2.resize(b,(w//SS,h//SS),interpolation=cv2.INTER_AREA); b[...,:3]/=np.maximum(b[...,3:],1e-3); cv2.imwrite(n,(b.clip(0,1)*255).astype(np.uint8))
spar(OUT,c,al); ci=c*(1-innen[...,None])+T*innen[...,None]; ci=ci*al[...,None]+T*(1-al[...,None]); spar(OUT[:-4]+'_linie.png',ci,aus)
