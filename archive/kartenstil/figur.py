# Figuren im Spielkartenstil (Tuschekontur, glänzende Airbrush-Schattierung, Goldranken) aus den 3D-Modellen.
# Aufruf: python figur.py schuetze|drache AUSGABE.png HÖHE SAMPLES [GITTER]   (drache: im Ordner mit geo.npz aus ../urdrache-realistisch/geom.py starten)
import sys, os, math, numpy as np, cv2
HIER=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HIER); import ranken
WER,OUT,RH,SPP=sys.argv[1],os.path.abspath(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; GIT=sys.argv[5] if len(sys.argv)>5 else '1'; TMP=OUT[:-4]
TEX=TMP+'_tex.png'; cv2.imwrite(TEX,ranken.textur()[...,[2,1,0,3]])
def tausch(s,*ps):
    for a,b in ps:
        assert a in s,a; s=s.replace(a,b)
    return s
GEM='''
def ranke(m,ox,oz,sx,zlo,zhi,spiegel=None):
    """Goldranken von vorn (X/Z) auf ein Material legen; zlo–zhi = Höhenbereich."""
    nt=m.node_tree; N,L=nt.nodes,nt.links; b=N['Principled BSDF']; q=NT(N,L); tc=N.new('ShaderNodeTexCoord'); sp=N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'],sp.inputs[0])
    x=q.m('SUBTRACT',sp.outputs[0],ox); x=q.m('ABSOLUTE',x) if spiegel else x; u=q.m('DIVIDE',x,sx); v=q.m('DIVIDE',q.m('SUBTRACT',sp.outputs[2],oz),sx); cb=N.new('ShaderNodeCombineXYZ'); L.new(u,cb.inputs[0]); L.new(v,cb.inputs[1])
    t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(TEX,check_existing=True); L.new(cb.outputs[0],t.inputs[0])
    g=N.new('ShaderNodeNewGeometry'); ns=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['True Normal'],ns.inputs[0]); f=q.m('MULTIPLY',t.outputs[1],q.m('LESS_THAN',ns.outputs[1],-.25)); f=q.m('MULTIPLY',f,q.m('MULTIPLY',q.m('GREATER_THAN',sp.outputs[2],zlo),q.m('LESS_THAN',sp.outputs[2],zhi)))
    for k,w in(('Base Color',t.outputs[0]),('Roughness',(.3,.3,.3))):
        i=b.inputs[k]; old=i.links[0].from_socket if i.links else None; a=old if old else ((*i.default_value,) if k=='Base Color' else (i.default_value,)*3); w=q.mix(1.,w,(.80,.62,.38),'MULTIPLY') if k=='Base Color' else w; L.new(q.mix(f,a[:3] if isinstance(a,tuple) else a,w),i)
'''
RENDER='''
import time; t0=time.time(); S.render.filepath=TMP+'_f.png'; S.view_settings.view_transform='Standard'; S.view_settings.look='None'; S.view_settings.exposure=EXPO; bpy.ops.render.render(write_still=True)
# Formdurchgänge für die Tuschelinien: Normale, Tiefe, Teil-Nummer
import random; random.seed(3)
for i,o in enumerate(bpy.data.objects): o.pass_index=i+1
S.view_settings.view_transform='Raw'; S.view_settings.exposure=0; S.render.image_settings.color_depth='16'; S.cycles.use_denoising=False; S.cycles.samples=4; S.cycles.pixel_filter_type='BOX'; S.cycles.filter_width=.5
def paso(name,bau):
    m=bpy.data.materials.new(name); m.use_nodes=True; N,L=m.node_tree.nodes,m.node_tree.links; N.clear(); e=N.new('ShaderNodeEmission'); o=N.new('ShaderNodeOutputMaterial'); L.new(bau(N,L),e.inputs[0]); L.new(e.outputs[0],o.inputs[0]); bpy.context.view_layer.material_override=m; S.render.filepath=TMP+name; bpy.ops.render.render(write_still=True)
def nor(N,L):
    g=N.new('ShaderNodeNewGeometry'); a=N.new('ShaderNodeVectorMath'); a.operation='MULTIPLY_ADD'; L.new(g.outputs['Normal'],a.inputs[0]); a.inputs[1].default_value=(.5,)*3; a.inputs[2].default_value=(.5,)*3; return a.outputs[0]
def tie(N,L):
    q=NT(N,L); c=N.new('ShaderNodeCameraData'); d=q.m('DIVIDE',q.m('SUBTRACT',c.outputs['View Z Depth'],TIEF[0]),TIEF[1]); oi=N.new('ShaderNodeObjectInfo'); h=q.m('FRACT',q.m('MULTIPLY',oi.outputs['Object Index'],.618034)); cb=N.new('ShaderNodeCombineColor'); L.new(d,cb.inputs[0]); L.new(h,cb.inputs[1]); L.new(q.m('FRACT',q.m('MULTIPLY',oi.outputs['Object Index'],.3247)),cb.inputs[2]); return cb.outputs[0]
for o in bpy.data.objects:
    if o.name.startswith('h.') or o.name=='h': o.hide_render=WER=='schuetze'
paso('_n.png',nor); paso('_d.png',tie); print('REN',time.time()-t0,flush=True)
'''
if WER=='schuetze':
    d=HIER+'/../bogenschuetze-realistisch/archer.py'; s=open(d).read(); s=s[:s.index("import time; t0=time.time(); print('GEO'")]
    s=tausch(s,("SURF={}","SURF={}"+"\nTEX=%r"%TEX),("TEAM=tuple(","TEAM=(.008,.060,.50) or tuple("),
        ("# ---------- Skelett","EXTRA\n# ---------- Skelett"),("o.is_shadow_catcher=True","o.hide_render=True"),
        ("(.155,.062,.022)","(.26,.075,.016)"),("(.050,.022,.010),.42","(.090,.026,.008),.30"),("(.070,.032,.014),.45","(.14,.045,.012),.32"),("(.12,.060,.028),.55,.5","(.20,.085,.030),.4,.5"),("(.050,.058,.030)","(.045,.10,.028)"),
        ("(.10,-.20,1.35),(.72,.09,1.62)","(.10,-.25,1.35),(.72,.09,1.62)"),("(-.54,-.24,1.34)","(-.54,-.28,1.34)"),("(.50,-.14,1.40)","(.48,-.25,1.38)"),("(-.34,-.22,1.48)","(-.36,-.28,1.46)"),("(.75+.9*ne)","(.75+.35*ne)"),("d=smax(d,-op,.004); return smax(d,hem-Z,.003)","d=smax(d,-np.minimum(op,ell(l,(.085,0,-.066),(.085,.074,.050))),.004); return smax(d,hem-Z,.003)"),("CANT=math.radians(7)","CANT=math.radians(1)"),("HL=A(.785,-.125,1.520)","HL=A(.785,-.170,1.520)"),("ER=A(-.435,-.115,1.560); WR=A(-.170,-.140,1.573); NOCK=A(-.045,-.152,1.573)","ER=A(-.435,-.140,1.560); WR=A(-.170,-.192,1.573); NOCK=A(-.045,-.204,1.573)"),("HC=A(.012,-.018,1.668); YAW=math.radians(-34)","HC=A(.078,-.012,1.672); YAW=math.radians(-46)"),("(.090,.032,.011),(.25,.115,.042)","(.16,.045,.010),(.46,.19,.05)"),("(.80,.50,.17),.26","(1.,.62,.13),.2"),("(.085,.036,.013),.42","(.022,.016,.014),.3"),("(.050,.022,.010),.5","(.010,.007,.006),.5"),
        ("(.10,0,-.006),(.100,.0665,.1005)","(.098,0,-.004),(.108,.0745,.110)"),("br=.0150*","br=.0300*"),("string=plain('string',(.62,.55,.42)","string=plain('string',(.95,.88,.70)"),(",.6); hornm=",",.6,Emission_Color=(.9,.8,.6,1),Emission_Strength=.35); hornm="),("NK],.0019","NK],.0058"),("(.3,K(c,.45)),(.7,K(c,1.1))","(.3,K(c,.80)),(.7,K(c,1.05))"),("(.5,0),(.75,1)),.35),col,K(c,.42)","(.5,0),(.75,1)),.06),col,K(c,.42)"),("(.50,0),(.72,1)),.38)","(.50,0),(.72,1)),.06)"),(".85,.008)",".25,.008)"),("default_value=.8\ncam","default_value=.5\ncam"),("AH],.0042","AH],.0088"),("tube(g,.0178","tube(g,.0330"),("[.0056,.0046]","[.0135,.0110]"),("u*.0175","u*.042"),("AD*.058","AD*.115"),("v*.0035","v*.011"),("B_+AD*.006","B_+AD*.010"),(",.095,.017,roll=.6",",.15,.036,roll=.6"),
        ("GR=.0165","GR=.0215"),(".0192,tan",".0350,tan"))
    EXTRA='''
ranke(jerk,.012,.665,.42,.67,1.215,True); ranke(dark,.02,.02,.20,1.2,3); ranke(blueD,0,1.151,.36,1.173,1.30,True); ranke(boot,.0,.03,.26,.09,.285,True)
'''
    # Goldborten an Kapuze, Kragen, Waffenrock, Wams
    BORTE='''
def band(fn,z,h,off): return lambda P:smax(np.abs(fn(P)-off+.0)-.0035,np.abs(P[2]-z(P) if callable(z) else P[2]-z)-h,.003)
hm=lambda P:1.335+.020*np.cos(th(P)*2+1)+.03*np.clip(np.abs(P[0])-.12,0,1)+.011
def hood0(P): return hood([P[0],P[1],P[2]])
iso('bK',lambda P:smax(smax(hood0([P[0],P[1],np.maximum(P[2],hm(P)+.002)])-.004,np.abs(P[2]-hm(P))-.0095,.003),-1e0+0*P[0],.001),(-.33,-.26,1.29),(.33,.23,1.42),.0026,brass)
def rand(P):
    l=toH(P); op=ell(l,(.098,0,-.004),(.108,.0745,.110)); d=hoodo(P)-.006; return smax(smax(smax(np.abs(d)-.0045,np.abs(op-.006)-.0062,.003),-l[0]-.02,.002),np.maximum(.004-face(l),-.030-l[2]),.002)
iso('bG',rand,(-.10,-.19,1.50),(.16,.14,1.83),.0022,brass)
iso('bT',lambda P:smax(tunic([P[0],P[1],np.maximum(P[2],.722)])-.0035,np.abs(P[2]-.724)-.0085,.003),(-.33,-.27,.69),(.33,.27,.75),.0026,brass)
iso('bW',lambda P:smax(jerkin([P[0],P[1],np.maximum(P[2],.853)])-.0035,np.abs(P[2]-.853)-.0075,.003),(-.30,-.23,.82),(.30,.23,.88),.0026,brass)
for a,b_,r0,r1 in((bA,bB,.0535,.0420),(rA,rB,.0530,.0420)):
    o,dv,u,v,L_=frame(a,b_)
    for f_ in(.02,.98): c0=a+dv*L_*f_; tube(np.array([c0+(u*math.cos(t)+v*math.sin(t))*(r0+(r1-r0)*f_+.002) for t in np.linspace(0,2*math.pi,49)]),.0052,brass,10)
'''
    # Gedrungene Spielfigur: kurze kräftige Beine, breiter Rumpf, dicke Arme, großer Kopf, große Hände
    STAUCH='''
SENK=.187; KOPF=1.36
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def tief(V): V=V.copy(); z=V[:,2]; V[:,2]=np.where(z<.72,z*.74,z-SENK); return V
def seg(V,a,b): d=b-a; t=np.clip((V-a)@d/(d@d),0,1)[:,None]; return a+t*d
def warp(V,name,mat):
    V=np.asarray(V,float).copy(); arm=min_arm(V); nah=np.linalg.norm(V-arm,axis=1)
    if name[:3] in('slL','slR','brL','brR') or (mat in('tan','brass') and nah.max()<.075 and name[:2] not in('bG','bK')):
        for S0 in(SL,SR): w_=1-.0*V[:,:1]
        k=1+.30*ss(.10,.22,np.minimum(np.linalg.norm(V-SL,axis=1),np.linalg.norm(V-SR,axis=1)))[:,None]; return tief(arm+(V-arm)*k)
    if name.startswith('handL'): return tief(HL+(V-HL)*(1+.42*(1-ss(.055,.10,HL[0]-V[:,0])))[:,None])
    if name.startswith('handR'): return tief(NOCK+(V-NOCK)*1.34)
    if mat in('yew','hornm','string','shaft','steel','fW','fB') and V[:,1].max()<.03 and V[:,2].max()>1.3 or name.startswith('tip') or V[:,0].min()>.62: return tief(V)
    z=V[:,2]; x=V[:,0]
    b=(1+.17*ss(.60,.76,z)*(1-ss(1.47,1.56,z))*(1-ss(.20,.32,np.abs(x))))[:,None]; V[:,0]*=b[:,0]; V[:,1]*=1+(b[:,0]-1)*.2
    sd=np.sign(x+1e-9); cx=sd*np.interp(z,[0,.5,.9],[.205,.165,.09]); f=1+.30*(1-ss(.62,.76,z)); V[:,0]=np.where(z<.76,cx*1.10+(x-cx)*f,V[:,0]) if z.min()<.60 else V[:,0]; V[:,1]=V[:,1]*np.where(z<.76,f,1) if z.min()<.60 else V[:,1]
    h=ss(1.50,1.60,z)*(1-ss(.15,.23,np.hypot(x-HC[0],V[:,1]-HC[1]))); c0=A(HC[0]-.01,HC[1]+.0,1.515); k=(1+(KOPF-1)*h)[:,None]; V=c0*h[:,None]+(V-c0*h[:,None])*k+np.outer(h,A(0,.035,0)); return tief(V)
def min_arm(V):
    c=np.stack([seg(V,SL,EL),seg(V,EL,WL+A(.02,0,0)),seg(V,SR,ER),seg(V,ER,WR+A(.02,0,0))]); return c[np.linalg.norm(c-V,axis=2).argmin(0),np.arange(len(V))]
for o in list(bpy.data.objects):
    if o.type not in('MESH','CURVE'): continue
    bpy.context.view_layer.update(); M=np.array(o.matrix_world); m_=o.data.materials[0].name if o.data.materials else ''
    if o.type=='MESH':
        n_=len(o.data.vertices); V=np.zeros(n_*3); o.data.vertices.foreach_get('co',V); V=V.reshape(-1,3)@M[:3,:3].T+M[:3,3]
        V=warp(V,o.name,m_) if not o.name.startswith('Sphere') or m_!='eye' else (lambda c:tief(np.array(warp_k(c)))[0]+(V-c)*KOPF)(M[:3,3])
        o.data.vertices.foreach_set('co',V.ravel()); o.data.update(); o.matrix_world=__import__('mathutils').Matrix.Identity(4)
    else:
        for sp in o.data.splines:
            n_=len(sp.points); V=np.zeros(n_*4); sp.points.foreach_get('co',V); V=V.reshape(-1,4); V[:,:3]=warp(V[:,:3],'h','hair'); sp.points.foreach_set('co',V.ravel())
'''
    STAUCH=STAUCH.replace('for o in list(bpy','''def warp_k(c):
    c0=A(HC[0]-.01,HC[1],1.515); return [c0+(c-c0)*KOPF+A(0,.035,0)]
for o in list(bpy''',1)
    s=tausch(s,("# ---------- Boden, Licht, Kamera",STAUCH+"\n# ---------- Boden, Licht, Kamera"),("'full':(A(.20,0,1.10),1.90,2.44)","'full':(A(.20,0,.99),1.90,2.26)"))
    s=tausch(s,("# ---------- Hände",BORTE+"\n# ---------- Hände"),("EXTRA\n",GEM+EXTRA))
    s=s.replace("w=bpy.data.worlds.new('w')","area((0,-4,3.2),(0,0,1.2),.5,60,(1,1,1)); lp=bpy.data.lights.new('sp','SPOT'); lp.energy=40; lp.spot_size=.30; lp.spot_blend=.6; lp.color=(1,.93,.84); lo_=bpy.data.objects.new('sp',lp); S.collection.objects.link(lo_); pz=Vector((.62,-1.25,1.46)); lo_.location=pz; lo_.rotation_euler=(Vector(tuple(hw(.06,0,-.01)+A(.01,.03,-.13)))-pz).to_track_quat('-Z','Y').to_euler(); w=bpy.data.worlds.new('w')")
    alt=sys.argv; sys.argv=[d,OUT,str(RH),SPP,'0,0,0',GIT,'full']; TIEF=(8.,2.); EXPO=.15
    os.environ.get('NUR') or exec(compile(s+RENDER,d,'exec'),globals())
    DK,NK_=.018,.30
else:
    d=HIER+'/../urdrache-realistisch/render.py'; s=open(d).read(); s=s[:s.index("bpy.ops.render.render(write_still=True)")]
    s=tausch(s,("o.is_shadow_catcher=True","o.hide_render=True"),
        ("(0,(.030,.022,.019)),(.5,(.062,.047,.040)),(1,(.125,.098,.080))","(0,(.030,.034,.048)),(.5,(.062,.070,.095)),(1,(.13,.145,.19))"),("(.30,.235,.175)","(.50,.53,.62)"),("(.11,.035,.022)","(.10,.050,.055)"),
        ("(.13,.080,.046),(.30,.20,.115)","(.62,.27,.030),(.95,.56,.10)"),("(.010,.006,.005)","(.002,.001,.001)"),("(.3,.30),(.7,.55)","(.3,.20),(.7,.34)"),(".35,.05); nb=q.bump(vz.outputs[0],.28,.018,nb); nb=q.bump(q.noise(60,3),.2,.008,nb)",".10,.05)"),("[0,1.5,2.1,3.0][PH]","[0,1.5,7.,3.0][PH]"),("(.25,(.55,.022,.001)),(.6,(1,.10,.004)),(1,(1,.36,.04))","(.15,(.9,.03,.001)),(.5,(1,.16,.004)),(1,(1,.50,.05))"),
        ("(.035,.024,.018),(.16,.11,.07),(.50,.40,.27)","(.16,.050,.008),(.72,.38,.075),(1.,.86,.50)"),("(.66,.54,.36),(.80,.72,.56)","(.95,.85,.62),(1.,.97,.88)"),
        ("(.040,.010,.008)","(.20,.003,.006)"),("(.082,.024,.018)","(.48,.008,.014)"),("(.17,.062,.042)","(.80,.035,.035)"),("(.028,.010,.008)","(.05,.001,.003)"),("(.30,.13,.07)","(.95,.40,.06)"),
        ("(.030,.020,.017)","(.17,.18,.22)"),("(.13,.085,.062)","(.24,.25,.30)"),("(.45,0),(.7,1)),.35),base","(.45,0),(.7,1)),.04),base"))
    s=s.replace("w=bpy.data.worlds.new('w')","area((-2,-14,11),(0,0,4),2.5,1500,(1,1,1)); w=bpy.data.worlds.new('w')")
    sys.argv=[d,OUT,'2',str(int(RH*16/11.6)),SPP]; TIEF=(34.,16.); EXPO=.1
    os.environ.get('NUR') or exec(compile(s+RENDER,d,'exec'),globals())
    DK,NK_=.010,.42
# ---------- Zeichnung ----------
rd=lambda n:cv2.imread(TMP+n,cv2.IMREAD_UNCHANGED)[...,[2,1,0,3]].astype(np.float32)
F=rd('_f.png'); F/=65535. if F.max()>256 else 255.; n=rd('_n.png')/65535.; t=rd('_d.png')/65535.; al=F[...,3]; c=F[...,:3]; H,W=al.shape; u=max(H,W*.8)/1100.
n=n[...,:3]*2-1; D=np.where(al>.5,t[...,0],1.2)
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
# Flächen glätten, Glanz und Tiefe betonen
c=c*al[...,None]+(1-al[...,None])*.5; c=cv2.bilateralFilter(c.astype(np.float32),0,.07,2.2*u)
L=c@np.array([.30,.59,.11],np.float32); w=G(al,9*u)+1e-3; g1=G(L*al,9*u)/w; w2=G(al,34*u)+1e-3; g2=G(L*al,34*u)/w2
ks=1. if WER=='schuetze' else .55; L2=L+ks*(L-g1)+.55*(L-g2); x=np.clip((L2-.045)/.80,0,1); L3=x*x*(3-2*x)*.45+x*.55; glut=(np.clip((c[...,0]-.75)*5,0,1)*np.clip((c[...,0]-c[...,2]-.5)*4,0,1)*np.clip((.75-c[...,1])*5,0,1)*(WER=='drache')); q_=L3/np.maximum(L,.02); q_=np.clip(q_,0,2.2); q_=q_*(1-glut)+np.maximum(q_,1)*glut; c=c*q_[...,None]; mx=c.max(-1,keepdims=True); c=np.where(mx>1,c/mx*.75+np.clip(c,0,1)*.25,c); l=c@np.array([.30,.59,.11],np.float32); c=l[...,None]+(c-l[...,None])*1.28
sat=(c.max(-1)-c.min(-1))/np.maximum(c.max(-1),.02); hi=(np.clip((L2-.80)*2.,0,1)*np.clip(1.15-sat,0,1))[...,None]; c=c*(1-hi*.6)+hi*.6*np.array([1,.99,.95])
# Tusche: Kanten aus Tiefe, Teil-Nummer und Knick der Form
def kante(a,r=1): k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,)*2); return cv2.dilate(a,k)-cv2.erode(a,k)
e_d=np.clip((kante(D.astype(np.float32))-DK*.5)/DK,0,1); ids=np.maximum(kante(t[...,1]),kante(t[...,2])); e_i=np.clip((ids-.03)*12,0,1)
nn=G(n,.8*u); e_n=np.clip((sum(kante(nn[...,i].copy()) for i in range(3))/3-NK_*.55)/NK_*1.5,0,1)
k5=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7)); ferne=np.clip((D-cv2.erode(D.astype(np.float32),k5))/(DK*.25),.12,1)
dick=lambda e,r:G(cv2.dilate(e.astype(np.float32),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(max(1,int(round(r*u)))*2+1,)*2)),.6*u)
ink=np.maximum.reduce([dick(e_d,.6)*ferne,G(e_i,.45*u)*1.2*np.maximum(ferne,.25),G(e_n,.4*u)*.75*(1-glut)]).clip(0,1)
T=np.array([.035,.02,.025]); c=c*(1-ink[...,None])+T*ink[...,None]; ra=max(2,int(round(1.9*u))); a=G(cv2.dilate(al,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*ra+1,)*2)),.5*u); a=np.maximum(a,al); g=np.clip(al*1.25-.25,0,1)[...,None]; c=c*g+T*(1-g)
cv2.imwrite(OUT,(np.dstack([c[...,::-1].clip(0,1),a.clip(0,1)])*255).astype(np.uint8))
