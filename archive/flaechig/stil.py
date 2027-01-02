# DER STIL (Stand 2.1.2027, Wunsch von Wolfgang): zusammenhängende, realistische Körperformen, bemalt wie die alten Spielfiguren:
# weiche Verläufe von hell (links) nach dunkel (rechts), weißer Schimmer, kräftige dunkle Linie. Umgebungsvariable STIL=flach ergibt die frühere Fassung
# mit harten Farbflächen. Innen nur Linien, wo wirklich ein Teil vor einem anderen liegt; jeder Körper besteht aus EINEM Stück.
# Benutzung: from stil import *; Teile mit iso()/rohr()/kugel()/platte() anlegen; am Ende ausgabe(x0,x1,z0,z1,drehung).
# Aufruf jeder Figur: python FIGUR.py AUSGABE.png HÖHE [SAMPLES] [GITTER] → AUSGABE.png (ohne Linien), AUSGABE_linie.png (mit Linien, = Spielfassung)
# Achsen: +X Bild rechts, -Y zum Betrachter, +Z oben; 1 Einheit = 1 Spieleinheit, Boden bei z=0. Farben nur aus FARBE.
import sys, os, math, numpy as np, bpy, cv2
from concurrent.futures import ThreadPoolExecutor
from mathutils import Vector
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
OUT=os.path.abspath(sys.argv[1]); RH=int(sys.argv[2]); SPP=int(sys.argv[3]) if len(sys.argv)>3 else 12; G0=float(sys.argv[4]) if len(sys.argv)>4 else .16
TEAM=os.environ.get('TEAM','#2f6fed'); A=lambda *a:np.array(a,float); nrm=lambda v:np.asarray(v,float)/np.linalg.norm(v)
FARBE=dict(blau=TEAM,leder='#a66b38',dunkel='#5a3620',stiefel='#7a4a2c',hose='#5d7444',haut='#f6c9a2',lippe='#9a4f38',gold='#f4c64e',holz='#b9742f',stahl='#cfd8e2',stahl2='#6d7894',sehne='#f4ecd8',weiss='#ffffff',iris='#2a1a10',braue='#5e381c',feder='#f4f2ee',schaft='#6b4426',naht='#ecd6aa',
    haar='#c98f3c',fell='#e6e6ee',maehne='#8f909e',huf='#34323a',loewe='#d2a05c',quaste='#6b4023',daune='#f6efdf',schnabel='#f0a92c',kralle='#3a2c22',schwinge='#b98544',decke='#d9ab66',bug='#ecca8c',kette='#9aa4ae',bart='#f2f2f6',kristall='#dffaff',stern='#fff0a0',umhang=TEAM,saum='#bcd2ff',kroete='#7fa23c',warze='#4f6c22',bauch='#eadfa6',zunge='#dd3d82',gift='#b6ff7a',bernstein='#ffd23e')
STIL=os.environ.get('STIL','glanz')   # 'glanz' = Bemalung der alten Spielfiguren (Verlauf, Schimmer, dicke Linie), 'flach' = harte Farbflächen
# Verläufe hell → Grundton → dunkel, aus js/art.js übernommen (blau wird aus der Spielerfarbe gebildet)
def misch(h,z,t): a=[int(h[i:i+2],16) for i in(1,3,5)]; b=[int(z[i:i+2],16) for i in(1,3,5)]; return '#%02x%02x%02x'%tuple(round(x+(y-x)*t) for x,y in zip(a,b))
VERLAUF=dict(blau=('#a9c6ff',TEAM,'#173c96') if TEAM=='#2f6fed' else (misch(TEAM,'#ffffff',.55),TEAM,misch(TEAM,'#000000',.45)),leder=('#c08d5a','#8a5a30','#4d3018'),dunkel=('#6b4a2e','#3c2717','#1d120a'),stiefel=('#8d6142','#5a3a22','#2e1d12'),hose=('#7d8f66','#4a5a38','#26301c'),haut=('#ffe9d2','#f0c29a','#c4875a'),
    stahl=('#ffffff','#c3cbd4','#5a646f'),stahl2=('#aab4bf','#7d8893','#434c56'),gold=('#fff0b8','#eec24c','#a9741c'),holz=('#d39a5a','#a8692c','#5f3713'),sehne=('#fffaf0','#ece2cc','#b3a68a'),feder=('#ffffff','#ecebe8','#a9a9b2'),schaft=('#8a6242','#5a3a22','#331f10'),haar=('#e8b866','#c08a3a','#7a5018'),
    fell=('#ffffff','#cfcfd8','#74747f'),maehne=('#c2c2cb','#8f8f99','#50505a'),huf=('#5a5a62','#2c2c32','#111114'),loewe=('#ecc58a','#c99a58','#7f5526'),quaste=('#8a5a38','#5a3820','#2e1a0c'),daune=('#ffffff','#ece0c8','#a39472'),schnabel=('#ffd877','#efa426','#a9620e'),kralle=('#5a4a3e','#2a201a','#0e0a08'),schwinge=('#dcae6c','#b07c3e','#6e4820'),decke=('#efcd8e','#cf9f58','#8a6029'),bug=('#f8e2b2','#e0b872','#9c7236'),
    kette=('#dfe4e9','#98a2ac','#434b54'),bart=('#ffffff','#ececf1','#a4a5b4'),umhang=(TEAM,misch(TEAM,'#0b1f5c',.45),misch(TEAM,'#050d2c',.72)),saum=('#ffffff',misch(TEAM,'#ffffff',.65),misch(TEAM,'#ffffff',.2)),
    kroete=('#a3c45a','#5b7a2a','#22330e'),bauch=('#f4ecc0','#e2d597','#9c8c50'),zunge=('#f7689f','#db2777','#86104a'))
# Ausbaustufe (0–5) und Zweig ab Stufe 3 (a|b); ab Stufe 4 schwarzer Stahl und dunkles Holz wie in js/art.js
STUFE=int(os.environ.get('STUFE','0')); ZWEIG=os.environ.get('ZWEIG','a'); ab=lambda n:STUFE>=n; zweig=lambda z:STUFE>=3 and ZWEIG==z
ROSS={}   # Schalter für pferd.py: harnisch=True → Rossdecke und Stahlkopf
if ab(4): VERLAUF.update(stahl=('#a9aeb9','#4d525e','#15171d'),stahl2=('#747a87','#333741','#0e1015'),kette=('#8f95a1','#454a56','#15171d'),holz=('#8a6242','#4a3626','#21150c'),sehne=('#6a6d78','#3b3e48','#15161b'))
VERLAUF['lanze']=('#6a6d78','#3b3e48','#15161b') if ab(4) else ('#fffaf0','#ece2cc','#b3a68a'); FARBE.update(lanze='#3b3b44' if ab(4) else '#f4ecd8',feuer='#ff9a2e',feuer2='#ffe27a')
VERLAUF['sehne']=('#fffaf0','#ece2cc','#b3a68a')
VERLAUF['weissstahl']=('#ffffff','#b9bec9','#6a707c') if ab(4) else ('#ffffff','#e3e8ee','#8d97a3'); FARBE['weissstahl']='#dfe5ec'
HOLZ=('#d39a5a','#a8692c','#5f3713')   # Maschinen behalten helles Holz auch ab Stufe 4
VERLAUF.update(troll=('#a3ab90','#626a54','#262b20') if not ab(4) else ('#8a917c','#4e5544','#1c2018'),zahn=('#ffffff','#efe6d0','#b3a582'),horn=('#e6dccb','#a5947f','#53463a'),stein=('#c9c2b8','#8d867d','#47423d'),hornrot=('#d8463c','#8a1818','#2c0606'),
    drache=('#d2694a','#8c3326','#3a1213') if not ab(4) else ('#b04c3a','#6a2120','#290c0e'),dbauch=('#ffe0a6','#dba860','#8c5c2a'),knochen=('#5c2c26','#2e1412','#120607'),haut2=(misch(TEAM,'#ffffff',.25),misch(TEAM,'#0b1f5c',.25),misch(TEAM,'#050d2c',.6)),
    basi=('#b6dc68','#5f9a3c','#21441a') if not ab(4) else ('#96c056','#477a31','#193513'),bbauch=('#f6efc0','#d8cb88','#8f8248'),kugel=('#8a8f99','#3a3e47','#101216'),polster=('#c0604a','#8a3a2c','#45160f'),seil=('#f2dfb6','#cbb27e','#7a6338'),krone=('#fff3b0','#facc15','#a9701a'))
FARBE.update(troll='#8b9478',zahn='#f6efdf',horn='#b8a791',stein='#9c958c',hornrot='#a82222',drache='#93382a',dbauch='#e5b670',knochen='#3a1a17',haut2=TEAM,basi='#67a03e',bbauch='#e0d492',kugel='#454a54',polster='#9c4636',seil='#d8c08c',krone='#facc15',rot='#ff4b3a',ader='#ff6a3c',gelb='#ffc425')
FLACH={'weiss','iris','braue','lippe','naht','warze','bernstein','gift','stern','kristall','feuer','feuer2','rot','ader','gelb'}   # Farbflecken ohne Schatten und ohne Linie
KALT={'haut','feder','sehne','weiss','daune','fell'}   # helle Farben: kühler, milderer Schatten
SCHWACH={'#ff3a2a','#ff4a2a','#ff5a2a','#9dff4a'}   # Farben, die nur als sanfter Schein ohne weißen Kern leuchten
GLUT=[]   # Leuchten: (Punkt, Radius, Farbe)
OHNE=set()   # Namen von Teilen, die keinen Schatten werfen
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'
def mat(n): return bpy.data.materials.get(n) or bpy.data.materials.new(n)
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
class Rahmen:
    """Örtliches Koordinatensystem: c Ursprung, M Spalten = örtliche Achsen in der Welt, s Maßstab."""
    def __init__(R,c=(0,0,0),M=None,s=1.,yaw=None):
        if yaw is not None: a=math.radians(yaw); M=np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]])
        R.c=A(*c); R.M=np.eye(3) if M is None else np.asarray(M,float); R.s=s
    def w(R,*p): return R.c+R.M@(A(*p)*R.s)
    def l(R,P): d=[P[i]-R.c[i] for i in range(3)]; return tuple(sum(R.M[i,j]*d[i] for i in range(3) if abs(R.M[i,j])>1e-9)/R.s for j in range(3))
WELT=Rahmen(); JOBS=[]; ENG=None; SCHMAL=float(os.environ.get('SCHMAL','.84'))
def schmal(c=0.,ausser=(),f=SCHMAL):
    """Alles, was danach kommt, in der Breite (x) um c auf das f-Fache stauchen: schlanke Männchen wie in der alten Zeichnung (Wunsch von Wolfgang).
    ausser = Teile, die bleiben. Rückgabe: Umrechnung für einzelne x-Werte."""
    global ENG; ENG=(c,f,len(JOBS),{o.name for o in S.objects},set(ausser)); return lambda x:c+(x-c)*f
def iso(n,f,lo,hi,m,g=1.,R=WELT):
    """Teil n aus Abstandsfunktion f im Rahmen R, Kasten lo–hi (örtlich), Farbe m."""
    if R is WELT: JOBS.append((n,f,lo,hi,m,G0*g)); return
    E=np.array([R.w(*[(lo,hi)[b>>i&1][i] for i in range(3)]) for b in range(8)]); JOBS.append((n,lambda P:f(R.l(P))*R.s,E.min(0),E.max(0),m,G0*g*min(1,R.s)))
STEH=None; BEIN=('hose','stiefel','sohle','krempe')
def stehend(hub=4.6,s=.83,h=14.,b=.93):
    """Fußvolk (Wunsch von Wolfgang: Beine länger, Oberkörper und Arme kleiner): Oberkörper samt Waffen um die Hüfte (Höhe h) auf s verkleinern und um hub anheben,
    Beine (Teile aus BEIN) oberhalb der Füße passend strecken und auf b verschmälern."""
    global STEH; STEH=(h,hub,s,b)
def steh(n,V):
    h,hub,s,b=STEH; V=V.copy()
    if n.startswith(BEIN): V[:,2]=np.where(V[:,2]>2.5,2.5+(V[:,2]-2.5)*(h+hub-2.5)/(h-2.5),V[:,2]); V[:,:2]*=b; return V
    if n in('robe','robensaum','bahn'): t=np.clip(V[:,2]/h,0,1); V[:,:2]*=(.93+(s-.93)*t)[:,None]; V[:,2]=np.where(V[:,2]<h,V[:,2]*(h+hub)/h,h+hub+(V[:,2]-h)*s); return V   # langes Gewand
    V*=s; V[:,2]+=h+hub-h*s; return V
MANN=None
def mannschaft(bau,dx,dy=0.,k=.8):
    """Ein Mensch neben einer Maschine: nur die in bau() angelegten Teile werden schlank, stehend, auf k verkleinert und um dx,dy versetzt."""
    global MANN,ENG; i0=len(JOBS); vor={o.name for o in S.objects}; schmal(); stehend(); bau(); MANN=(i0,len(JOBS),{o.name for o in S.objects}-vor,dx,dy,k); ENG=(*ENG[:2],0,vor,ENG[4])
def rechne(j):
    n,f,lo,hi,m,g=j; ax=[np.arange(lo[i],hi[i]+g,g,dtype=np.float32) for i in range(3)]; P=np.meshgrid(*ax,indexing='ij',sparse=True); v=np.array(np.broadcast_to(f(P),[len(a) for a in ax]),np.float32)
    for i in range(3): v[tuple(slice(None) if k!=i else [0,-1] for k in range(3))]=np.maximum(v[tuple(slice(None) if k!=i else [0,-1] for k in range(3))],.01)   # am Kastenrand schließen
    if v.min()>=0: print('LEER',n); return n,None,None,m
    V,F,_,_=marching_cubes(v,0); return n,V*g+np.array(lo),F,m
def obj(n,me,m): o=bpy.data.objects.new(n,me); me.materials.append(mat(m)); S.collection.objects.link(o); o['teil']=n; return o
def rohr(pts,r,m,n='rohr'):
    c=bpy.data.curves.new(n,'CURVE'); c.dimensions='3D'; c.bevel_depth=1; c.bevel_resolution=6; c.use_fill_caps=True; s=c.splines.new('POLY'); s.points.add(len(pts)-1); r=np.broadcast_to(r,len(pts))
    for p,q,w in zip(s.points,pts,r): p.co=(*q,1); p.radius=float(w)
    s.use_smooth=True; return obj(n,c,m)
def kugel(c,r,m,n='kugel'):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r,location=c); o=bpy.context.object; o.data.materials.append(mat(m)); bpy.ops.object.shade_smooth(); o['teil']=n; return o
def kurve(pts,n=40): # glatte Kurve durch Punkte (Catmull-Rom)
    p=np.array([pts[0],*pts,pts[-1]],float); o=[]
    for i in range(1,len(p)-2):
        for t in np.linspace(0,1,n//(len(pts)-1)+2)[:-1]: a,b,c,d=p[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o+[p[-1]]
def vieleck(polys,px=24): # Abstand zu einem oder mehreren Vielecken in der Ebene (a,b); negativ = innen
    Q=np.concatenate([np.array(p,float) for p in polys]); lo=Q.min(0)-2; hi=Q.max(0)+2; sz=np.ceil((hi-lo)*px).astype(int); im=np.zeros((sz[1],sz[0]),np.uint8)
    for p in polys: cv2.fillPoly(im,[np.round((np.array(p,float)-lo)*px).astype(np.int32)],255)
    d=(cv2.distanceTransform(255-im,cv2.DIST_L2,5)-cv2.distanceTransform(im,cv2.DIST_L2,5))/px
    return lambda a,b:(lambda a,b:map_coordinates(d,[((b-lo[1])*px).ravel(),((a-lo[0])*px).ravel()],order=1,mode='nearest').reshape(a.shape))(*np.broadcast_arrays(a,b))
def rund(p,n=3): # Ecken abrunden; Punkte mit dritter Zahl 1 bleiben spitz
    p=[(*q,0)[:3] for q in p]
    for _ in range(n):
        o=[]
        for i,b in enumerate(p):
            a,c=p[i-1],p[(i+1)%len(p)]
            o+=[b] if b[2] else [tuple(.75*b[k]+.25*a[k] for k in(0,1))+(0,),tuple(.75*b[k]+.25*c[k] for k in(0,1))+(0,)]
        p=o
    return [q[:2] for q in p]
def platte(n,poly,y,dick,m,R=WELT,wolb=0.,rund=.12,g=.5): # flaches Teil in der x/z-Ebene des Rahmens
    f=vieleck([poly]); Q=np.array(poly,float); lo=(Q[:,0].min()-.6,y-dick-1-abs(wolb)*max(abs(Q[:,0]))**2,Q[:,1].min()-.6); hi=(Q[:,0].max()+.6,y+dick+1+abs(wolb)*max(abs(Q[:,0]))**2,Q[:,1].max()+.6)
    iso(n,lambda P:smax(f(P[0],P[2]),np.abs(P[1]-y-wolb*P[0]**2)-dick,rund),lo,hi,m,g,R)
# ---------- Mensch: Kopf, Faust ----------
KOPF=float(os.environ.get('KOPF','.80'))   # Kopfgröße: kleiner als in der ersten Fassung, damit sie anatomisch passt (Wunsch von Wolfgang); das Kinn bleibt, wo es war
class Kopf:
    """Kopf mit Mitte hc, Blickrichtung yaw (0 = zum Betrachter, 90 = nach rechts). Maße f vorn, s seitlich, h hoch."""
    def __init__(K,hc,yaw=52,s=1.,hals=None):
        hc=A(*hc)-A(0,0,4.0*s*(1-KOPF)); s=s*KOPF; a=math.radians(yaw); K.R=Rahmen(hc,np.array([[math.sin(a),math.cos(a),0],[-math.cos(a),math.sin(a),0],[0,0,1]]),s); K.hals=hals
    def gesicht(K,Q):
        d=ell(Q,(0,0,.5),(3.7,3.45,3.9)); d=smin(d,ell(Q,(.75,0,-1.9),(2.75,2.5,2.35)),1.0); d=smin(d,ell(Q,(3.0,0,-3.35),(.75,1.0,.75)),.9)
        for k in(-1,1): d=smin(d,ell(Q,(2.35,1.65*k,-1.05),(1.0,1.05,.95)),.9); d=smax(d,-ell(Q,(4.5,1.42*k,.32),(.85,.95,.62)),.55)
        d=smin(d,kette(Q,[(3.4,0,.6),(4.35,0,-.75)],[.42,.68],.3),.42)
        for k in(-1,1): d=smin(d,ell(Q,(3.85,.42*k,-.85),(.42,.38,.33)),.2)
        return smin(d,ell(Q,(3.0,0,-2.15),(.55,1.2,.6)),.7)
    def auf(K,s_,h_,r=0.):
        f=np.linspace(1,5.2,420); d=K.gesicht((f,0*f+s_,0*f+h_)); return K.R.w(f[np.where(d>0)[0][0]]+r,s_,h_)
    def fleck(K,n,s_,h_,a,b,m,t,oben=9.):
        iso(n,lambda Q:smax(smax(smax(K.gesicht(Q)-t,(np.sqrt(((Q[1]-s_)/a)**2+((Q[2]-h_)/b)**2)-1)*min(a,b),.02),1-Q[0],.05),Q[2]-oben,.02),(1,s_-a-.4,h_-b-.4),(5.3,s_+a+.4,h_+b+.4),m,.35,K.R)
    def baue(K,ohren=False,haar=False,braue='braue'):
        R=K.R; hl=None if K.hals is None else R.l(A(*K.hals))
        def f(Q):
            d=K.gesicht(Q); d=d if hl is None else smin(d,cap(Q,(-.3,0,-2.5),hl,2.0,2.3),.6)
            if ohren:
                for k in(-1,1): d=smin(d,smax(ell(Q,(-.3,3.55*k,-.2),(.95,.55,1.25)),-ell(Q,(-.1,4.1*k,-.15),(.5,.4,.75)),.1),.25)
            return d
        iso('gesicht',f,(-4.3,-4.6,-4.8 if hl is None else hl[2]-.5),(5.6,4.6,4.9),'haut',.6,R)
        iso('lippen',lambda Q:(lambda m:smax(smax(K.gesicht(Q)-.05,np.sqrt((Q[1]/1.12)**2+((Q[2]-m)/(.19-.08*np.minimum(np.abs(Q[1]),1)))**2)*.25-.25,.03),1-Q[0],.1))(-2.35+.16*Q[1]**2-.10*Q[1]),(1,-1.6,-3),(5,1.6,-1.6),'lippe',.35,R)
        for k in(-1,1): # ruhige, schmale Augen: kleines Weiß, Oberlid schneidet die Iris an
            s=1.38*k+.05; K.fleck('weiss%d'%k,s,.16,.60,.36,'weiss',.05,.40); K.fleck('iris%d'%k,s+.15,.15,.31,.35,'iris',.09,.38)
            rohr([K.auf(s-.62,.24,.03),K.auf(s-.2,.47,.05),K.auf(s+.3,.47,.05),K.auf(s+.66,.24,.03)],[.07,.13,.13,.07],'braue','lid')
            rohr([K.auf(.62*k,1.16,.05),K.auf(1.4*k,1.42,.05),K.auf(2.3*k,1.26,0)],[.22,.25,.15],braue,'braue')
        if haar: # kurzes Haar mit Scheitel und Strähnen
            def h(Q):
                w=np.arctan2(Q[1],Q[0]-.2); d=ell(Q,(-.45,0,.95),(4.25,4.1,4.35))-.16*np.cos(9*w+.5*Q[2])
                stirn=2.05+.34*np.cos(3.1*Q[1]+.9)-Q[2]; seite=smax(Q[0]-.9,-1.5-Q[2],.3); hinten=smax(Q[0]+.9,-3.1-Q[2],.3); d=smax(d,smin(smin(stirn,seite,.3),hinten,.3),.2)
                for a,b,c_ in((1.9,-1.9,2.6),(2.9,-.5,2.5),(2.9,1.1,2.6)): d=smin(d,kette(Q,[(a-1.4,b+.5,4.3),(a+.5,b,3.5),(a+.75,b-.9,c_-.35)],[1.25,.85,.12],.4),.35)   # Strähnen in die Stirn
                return d
            iso('haar',h,(-5.2,-4.9,-3.4),(4.9,4.9,6.0),'haar',.6,R)
def faust(n,h,griff,arm,m='haut',s=1.):
    """Faust um einen Stab: h Griffmitte, griff = Richtung des Stabs (Daumenseite), arm = vom Handgelenk zur Hand. Rückgabe: Handgelenk."""
    g=nrm(griff); a=A(*arm); a=nrm(a-g*(a@g)); q=np.cross(g,a); R=Rahmen(h,np.stack([a,q,g],1),s)
    def f(P):
        d=smin(cap(P,(-3.0,.2,0),(-1.5,.2,0),1.05,1.15),ell(P,(-1.1,.3,0),(1.35,1.0,1.75)),.6)
        for i in range(4): z=1.05-i*.84; r=.50-.03*i; d=smin(d,kette(P,[(-.3,1.15,z),(1.0,.75,z),(1.12,-.45,z),(.25,-1.12,z-.03),(-.55,-1.0,z-.05)],[r]*5,.15),.14)
        return smin(d,kette(P,[(-1.7,-.4,.8),(-.8,-1.15,1.35),(.5,-1.15,1.45)],[.62,.55,.45],.3),.25)
    iso(n,f,(-4.2,-2.3,-2.9),(2.2,2.3,2.6),m,.6,R); return R.w(-2.4,.2,0)
# ---------- Ausgabe ----------
def ausgabe(dreh=0.,neig=7.):
    """Der Bildausschnitt ergibt sich aus der Figur und steht danach in AUSGABE.json (x0,x1,z0,z1). HÖHE im Aufruf = Pixel für 46 Einheiten. dreh = Kamera um so viel Grad nach rechts gewandert (man sieht mehr von vorn)."""
    if STEH:
        for o in S.objects:
            if 'teil' in o and (MANN is None or o.name in MANN[2]): o.location=[o.location.x*STEH[2],o.location.y*STEH[2],o.location.z*STEH[2]+STEH[0]+STEH[1]-STEH[0]*STEH[2]]; o.scale*=STEH[2]
        GLUT[:]=[((p[0]*STEH[2],p[1]*STEH[2],p[2]*STEH[2]+STEH[0]+STEH[1]-STEH[0]*STEH[2]),r*.92,f) for p,r,f in GLUT] if MANN is None else GLUT
    if ENG:
        for o in S.objects:
            if (MANN is None or o.name in MANN[2]) and o.name not in ENG[3] and o.get('teil',o.name) not in ENG[4]: o.location.x=ENG[0]+(o.location.x-ENG[0])*ENG[1]; o.scale.x*=ENG[1]
        GLUT[:]=[((ENG[0]+(p[0]-ENG[0])*ENG[1],*p[1:]),r,f) for p,r,f in GLUT] if MANN is None else GLUT
    if MANN:
        for o in S.objects:
            if o.name in MANN[2]: o.location=[o.location.x*MANN[5]+MANN[3],o.location.y*MANN[5]+MANN[4],o.location.z*MANN[5]]; o.scale*=MANN[5]
    with ThreadPoolExecutor(4) as ex:
        for i,(n,V,F,m) in enumerate(ex.map(rechne,JOBS)):
            if V is None: continue
            mit=MANN is None or MANN[0]<=i<MANN[1]
            if STEH and mit: V=steh(n,V)
            if ENG and mit and i>=ENG[2] and n not in ENG[4]: V[:,0]=ENG[0]+(V[:,0]-ENG[0])*ENG[1]
            if MANN and mit: V=V*MANN[5]+np.array([MANN[3],MANN[4],0.])
            me=bpy.data.meshes.new(n); me.from_pydata(V.tolist(),[],F.tolist()); me.polygons.foreach_set('use_smooth',[True]*len(F)); obj(n,me,m)
    a=math.radians(dreh); e=math.radians(neig); dr=np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]])
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); L_=[]
    for o in S.objects:
        oe=o.evaluated_get(dg); me=oe.to_mesh(); v=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',v); M_=np.array(o.matrix_world); v=v.reshape(-1,3)@M_[:3,:3].T+M_[:3,3]; q=v@dr; L_.append([q[:,0].min(),q[:,0].max(),(q[:,2]*math.cos(e)+q[:,1]*math.sin(e)).min(),(q[:,2]*math.cos(e)+q[:,1]*math.sin(e)).max()]); oe.to_mesh_clear()
    for p,r,f in GLUT: q=dr.T@A(*p); w=q[2]*math.cos(e)+q[1]*math.sin(e); L_.append([q[0]-r,q[0]+r,w-r,w+r])
    L_=np.array(L_); x0,x1,v0,v1=L_[:,0].min()-1,L_[:,1].max()+1,L_[:,2].min()-1,L_[:,3].max()+1; vm=(v0+v1)/2/math.cos(e); z0,z1=vm-(v1-v0)/2,vm+(v1-v0)/2; H_=int(round(RH*(v1-v0)/46))
    import json; json.dump([round(float(v),3) for v in(x0,x1,v0,v1)],open(OUT[:-4]+'.json','w'))
    l=bpy.data.lights.new('s','SUN'); l.energy=math.pi; l.angle=.01; so=bpy.data.objects.new('s',l); S.collection.objects.link(so); so.rotation_euler=Vector(dr@A(.62,.62,-.72)).to_track_quat('-Z','Y').to_euler()
    HZ=z1-z0; BRT=x1-x0; cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera=cam; cam.data.type='ORTHO'; cam.data.ortho_scale=max(HZ,BRT); cam.data.clip_end=400
    zi=Vector(dr@A((x0+x1)/2,0,(z0+z1)/2)); cam.location=zi+Vector(dr@A(0,-math.cos(e),math.sin(e)))*100; cam.rotation_euler=(zi-cam.location).to_track_quat('-Z','Y').to_euler()
    SS=2; S.render.resolution_x=int(H_*BRT/HZ)*SS; S.render.resolution_y=H_*SS; S.render.film_transparent=True; S.cycles.use_denoising=False; S.cycles.max_bounces=0; S.render.image_settings.color_mode='RGBA'; S.render.image_settings.color_depth='16'; S.view_settings.view_transform='Raw'; S.cycles.pixel_filter_type='BOX'; S.cycles.filter_width=.01
    O=[o for o in bpy.data.objects if o.type in('MESH','CURVE')]; G={}
    for o in O: k=(o['teil'],o.data.materials[0].name); o.pass_index=G.setdefault(k,len(G)+1); o.visible_shadow=not(o['teil'] in OHNE or k[1] in FLACH)
    MAT={i:k[1] for k,i in G.items()}; NAME={i:k[0] for k,i in G.items()}; hinten=lambda n:n.startswith('fern') or n in('beinvf','beinhf','hosevf','fangf','prankef','vornf','hintenf','behangvf','behanghf')   # Glieder auf der abgewandten Seite: dunkler
    assert len(G)<1000
    def gang(name,bau,spp):
        m=bpy.data.materials.new(name); m.use_nodes=True; N,L=m.node_tree.nodes,m.node_tree.links; N.clear(); ou=N.new('ShaderNodeOutputMaterial'); L.new(bau(N,L),ou.inputs[0]); bpy.context.view_layer.material_override=m; S.cycles.samples=spp; f=OUT[:-4]+name; S.render.filepath=f; bpy.ops.render.render(write_still=True); b=cv2.imread(f,-1).astype(np.float32)/65535; os.remove(f); return b
    def b_licht(N,L): d=N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(.9,.9,.9,1); return d.outputs[0]
    def b_teil(N,L): e=N.new('ShaderNodeEmission'); oi=N.new('ShaderNodeObjectInfo'); mu=N.new('ShaderNodeMath'); mu.operation='DIVIDE'; mu.inputs[1].default_value=1000; L.new(oi.outputs['Object Index'],mu.inputs[0]); L.new(mu.outputs[0],e.inputs[0]); return e.outputs[0]
    li=gang('_l.png',b_licht,SPP)[...,1]/.9; t=gang('_t.png',b_teil,1); al=(t[...,3]>.5).astype(np.float32); I=np.rint(t[...,1]*1000).astype(np.int32)*(al>0)
    u=H_*SS/HZ/23.9; K=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*max(1,int(round(r*u)))+1,)*2); g=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s*u); rgb=lambda h:np.array([int(h[i:i+2],16)/255 for i in(5,3,1)],np.float32)
    c=np.zeros((*al.shape,3),np.float32); klein=np.zeros(al.shape,np.uint8)
    if STIL=='glanz': # ---------- Bemalung der alten Figuren: weicher Verlauf je Teil, Schimmer, sanfter Schlagschatten ----------
        def b_norm(N,L): q=N.new('ShaderNodeNewGeometry'); v=N.new('ShaderNodeVectorMath'); v.operation='MULTIPLY_ADD'; v.inputs[1].default_value=(.5,)*3; v.inputs[2].default_value=(.5,)*3; L.new(q.outputs['Normal'],v.inputs[0]); e_=N.new('ShaderNodeEmission'); L.new(v.outputs[0],e_.inputs[0]); return e_.outputs[0]
        nb=gang('_n.png',b_norm,1)[...,[2,1,0]]*2-1; nn=(nb@dr.astype(np.float32)); nn/=np.maximum(np.linalg.norm(nn,axis=-1,keepdims=True),1e-3)   # Normale aus Sicht der Kamera
        schl=np.clip((nn@nrm((-.62,-.62,.72)).astype(np.float32)),0,1)   # was die Sonne ohne Schlagschatten ergäbe
        wurf=np.where(al>0,np.clip((schl-li)/np.maximum(schl,.12),0,1),0).astype(np.float32); LR_=nrm((-.74,-.42,.52)).astype(np.float32); HR_=nrm(nrm((-.66,-.50,.56))+A(0,-.55,0)).astype(np.float32)
        for k in np.unique(I[al>0]):
            n=MAT[int(k)]; ys,xs=np.where(I==k); r=int(24*u); sl=np.s_[max(0,ys.min()-r):ys.max()+r,max(0,xs.min()-r):xs.max()+r]; m=(I[sl]==k).astype(np.float32)
            if n in FLACH: c[sl][m>0]=rgb(FARBE[n]); klein[sl][m>0]=1; continue
            gl=lambda a,q:g(a*m,q)/np.maximum(g(m,q),1e-3); d=gl(nn[sl]@LR_,3.2); x=(np.arange(m.shape[1])[None,:]+(sl[1].start)-xs.min())/max(1,xs.max()-xs.min()); breit=(xs.max()-xs.min())/u/23.9
            t_=(.42 if n in('fell','daune') else .33)+.50*d-(.24 if n in('fell','daune') else .46)*(x-.45)*np.clip(breit/8,.25,1)-(.30 if hinten(NAME[int(k)]) else 0)   # 1 = Licht, 0 = Schatten: Form plus Verlauf von links nach rechts
            t_=np.clip(t_-.36*gl(wurf[sl],4.5),0,1); H_,M_,D_=[rgb(h) for h in VERLAUF[n]]; a_=np.clip((t_-.52)/.44,0,1)[...,None]; b_=np.clip((.52-t_)/.46,0,1)[...,None]
            f=M_+(H_-M_)*a_*a_*(3-2*a_)*.92+(D_-M_)*b_*(2-b_)*.95
            gz=gl(np.clip((nn[sl]@HR_-.945)/.035,0,1)*(1-wurf[sl]),1.3)[...,None]; f=f+(1-f)*gz*(.62 if n in('weissstahl','stahl','stahl2','gold','holz','zunge') else .20 if n in('haut','daune','feder') else .34)   # Schimmer
            if n=='kette': # Kettengeflecht: versetzte Ringe wie in der alten Zeichnung
                yy,xx=np.mgrid[sl[0].start:sl[0].start+m.shape[0],sl[1].start:sl[1].start+m.shape[1]].astype(np.float32)/(u*23.9); row=np.floor(yy/.85); qx=(xx/.95+.5*(row%2))%1-.5; qy=(yy/.85)%1-.5; ring=np.exp(-((np.sqrt(qx**2+qy**2)-.40)/.10)**2); f=f*(1-.42*ring[...,None])
            c[sl]=np.where(m[...,None]>0,f,c[sl])
    else:
        for k in np.unique(I[al>0]): # Farbflächen: Licht, Grundton, Schatten; Schattenkante je Teil geglättet
            n=MAT[int(k)]; ys,xs=np.where(I==k); r=int(20*u); sl=np.s_[max(0,ys.min()-r):ys.max()+r,max(0,xs.min()-r):xs.max()+r]; m=(I[sl]==k).astype(np.float32); f=rgb(FARBE[n])
            if n in FLACH: c[sl][m>0]=f; klein[sl][m>0]=1; continue
            q={'haut':4.5,'blau':6.5,'leder':4.5,'fell':6,'loewe':6,'kroete':7,'daune':5}.get(n,3.2); lg=g(li[sl]*m,q)/np.maximum(g(m,q),1e-3); s_=np.clip((.30-lg)/.05+.5,0,1)[...,None]; h_=np.clip((lg-.90)/.03+.5,0,1)[...,None]
            sch=f*(np.array([.72,.68,.66],np.float32) if n in KALT and n!='haut' else np.array([.66,.66,.76],np.float32) if n in('haut','bauch') else np.array([.66,.50,.47],np.float32)); hel=f+(1-f)*(.5 if n in('gold','stahl') else .24); x=(f*(1-h_)+hel*h_)*(1-s_)+sch*s_; c[sl]=np.where(m[...,None]>0,x,c[sl])
    k3=np.ones((3,3),np.uint8); If=I.astype(np.float32); grenze=(cv2.dilate(If,k3)-cv2.erode(If,k3)>.5)&(cv2.dilate(klein,np.ones((5,5),np.uint8))==0)&(cv2.erode(al,k3)>0)
    n_,lb,st,_=cv2.connectedComponentsWithStats(grenze.astype(np.uint8),connectivity=8); ok=st[:,cv2.CC_STAT_AREA]>60*u; ok[0]=False
    innen=np.clip(g(cv2.dilate(ok[lb].astype(np.float32),K(3.6 if STIL=='glanz' else 1.1)),.5),0,1)*(.88 if STIL=='glanz' else 1); aus=np.maximum(g(cv2.dilate(al,K(float(os.environ.get('AUSSEN','5.5' if STIL=='glanz' else '4.2')))),.5),al); T=np.array([10,14,20],np.float32)/255
    def spar(n,c,a): h,w=al.shape; b=np.dstack([c*a[...,None],a]); b=cv2.resize(b,(w//SS,h//SS),interpolation=cv2.INTER_AREA); b[...,:3]/=np.maximum(b[...,3:],1e-3); cv2.imwrite(n,(b.clip(0,1)*255).astype(np.uint8))
    rand=aus   # drei Fassungen: _linie (alle Linien), _aussen (nur Außenkontur), _ohne (keine Linien); bild.png ist ohne Linien und ohne Leuchten
    for art,ci,aus in(('linie',c*(1-innen[...,None])+T*innen[...,None],rand),('aussen',c,rand),('ohne',c,al)):
        if art!='ohne': ci=ci*al[...,None]+T*(1-al[...,None])
        vorn=np.isin(I,[i for i,n in MAT.items() if n in('kristall','rot','ader')])
        for p,ra,fa in GLUT:
            q=dr.T@A(*p); cx=(q[0]-x0)/BRT*al.shape[1]; cy=(.5-((q[2]-(z0+z1)/2)*math.cos(e)+q[1]*math.sin(e))/HZ)*al.shape[0]; yy,xx=np.mgrid[:al.shape[0],:al.shape[1]]; d=np.sqrt((xx-cx)**2+(yy-cy)**2)/(ra*u*23.9); w=np.where(vorn,0,np.clip((1-d)*1.25,0,1)**1.1)[...,None].astype(np.float32); fa_=rgb(fa)*(1-np.clip(1.25-d*2,0,1)[...,None])+np.clip(1.25-d*2,0,1)[...,None]
            if fa in('#ff8a2a','#ff7a1a'): w=w*.62
            if fa in SCHWACH: w=w*.42; fa_=rgb(fa)*np.ones_like(fa_)
            na=w[...,0]+aus*(1-w[...,0]); ci=(fa_*w+ci*aus[...,None]*(1-w))/np.maximum(na,1e-3)[...,None]; aus=na
        spar(OUT[:-4]+'_'+art+'.png',ci,aus)
    spar(OUT,c,al)
