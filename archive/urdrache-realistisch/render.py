# python render.py AUSGABE.png PHASE BREITE SAMPLES
import bpy, numpy as np, math, sys
from mathutils import Vector
import os
OUT,PH,RW,SPP=os.path.abspath(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
G=np.load('geo.npz'); rng=np.random.default_rng(5); A=lambda *a:np.array(a,float)
HR,HC,HS,JA,JH=G['HR'],G['HC'],float(G['HS']),float(G['JA']),G['JH']; spine,tail=G['spine'],G['tail']
hw=lambda p:HC+HR@(np.array(p,float)*HS)
def jw(p): p=np.array(p,float)-JH; c,s=math.cos(JA),math.sin(JA); return JH+A(p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'
root=bpy.data.objects.new('root',None); S.collection.objects.link(root)
def mk(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; return m,nt.nodes,nt.links,nt.nodes['Principled BSDF']
class NT:
    def __init__(s,N,L): s.N,s.L=N,L
    def m(s,op,*a):
        n=s.N.new('ShaderNodeMath'); n.operation=op
        for i,x in enumerate(a): s.set(n.inputs[i],x)
        return n.outputs[0]
    def set(s,i,x):
        if isinstance(x,bpy.types.NodeSocket): s.L.new(x,i)
        else: i.default_value=x
    def at(s,k): n=s.N.new('ShaderNodeAttribute'); n.attribute_name=k; return n.outputs['Fac']
    def noise(s,sc,d=6,v=None,rough=.55):
        n=s.N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=d; n.inputs['Roughness'].default_value=rough
        if v is None: t=s.N.new('ShaderNodeTexCoord'); v=t.outputs['Object']
        s.L.new(v,n.inputs['Vector']); return n.outputs[0]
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
# --- Haut ---
skin,N,L,b=mk('skin'); q=NT(N,L); seam,rnd,vent,tilt,head=map(q.at,('seam','rnd','vent','tilt','head'))
base=q.ramp(rnd,(0,(.030,.022,.019)),(.5,(.062,.047,.040)),(1,(.125,.098,.080)))
base=q.mix(q.ramp(q.noise(.9,8),(.42,0),(.66,1)),base,q.mix(.5,base,(.11,.035,.022)))
base=q.mix(q.m('MULTIPLY',q.ramp(tilt,(.35,0),(.95,1)),.45),base,(.30,.235,.175))      # abgewetzte Schuppenkanten
belly=q.mix(q.ramp(q.noise(3,8),(.35,0),(.7,1)),(.13,.080,.046),(.30,.20,.115))
base=q.mix(vent,base,belly); base=q.mix(q.m('MULTIPLY',seam,.85),base,(.010,.006,.005))
base=q.mix(q.m('MULTIPLY',q.ramp(q.noise(14,5),(.45,0),(.7,1)),.35),base,(.012,.010,.009))
L.new(base,b.inputs['Base Color'])
ro=q.ramp(q.noise(6,6),(.3,.30),(.7,.55)); L.new(q.mix(seam,ro,(.8,.8,.8)),b.inputs['Roughness']); b.inputs['Specular IOR Level'].default_value=.6
vz=N.new('ShaderNodeTexVoronoi'); vz.inputs['Scale'].default_value=26; tc=N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'],vz.inputs['Vector'])
nb=q.bump(q.noise(9,8,rough=.65),.35,.05); nb=q.bump(vz.outputs[0],.28,.018,nb); nb=q.bump(q.noise(60,3),.2,.008,nb); L.new(nb,b.inputs['Normal'])
heat=q.at('glut'); g=q.m('MULTIPLY',q.m('POWER',seam,2.6),heat)
L.new(q.ramp(g,(0,(0,0,0)),(.25,(.55,.022,.001)),(.6,(1,.10,.004)),(1,(1,.36,.04))),b.inputs['Emission Color']); L.new(q.m('MULTIPLY',g,[0,1.5,2.1,3.0][PH]),b.inputs['Emission Strength'])
def horny(name,a,bb,c,rough=.38):
    m,N,L,b=mk(name); q=NT(N,L); t=q.at('t'); col=q.ramp(t,(0,a),(.45,bb),(1,c)); 
    col=q.mix(q.m('MULTIPLY',q.ramp(q.noise(7,8),(.4,0),(.7,1)),.55),col,(.05,.034,.022)); L.new(col,b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough
    w=q.m('SINE',q.m('ADD',q.m('MULTIPLY',q.at('ring'),1),q.m('MULTIPLY',q.noise(4,4),4))); L.new(q.bump(q.noise(40,5),.25,.015,q.bump(w,.55,.02)),b.inputs['Normal']); return m
horn=horny('horn',(.035,.024,.018),(.16,.11,.07),(.50,.40,.27)); claw=horny('claw',(.02,.015,.012),(.035,.027,.022),(.10,.08,.06),.22)
tooth=horny('tooth',(.36,.22,.10),(.66,.54,.36),(.80,.72,.56),.25)
gum,N,L,b=mk('gum'); b.inputs['Base Color'].default_value=(.10,.014,.011,1); b.inputs['Roughness'].default_value=.42; b.inputs['Subsurface Weight'].default_value=.3; q=NT(N,L); L.new(q.bump(q.noise(12,6),.4,.03),b.inputs['Normal'])
def emis(c,s):
    m,N,L,b=mk('e'); b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=s; return m
def mesh(name,v,f,m,at={},parent=root,smooth=True):
    v=np.asarray(v,'f4'); me=bpy.data.meshes.new(name); f=np.asarray(f,'i4'); k=f.shape[1]
    me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,k)); me.update(calc_edges=True); me.validate()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    for a,x in at.items(): me.attributes.new(a,'FLOAT','POINT').data.foreach_set('value',np.asarray(x,'f4'))
    o=bpy.data.objects.new(name,me); S.collection.objects.link(o); me.materials.append(m); o.parent=parent; return o
# --- Körper und Kopf, Glut in den Schuppenfugen ---
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ln(p,s,seed):
    r=np.random.default_rng(seed); o=np.zeros(len(p))
    for i in range(16): o+=np.sin(p@(r.normal(size=3)*s)+r.uniform(0,6.28))
    return o/2.83
for k in 'bh':
    v=G[k+'_v']; d=np.linalg.norm((v-A(0,-1.3,3.15))*A(1,.7,.62),axis=1); dn=np.linalg.norm((v-A(0,-1.0,4.7))*A(1,.6,.6),axis=1)
    reg=np.maximum(1.15-d/[0,1.15,1.5,2.0][PH],([0,.75,1.0,1.15][PH]-dn/[0,1.0,1.25,1.7][PH])); n=ln(v,1.9,3)
    veins=ss(.30,.0,np.abs(ln(v,1.35,8)))*[0,.25,.6,.85][PH]*ss([0,2.4,3.4,6][PH],0,np.linalg.norm(v-A(0,-.6,3.2),axis=1))
    heat=np.clip(np.maximum(ss(.12,.62,reg-.12+.42*n),veins),0,1)
    if k=='h': heat*=np.clip(1-G['h_head']*[1,1,.9,.70][PH],0,1)
    print('heat',k,heat.mean(),heat.max(),flush=True)
    mesh(k,v,G[k+'_f'],skin,{a:G[f'{k}_{a}'] for a in('seam','rnd','vent','tilt','head')}|{'glut':heat})
# --- Hörner, Stacheln, Krallen ---
def bez(a,b,c,d,n):
    t=np.linspace(0,1,n)[:,None]; u=1-t; return u**3*a+3*u*u*t*b+3*u*t*t*c+t**3*d
def tube(P,r,m,ns=20,ring=0,flat=1.,name='horn'):
    P=np.asarray(P,float); n=len(P); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); up=A(.13,.31,.94); X=np.cross(T[0],up); X/=np.linalg.norm(X); v=[];tt=[];rr=[]
    s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))])
    for i in range(n):
        X=X-T[i]*(X@T[i]); X/=np.linalg.norm(X); Y=np.cross(T[i],X); rg=r[i]*(1+(.045*math.sin(s[i]*ring) if ring else 0))
        for j in range(ns): a=2*math.pi*j/ns; v.append(P[i]+rg*(math.cos(a)*X+flat*math.sin(a)*Y)); tt.append(i/(n-1)); rr.append(s[i]*max(ring,30))
    f=[(i*ns+j,i*ns+(j+1)%ns,(i+1)*ns+(j+1)%ns,(i+1)*ns+j) for i in range(n-1) for j in range(ns)]
    return mesh(name,v,f,m,{'t':tt,'ring':rr})
def spike(a,dirn,ln_,r,m,bend=(0,0,0),n=16,flat=1.,ring=0,ns=16):
    a=np.array(a,float); d=np.array(dirn,float); d/=np.linalg.norm(d); bd=np.array(bend,float); t=np.linspace(0,1,n); P=np.array([a+d*ln_*x+bd*ln_*x*x for x in t])
    return tube(P,r*(1-t**1.5)**.9+.002,m,ns,ring,flat)
for q_ in(-1,1):
    h=lambda *p:hw((p[0],p[1]*q_,p[2])); t=np.linspace(0,1,60)
    tube(bez(h(-.22,.30,.38),h(-.9,.62,1.05),h(-1.75,1.0,1.15),h(-2.15,.92,2.05),60),.25*HS*(1-t**1.6)**.85+.004,horn,28,34)          # Haupthörner
    t=np.linspace(0,1,46)
    tube(bez(h(-.38,.42,.12),h(-.9,.85,.45),h(-1.45,1.15,.30),h(-1.75,1.05,.72),46),.155*HS*(1-t**1.6)**.85+.003,horn,22,44)
    tube(bez(h(-.40,.50,-.14),h(-.75,.85,-.08),h(-1.1,1.0,-.25),h(-1.35,.98,-.05),36)[:36],.11*HS*(1-np.linspace(0,1,36)**1.6)**.85+.003,horn,18,50)
    spike(h(-.05,.38,.55),h(-.6,.55,1.2)-h(-.05,.38,.55),.55,.085,horn,ring=50)
    for x,y,z,l in((.42,.36,.50,.22),(.20,.46,.56,.30)): spike(h(x,y-.06,z-.03),h(x-.6,y+.2,z+.6)-h(x,y,z),l*HS,.055*HS,horn)
    for x,l in((-.18,.34),(.12,.26),(.42,.20),(.72,.15)):                                                                           # Kinnladen-Stacheln
        a=jw((x,.40-.14*max(0,x),-.34)); a[1]*=q_; b_=jw((x-.45,.62,-.62)); b_[1]*=q_; spike(hw(a),hw(b_)-hw(a),l*HS,.052*HS,horn)
spike(hw((1.42,0,.16)),hw((1.2,0,.9))-hw((1.42,0,.16)),.34*HS,.085*HS,horn,ring=60)
for x,l in((1.10,.15),(.85,.14),(.58,.15)): spike(hw((x,0,.27)),hw((x-.4,0,.8))-hw((x,0,.27)),l*HS,.05*HS,horn)
for q_ in(-1,1): 
    a=jw((1.38,.06,-.40)); a[1]*=q_; b_=jw((1.42,.12,-.9)); b_[1]*=q_; spike(hw(a),hw(b_)-hw(a),.30*HS,.05*HS,horn,bend=(0,.3,0))
# Rückenkamm
line=np.vstack([spine[::-1],tail[6:]]); sr=np.concatenate([G['srad'][::-1],G['trad'][6:]]); T=np.gradient(line,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(line,axis=0),axis=1))])
x=.55
while x<s[-1]-.25:
    i=int(np.searchsorted(s,x)); up=np.cross(T[i],A(1,0,0)) if abs(T[i][0])<.6 else A(0,0,1); up=up if up[2]>0 or(up[1]>0 and abs(up[2])<.95 and x<5) else -up
    if x<4.2: up=A(0,1,.25) if T[i][2]<-.5 else A(0,.4,1)
    up=up-T[i]*(up@T[i]); up/=np.linalg.norm(up); L_=np.interp(x/s[-1],[0,.15,.4,.7,1],[.55,.75,.72,.5,.25]); sd=np.cross(up,T[i])
    for q_ in((-1,1) if x<7.5 else (0,)): spike(line[i]+(up*.86+sd*q_*.34)*sr[i],up+sd*q_*.38+T[i]*.55,L_,L_*.17,horn,bend=T[i]*.35,flat=.6,ring=40)
    x+=np.interp(x/s[-1],[0,.6,1],[.42,.46,.30])
print('GLUT',float(G['b_seam'].max()),float(np.percentile(G['b_seam'],80)),flush=True)
e=tail[-1]; dv=tail[-1]-tail[-4]; dv/=np.linalg.norm(dv)
for w in((0,0,.15),(0,0,1.0),(0,-.9,.2),(0,.9,.2)): spike(e-dv*.12,dv*1.1+A(*w),.62,.10,horn,bend=(0,0,.15),ring=50)
for q_ in(-1,1):
    for i,a in enumerate((-.62,-.2,.2,.62)):
        d=A(math.sin(a),-math.cos(a),0); p=A(q_*1.70,-.72,.30)+d*A(.18,.05,0)+d*.74+A(0,0,-.09); spike(p-d*.05+A(0,0,.05),d+A(0,0,.28),.46,.105,claw,bend=(0,0,-.72))
    for a in(-.5,0,.5): d=A(math.sin(a),-math.cos(a),0); spike(A(q_*2.05,1.9,.20)+d*.6,d+A(0,0,.2),.34,.09,claw,bend=(0,0,-.6))
    spike((q_*1.62,.75,1.7),(q_*.25,1,.35),.55,.13,horn,ring=45)
    for p,l in(((1.62,.0,3.25),.62),((1.85,.12,2.85),.50),((1.35,.15,3.65),.5)): spike((q_*(p[0]-.12),p[1],p[2]-.06),(q_*.8,.25,.75),l,.14,horn,bend=(0,.1,.25),ring=42)
# --- Zähne, Maul, Augen ---
for q_ in(-1,1):
    for i,x in enumerate(np.linspace(.30,1.66,12)):
        y=np.interp(x,[.15,.9,1.66,1.8],[.345,.235,.165,.08]); l=(.13,.17,.13,.20,.14,.17,.13,.16,.36,.20,.27,.17)[i]
        spike(hw((x,q_*y,-.13)),hw((x-.06,q_*(y+.015),-1))-hw((x,q_*y,-.13)),l*HS,.040*HS+l*.09,tooth,bend=HR@A(-.18,0,0),n=12)
    for i,x in enumerate(np.linspace(.35,1.44,11)):
        y=np.interp(x,[-.28,.45,1.42],[.40,.30,.105]); l=(.11,.13,.11,.15,.12,.15,.12,.15,.17,.30,.20)[i]; a=jw((x,y,-.27)); a[1]*=q_; b_=jw((x-.05,y+.01,.7)); b_[1]*=q_
        spike(hw(a),hw(b_)-hw(a),l*HS,.036*HS+l*.09,tooth,bend=HR@A(-.18,0,0),n=12)
def ell(c,r,m,R=HR,n=40):
    u,w=np.meshgrid(np.linspace(0,2*math.pi,n,endpoint=False),np.linspace(0,math.pi,n//2)); P=np.stack([np.sin(w)*np.cos(u)*r[0],np.sin(w)*np.sin(u)*r[1],np.cos(w)*r[2]],-1).reshape(-1,3)@R.T+c
    f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(n//2-1) for j in range(n)]; return mesh('ell',P,f,m,{'t':[.5]*len(P)})
tg=[jw((x,0,z)) for x,z in((-.15,-.20),(.35,-.17),(.8,-.10),(1.12,-.03),(1.30,.03))]; tube(np.array([hw(p) for p in tg]),np.array([.20,.19,.16,.11,.03])*HS,gum,20,flat=.55)
c=np.array([hw(jw((x,0,-.31))) for x in(-.2,.3,.8,1.32)]); tube(c,np.array([.30,.27,.19,.08])*HS,gum,20,flat=.9)
tube(np.array([hw((x,0,.02)) for x in(-.1,.5,1.0,1.6)]),np.array([.30,.27,.20,.12])*HS,gum,20)
ell(hw((-.05,0,-.17)),np.array((.22,.26,.17))*HS,emis((1,.30,.03),[0,14,26,45][PH]))
for q_ in(-1,1):
    c=hw((.42,q_*.335,.185)); r=.098*HS; m,N,L,b=mk('eye'); q=NT(N,L); ax=HR@A(.62,q_*.78,.05); ax/=np.linalg.norm(ax); u,w=np.meshgrid(np.linspace(0,2*math.pi,64,endpoint=False),np.linspace(0,1.7,50)); 
    X=np.cross(ax,A(0,0,1)); X/=np.linalg.norm(X); Y=np.cross(X,ax); P=c+r*(np.cos(w)[...,None]*ax+np.sin(w)[...,None]*(np.cos(u)[...,None]*X+np.sin(u)[...,None]*Y)); 
    rad=np.sin(w); slit=np.exp(-(np.cos(u)*rad/(.10+0*rad))**4)*(rad<.62); iris=np.where(rad<.70,1-slit,.10)*np.where((w>1.5),0,1)*(.65+.35*np.sin(u*23)*rad)
    n=64; f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(49) for j in range(n)]
    L.new(q.ramp(q.at('iris'),(0,(.004,.002,.001)),(.5,(.85,.10,.004)),(1,(1,.42,.03))),b.inputs['Emission Color']); L.new(q.m('MULTIPLY',q.at('iris'),[0,1.6,2.6,5][PH]),b.inputs['Emission Strength']); b.inputs['Base Color'].default_value=(.01,.005,.003,1); b.inputs['Roughness'].default_value=.05
    mesh('eye',P.reshape(-1,3),f,m,{'iris':iris.ravel()})
# --- Flügel ---
memb,N,L,b=mk('memb'); q=NT(N,L); t=q.at('t'); vein=q.at('vein'); nn=q.noise(2.2,9,rough=.62)
col=q.ramp(nn,(.3,(.040,.010,.008)),(.55,(.082,.024,.018)),(.75,(.17,.062,.042))); col=q.mix(q.m('MULTIPLY',vein,.7),col,(.028,.010,.008)); col=q.mix(q.m('MULTIPLY',q.at('edge'),.6),col,(.30,.13,.07)); L.new(col,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.42
nb=q.bump(vein,.8,.05); nb=q.bump(q.noise(7,8,rough=.7),.55,.06,nb); nb=q.bump(q.noise(45,4),.3,.012,nb); L.new(nb,b.inputs['Normal'])
tr=N.new('ShaderNodeBsdfTranslucent'); L.new(q.mix(q.m('MULTIPLY',vein,.8),(.17,.032,.016),(.02,.005,.004)),tr.inputs[0]); L.new(nb,tr.inputs['Normal']); mx=N.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.30; L.new(b.outputs[0],mx.inputs[1]); L.new(tr.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],N['Material Output'].inputs[0])
bone,N,L,b=mk('bone'); q=NT(N,L); L.new(q.ramp(q.noise(5,8),(.35,(.030,.020,.017)),(.7,(.13,.085,.062))),b.inputs['Base Color']); b.inputs['Roughness'].default_value=.45; vz=N.new('ShaderNodeTexVoronoi'); vz.inputs['Scale'].default_value=11; tc=N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'],vz.inputs['Vector']); L.new(q.bump(q.noise(30,5),.3,.02,q.bump(vz.outputs[0],-.7,.05)),b.inputs['Normal'])
for q_ in(-1,1):
    M=lambda p:(np.array(p,float)*A(1.22,1,1.17)-A(.18,0,.62) if p[2]>2.0 and p[0]>1.2 else np.array(p,float))*A(q_,1,1)
    sh,el,wr=M((.85,.80,3.65)),M((2.15,1.55,5.05)),M((2.95,1.05,7.05))
    tips=[M(p) for p in((5.75,1.75,7.0),(6.1,2.45,4.75),(5.05,2.9,3.05),(3.35,2.7,2.15))]; anc=M((.95,2.3,2.6))
    mids=[M(p) for p in((4.6,1.0,8.05),(4.95,1.55,6.55),(4.25,1.9,5.1),(3.25,2.0,4.5))]
    t=np.linspace(0,1,50); B2=lambda a,m,c:np.array([(1-x)**2*a+2*x*(1-x)*m+x*x*c for x in t])
    fg=[B2(wr,m,c) for m,c in zip(mids,tips)]
    for P in fg: tube(P,.105*(1-t)**.8+.022+.035*np.exp(-((t-.42)/.05)**2),bone,14)
    for P in fg: spike(P[-1],P[-1]-P[-5],.30,.045,claw)
    tube(np.array([sh+(el-sh)*x for x in t]),.30-.13*t+.10*np.exp(-((t-.4)/.25)**2),bone,24); tube(np.array([el+(wr-el)*x for x in t]),.20-.05*t+.06*np.exp(-((t-.25)/.2)**2),bone,22)
    ell(el,(.24,.24,.24),bone,np.eye(3)); ell(wr,(.21,.21,.21),bone,np.eye(3)); spike(wr,M((.15,-.3,1)),.95,.15,claw,bend=M((.45,-.2,-.1)),ring=30); spike(el,M((-.2,.5,1)),.6,.13,claw,bend=M((-.3,0,0)))
    # Häute zwischen den Strahlen; letzter Strahl = Arm und Flanke
    arm=np.vstack([np.linspace(wr,el,20),np.linspace(el,sh,18)[1:],np.linspace(sh,anc,13)[1:]]); ai=np.linspace(0,len(arm)-1,50); arm=np.array([[np.interp(x,range(len(arm)),arm[:,k]) for k in range(3)] for x in ai])
    lead=np.vstack([fg[0]]); rays=fg+[arm]
    for k in range(4):
        a,b_=rays[k],rays[k+1]; nu,nv=130,90; U=np.linspace(0,1,nu); Vv=np.linspace(0,1,nv); ia=U*49
        Pa=np.stack([np.interp(ia,range(50),a[:,j]) for j in range(3)],1); Pb=np.stack([np.interp(ia,range(50),b_[:,j]) for j in range(3)],1)
        V=np.zeros((nu,nv,3)); w_=np.linalg.norm(Pa-Pb,axis=1)
        nrm=np.cross(a[-1]-wr,b_[-1]-wr); nrm/=np.linalg.norm(nrm); nrm*=np.sign(nrm[1]) or 1
        jag=np.interp(Vv,np.linspace(0,1,15),np.r_[0,rng.uniform(-.045,.075,13),0]); sag=.30*np.sin(np.pi*Vv)**.75+jag
        for j,x in enumerate(Vv):
            u2=U*(1-sag[j]); pa=np.stack([np.interp(u2*49,range(50),a[:,c_]) for c_ in range(3)],1); pb=np.stack([np.interp(u2*49,range(50),b_[:,c_]) for c_ in range(3)],1); wd=np.linalg.norm(pa-pb,axis=1)
            V[:,j]=pa*(1-x)+pb*x+nrm*(.20*np.sin(np.pi*x)*wd)[:,None]+nrm*(.022*np.sin(x*31+3*u2*4)*wd*np.sin(np.pi*x))[:,None]
        UU,VV=np.meshgrid(U,Vv,indexing='ij'); X_=VV+.03*np.sin(UU*9+k); vein=np.zeros_like(UU)
        for c_ in(.2,.36,.52,.68,.84): vein=np.maximum(vein,np.exp(-((X_-c_-.05*np.sin(UU*5+c_*20))/.011)**2)*(.9-.3*UU))
        for c_ in np.arange(.12,1,.085): vein=np.maximum(vein,.55*np.exp(-((UU-c_-.05*np.sin(VV*14+c_*40)-.02*np.sin(VV*37))/.006)**2))
        edge=np.clip((UU-.93)/.07,0,1); hole=np.zeros_like(UU,bool)
        for _ in range(2): 
            hu,hv,hr=rng.uniform(.55,.9),rng.uniform(.25,.75),rng.uniform(.018,.040); an=np.arctan2(VV-hv,UU-hu); dd=np.hypot((UU-hu)*.7,VV-hv)/(1+.35*np.sin(3*an+hu*30)+.2*np.sin(7*an)); hole|=dd<hr; edge=np.maximum(edge,np.exp(-np.clip(dd-hr,0,1)/.02))
        id_=np.arange(nu*nv).reshape(nu,nv); f=np.stack([id_[:-1,:-1],id_[1:,:-1],id_[1:,1:],id_[:-1,1:]],-1).reshape(-1,4); f=f[~hole.ravel()[f].any(1)]
        mesh('m',V.reshape(-1,3),f,memb,{'t':UU.ravel(),'vein':vein.ravel(),'edge':edge.ravel()})
root.rotation_euler=(0,0,math.radians(-14))
# --- Boden: nur Schatten ---
o=mesh('floor',[(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[(0,1,2,3)],bone,{},None,False); o.is_shadow_catcher=True
# --- Licht ---
def area(loc,tgt,size,p,c,vis=False):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=p; l.color=c; o=bpy.data.objects.new('a',l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
sl=bpy.data.lights.new('s','SUN'); sl.energy=4.6; sl.angle=.06; sl.color=(1,.90,.76); so=bpy.data.objects.new('s',sl); S.collection.objects.link(so); so.rotation_euler=(Vector((0,0,0))-Vector((-5.5,-6,8.5))).to_track_quat('-Z','Y').to_euler()
area((9,7,8),(0,0,4),5,1500,(1,.62,.36)); area((-9,7,7),(0,0,4),5,1100,(.60,.76,1)); area((4,-12,4),(0,0,4),6,420,(.75,.85,1))
pl=bpy.data.lights.new('p','POINT'); pl.energy=[0,18,40,85][PH]; pl.color=(1,.34,.06); pl.shadow_soft_size=.12; po=bpy.data.objects.new('p',pl); S.collection.objects.link(po); po.parent=root; po.location=hw((.55,0,-.24))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; N,L=w.node_tree.nodes,w.node_tree.links; q=NT(N,L); tc=N.new('ShaderNodeTexCoord'); sp=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'],sp.inputs[0]); L.new(q.ramp(sp.outputs[2],(0,(.06,.05,.04)),(.45,(.22,.21,.21)),(1,(.42,.52,.70))),N['Background'].inputs[0]); N['Background'].inputs[1].default_value=.75
# --- Kamera ---
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; pit=math.radians(14); D=42; tg=A(.0,0,4.55); co.location=tg+A(0,-math.cos(pit),math.sin(pit))*D; co.rotation_euler=(math.pi/2-pit,0,0); W=16.0; HH=11.6; cam.sensor_width=36; cam.lens=36/(W/D)
S.render.resolution_x=RW; S.render.resolution_y=int(RW*HH/W); S.cycles.samples=SPP; S.cycles.use_denoising=True; S.cycles.device='CPU'; S.cycles.max_bounces=6; S.render.film_transparent=True
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - High Contrast'; S.view_settings.exposure=.55; S.render.image_settings.color_mode='RGBA'; S.render.filepath=OUT
bpy.ops.render.render(write_still=True)
from PIL import Image, ImageFilter
im=np.asarray(Image.open(OUT)).astype(float)/255; a=im[...,3:]; p=im[...,:3]*a
hot=np.clip(p[...,0]-.72,0,1)*np.clip((p[...,0]-p[...,2]-.45)*3,0,1); gl=np.zeros_like(p)
for sg,k in((RW*.003,1.6),(RW*.010,1.5),(RW*.03,1.2)):
    gl+=np.asarray(Image.fromarray((np.clip(hot*3,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(sg))).astype(float)[...,None]/255*k*np.array([1,.36,.06])*[0,.22,.32,.45][PH]
p=1-(1-p)*(1-np.clip(gl,0,1)); a=np.maximum(a,np.clip(gl.max(-1,keepdims=True),0,1)*.85); p=np.clip(p/np.maximum(a,1e-4),0,1)
Image.fromarray((np.concatenate([p,a],-1)*255).round().astype('uint8'),'RGBA').save(OUT)
