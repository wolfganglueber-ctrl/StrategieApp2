import sys; sys.path.insert(0,'.')
import bpy, numpy as np, math, sys, random
from mathutils import Vector, Matrix, Euler
from skimage.measure import marching_cubes
from PIL import Image, ImageFilter
RES=int(sys.argv[1]); SPP=int(sys.argv[2]); OUT=sys.argv[3]
rng=np.random.default_rng(4); random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.engine='CYCLES'

# ---------- Materialien ----------
def mat(name): 
    m=bpy.data.materials.new(name); m.use_nodes=True; return m,m.node_tree.nodes,m.node_tree.links
def metal(name,base,dark,rough,hammer=.12,scr=.12,eng=0):
    m,N,L=mat(name); b=N['Principled BSDF']; b.inputs['Metallic'].default_value=1
    tc=N.new('ShaderNodeTexCoord')
    def noise(scale,detail=6,map=None):
        n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail
        if map:
            mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=map; mp.inputs['Rotation'].default_value=(.3,.5,.2)
            L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],n.inputs['Vector'])
        else: L.new(tc.outputs['Object'],n.inputs['Vector'])
        return n
    def ramp(src,a,b_,ca,cb):
        r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=a; r.color_ramp.elements[1].position=b_
        r.color_ramp.elements[0].color=(*ca,1); r.color_ramp.elements[1].color=(*cb,1); L.new(src,r.inputs[0]); return r
    def mix(f,a,b_,mode='MIX'):
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type=mode
        if isinstance(f,(int,float)): x.inputs[0].default_value=f
        else: L.new(f,x.inputs[0])
        L.new(a,x.inputs[6]); 
        if isinstance(b_,tuple): x.inputs[7].default_value=(*b_,1)
        else: L.new(b_,x.inputs[7])
        return x
    patina=ramp(noise(2.2,10).outputs[0],.30,.62,tuple(c*.74 for c in base),base)
    ao=N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=.16; ao.samples=8
    aor=ramp(ao.outputs['AO'],.35,.85,(1,1,1),(0,0,0))
    col=mix(aor.outputs[0],patina.outputs[0],dark)
    L.new(col.outputs[2],b.inputs['Base Color'])
    rr=ramp(noise(7,8).outputs[0],.3,.72,(rough*.65,)*3,(rough*1.6,)*3)
    r2=mix(aor.outputs[0],rr.outputs[0],(.75,.75,.75)); L.new(r2.outputs[2],b.inputs['Roughness'])
    bh=N.new('ShaderNodeBump'); bh.inputs['Strength'].default_value=hammer; bh.inputs['Distance'].default_value=.05
    L.new(noise(5.5,2).outputs[0],bh.inputs['Height'])
    bs=N.new('ShaderNodeBump'); bs.inputs['Strength'].default_value=scr; bs.inputs['Distance'].default_value=.01
    s=ramp(noise(9,4,(1,1,14)).outputs[0],.3,.7,(0,)*3,(1,)*3); L.new(s.outputs[0],bs.inputs['Height']); L.new(bh.outputs[0],bs.inputs['Normal'])
    s2=N.new('ShaderNodeBump'); s2.inputs['Strength'].default_value=scr*1.3; s2.inputs['Distance'].default_value=.006
    L.new(noise(70,3).outputs[0],s2.inputs['Height']); L.new(bs.outputs[0],s2.inputs['Normal'])
    L.new(s2.outputs[0],b.inputs['Normal']); return m
steel=metal('steel',(.74,.78,.84),(.05,.05,.07),.24)
gold=metal('gold',(1.0,.66,.22),(.10,.035,.008),.24,.15,.10)
black,N,L=mat('black'); N['Principled BSDF'].inputs['Base Color'].default_value=(.006,.005,.006,1); N['Principled BSDF'].inputs['Roughness'].default_value=.9
def emis(name,c,s):
    m,N,L=mat(name); N.clear(); e=N.new('ShaderNodeEmission'); e.inputs[0].default_value=(*c,1); e.inputs[1].default_value=s
    o=N.new('ShaderNodeOutputMaterial'); L.new(e.outputs[0],o.inputs[0]); return m
glow=emis('glow',(1,.30,.02),2.6); core=emis('core',(1,.60,.13),8)

# ---------- Netze ----------
def mesh(name,v,f,m,parent=None,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,a)) for a in v],[],[tuple(map(int,a)) for a in f]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(name,me); S.collection.objects.link(o); me.materials.append(m); o.parent=parent; return o
def iso(name,fn,lo,hi,h,m,parent=None):
    ax=[np.arange(a,b,h,dtype=np.float32) for a,b in zip(lo,hi)]
    X,Y,Z=np.meshgrid(*ax,indexing='ij'); d=fn(X,Y,Z)
    v,f,_,_=marching_cubes(d,0.0,spacing=(h,)*3); v+=np.array(lo); return mesh(name,v,f[:,::-1],m,parent)
def smax(a,b,k): 
    h=np.clip(.5-.5*(b-a)/k,0,1); return b*(1-h)+a*h+k*h*(1-h)
def smin(a,b,k): return -smax(-a,-b,k)
def W(z):
    zz=np.clip((z-.35)/1.3,0,1); up=1.08*np.sqrt(np.clip(1-zz**2.15,0.0004,1))
    lo=1.08-.13*np.clip((.35-z)/2.1,0,1)**1.3; return np.where(z>.35,up,lo)
def helm(X,Y,Z,off=0):
    # Querschnitt: vorn (Y<0) Grat, hinten rund
    w=W(Z)+off*0; ax=np.abs(X); d=np.where(Y<0,1.22,1.15)*w/1.08
    keel=.10*np.exp(-(ax/.16)**2)*np.clip((1.3-Z)/1.2,0,1)
    n=2.15; r=((ax/w)**n+(np.abs(Y)/(d+np.where(Y<0,keel,0)))**n)**(1/n)
    base=(r-1)*np.minimum(w,1.0)
    top=Z-1.65
    return np.maximum(base,top)-off
def chin(X,Z,o=0): return (-1.66+.78*np.abs(X)**1.15)-Z-o     # >0 unterhalb
def slit(X,Z,g=0):
    ax=np.abs(X); c=.13+.16*ax; hh=.088+.04*ax+g
    return smax(smax(np.abs(Z-c)-hh,ax-.90-g,.04),.17-g-ax,.04)
holes=[(x,z) for x,z0 in((.40,-.42),(.58,-.32),(.74,-.42)) for z in (z0,z0-.24,z0-.48)]
def steelf(X,Y,Z):
    o=helm(X,Y,Z); sh=smax(o,-(helm(X,Y,Z)+.075),.012)
    sh=smax(sh,chin(X,Z),.03)
    front=np.where(Y<0,0,5)
    sh=smax(sh,-(slit(X,Z)+front),.03)
    ax=np.abs(X)
    for hx,hz in holes: sh=smax(sh,-((np.hypot(ax-hx,Z-hz)-.048)+front),.018)
    return sh
root=bpy.data.objects.new('head',None); S.collection.objects.link(root)
H=.0125
iso('helm',steelf,(-1.2,-1.45,-1.75),(1.2,1.3,1.8),H,steel,root)
def goldf(X,Y,Z):
    ax=np.abs(X); o=helm(X,Y,Z)
    c=.33+.17*ax
    vert=ax-(.135+.035*np.clip((-Z)/1.6,0,1))
    brow=smax(np.abs(Z-(.385+.17*ax))-.125,-(5-ax*0),.02)
    reg=smin(vert,brow,.05); reg=np.where(Y<.35,reg,5.)
    rim=smax(chin(X,Z,0),-(chin(X,Z,.13)),.03)
    a=smax(smax(o-.075,-(o+.03),.02),reg,.05)
    b=smax(smax(o-.045,-(o+.03),.02),rim,.04)
    a=smax(a,chin(X,Z,-.0),.04)
    # Nut auf dem Kreuz
    gro=np.minimum(np.abs(ax-.085),np.abs(np.abs(Z-(.385+.17*ax))-.078)+np.where(ax<.17,5,0))
    a=a+.014*np.exp(-(gro/.016)**2)
    ring=smax(slit(X,Z,.055),-slit(X,Z,.0),.02); e=smax(smax(o-.035,-(o+.03),.02),np.where(Y<0,ring,5),.03)
    return smin(smin(a,b,.02),e,.015)
iso('cross',goldf,(-1.25,-1.55,-1.8),(1.25,1.3,1.85),H,gold,root)
iso('inner',lambda X,Y,Z: helm(X,Y,Z)+.16,(-1.1,-1.3,-1.5),(1.1,1.3,1.6),.03,black,root)
def surfY(x,z,off=0):
    w=float(W(np.array(z))); d=1.22*w/1.08+.10*math.exp(-(x/.16)**2)*max(0,min(1,(1.3-z)/1.2)); return -d*(1-min(.999,(abs(x)/w))**2.15)**(1/2.15)-off
# Augen: glühend hinter den Schlitzen
for q in(-1,1):
    for m,k,dy in((glow,1,.12),(core,.45,.135)):
        v=[];f=[];n=24
        for i in range(n+1):
            t=i/n; x=.2+(.68)*t; z=.13+.16*x; hh=(.066+.03*x)*k*math.sin(math.pi*min(1,max(0.02,(.12+.88*t*.93))))**.6
            if k<1: x=.32+.42*t; z=.13+.16*x; hh=.040*math.sin(math.pi*t)**.7+.001
            for s in(-1,1): v.append((q*x,surfY(x,z,-dy),z+s*hh))
        for i in range(n): f.append((2*i,2*i+1,2*i+3,2*i+2))
        mesh('eye',v,f,m,root)
def ball(p,r,m,parent,sc=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=r,location=p); o=bpy.context.object; o.scale=sc; o.data.materials.append(m); bpy.ops.object.shade_smooth(); o.parent=parent; return o
for q in(-1,1):
    for x in(.30,.53,.76): z=.385+.17*x; ball((q*x,surfY(x,z,.075),z),.036,gold,root,(1,.7,1))
for z in(.95,.70,-.05,-.40,-.75,-1.10): ball((0,surfY(0,z,.075),z),.034,gold,root,(1,.7,1))
# ---------- Flügel ----------
fm,N,L=mat('feather'); b=N['Principled BSDF']; b.inputs['Roughness'].default_value=.55; b.inputs['Sheen Weight'].default_value=.4
b.inputs['Subsurface Weight'].default_value=.15; b.inputs['Subsurface Radius'].default_value=(.1,.08,.05)
uv=N.new('ShaderNodeUVMap'); sep=N.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs[0],sep.inputs[0])
def M(op,a,b_=None):
    n=N.new('ShaderNodeMath'); n.operation=op
    for i,x in enumerate((a,b_)):
        if x is None: continue
        if isinstance(x,(int,float)): n.inputs[i].default_value=x
        else: L.new(x,n.inputs[i])
    return n.outputs[0]
u,vv=sep.outputs[0],sep.outputs[1]; au=M('ABSOLUTE',u)
nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=5; tco=N.new('ShaderNodeTexCoord'); L.new(tco.outputs['Object'],nz.inputs['Vector'])
ph=M('ADD',M('SUBTRACT',M('MULTIPLY',vv,95),M('MULTIPLY',au,26)),M('MULTIPLY',nz.outputs[0],9))
barb=M('SINE',ph); bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.3; bp.inputs['Distance'].default_value=.012; L.new(barb,bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
cr=N.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=0; e[0].color=(.36,.30,.24,1); e[1].position=1; e[1].color=(.97,.90,.74,1); x=cr.color_ramp.elements.new(.45); x.color=(.86,.84,.82,1)
L.new(vv,cr.inputs[0]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.28
br=N.new('ShaderNodeValToRGB'); br.color_ramp.elements[0].color=(.55,.55,.58,1); L.new(M('ADD',M('MULTIPLY',barb,.5),.5),br.inputs[0])
L.new(cr.outputs[0],mx.inputs[6]); L.new(br.outputs[0],mx.inputs[7]); L.new(mx.outputs[2],b.inputs['Base Color'])
quill,N2,_=mat('quill'); N2['Principled BSDF'].inputs['Base Color'].default_value=(.75,.62,.42,1); N2['Principled BSDF'].inputs['Roughness'].default_value=.35
def feather(q,base,ang,ln,wd,bend,y,parent):
    n,mm=60,12; v=[];f=[];uvs=[]; px,pz=base; a=ang; pts=[]
    for i in range(n+1):
        t=i/n; pts.append((px,pz,a)); a+=bend/n; px+=math.cos(a)*ln/n; pz+=math.sin(a)*ln/n
    notch=[rng.uniform(.2,.9) for _ in range(3)]
    for i,(x,z,a) in enumerate(pts):
        t=i/n; w=wd*(min(1,t/.12)**.5)*(1-max(0,(t-.62)/.38)**2.2)**.6 if t<1 else .002
        for j in range(-mm,mm+1):
            s=j/mm; ww=w*(1.12 if s<0 else .88)
            rag=0
            for nn in notch: rag+=.13*math.exp(-((t-nn)/.012)**2)*abs(s)**3
            off=s*ww*(1-rag); sw=abs(s)*wd*.55*min(1,t*3)
            xx=x-math.sin(a)*off+math.cos(a)*sw*.6*(1-t); zz=z+math.cos(a)*off+math.sin(a)*sw*.6*(1-t)
            yy=y+.10*(s*s)*wd*2.0+.16*t*t-.02*math.sin(t*3)
            v.append((q*xx,yy,zz)); uvs.append((s,t))
    c=2*mm+1
    for i in range(n):
        for j in range(c-1): f.append((i*c+j,i*c+j+1,(i+1)*c+j+1,(i+1)*c+j))
    o=mesh('f',v,f,fm,parent); ul=o.data.uv_layers.new(name='UVMap')
    for lp in o.data.loops: ul.data[lp.index].uv=uvs[lp.vertex_index]
    so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.012
    cu=bpy.data.curves.new('q','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.013; cu.bevel_resolution=3; sp=cu.splines.new('POLY'); sp.points.add(n-4)
    for i in range(n-3): 
        x,z,a=pts[i]; t=i/n; sp.points[i].co=(q*x,y+.16*t*t-.02*math.sin(t*3)-.010,z,1); sp.points[i].radius=1.25-1.0*t
    co=bpy.data.objects.new('q',cu); S.collection.objects.link(co); cu.materials.append(quill); co.parent=parent
for q in(-1,1):
    for row,(cnt,l0,l1,w0,y,a0,a1,r) in enumerate(((8,1.42,.82,.15,.46,1.22,-.18,.36),(7,.93,.57,.135,.33,1.25,-.22,.28),(6,.56,.37,.115,.20,1.25,-.25,.18))):
        for i in range(cnt):
            t=i/(cnt-1); a=a0+(a1-a0)*t+rng.normal(0,.02); ln=l0+(l1-l0)*t**1.2+rng.normal(0,.03)
            feather(q,(1.10+r*math.cos(a)*.8,.36+r*math.sin(a)*.9),a-.18,ln,w0*(1+.1*rng.normal()),.38,y+.022*i-(.0),root)
    # goldene Rosette
    def ros(X,Y,Z):
        rr=np.sqrt(X**2+Z**2); th=np.arctan2(Z,X); d=np.maximum(rr-(.27+.018*np.cos(12*th)),np.abs(Y)-(.10+.03*np.cos(rr*38)+.06*np.exp(-(rr/.1)**2))); return d
    o=iso('ros',ros,(-.36,-.3,-.36),(.36,.3,.36),.01,gold,root); o.location=(q*1.10,-.20,.36); o.rotation_euler=(0,0,q*.75)
# ---------- Rüstung ----------
for i in range(4):
    zc=-1.78-.17*i; rr0=.90+.02*i+.035*i*i
    def gor(X,Y,Z):
        r=np.hypot(X/1.08,(Y-.10)/1.0); zz=Z+.10*(Y-.1)+.10*np.abs(X)*0
        pr=rr0+.10*(zc-zz); return smax(np.abs(r-pr)-.03,np.abs(zz-zc)-.13,.03)
    def lip(X,Y,Z):
        r=np.hypot(X/1.08,(Y-.10)/1.0); zz=Z+.10*(Y-.1); return np.hypot(r-rr0-(.0 if i==0 else .035),zz-zc-(.13 if i==0 else -.11))-(.062 if i==0 else .03)
    iso('gor',gor,(-1.7,-1.6,-2.7),(1.7,1.7,-1.1),.016,steel); iso('lip',lip,(-1.7,-1.6,-2.7),(1.7,1.7,-1.1),.016,gold)
def neck(X,Y,Z): return np.maximum(np.hypot(X,Y-.1)-.86,np.abs(Z+1.7)-.6)
iso('neck',neck,(-1,-1,-2.5),(1,1.1,-1),.03,black)
def chest(X,Y,Z): return np.sqrt((X/1.9)**2+(Y/1.25)**2+((Z+3.35)/1.45)**2)-1
iso('chest',lambda X,Y,Z:chest(X,Y,Z)*1.2,(-2.1,-1.5,-4),(2.1,1.5,-1.4),.03,steel)
for q in(-1,1):
    for i in range(4):
        def paul(X,Y,Z,i=i):
            r=np.sqrt((X/1.0)**2+(Y/1.05)**2+(Z/.92)**2); k=.98+.065*(3-i); s=np.abs(r-k)-.03
            cut=Z*.8+X*.6; lo=.62-.42*i; return smax(s,smax(lo-.10-cut if i<3 else -5+0*cut,cut-(lo+.55 if i else 5),.02),.02)
        def trim(X,Y,Z,i=i):
            r=np.sqrt((X/1.0)**2+(Y/1.05)**2+(Z/.92)**2); k=.98+.065*(3-i); cut=Z*.8+X*.6; return np.hypot(r-k,cut-(.62-.42*i-.09))-.052
        for fn,m in((paul,steel),(trim,gold)):
            if fn is trim and i==3: continue
            o=iso('p',fn,(-1.35,-1.35,-1.3),(1.35,1.35,1.3),.02,m); o.location=(q*1.92,.15,-2.42); o.scale=(q*1.12,1.05,1.0); o.rotation_euler=(0,0,q*.25)
root.rotation_euler=(math.radians(4),0,math.radians(13)); root.scale=(1.34,)*3; root.location=(0,-.05,.0)
# ---------- Ring ----------
R0=2.62; CZ=-.12
def ringmesh():
    prof=[(-.02,.35)]
    for a in np.linspace(math.pi,0,30): prof.append((.15+.15*math.cos(a),-.02-.17*math.sin(a)))
    for a in np.linspace(math.pi,0,12): prof.append((.0+.035*math.cos(a)-.0,-.06-.05*math.sin(a)))
    prof=[(-.03,.4)]+[(.02+.045*math.cos(a),-.03-.05*math.sin(a)) for a in np.linspace(math.pi,.2,12)]+[(.19+.12*math.cos(a),-.03-.15*math.sin(a)) for a in np.linspace(math.pi-.15,.15,26)]+[(.355+.045*math.cos(a),-.03-.05*math.sin(a)) for a in np.linspace(math.pi-.2,0,12)]+[(.41,.4)]
    n=360;k=len(prof);v=[];f=[]
    for i in range(n):
        a=2*math.pi*i/n
        for r,y in prof: v.append(((R0+r)*math.cos(a),y,(R0+r)*math.sin(a)))
    for i in range(n):
        for j in range(k-1): f.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1))
    return v,f
FY=-1.75
o=mesh('ring',*ringmesh(),gold); o.location=(0,FY,CZ)
for i in range(24):
    a=2*math.pi*(i+.5)/24; ball(((R0+.19)*math.cos(a),FY-.17,CZ+(R0+.19)*math.sin(a)),.06,gold,None,(1,.6,1))
# ---------- Hintergrund ----------
n=1400; yy,xx=np.mgrid[0:n,0:n]; X=(xx/n-.5)*2; Y=(.5-yy/n)*2; r=np.hypot(X,Y-.06); th=np.arctan2(Y-.06,X)
ray=np.zeros_like(r)
for k in range(60):
    c=rng.uniform(-math.pi,math.pi); w=rng.uniform(.012,.07); d=np.angle(np.exp(1j*(th-c))); ray+=rng.uniform(.15,.75)*np.exp(-(d/w)**2)
def cloud():
    out=np.zeros((n,n))
    for o_ in range(6):
        g=rng.random((3*2**o_+2,)*2).astype(np.float32); out+=np.asarray(Image.fromarray(g).resize((n,n),Image.BICUBIC))/1.8**o_
    return (out-out.min())/(out.max()-out.min())
cl=cloud(); I=1.25*np.exp(-(r/.42)**2)+.40*np.exp(-r/.38)*(.3+ray*1.3)*(.35+1.2*cl)
sm=np.clip(I,0,2)[...,None]; col=np.array([.045,.022,.012])+sm*np.array([1.0,.56,.17])+np.clip(sm-.6,0,2)*np.array([.6,.75,.7])
for _ in range(130):
    cx,cy=rng.uniform(-1,1,2); s=rng.uniform(.002,.007); col+=np.exp(-((X-cx)**2+(Y-cy)**2)/s**2)[...,None]*np.array([1,.75,.35])*rng.uniform(.4,1.6)
im=bpy.data.images.new('bg',n,n,float_buffer=True); a=np.ones((n,n,4),np.float32); a[...,:3]=col[::-1]; im.pixels.foreach_set(a.ravel())
bm,N,L=mat('bg'); N.clear(); t=N.new('ShaderNodeTexImage'); t.image=im; e=N.new('ShaderNodeEmission'); e.inputs[1].default_value=1.15; oo=N.new('ShaderNodeOutputMaterial'); L.new(t.outputs[0],e.inputs[0]); L.new(e.outputs[0],oo.inputs[0])
s=4.2; o=mesh('bg',[(-s,2.6,-s+CZ),(s,2.6,-s+CZ),(s,2.6,s+CZ),(-s,2.6,s+CZ)],[(0,1,2,3)],bm); ul=o.data.uv_layers.new(name='UVMap')
for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): ul.data[i].uv=c
# ---------- Licht ----------
def area(loc,tgt,size,power,c,sy=None):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=power; l.color=c
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
area((-4.5,-6,5.5),(0,0,0),2.2,900,(1,.95,.86))
area((5.5,-4,1),(0,0,0),1.0,170,(.55,.72,1),4)
area((-3.6,1.6,3.2),(0,0,.2),1.2,420,(1,.72,.35)); area((3.6,1.6,3.0),(0,0,.2),1.2,520,(1,.72,.35))
area((-2.2,-7,-.6),(0,0,-.3),1.6,130,(1,.93,.84),5); area((0,-5,-5),(0,0,-1),3,70,(1,.6,.3)); area((0,.8,5.5),(0,0,0),2,260,(1,.86,.6))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; N,L=w.node_tree.nodes,w.node_tree.links
tc=N.new('ShaderNodeTexCoord'); sp=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'],sp.inputs[0]); cr=N.new('ShaderNodeValToRGB'); L.new(sp.outputs[2],cr.inputs[0])
el=cr.color_ramp.elements; el[0].position=0; el[0].color=(.02,.018,.022,1); el[1].position=.75; el[1].color=(.42,.46,.55,1); x=el.new(.08); x.color=(.10,.075,.06,1)
L.new(cr.outputs[0],N['Background'].inputs[0]); N['Background'].inputs[1].default_value=.7
# ---------- Kamera ----------
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co
D=16; co.location=(0,FY-D,CZ); co.rotation_euler=(math.pi/2,0,0); cam.sensor_width=36; half=R0+.42; cam.lens=36/(2*half/D)
S.render.resolution_x=S.render.resolution_y=RES; S.cycles.samples=SPP; S.cycles.use_denoising=True; S.cycles.device='CPU'; S.cycles.max_bounces=8
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.25
S.render.image_settings.file_format='PNG'; S.render.filepath=OUT; bpy.ops.render.render(write_still=True)
# ---------- Nachbearbeitung: Leuchten, runder Ausschnitt ----------
im=Image.open(OUT).convert('RGB'); a=np.asarray(im).astype(float)/255
np.save(OUT+'.npy',a)
from eyes import eyes
a=eyes(a,RES)
br=np.clip(a-.80,0,1)*2.6; B=Image.fromarray((np.clip(br,0,1)*255).astype('uint8'))
for s_,k in((RES*.008,.40),(RES*.03,.35)): a=1-(1-a)*(1-np.asarray(B.filter(ImageFilter.GaussianBlur(s_))).astype(float)/255*k)
yy,xx=np.mgrid[0:RES,0:RES]; rr=np.hypot(xx-RES/2+.5,yy-RES/2+.5)/(RES/2)*half
al=np.clip((R0+.392-rr)*RES/2/half+.5,0,1)
Image.fromarray((np.dstack([np.clip(a,0,1),al])*255).astype('uint8'),'RGBA').save(OUT)
