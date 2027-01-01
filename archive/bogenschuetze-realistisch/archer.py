# Bogenschütze (Königreich), fotorealistisch. Aufruf: python archer.py AUSGABE.png HÖHE SAMPLES [FARBE r,g,b linear] [GITTER-FAKTOR] [Ausschnitt: full|kopf]
# Achsen: +X Zielrichtung (Bild rechts), -Y zum Betrachter, +Z oben; 1 Einheit = 1 Meter.
import time; T0=time.time()
import bpy, numpy as np, math, sys, os
from mathutils import Vector
from scipy.ndimage import map_coordinates, gaussian_filter
from skimage.measure import marching_cubes
OUT=os.path.abspath(sys.argv[1]); RH=int(sys.argv[2]); SPP=int(sys.argv[3])
TEAM=tuple(float(x) for x in sys.argv[4].split(',')) if len(sys.argv)>4 else (.018,.058,.23)
Q=float(sys.argv[5]) if len(sys.argv)>5 else 1.; VIEW=sys.argv[6] if len(sys.argv)>6 else 'full'
rng=np.random.default_rng(7); A=lambda *a:np.array(a,float)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'
# ---------- SDF-Werkzeug ----------
LAT=gaussian_filter(rng.random((64,64,64)),.8,mode='wrap'); LAT=(LAT-LAT.mean())/LAT.std()
def n3(x,y,z): return map_coordinates(LAT,[np.broadcast_to(c,np.broadcast(x,y,z).shape) for c in(x,y,z)],order=1,mode='grid-wrap')
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def cap(P,a,b,r0,r1):
    a=A(*a);b=A(*b); d=b-a; X,Y,Z=P; t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/(d@d),0,1)
    return np.sqrt((X-a[0]-d[0]*t)**2+(Y-a[1]-d[1]*t)**2+(Z-a[2]-d[2]*t)**2)-(r0+(r1-r0)*t)
def ell(P,c,r):
    k0=np.sqrt(sum(((p-q)/s)**2 for p,q,s in zip(P,c,r))); k1=np.sqrt(sum(((p-q)/s**2)**2 for p,q,s in zip(P,c,r)))+1e-9; return k0*(k0-1)/k1
def U(k,*ds):
    o=ds[0]
    for d in ds[1:]: o=smin(o,d,k)
    return o
def frame(a,b):
    d=A(*b)-A(*a); L=np.linalg.norm(d); d/=L; u=np.cross(d,A(0,1,0) if abs(d[1])<.8 else A(1,0,0)); u/=np.linalg.norm(u); return A(*a),d,u,np.cross(d,u),L
def folds(P,a,b,amp,fs=30,fr=9,tw=.5,seed=0):
    o,d,u,v,L=frame(a,b); R=[p-q for p,q in zip(P,o)]; s=sum(r*q for r,q in zip(R,d)); p=sum(r*q for r,q in zip(R,u)); w=sum(r*q for r,q in zip(R,v))
    n=n3(s*fs+p*fs*tw+seed,p*fr+seed*3.1,w*fr); m=n3(s*fs*.45+seed+9,p*fr*.8,w*fr*.8+4); return amp*(.85*np.clip(1-np.abs(n)*1.15,0,1)**1.5-.25+.35*m)
def mk(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; return m,nt.nodes,nt.links,nt.nodes['Principled BSDF']
def mesh(name,v,f,m,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata(np.asarray(v,float).tolist(),[],[tuple(map(int,a)) for a in f]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(name,me); S.collection.objects.link(o); me.materials.append(m); return o
from concurrent.futures import ThreadPoolExecutor
POOL=ThreadPoolExecutor(4); SURF={}
def iso(name,fn,lo,hi,h,m,keep=False):
    h*=Q; ax=[np.arange(a,b,h) for a,b in zip(lo,hi)]; P=np.meshgrid(*ax,indexing='ij'); D_=np.concatenate(list(POOL.map(lambda q_:fn(list(q_)),zip(*[np.array_split(p,8) for p in P])))); v,f,_,_=marching_cubes(D_.astype(np.float32),0.,spacing=(h,)*3)
    v=v+A(*lo)
    if keep: SURF[name]=v
    return mesh(name,v,f[:,::-1],m)
def tube(P,r,m,ns=12,name='tube'):
    P=np.asarray(P,float); n=len(P); r=np.broadcast_to(r,(n,)); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)
    u=np.cross(T[0],A(0,1,0) if abs(T[0][1])<.8 else A(1,0,0)); V=[];F=[]
    for i in range(n):
        u=u-T[i]*(u@T[i]); u/=np.linalg.norm(u); w=np.cross(T[i],u)
        for j in range(ns): a=2*math.pi*j/ns; V.append(P[i]+r[i]*(u*math.cos(a)+w*math.sin(a)))
    for i in range(n-1):
        for j in range(ns): F.append((i*ns+j,i*ns+(j+1)%ns,(i+1)*ns+(j+1)%ns,(i+1)*ns+j))
    F.append(tuple(range(ns))[::-1]); F.append(tuple((n-1)*ns+j for j in range(ns))); return mesh(name,V,F,m)
def bez(*p,n=40):
    t=np.linspace(0,1,n)[:,None]; a,b,c,d=[A(*x) for x in p]; return (1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d
def hair(strands,rad,m):
    cu=bpy.data.curves.new('h','CURVE'); cu.dimensions='3D'; cu.bevel_depth=1.; cu.bevel_resolution=0
    for s in strands:
        sp=cu.splines.new('POLY'); sp.points.add(len(s)-1); n=len(s)
        for i,p in enumerate(s): sp.points[i].co=(*p,1); sp.points[i].radius=rad*(1-.75*i/(n-1))
    o=bpy.data.objects.new('h',cu); S.collection.objects.link(o); cu.materials.append(m)
# ---------- Materialien ----------
class NT:
    def __init__(s,N,L): s.N,s.L=N,L; s.tc=N.new('ShaderNodeTexCoord')
    def set(s,i,x):
        if isinstance(x,bpy.types.NodeSocket): s.L.new(x,i)
        else: i.default_value=x
    def m(s,op,*a):
        n=s.N.new('ShaderNodeMath'); n.operation=op
        for i,x in enumerate(a): s.set(n.inputs[i],x)
        return n.outputs[0]
    def noise(s,sc,d=6,rough=.55,st=None):
        n=s.N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=d; n.inputs['Roughness'].default_value=rough; v=s.tc.outputs['Object']
        if st: mp=s.N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=st; s.L.new(v,mp.inputs[0]); v=mp.outputs[0]
        s.L.new(v,n.inputs['Vector']); return n.outputs[0]
    def vor(s,sc,feat='F1'):
        n=s.N.new('ShaderNodeTexVoronoi'); n.feature=feat; n.inputs['Scale'].default_value=sc; s.L.new(s.tc.outputs['Object'],n.inputs['Vector']); return n.outputs[0]
    def wave(s,sc,dirn,dist=1.5):
        n=s.N.new('ShaderNodeTexWave'); n.bands_direction=dirn; n.inputs['Scale'].default_value=sc; n.inputs['Distortion'].default_value=dist; n.inputs['Detail Scale'].default_value=3; s.L.new(s.tc.outputs['Object'],n.inputs['Vector']); return n.outputs[1]
    def ramp(s,f,*st):
        r=s.N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
        while len(e)<len(st): e.new(.5)
        for x,(p,c) in zip(e,st): x.position=p; x.color=(*c,1) if hasattr(c,'__len__') else (c,c,c,1)
        s.L.new(f,r.inputs[0]); return r.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        x=s.N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type=mode; s.set(x.inputs[0],f)
        for i,c in((6,a),(7,b)): s.set(x.inputs[i],(*c,1) if isinstance(c,tuple) else c)
        return x.outputs[2]
    def bump(s,h,st,d,nrm=None):
        b=s.N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=st; b.inputs['Distance'].default_value=d; s.L.new(h,b.inputs['Height'])
        if nrm: s.L.new(nrm,b.inputs['Normal'])
        return b.outputs[0]
    def ao(s,d): n=s.N.new('ShaderNodeAmbientOcclusion'); n.inputs['Distance'].default_value=d; n.samples=6; return n.outputs['AO']
    def edge(s):
        g=s.N.new('ShaderNodeNewGeometry'); return s.ramp(g.outputs['Pointiness'],(.50,0),(.56,1))
K=lambda c,f:tuple(min(1,x*f) for x in c)
def cloth(name,c,worn=.35,weave=900):
    m,N,L,b=mk(name); q=NT(N,L); col=q.ramp(q.noise(5,8),(.3,K(c,.45)),(.7,K(c,1.1)))
    col=q.mix(q.m('MULTIPLY',q.ramp(q.noise(23,8,.7),(.5,0),(.75,1)),.35),col,K(c,.42)); col=q.mix(q.m('MULTIPLY',q.edge(),worn),col,tuple(x*.55+.16 for x in c))
    col=q.mix(q.m('MULTIPLY',q.ramp(q.noise(11,9,.7),(.50,0),(.72,1)),.38),col,tuple(x*.7+.075 for x in c)); col=q.mix(q.ramp(q.ao(.05),(.3,.75),(.8,0)),col,K(c,.22)); L.new(col,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.88; b.inputs['Specular IOR Level'].default_value=.25
    b.inputs['Sheen Weight'].default_value=.35; b.inputs['Sheen Roughness'].default_value=.4; b.inputs['Sheen Tint'].default_value=(*tuple(x*.5+.3 for x in c),1)
    w=q.m('ADD',q.wave(weave/6,'Z'),q.wave(weave/6,'X')); nb=q.bump(q.noise(38,9,.7),.85,.008); nb=q.bump(w,.18,.0009,nb); nb=q.bump(q.noise(600,2),.3,.001,nb); L.new(nb,b.inputs['Normal']); return m
def leather(name,c,rough=.5,worn=.7,sc=1):
    m,N,L,b=mk(name); q=NT(N,L); col=q.ramp(q.noise(6*sc,9,.62),(.3,K(c,.45)),(.55,c),(.75,K(c,1.55))); col=q.mix(q.m('MULTIPLY',q.ramp(q.noise(40,6,.7),(.52,0),(.72,1)),.5),col,K(c,.35))
    col=q.mix(q.m('MULTIPLY',q.edge(),worn),col,tuple(x*1.3+.09 for x in c)); col=q.mix(q.ramp(q.ao(.04),(.3,.8),(.85,0)),col,K(c,.16)); L.new(col,b.inputs['Base Color'])
    L.new(q.ramp(q.noise(14,6),(.3,rough*.72),(.7,rough*1.35)),b.inputs['Roughness']); nb=q.bump(q.noise(18,7,.65),.45,.006); nb=q.bump(q.vor(260),.35,.0012,nb); nb=q.bump(q.ramp(q.noise(70,8,.75),(.42,0),(.5,1)),.16,.0015,nb); L.new(nb,b.inputs['Normal']); return m
def metalm(name,c,rough):
    m,N,L,b=mk(name); q=NT(N,L); b.inputs['Metallic'].default_value=1; L.new(q.mix(q.ramp(q.ao(.015),(.4,.9),(.9,0)),q.ramp(q.noise(50,8),(.35,K(c,.5)),(.65,c)),K(c,.1)),b.inputs['Base Color']); L.new(q.ramp(q.noise(80,6),(.3,rough*.7),(.7,rough*1.5)),b.inputs['Roughness']); L.new(q.bump(q.noise(160,5),.3,.001),b.inputs['Normal']); return m
def wood(name,a,c,st=(1,1,.06),rough=.42,sc=160):
    m,N,L,b=mk(name); q=NT(N,L); L.new(q.ramp(q.noise(sc,6,.6,st),(.32,a),(.68,c)),b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=.25; b.inputs['Coat Roughness'].default_value=.3; L.new(q.bump(q.noise(sc*1.5,5,.6,st),.35,.001),b.inputs['Normal']); return m
blue=cloth('blue',TEAM); blueD=cloth('blueD',K(TEAM,.8)); trous=cloth('trous',(.050,.058,.030),.3); linen=cloth('linen',(.42,.36,.26),.2)
jerk=leather('jerk',(.155,.062,.022)); dark=leather('dark',(.050,.022,.010),.42); boot=leather('boot',(.070,.032,.014),.45); glove=leather('glove',(.12,.060,.028),.55,.5); tan=leather('tan',(.30,.165,.075),.6,.3)
brass=metalm('brass',(.80,.50,.17),.26); steel=metalm('steel',(.62,.64,.67),.24)
yew=wood('yew',(.090,.032,.011),(.25,.115,.042)); shaft=wood('shaft',(.34,.20,.09),(.58,.38,.19),(.05,1,1))
def plain(name,c,r,**k):
    m,N,L,b=mk(name); b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r
    for a,x in k.items(): b.inputs[a.replace('_',' ')].default_value=x
    return m
string=plain('string',(.62,.55,.42),.6); hornm=plain('hornm',(.05,.035,.025),.25); hairm=plain('hairm',(.085,.036,.013),.42); browm=plain('browm',(.050,.022,.010),.5)
skin,N,L,b=mk('skin'); q=NT(N,L); col=q.ramp(q.noise(16,7),(.3,(.43,.215,.135)),(.7,(.60,.345,.235))); col=q.mix(q.m('MULTIPLY',q.ramp(q.noise(55,6),(.5,0),(.72,1)),.35),col,(.46,.17,.11)); col=q.mix(q.ramp(q.ao(.014),(.35,.55),(.9,0)),col,(.24,.085,.05))
L.new(col,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.47; b.inputs['Subsurface Weight'].default_value=.22; b.inputs['Subsurface Radius'].default_value=(1,.35,.18); b.inputs['Subsurface Scale'].default_value=.008
L.new(q.bump(q.noise(420,4),.22,.0008,q.bump(q.vor(520),.25,.0006,q.bump(q.noise(60,5),.3,.0014))),b.inputs['Normal'])
# ---------- Skelett ----------
SL,SR=A(.175,-.005,1.455),A(-.170,.000,1.460); HL=A(.785,-.125,1.520); EL=A(.480,-.050,1.475)
ER=A(-.435,-.115,1.560); WR=A(-.170,-.140,1.573); NOCK=A(-.045,-.152,1.573); AD=A(.865,.030,.0); AD/=np.linalg.norm(AD)
HC=A(.012,-.018,1.668); YAW=math.radians(-34); TILT=math.radians(-3)
c,s=math.cos(YAW),math.sin(YAW); ct,st=math.cos(TILT),math.sin(TILT); HR=np.array([[c,-s,0],[s,c,0],[0,0,1]])@np.array([[ct,0,-st],[0,1,0],[st,0,ct]])
def toH(P): R=[p-q for p,q in zip(P,HC)]; return [sum(HR[i,k]*R[i] for i in range(3)) for k in range(3)]
hw=lambda *p:HC+HR@A(*p)
# ---------- Kopf ----------
def face(P):
    X,Y,Z=P; y=np.abs(Y); M=[X,y,Z]
    d=ell(M,(-.012,0,.034),(.098,.076,.092)); d=smin(d,ell(M,(.020,0,-.040),(.070,.060,.078)),.03)
    d=smin(d,ell(M,(.066,0,-.094),(.022,.024,.018)),.022); d=smin(d,cap(M,(-.02,.056,-.055),(.055,.022,-.092),.013,.012),.02)
    d=smin(d,ell(M,(.052,.043,-.020),(.025,.018,.015)),.018); d=smin(d,cap(M,(.079,.012,.025),(.062,.048,.024),.0105,.009),.012)
    d=smax(d,-ell(M,(.096,.031,.006),(.017,.0165,.0125)),.010)
    d=smin(d,cap(M,(.084,0,.018),(.109,0,-.024),.0068,.0088),.009); d=smin(d,ell(M,(.096,.0115,-.027),(.0115,.0065,.0065)),.005); d=smax(d,-ell(M,(.101,.0065,-.0345),(.005,.0035,.004)),.003)
    d=smin(d,ell(M,(.078,0,-.055),(.017,.028,.020)),.012)
    d=smin(d,cap(M,(.0945,.004,-.0505),(.082,.023,-.0535),.0042,.002),.004); d=smin(d,cap(M,(.0930,0,-.0610),(.082,.020,-.0565),.0052,.002),.004); d=smax(d,-cap(M,(.1000,0,-.0555),(.084,.025,-.0550),.0013,.001),.002)
    lid=ell(M,(.0720,.031,.005),(.0150,.0150,.0145)); o=np.maximum(np.abs(Z-.0045+.06*(y-.031))-.0042*np.sqrt(np.clip(1-((y-.031)/.0135)**2,0,1)),.078-X)
    lid=smax(lid,-o,.0012); d=smin(d,lid,.0035); d=np.maximum(d,-np.maximum(ell(M,(.0720,.031,.005),(.0122,)*3),o-.004))
    return smin(d,cap(M,(-.02,0,-.06),(-.035,0,-.20),.052,.056),.02)
def headw(P): return face(toH(P))
iso('head',headw,HC-A(.15,.15,.20),HC+A(.15,.15,.14),.0016,skin,True)
ey,N,L,b=mk('eye'); at=N.new('ShaderNodeAttribute'); at.attribute_name='rad'; q=NT(N,L); L.new(q.ramp(at.outputs['Fac'],(0,(.004,.004,.004)),(.17,(.004,.004,.004)),(.20,(.07,.11,.10)),(.42,(.10,.15,.13)),(.47,(.02,.025,.025)),(.52,(.58,.52,.47)),(1,(.50,.36,.31))),b.inputs['Base Color']); b.inputs['Roughness'].default_value=.06; b.inputs['Coat Weight'].default_value=1
for sgn in(-1,1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=.0127,location=hw(.0720,sgn*.031,.005)); o=bpy.context.object; o.data.materials.append(ey); bpy.ops.object.shade_smooth()
    fw=HR@A(1,sgn*-.02+.10,-.02); fw/=np.linalg.norm(fw); r=[1-((A(*v.co)/.0127)@fw+1)/2 for v in o.data.vertices]; at_=o.data.attributes.new('rad','FLOAT','POINT'); at_.data.foreach_set('value',[min(1,2.2*math.sqrt(x)) for x in r])
# Haare: Bart, Brauen, Strähnen unter der Kapuze
V=(SURF['head']-HC)@HR; n=len(V)
def nrm(p,e=.001): g=np.stack([face(list((p+d).T))-face(list((p-d).T)) for d in np.eye(3)*e],1); return g/np.linalg.norm(g,axis=1,keepdims=True)
ya=np.abs(V[:,1]); x,z=V[:,0],V[:,2]
line=-.030-.030*np.clip((x-.02)/.05,0,1)+.03*np.clip((.02-x)/.04,0,1); beard=(x>-.02)&(z>-.125)&(z<line)&~((ya<.024)&(z>-.0690)&(x>.07))
must=(x>.07)&(ya<.030)&(z<-.0385-.25*np.clip(ya-.010,0,1))&(z>-.0485-.45*np.clip(ya-.008,0,1))
def grow(mask,num,ln,dirf,rad,m,lift=.35,curl=.0012):
    ix=rng.choice(np.where(mask)[0],num); out=[]; NN=nrm(V[ix])
    for i,nn in zip(ix,NN):
        p=V[i]; d=dirf(p); d=d-nn*(d@nn); d/=np.linalg.norm(d)+1e-9; l=ln*rng.uniform(.6,1.25); d=d+rng.normal(0,.16,3); pts=[]; w=rng.normal(0,curl,3)
        for t in np.linspace(0,1,5): pts.append(hw(*(p-nn*.0006+(d*t+nn*lift*(t-.45*t*t)*1.0)*l+w*math.sin(t*3.1))))
        out.append(pts)
    hair(out,rad,m)
grow(beard,7000,.0145,lambda p:A(.35,-.15*np.sign(p[1]),-1),.00042,hairm)
grow(must,1500,.0125,lambda p:A(-.2,1.3*np.sign(p[1]+1e-6),-.55),.00040,hairm,.25)
bz=.0265-.10*np.clip(ya-.030,0,1); brow=(x>.05)&(ya>.011)&(ya<.050)&(np.abs(z-bz)<.0042-.05*np.clip(ya-.03,0,1))
grow(brow,900,.0085,lambda p:A(-.3,1.*np.sign(p[1]),.22),.00042,browm,.18,.0003)
fring=(x>.035)&(x<.078)&(z>.062)&(ya<.07); grow(fring,900,.022,lambda p:A(.55,.75*np.sign(p[1]+.012),-.55),.00045,hairm,.22,.003)
side=(x>.0)&(x<.045)&(ya>.05)&(z>-.02)&(z<.05); grow(side&(x>.03),500,.020,lambda p:A(.5,0,-1),.00045,hairm,.20,.003)
# ---------- Rumpf ----------
def torso(P,off=0.,flare=0.):
    X,Y,Z=P; zs=[.66,.80,.92,1.03,1.18,1.33,1.43,1.49,1.55]; a=[.205,.188,.166,.138,.150,.164,.170,.120,.062]; bb=[.160,.148,.132,.110,.118,.126,.110,.080,.060]
    a=np.interp(Z,zs,a)+off+flare*np.clip((.98-Z)/.3,0,1); bb=np.interp(Z,zs,bb)+off+flare*np.clip((.98-Z)/.3,0,1); e=2.3; r=((np.abs(X)/a)**e+(np.abs(Y-.005)/bb)**e)**(1/e); return (r-1)*np.minimum(a,bb)
def shoulders(P,off=0): return U(.05,cap(P,(-.13,.0,1.452),SR-A(.05,.02,-.01),.066+off,.062+off),cap(P,(.13,.0,1.450),SL+A(.04,0,0),.064+off,.060+off))
th=lambda P:np.arctan2(P[1],P[0])
def bodyc(P,off,fl=0.): return smin(torso(P,off,fl),shoulders(P,off),.05)
def drape(P,amp,top,k=13,seed=0):
    t=th(P)+.25*n3(P[0]*9+seed,P[1]*9,P[2]*5); g=np.clip((top-P[2])/.18,0,1); return amp*g*(np.sin(k*t+1.5*np.sin(3*t+seed))+.5*np.sin(k*1.9*t+seed))
def jerkin(P):
    X,Y,Z=P; d=bodyc(P,.014,.036)+drape(P,.0045,.99,11,2)-folds(P,(0,0,.9),(0,0,1.4),.0032,26,7,.35,5)*np.exp(-((Z-1.09)/.13)**2)
    d=d-.0035*np.exp(-((Z-.852)/.006)**2); d=smax(d,-(d+.012),.002); d=smax(d,.838-Z,.004); d=smax(d,Z-1.385,.004)
    gap=np.maximum(np.abs(X-.012)-(.0065+.030*np.clip((Z-1.34)/.12,0,1)),np.where(Y<0,-1,1)); gap=np.maximum(gap,1.10-Z); d=smax(d,-gap,.004)
    seam=np.minimum(np.abs(np.abs(X)-.098),9); return d+.0024*np.exp(-(seam/.0028)**2)
iso('jerkin',jerkin,(-.27,-.20,.80),(.27,.20,1.53),.0031,jerk,True)
def tunic(P):
    X,Y,Z=P; d=bodyc(P,-.003,.030)+drape(P,.0125,.90,12,4); d=d-.002*np.exp(-((Z-.722)/.005)**2); return smax(d,.708+.006*n3(X*14,Y*14,0)-Z,.003)
if VIEW=='full': iso('tunic',tunic,(-.31,-.25,.68),(.31,.25,1.52),.0034,blue)
iso('shirt',lambda P:smax(torso(P,.006),np.maximum(np.abs(P[2]-1.30)-.2,P[1]+.02),.003)-.0015*n3(P[0]*40,P[1]*40,P[2]*14),(-.07,-.17,1.09),(.09,0,1.52),.003,linen)
def front(x,z,off=.014,fl=.036):
    y=np.linspace(-.22,0,441); d=bodyc([np.full_like(y,x),y,np.full_like(y,z)],off,fl); return float(y[np.argmax(d<0)])
for i,z in enumerate(np.linspace(1.125,1.345,7)):     # Schnürung
    for s_ in(-1,1):
        p=A(.012-s_*.017,front(-.005,z)-.0035,z); e=A(.012+s_*.017,front(.03,z+.034)-.0035,z+.034); m_=(p+e)/2+A(0,-.004-.0015*s_,0); tube(bez(p+A(0,.006,0),p*.6+m_*.4,e*.6+m_*.4,e+A(0,.006,0),n=16),.0023,tan,8)
        bpy.ops.mesh.primitive_torus_add(major_radius=.0042,minor_radius=.0014,location=p+A(0,.0015,0),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(brass); bpy.ops.object.shade_smooth()
def belt(P,z0=1.015,hh=.021,off=.023):
    Z=P[2]+.06*P[0]; d=torso(P,off,.018); d=smax(np.abs(d)-.0028,np.abs(Z-z0)-hh,.003); return d+.0010*np.exp(-((np.abs(Z-z0)-hh+.004)/.0013)**2)
iso('belt',belt,(-.23,-.19,.96),(.23,.19,1.07),.0023,dark)
by=front(0,1.015,.021,.018)
iso('buckle',lambda P:np.hypot(np.maximum(np.abs(np.abs(P[0]-.012)-0)-.021,0)+np.where(0,0,0)-0,0) if 0 else np.hypot(np.maximum.reduce([np.abs(P[0]-.012)-.027,np.abs(P[2]-1.0143)-.027]),P[1]-by+.004+6*(P[0]-.012)**2*-0)-.0042,(-.03,by-.02,.97),(.055,by+.015,1.06),.0012,brass)
tube([(.012-.026,by-.006,1.0143),(.012+.029,by-.010,1.0143)],.0028,brass,8)
tube(bez((.034,by-.008,1.012),(.085,by-.004,1.008),(.080,by-.018,.97),(.083,by-.022,.885),n=24),.001,dark,4)
def tail(P): X,Y,Z=P; return smax(smax(np.abs(Y-np.interp(Z,[.87,1.0],[by-.026,by-.010]))-.0022,np.abs(X-.062-.10*(1.0-Z))-.0165,.002),np.maximum(Z-1.006,.868-Z+.6*np.abs(X-.075)),.003)
iso('tail',tail,(.02,by-.06,.86),(.12,by+.02,1.03),.002,dark)
# Gürteltasche und Dolch
def pouch(P): X,Y,Z=P; d=ell(P,(-.120,-.145,.945),(.047,.030,.052)); d=smax(d,Z-.985,.008); fl=smax(np.abs(ell(P,(-.120,-.147,.947),(.050,.033,.054)))-.002,.938-Z+4*(X+.12)**2,.003); return np.minimum(d-.0015*n3(X*50,Y*50,Z*50),fl)
iso('pouch',pouch,(-.19,-.20,.87),(-.05,-.08,1.02),.002,tan); bpy.ops.mesh.primitive_uv_sphere_add(radius=.0065,location=(-.120,-.182,.946)); bpy.context.object.data.materials.append(brass); bpy.ops.object.shade_smooth()
dg0,dg1=A(.168,-.105,1.01),A(.205,-.120,.76); iso('sheath',lambda P:cap([P[0],P[1]*1.5+.055,P[2]],dg0*A(1,1.5,1)+A(0,.055,0),dg1*A(1,1.5,1)+A(0,.055,0),.021,.009)-.0008*n3(P[0]*80,P[1]*80,P[2]*80),(.13,-.16,.73),(.24,-.06,1.04),.002,dark)
dd=(dg0-dg1)/np.linalg.norm(dg0-dg1); tube([dg0+dd*.022,dg0+dd*.12],.0115,tan,14); tube([dg0+dd*.018+A(-.042,-.004,-.006),dg0+dd*.018+A(.042,.004,.006)],.0062,steel,12)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.016,location=dg0+dd*.128); bpy.context.object.data.materials.append(steel); bpy.ops.object.shade_smooth(); tube([dg1-dd*-.02,dg1-dd*.014],[.0125,.006],brass,12)
# ---------- Kapuze mit Schulterkragen ----------
def hoodo(P):
    L_=toH(P); X,Y,Z=L_; d=ell(L_,(-.014,0,.030),(.124,.098,.124)); d=smin(d,cap(L_,(-.06,0,.07),(-.150,.005,.030),.070,.016),.05); d=smin(d,ell(L_,(-.002,0,-.060),(.100,.086,.090)),.04)
    sh=smin(smax(torso(P,.046),P[2]-1.50,.03),shoulders(P,.031),.05); nk=cap(P,HC+A(-.01,.01,-.10),(0,.005,1.45),.088,.118); return smin(smin(d,nk,.05),sh,.05)
def hood(P):
    X,Y,Z=P; l=toH(P); d=hoodo(P); t=th(P)
    f1=n3(Z*34+6*np.abs(l[1])*3,X*7,Y*7+3); nz=np.exp(-((Z-1.535)/.05)**2); d=d-nz*.019*(np.clip(1-1.1*np.abs(f1),0,1)**1.4-.3)-.0100*(np.clip(1-1.2*np.abs(n3(l[0]*17+l[2]*13,l[1]*8,l[2]*8)),0,1)**1.5-.3)
    d=d+.006*np.clip((1.50-Z)/.1,0,1)*(np.sin(10*t+2*np.sin(2*t+1))+.5*np.sin(23*t+3*n3(X*8,Y*8,Z*3)))
    hem=1.335+.020*np.cos(t*2+1)+.03*np.clip(np.abs(X)-.12,0,1); d=d-.002*np.exp(-((Z-hem-.008)/.004)**2)
    op=ell(l,(.10,0,-.006),(.100,.0665,.1005)); d=d-.0045*np.exp(-((op-.006)/.006)**2); d=smax(d,-(d+.0055),.002); d=smax(d,-op,.004); return smax(d,hem-Z,.003)
iso('hood',hood,(-.31,-.24,1.29),(.31,.21,1.86),.0029,blueD)
# ---------- Arme ----------
def sleeve(P,a,e,w,r,seed):
    d=U(.04,cap(P,a,e,r[0],r[1]),cap(P,e,w,r[1],r[2])); fo=folds(P,a,w,.0190,27,8,.8,seed); ne=np.exp(-((np.sqrt(sum((p-q)**2 for p,q in zip(P,e))))/.10)**2); return d-(fo*(.75+.9*ne))*np.clip((np.sqrt(sum((p-q)**2 for p,q in zip(P,a)))-.10)/.12,.15,1)*np.clip((np.sqrt(sum((p-q)**2 for p,q in zip(P,w)))-.10)/.06,.0,1)+.003*np.clip(1-(np.sqrt(sum((p-q)**2 for p,q in zip(P,w)))-.12)/.05,0,1)
WL=HL-A(.095,-.012,.012)
iso('slL',lambda P:sleeve(P,SL,EL,WL,(.060,.050,.037),3),(.10,-.20,1.35),(.72,.09,1.62),.0028,blue)
iso('slR',lambda P:sleeve(P,SR,ER,WR,(.062,.052,.036),8),(-.54,-.24,1.34),(-.10,.11,1.69),.0028,blue)
def bracer(P,a,b_,r0,r1):
    d=cap(P,a,b_,r0,r1); o,dv,u,v,L_=frame(a,b_); s_=sum((p-q)*k for p,q,k in zip(P,o,dv)); d=d-.0022*(np.exp(-((s_-.006)/.004)**2)+np.exp(-((s_-L_+.006)/.004)**2))-.0012*n3(P[0]*40,P[1]*40,P[2]*40)
    return smax(smax(d,-(d+.006),.001),np.maximum(-s_,s_-L_),.002)
bA,bB=EL+(WL-EL)*.38,WL+A(.016,0,0); iso('brL',lambda P:bracer(P,bA,bB,.0535,.0420),(.50,-.14,1.40),(.74,.04,1.58),.0021,dark)
rA,rB=ER+(WR-ER)*.55,WR+A(.012,0,0); iso('brR',lambda P:bracer(P,rA,rB,.0530,.0420),(-.34,-.22,1.48),(-.12,-.06,1.65),.0021,dark)
for a,b_,rr in((bA,bB,.0535),(rA,rB,.053)):
    o,dv,u,v,L_=frame(a,b_)
    for f_ in(.25,.72):
        c0=a+dv*L_*f_; R_=rr-.0112*f_+.0028; tube(np.array([c0+(u*math.cos(t)+v*math.sin(t))*R_+dv*.0 for t in np.linspace(0,2*math.pi,49)]),.0032,tan,8)
# ---------- Hände ----------
def chain(P,pts,rs,k=.004):
    d=cap(P,pts[0],pts[1],rs[0],rs[1])
    for i in range(1,len(pts)-1): d=smin(d,cap(P,pts[i],pts[i+1],rs[i],rs[i+1]),k)
    return d
GR=.0165
def handL(P):
    d=smin(cap(P,WL-A(.02,0,0),WL+A(.03,-.002,.0),.0275,.0265),ell(P,HL+A(-.046,.012,-.008),(.040,.021,.040)),.02); d=smin(d,ell(P,HL+A(-.032,-.012,.010),(.030,.014,.020)),.016)
    for i,(dz,l) in enumerate(((.024,1.),(.003,1.06),(-.018,1.),(-.037,.86))):
        an=np.radians(np.array([128,62,-5,-64,-118])*1.); R_=GR+.0095; pts=[HL+A(R_*math.cos(a)-(.014 if j==0 else 0),R_*math.sin(a)+(.004 if j==0 else 0),dz-.003*j*(i-1.5)*.3) for j,a in enumerate(an[:5 if l>.9 else 5])]; f=chain(P,pts,[.0108,.0100,.0094,.0088,.0078] if i<3 else [.0095,.0088,.0082,.0076,.0068]); d=np.minimum(d,f) if i<0 else smin(d,f,.0035)
    t=chain(P,[HL+A(-.046,-.018,.016),HL+A(-.020,-.0300,.030),HL+A(.012,-.0275,.0345)],[.0125,.0112,.0088]); return smin(d,t,.006)-.0005*n3(P[0]*90,P[1]*90,P[2]*90)
iso('handL',handL,HL-A(.13,.06,.07),HL+A(.06,.06,.07),.0014,skin)
def handR(P):
    d=smin(cap(P,WR-A(.02,0,0),WR+A(.03,-.004,.0),.0275,.0265),ell(P,WR+A(.058,-.006,-.003),(.042,.0175,.041)),.02)
    for i,(dz,z2) in enumerate(((.030,.0165),(.008,-.0125),(-.014,-.032),(-.033,-.046))):
        k=WR+A(.084,-.013,dz); 
        pts=[k,NOCK+A(.018,-.016,z2),NOCK+A(.024,.006,z2),NOCK+A(.004,.017,z2)] if i<3 else [k-A(.006,0,0),k+A(.026,-.006,-.006),k+A(.024,.014,-.008),k+A(.002,.02,-.004)]
        d=smin(d,chain(P,pts,[.0118,.0108,.0100,.0085]),.0035); d=smin(d,ell(P,k+A(.002,-.004,0),(.0115,.0115,.0105)),.006)
    return d-.0008*n3(P[0]*70,P[1]*70,P[2]*70)
iso('handR',handR,WR-A(.05,.07,.08),WR+A(.19,.07,.08),.0014,glove)
# ---------- Beine, Stiefel ----------
legs=[(A(.088,.0,.90),A(.165,-.045,.50),A(.200,.005,.085),math.radians(-52),1),(A(-.088,.005,.90),A(-.165,-.040,.50),A(-.215,.035,.085),math.radians(-112),2)]
for h_,k_,a_,yaw,sd in (legs if VIEW=='full' else []):
    def leg(P): d=U(.05,cap(P,h_,k_,.096,.062),cap(P,k_,a_,.062,.044),ell(P,k_+A(0,-.014,.01),(.053,.055,.055))); return d-folds(P,h_,a_,.0170,26,7,.8,sd*5)*(.5+.8*np.exp(-((P[2]-.47)/.09)**2))
    lo=np.minimum(np.minimum(h_,k_),a_)-.13; hi=np.maximum(np.maximum(h_,k_),a_)+.13; lo[2]=.33; hi[2]=.95; iso('leg',leg,lo,hi,.0036,trous)
    fd=A(math.cos(yaw),math.sin(yaw),0); sdv=A(-fd[1],fd[0],0); C=A(a_[0],a_[1],0)
    def loc(P): R=[P[0]-C[0],P[1]-C[1]]; return [R[0]*fd[0]+R[1]*fd[1],R[0]*sdv[0]+R[1]*sdv[1],P[2]]
    def bootf(P):
        l=loc(P); d=U(.035,ell(l,(-.010,0,.050),(.050,.040,.050)),ell(l,(.075,0,.040),(.085,.043,.040)),ell(l,(.125,0,.034),(.055,.044,.032))); sh=U(.05,cap(P,a_,a_+(k_-a_)*.5,.044,.060),cap(P,a_+(k_-a_)*.5,a_+(k_-a_)*.82,.060,.067))
        d=smin(d,sh,.04); w=np.exp(-((P[2]-.115)/.05)**2); d=d-folds(P,a_,k_,.0110,40,8,.35,sd*9)*(.35+w); top=P[2]-.415; d=d-.0045*np.exp(-((P[2]-.375)/.030)**4); d=smax(d,-(d+.007),.002) if 0 else d; d=smax(d,top,.006); return smax(d,.016-P[2],.004)
    def sole(P):
        l=loc(P); n_=U(.03,ell([l[0],l[1],0*l[0]],(-.010,0,0),(.056,.043,1)),ell([l[0],l[1],0*l[0]],(.095,0,0),(.090,.049,1))); return smax(n_,np.maximum(P[2]-.019,-P[2]+np.where((l[0]>.030)&(l[0]<.055),.008,0)),.003)
    lo=A(C[0]-.24,C[1]-.24,-.01); hi=A(C[0]+.24,C[1]+.22,.45); iso('boot',bootf,lo,hi,.0033,boot); iso('sole',sole,lo,A(hi[0],hi[1],.04),.003,dark)
    for f_,rr in((.10,.0535),(.62,.0700)):
        c0=a_+(k_-a_)*f_+A(0,0,.012); P_=np.array([c0+(A(1,0,0)*math.cos(t)+A(0,1,0)*math.sin(t))*rr+A(0,0,.006*math.sin(2*t)) for t in np.linspace(0,2*math.pi,61)])
        o=tube(P_,.0045,tan,10); i_=c0+A(.35,-.94,0)*(rr+.004); bpy.ops.mesh.primitive_torus_add(major_radius=.0115,minor_radius=.0026,location=i_,rotation=(math.pi/2,0,.35)); bpy.context.object.data.materials.append(brass); bpy.ops.object.shade_smooth()
# ---------- Köcher auf dem Rücken ----------
q0,q1=A(-.045,.190,1.00),A(-.215,.155,1.56); qd=(q1-q0)/np.linalg.norm(q1-q0)
def quiv(P):
    o,d_,u,v,L_=frame(q0,q1); s_=sum((p-q)*k for p,q,k in zip(P,o,d_)); d=cap(P,q0,q1,.044,.060); d=d-.003*(np.exp(-((s_-L_+.012)/.008)**2)+np.exp(-((s_-L_*.55)/.010)**2)); d=smax(d,-np.maximum(d+.006,L_*.3-s_),.002); return smax(d,s_-L_,.003)
iso('quiver',quiv,(-.34,.06,.93),(.05,.29,1.64),.0035,jerk)
fW=cloth('fW',(.72,.70,.64),.1); fB=cloth('fB',K(TEAM,1.2),.1)
def fletch(tip,d,m3,l=.085,w=.016,roll=0.):
    u=np.cross(d,A(0,1,0)); u/=np.linalg.norm(u); v=np.cross(d,u)
    for i in range(3):
        a=roll+i*2*math.pi/3; e=u*math.cos(a)+v*math.sin(a); n_=14; V_=[];F_=[]
        for j in range(n_+1): t=j/n_; h_=w*min(1,(1-t)*1.5)**.8*min(1,t/.08+.55)*(1+.07*math.sin(j*2.9)); b_=tip-d*(-t*l-.012); tw=np.cross(d,e)*.0022*math.sin(t*3); V_+=[b_,b_+e*h_*.55+tw*.5-d*h_*.25,b_+e*h_+tw-d*h_*.55]
        for j in range(n_): F_+=[(3*j,3*j+1,3*j+4,3*j+3),(3*j+1,3*j+2,3*j+5,3*j+4)]
        o=mesh('fl',V_,F_,m3[i]); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.0009
for i in range(9):
    a=i*2.399; r_=.040*math.sqrt((i+.5)/9); o,d_,u,v,L_=frame(q0,q1); p0=q0+u*r_*math.cos(a)*.5+v*r_*math.sin(a)*.5+qd*.25; tp=q1+u*r_*math.cos(a)*1.15+v*r_*math.sin(a)*1.15+qd*rng.uniform(.125,.175); dq=(p0-tp)/np.linalg.norm(p0-tp)
    tube([p0,tp],.0038,shaft,8); tube([tp-dq*.007,tp+dq*.005],.0046,hornm,8); fletch(tp,dq,[fB,fW,fW] if i%3 else [fW,fB,fB],roll=rng.uniform(0,2))
# Riemen quer über die Brust
ps=[]
for t in np.linspace(0,1,60):
    x=-.175+.315*t; z=1.475-.43*t; ps.append(A(x,front(x,z,.0165,.02)-.0008,z))
ps=np.array(ps); V_=[];F_=[]; T=np.gradient(ps,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)
for p,t in zip(ps,T):
    w=np.cross(t,A(0,1,0)); w/=np.linalg.norm(w)
    for e in(-.0165,-.015,0,.015,.0165): pp=p+w*e; V_.append(A(pp[0],front(pp[0],pp[2],.0165,.02)-(.003 if abs(e)<.016 else 0),pp[2]))
for i in range(59):
    for j in range(4): F_.append((5*i+j,5*i+j+1,5*i+j+6,5*i+j+5))
o=mesh('strap',V_,F_,dark); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.004; so.offset=0
# ---------- Bogen, Sehne, Pfeil ----------
CANT=math.radians(7)
def bow(p): x,z=p; return HL+A(x,z*math.sin(CANT),z*math.cos(CANT))
tt=np.linspace(-1,1,161); HB=.755
bx=.012-.285*np.abs(tt)**2.1+.018*np.clip((np.abs(tt)-.93)/.07,0,1)**2; bp=np.array([bow((x,t*HB)) for x,t in zip(bx,tt)]); br=.0150*(1-np.abs(tt)**2.2*.62)
tube(bp,br,yew,18,'bow')
for s_ in(-1,1):
    i=slice(0,7) if s_<0 else slice(-7,None); tube(bp[i],np.linspace(.0066,.0085,7)[::1 if s_<0 else -1],hornm,14)
gi=np.abs(tt)<.085; g=bp[gi]; tube(g,.0178,dark,20)
for s_ in(-.085,.085):
    j=np.argmin(np.abs(tt-s_)); d_=bp[j+1]-bp[j-1]; d_/=np.linalg.norm(d_); tube([bp[j]-d_*.005,bp[j]+d_*.005],.0192,tan,18)
T1,T2=bow((bx[-4],tt[-4]*HB)),bow((bx[3],tt[3]*HB)); NK=NOCK+A(.006,0,0)
for e in(T1,T2): tube([e,NK],.0019,string,8)
AH=NK+AD*.945; tube([NK-AD*.008,AH],.0042,shaft,12); tube([NK-AD*.010,NK+AD*.008],.0052,hornm,10); fletch(NK+AD*.016,AD,[fB,fW,fW],.095,.017,roll=.6)
tube([AH-AD*.012,AH+AD*.018],[.0056,.0046],steel,14); u=np.cross(AD,A(0,1,0)); u/=np.linalg.norm(u); v=A(0,-1,0)
B_=AH+AD*.012; P5=[B_+AD*.058,B_+u*.0175-AD*.004,B_+AD*.006,B_-u*.0175-AD*.004,B_+v*.0035+AD*.012,B_-v*.0035+AD*.012]; mesh('tip',P5,[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(1,0,5),(2,1,5),(3,2,5),(0,3,5)],steel,False)
# ---------- Boden, Licht, Kamera ----------
o=mesh('floor',[(-5,-5,0),(5,-5,0),(5,5,0),(-5,5,0)],[(0,1,2,3)],boot,False); o.is_shadow_catcher=True
def area(loc_,tgt,size,p,c_):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=p; l.color=c_; o=bpy.data.objects.new('a',l); S.collection.objects.link(o); o.location=loc_; o.rotation_euler=(Vector(tgt)-Vector(loc_)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
sl=bpy.data.lights.new('s','SUN'); sl.energy=4.2; sl.angle=.05; sl.color=(1,.91,.78); so=bpy.data.objects.new('s',sl); S.collection.objects.link(so); so.rotation_euler=(Vector((0,0,0))-Vector((-3.0,-7,6.5))).to_track_quat('-Z','Y').to_euler()
area((2.6,2.2,2.6),(0,0,1.2),1.2,95,(1,.70,.45)); area((-2.6,2.0,2.4),(0,0,1.2),1.2,80,(.62,.78,1)); area((2.2,-3.2,1.4),(0,0,1.3),1.6,42,(.85,.92,1))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; N,L=w.node_tree.nodes,w.node_tree.links; q=NT(N,L); sp=N.new('ShaderNodeSeparateXYZ'); L.new(q.tc.outputs['Generated'],sp.inputs[0]); L.new(q.ramp(sp.outputs[2],(0,(.07,.065,.045)),(.45,(.24,.24,.24)),(1,(.44,.54,.72))),N['Background'].inputs[0]); N['Background'].inputs[1].default_value=.8
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; pit=math.radians(10); D=9
tg,W,HH={'full':(A(.20,0,1.10),1.90,2.44),'kopf':(A(.12,-.05,1.58),.80,.62),'hand':(A(.72,-.05,1.52),.40,.31)}[VIEW]
co.location=tg+A(0,-math.cos(pit),math.sin(pit))*D; co.rotation_euler=(math.pi/2-pit,0,0); cam.sensor_fit='HORIZONTAL'; cam.sensor_width=36; cam.lens=36/(W/D)
S.render.resolution_y=RH; S.render.resolution_x=int(RH*W/HH); S.cycles.samples=SPP; S.cycles.use_denoising=True; S.cycles.device='CPU'; S.cycles.max_bounces=6; S.render.film_transparent=True
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - High Contrast'; S.view_settings.exposure=.45; S.render.image_settings.color_mode='RGBA'; S.render.filepath=OUT
import time; t0=time.time(); print('GEO',time.time()-T0,flush=True); bpy.ops.render.render(write_still=True); print('REN',time.time()-t0,flush=True)
