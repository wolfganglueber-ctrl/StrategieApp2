# Mischt die Klänge für js/samples.js aus CC0-Aufnahmen (braucht numpy und ffmpeg, im Spiel selbst nicht nötig).
# Quellen als npm-Pakete, je in einen Ordner <quellordner>/<name>/ entpackt (/ und @ im Namen durch _ ersetzt):
#   game-sound-effects 0.2.6, tiny-orchestra 0.2.0, @fastmotion/sfx 0.7.0, @minicut/music-samples-2 1.0.0
# Aufruf: python3 -I tools/klaenge.py <quellordner> <zielordner>  →  MP3-Dateien und js/samples.js
import sys,os,glob,subprocess,re,functools,numpy as np
SRC,OUT=sys.argv[1],sys.argv[2]; SR=44100; rng=np.random.default_rng(5)
G=SRC+'/game-sound-effects/package/public/sounds/'; T=SRC+'/tiny-orchestra/package/samples/'; F=SRC+'/_fastmotion_sfx/package/sounds/cinematic-hits/'
W=SRC+'/_minicut_music-samples-2/package/VSCO-2-CE/'
def path(n):
    if n.startswith('cine:'): return F+'cinematic-'+n[5:]+'.flac'
    if n.startswith('bd:'): return W+'VSCO 1 Percussion/drums/bass/bdrum_'+n[3:]+'.wav'
    if n.startswith('t:'): return T+n[2:]+'.mp3'
    d={'impact':'impact-sounds','footst':'impact-sounds'}.get(n[:6])
    for q in ([d] if d else ['opengameart','freesound','rpg-audio','sci-fi-sounds']):
        if os.path.exists(G+q+'/'+n+'.mp3'): return G+q+'/'+n+'.mp3'
    raise SystemExit('fehlt '+n)
@functools.lru_cache(None)
def load(n):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',path(n),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    i=np.argmax(abs(x)>abs(x).max()*0.02); x=x[max(0,i-60):]
    return x/abs(x).max()
def filt(x,lo=None,hi=None):
    S=np.fft.rfft(x,len(x)+4096); f=np.fft.rfftfreq(len(x)+4096,1/SR)
    if hi: S/=np.sqrt(1+(f/hi)**6)
    if lo: S*=(f/lo)**3/np.sqrt(1+(f/lo)**6)
    return np.fft.irfft(S)[:len(x)]
def pitch(x,r): return np.interp(np.arange(0,len(x)-1,r),np.arange(len(x)),x)
class Mix:
    def __init__(s,d): s.b=np.zeros((2,int(d*SR))); s.w=np.zeros_like(s.b)
    def put(s,x,t,g,pan,wet):
        i=max(0,int(t*SR)); n=min(len(x),s.b.shape[1]-i)
        if n<=0: return
        lr=np.array([[np.cos((pan+1)*np.pi/4)],[np.sin((pan+1)*np.pi/4)]])*1.414
        s.b[:,i:i+n]+=lr*x[:n]*g; s.w[:,i:i+n]+=lr*x[:n]*g*wet
    def s(s,n,t=0,g=1,r=1,lo=None,hi=None,dur=None,pan=0,wet=.25,start=0,atk=0):
        x=pitch(load(n)[int(start*SR):],r)
        if dur:
            x=x[:int(dur*SR)].copy(); k=min(len(x),int(dur*SR*.5)); x[-k:]*=np.linspace(1,0,k)**1.6
        if atk: k=min(len(x),int(atk*SR)); x=x.copy(); x[:k]*=np.linspace(0,1,k)
        if lo or hi: x=filt(x,lo,hi)
        s.put(x,t,g,pan,wet); return s
NOTE={'C':0,'Cs':1,'D':2,'Ds':3,'E':4,'F':5,'Fs':6,'G':7,'Gs':8,'A':9,'As':10,'B':11}
def midi(n): m=re.match(r'([A-G]s?)(\d)',n); return NOTE[m[1]]+12*int(m[2])+12
def note(m,inst,n,t,dur,g,pan=0,wet=.45,rel=.35,hi=None,atk=0.01):
    fs=[os.path.basename(f)[:-4] for f in glob.glob(T+inst+'/*.mp3')]; want=midi(n)
    b=min(fs,key=lambda f:abs(midi(f)-want)); x=load(f't:{inst}/{b}')
    x=x/np.sqrt(np.mean(x[:SR]**2))*.12
    x=pitch(x,2**((want-midi(b))/12))
    L=min(len(x),int((dur+rel)*SR)); x=x[:L].copy(); k=min(L,int(rel*SR)); x[-k:]*=np.linspace(1,0,k)**1.5
    k=int(atk*SR); x[:k]*=np.linspace(0,1,k)
    if hi: x=filt(x,None,hi)
    m.put(x,t,g,pan,wet)
def chord(m,t,dur,g,low=True,mid=True,top=None,maj=True,rel=.6):
    if low:
        for i,(ins,n,p,a) in enumerate([('tuba','D2',0,.9),('trombone','D2',.25,.8),('trombone','A2',.35,.8),('trombone','D3',.15,.7),('basses','D2',.3,.9)]): note(m,ins,n,t+.006*i,dur,g*a,p,rel=rel)
    if mid:
        for i,(ins,n,p,a) in enumerate([('horn','D3',-.4,.9),('horn','A3',-.3,.9),('horn','Fs4' if maj else 'F4',-.5,.75),('horn','D4',-.2,.9),('celli','D3',.3,.6),('celli','A3',.4,.6)]): note(m,ins,n,t+.008*i,dur,g*a,p,rel=rel)
    if top:
        for i,(ins,n,p,a) in enumerate(top): note(m,ins,n,t+.01*i,dur,g*a,p,rel=rel)
def hall(sec,dark):
    n=int(sec*SR); o=[]
    for c in (0,1):
        x=rng.standard_normal(n)*np.exp(-6.9*np.arange(n)/n); k=int(.012*SR); x[:k]*=np.linspace(0,1,k)
        x=filt(x,120,dark)
        for d in (.011,.017,.026,.034,.047): x[int((d+c*.003)*SR)]+=rng.uniform(.5,1)*(1-d*12)*3
        o.append(x/np.sqrt((x**2).sum()))
    return o
def finish(m,name,rms,room=1.2,dark=4500,stereo=True,end=None):
    H=hall(room,dark); n=m.b.shape[1]; N=n+len(H[0]); y=np.zeros((2,N))
    for c in (0,1): y[c]=np.fft.irfft(np.fft.rfft(m.w[c],N)*np.fft.rfft(H[c],N),N); y[c,:n]+=m.b[c]
    if not stereo: y=y.mean(0,keepdims=True)
    # Tiefbass zurücknehmen: Handylautsprecher geben ihn nicht wieder, er frisst nur Aussteuerung
    y=np.array([filt(q,38)-.5*filt(q,None,130) for q in y])
    # Lautheit angleichen (lauteste 0,3 s, ab 220 Hz), dann weiche Begrenzung
    z=filt(y.mean(0),220); w=int(.3*SR); e=np.convolve(z**2,np.ones(w)/w,'same'); y=y*(rms/np.sqrt(e.max()))
    y=np.tanh(y*1.05)/1.05*.95
    a=abs(y).max(0); last=np.where(a>.004)[0][-1]; L=min(last+400,int(end*SR) if end else 10**9,y.shape[1]); y=y[:,:L].copy(); k=int(.12*SR); y[:,-k:]*=np.linspace(1,0,k)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(len(y)),'-i','-','-c:a','libmp3lame','-b:a','96k' if stereo else '56k',f'{OUT}/{name}.mp3'],input=y.T.astype(np.float32).tobytes(),check=True)
C=dict(stereo=False,room=.7,dark=5000)
# --- Kampf
for i in range(4):
    m=Mix(1.3); r=[1,.92,1.1,1.02][i]
    m.s(f'drawKnife{1+i%2}',0,.22,1.15*r,lo=1200,dur=.12)
    t=.07
    m.s(f'impactMetal_light_00{[0,3,2,1][i]}',t,1.0,.8*r,lo=700,wet=.4).s(f'clang-{[1,2,3,1][i]}',t,.62,2.1*r,lo=600,dur=.45,wet=.35).s(f'impactPlate_medium_00{i}',t,.7,r)
    m.s('clang-4',t+.004,.3,.8*r,dur=.12)
    if i%2: m.s(f'impactMetal_light_00{i}',t+.13,.5,.95*r,lo=800).s('clang-2',t+.13,.25,2.6*r,lo=700,dur=.3)
    m.s(f'impactPunch_heavy_00{i}',t+.06,.6,1.05).s(f'impactPunch_medium_00{i}',t+.06,.6,.95).s(f'chain-{[3,4,2,3][i]}',t+.08,.10,.7,hi=7000,dur=.3).s('ground_slam-4',t+.05,.35)
    finish(m,f'clash{i+1}',.2,**C)
for i in range(2):
    m=Mix(1); m.s(f'impactPunch_heavy_00{i+1}',0,1.1,.85).s(f'impactPlate_medium_00{3+i}',0,.55,.9).s(f'ground_slam-{3+i}',0,.5,.85).s('chain-4',.04,.09,.7,hi=6500); finish(m,f'hit{i+1}',.2,**C)
m=Mix(2.2); m.s('impactPunch_heavy_000',0,1.1,.7).s('impactPlate_heavy_000',0,.9,.8).s('cine:slam-big',0,.7,dur=1.4).s('car_crash-1',.02,.35,.85,dur=.7).s('impactMining_003',.03,.7,.85).s('twig_snap-2',.0,.2,.7,start=.3); finish(m,'smash',.24,stereo=False,room=1.1)
for i in range(2):
    m=Mix(1.7); m.s('dropLeather',0,.5,.9).s(f'impactSoft_heavy_00{i}',.12,1.1,.9).s(f'impactPlate_medium_00{1+i}',.14,.55,.8).s(f'chain-{3+i}',.16,.2,.75,hi=8000).s(f'impactMetal_medium_00{i}',.34,.22,.9,lo=400).s('clang-3',.36,.12,2.2,lo=700,dur=.35).s(f'cloth{1+i}',.1,.3); finish(m,f'fall{i+1}',.17,**C)
for i in range(2):
    m=Mix(1.0); r=[1,.93][i]; m.s('whip-1',0,.28,1.25*r,dur=.12).s('impactWood_light_00%d'%i,0,.55,.8*r).s('t:celliPizz/C2',0,.5,1.1*r,dur=.3) if os.path.exists(T+'celliPizz/C2.mp3') else m.s('whip-1',0,.28,1.25*r,dur=.12).s('impactWood_light_00%d'%i,0,.6,.7*r)
    m.s('whoosh-4',.02,.55,1.25*r,hi=6500,dur=.45,atk=.02); finish(m,f'bow{i+1}',.15,**C)
    m=Mix(1.0); m.s(f'impactPlank_medium_00{i}',0,1,1.05*r).s(f'impactWood_medium_00{2+i}',0,.8,1.1*r).s('chop',0,.3).s(f'impactPunch_medium_00{i}',.01,.6).s('impactPlate_light_001',0,.35); finish(m,f'thunk{i+1}',.18,**C)
m=Mix(2.0); m.s('creak2',0,.7,.75).s('creak3',.12,.5,.6).s('impactWood_heavy_003',.42,1.2,.8).s('impactPlank_medium_004',.42,1,.7).s('ground_slam-4',.42,.6,.8).s('whoosh-1',.45,.55,.7,hi=2500,dur=1.1); finish(m,'catapult',.2,stereo=False,room=1)
for i in range(2):
    m=Mix(3.2); m.s(f'explosionCrunch_00{i}',0,.9,.9).s('cine:slam-massive' if i else 'cine:slam-big',0,.8,dur=2).s('thunder-1',.02,.35,.85,start=.6,dur=2.2).s(f'impactMining_00{i}',0,.8,.75).s('car_crash-2',.05,.3,.7,hi=5000).s('impactMining_004',.35,.35,1.2).s('impactPlank_medium_000',.5,.25); finish(m,f'boom{i+1}',.26,room=1.8,dark=3000,end=2.8)
m=Mix(2.6); m.s('roar-1',0,1,.82).s('roar-4',.05,.6,.65).s('zombie-2',.1,.35,.6,hi=2500); finish(m,'roar',.24,stereo=False,room=1.6,dark=3000,end=2.4)
m=Mix(2.6); m.s('roar-2',0,.7,.8,dur=2).s('whoosh-3',.05,.9,1,start=1.3,dur=2.0,atk=.1).s('campfire-3',.2,.7,.9,start=.4,dur=1.9).s('hiss-2',.1,.2,.6,hi=6000); finish(m,'breath',.22,stereo=False,room=1.2,end=2.2)
# --- Runde
top=[('trumpet','A4',.3,.5),('trumpet','D5',.4,.55),('violins','D5',-.5,.4),('violins','A4',-.6,.4)]
m=Mix(4.2)
m.s('bd:fff_1',0,.9,wet=.5).s('t:timpani/B2',0,.7,2**(-9/12),wet=.5).s('t:timpani/B2',.22,.45,2**(-9/12),wet=.5).s('cine:drum-big',0,.4,dur=1.2)
for n,t,d in (('D3',.44,.2),('A3',.7,.2)):
    note(m,'horn',n,t,d,1.0,-.35,rel=.15); note(m,'trombone',n,t,d,.55,.3,rel=.15); note(m,'horn','D3',t,d,.6,-.1,rel=.15)
    m.s('t:timpani/B2',t,.4,2**((-9 if n=='D3' else -2)/12),wet=.4)
chord(m,.98,1.25,.62,top=top[:1]); note(m,'horn','D4',.98,1.25,.7,-.3,rel=.7)
m.s('bd:fff_2',.98,1,wet=.6).s('t:timpani/B2',.98,.8,2**(-9/12),wet=.6).s('t:cymbal/crash1',.98,.22,.92,hi=9000,dur=2.2,wet=.4)
finish(m,'turnstart',.2,room=2.4,dark=4200,end=3.6)
m=Mix(2.6); m.s('bd:ff_1',0,.9,.95,wet=.5).s('t:timpani/F2',0,.8,2**(-3/12),wet=.5).s('t:timpani/F2',.2,.45,2**(-3/12),wet=.5)
for ins,n,p,a in (('horn','A2',-.3,.8),('horn','D3',-.3,.7),('trombone','D2',.3,.6),('basses','D2',.2,.9),('celli','A2',.3,.6)): note(m,ins,n,.2,.75,a*.8,p,rel=.7,hi=1800)
finish(m,'turnend',.15,room=2.2,dark=2500,end=2.4)
# --- Bauen und Stadtausbau
def works(m,k,t0=0,dt=.2):
    for i in range(k):
        t=t0+i*dt+rng.uniform(-.015,.015); r=[1,.94,1.05,.97][i%4]
        if i%2==0: m.s('hammer-1',t,.8,.9*r,pan=-.2).s(f'impactWood_medium_00{i%5}',t,.6,.9*r,pan=-.2).s('impactPlank_medium_000',t,.5,r)
        else: m.s('impactMining_00%d'%(i%5),t,.5,1.15*r,pan=.25).s('hammer-4',t,.28,.8*r,pan=.25).s('impactPlate_light_00%d'%(i%5),t,.4,r,pan=.25)
m=Mix(1.5); works(m,4); m.s('dig-1',.05,.15,.8); finish(m,'hammer',.16,stereo=False,room=.8)
for lv in (1,2,3):
    m=Mix(5.2); works(m,3,dt=.17); t=.56
    if lv==3: m.s('t:cymbal/swell1',0,.35,1.6,start=1.4,dur=1.5,wet=.4).s('t:timpaniRoll/Fs2',.05,.45,2**(-4/12),dur=.55)
    m.s('impactMining_001',t,.8,.75).s('bd:ff_1' if lv==1 else 'bd:fff_1',t,[.6,.9,1][lv-1],wet=.6).s('t:timpani/B2',t,.7,2**(-9/12),wet=.6)
    if lv==1: chord(m,t,.6,.6,low=False,rel=.7); note(m,'tuba','D2',t,.6,.5,rel=.6)
    if lv==2:
        chord(m,t,.35,.6,rel=.2); chord(m,t+.45,.95,.65,top=top[:2],rel=.8); m.s('t:timpani/B2',t+.45,.8,2**(-9/12),wet=.6).s('t:cymbal/crash2',t+.45,.2,hi=9000,dur=2)
    if lv==3:
        for n1,n2,x in (('D4','D3',0),('E4','A3',.24),('Fs4','D3',.48)): note(m,'horn',n1,t+x,.18,.9,-.3,rel=.14); note(m,'trumpet',n1,t+x,.18,.4,.3,rel=.14); note(m,'trombone',n2,t+x,.18,.6,.2,rel=.14); m.s('t:timpani/B2',t+x,.35,2**(-9/12))
        u=t+.78; chord(m,u,1.7,.68,top=top+[('trumpet','Fs5',.2,.4)],rel=1); m.s('bd:fff_2',u,1,wet=.6).s('t:timpani/B2',u,.9,2**(-9/12),wet=.6).s('t:cymbal/crash1',u,.32,hi=10000,dur=3,wet=.4).s('cine:drum-massive',u,.4,dur=2)
    finish(m,f'ausbau{lv}',[.16,.19,.21][lv-1],room=[1.8,2.2,2.6][lv-1],dark=4500,end=[2.3,3.2,4.6][lv-1])
# Stadt erobert
m=Mix(4.6); m.s('gate-2',0,.5,.8,dur=.8).s('impactPlank_medium_004',.0,.7,.6).s('cine:slam-big',.0,.5,dur=1.5)
note(m,'horn','A3',.35,.22,.9,-.3,rel=.15); note(m,'trombone','A2',.35,.22,.7,.3,rel=.15); note(m,'horn','A3',.62,.12,.8,-.3,rel=.12); note(m,'trombone','A2',.62,.12,.6,.3,rel=.12)
chord(m,.85,1.5,.66,top=top,rel=.9); m.s('bd:fff_1',.85,1,wet=.6).s('t:timpani/B2',.85,.8,2**(-9/12),wet=.6).s('t:cymbal/crash1',.85,.28,hi=9500,dur=2.5).s('crowd-1',.7,.35,start=8.5,dur=2.8,atk=.4)
finish(m,'erobert',.21,room=2.5,end=4.2)
# --- Einzeln ausgesuchte Klänge
def nagel(m,t,g=1,r=1,pan=0,metall=1):
    """Ein Hammerschlag auf einen Nagel im Balken: Holzkörper, dumpfer Stoß, kurzer Metallklick"""
    m.s('hammer-1',t,1.0*g,r,pan=pan,wet=.2).s('hammer-2',t,.7*g,.95*r,pan=pan,wet=.2).s('impactWood_medium_002',t,.45*g,.95*r,pan=pan,wet=.2)
    m.s('hammer-4',t,.30*g*metall,.9*r,hi=8500,dur=.09,pan=pan,wet=.15).s('impactMetal_medium_003',t,.16*g*metall,1.25*r,lo=800,dur=.07,pan=pan,wet=.15)
def saege(m,t,dur,g=1,r=1,pan=0,start=0):
    """Handsäge durch Holz: echte Sägezüge, Rumpeln weg, damit das Kratzen der Zähne vorn steht"""
    m.s('sawing-1',t,1.5*g,r,lo=260,hi=9000,dur=dur,start=start,pan=pan,wet=.15)
    m.s('sawing-1',t,.5*g,r,lo=1800,start=start,dur=dur,pan=pan,wet=.15)
# 1 Zimmermann: ein Mann sägt, dann drei kräftige Schläge
rng=np.random.default_rng(5); m=Mix(3); saege(m,0,1.05,.9,1.05,-.15); [nagel(m,t,g,r,.15) for t,g,r in((1.0,.85,1),(1.27,.95,1.03),(1.53,1.1,.97))]; m.b=np.array([filt(q,None,1000) for q in m.b]); m.w=np.array([filt(q,None,900) for q in m.w]); finish(m,'zimmermann',.17,stereo=True,room=.7,dark=5500)
# Stadtausbau: nur die Handsäge, etwas gedämpft
rng=np.random.default_rng(5); m=Mix(2.6); saege(m,0,None,.9,1.03,start=.3); m.b=np.array([filt(q,None,2200) for q in m.b]); finish(m,'saege',.17,stereo=True,room=.7,dark=4000)
def trommel(m,t,g=1,r=1,gross=False):
    """Große Kriegstrommel: mehrere Trommler schlagen fast gleichzeitig"""
    for i,(n,a,p) in enumerate([('bd:fff_1',1,-.3),('bd:ff_1',.7,.35),('drum-3',.6,-.1),('drum-2',.4,.2)]): m.s(n,t+i*.007,a*g,r*(1,.94,.85,.8)[i],pan=p,wet=.45)
    m.s('t:timpani/F2',t,.5*g,r,wet=.5)
    if gross: m.s('cine:drum-massive',t,.8*g,dur=2,wet=.4).s('cine:slam-big',t,.35*g,dur=1.4,wet=.3)
def horn(m,t,dur,g,tief,quint=None,rel=.8):
    """Mehrere Heerhörner im Einklang, leicht versetzt und verstimmt wie echte Bläser"""
    for i,(ins,p) in enumerate([('horn',-.4),('trombone',.35),('tuba',0),('horn',.15)]): note(m,ins,tief,t+i*.018,dur,g*(1,.85,.9,.7)[i],p,wet=.6,rel=rel,atk=.05)
    if quint:
        for i,(ins,p) in enumerate([('horn',-.2),('trombone',.5)]): note(m,ins,quint,t+.02+i*.02,dur,g*.7,p,wet=.6,rel=rel,atk=.05)
# Zug beenden: großer Trommelschlag, darüber tiefe Heerhörner
rng=np.random.default_rng(5); hall(.7,5500); hall(2.4,3800); m=Mix(3.6)  # gleicher Hall wie in der ausgesuchten Hörprobe
trommel(m,0,.8,.95,True); horn(m,.12,1.7,1,'D2','A2'); m.s('t:timpaniRoll/Fs2',.1,.3,2**(-4/12),dur=1.6,atk=.3,wet=.5); finish(m,'heerhorn',.19,stereo=True,room=2.4,dark=3800,end=3.2)
# --- js/samples.js schreiben (Kopfzeilen der bestehenden Datei bleiben)
import base64
js=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../js/samples.js'); head=open(js).read().split('export const')[0]
with open(js,'w') as o:
    o.write(head+'export const SAMPLES = {\n')
    for f in sorted(glob.glob(OUT+'/*.mp3')):
        if re.search('ausbau|turnend|zimmermann',f): continue  # frühere Fassungen, abgelöst durch saege und heerhorn
        o.write(f"  {os.path.basename(f)[:-4]}: '{base64.b64encode(open(f,'rb').read()).decode()}',\n")
    o.write('};\n')
