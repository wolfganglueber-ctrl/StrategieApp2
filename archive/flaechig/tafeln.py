# tafeln.py QUELLE : fertige Bilder (alle.sh) → stufen/*.webp + stufen/masse.json + Übersichtstafeln tafel-*.webp
import sys,json,os; from PIL import Image,ImageDraw,ImageFont
Q=sys.argv[1]; D=os.path.dirname(os.path.abspath(__file__)); os.makedirs(D+'/stufen',exist_ok=True)
NAME=dict(krieger='Krieger',waechter='Wächter',schuetze='Bogenschütze',magier='Zauberer',reiterei='Reiter',ritter='Ritter',greif='Greifenreiter',katapult='Katapult',tribok='Tribok',basilisk='Basilisk',schwarzritter='Schwarzer Ritter',troll='Schwarzer Troll',riese='Riesentroll',drache='Drache')
T='0 1 2 3a 3b 4a 4b 5a 5b'.split(); B={}; M={}
for f in NAME:
    for t in T:
        i=Image.open(f'{Q}/{f}_{t}_aussen.png'); M[f'{f}_{t}']=json.load(open(f'{Q}/{f}_{t}.json')); B[f,t]=i;
        if not os.path.exists(f'{D}/stufen/{f}_{t}.webp'): i.save(f'{D}/stufen/{f}_{t}.webp',quality=86)   # vorher löschen, wenn neu gerechnet
json.dump(M,open(D+'/stufen/masse.json','w'),separators=(',',':'))
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s); GR=(122,154,88)
def zeile(f,ts,k,l=''):
    W=sum(round((M[f'{f}_{t}'][1]-M[f'{f}_{t}'][0])*k)+18 for t in ts); u=max(M[f'{f}_{t}'][3] for t in ts); H=round((u-min(M[f'{f}_{t}'][2] for t in ts))*k)+40; Z=Image.new('RGBA',(W,H),GR); d=ImageDraw.Draw(Z); x=9
    for t in ts:
        m=M[f'{f}_{t}']; w,h=round((m[1]-m[0])*k),round((m[3]-m[2])*k); Z.alpha_composite(B[f,t].resize((w,h),3),(x,round((u-m[3])*k)+36)); d.text((x+2,6),l or 'Stufe '+t,fill='white',font=F(20)); x+=w+18
    return Z
def breit(Z,W): return max(z.width for z in Z)/W
def tafel(n,fs,W=1500):
    R=[]
    for f in fs:
        g=lambda k:[zeile(f,T[:3],k),zeile(f,T[3:5]+T[5:6],k),zeile(f,T[6:],k)]; k=min(9.,8*W/max(z.width for z in g(8))); R.append((NAME[f],g(k)))
    H=sum(46+sum(z.height for z in zs) for _,zs in R); A=Image.new('RGBA',(W,H),GR); d=ImageDraw.Draw(A); y=0
    for nm,zs in R:
        d.rectangle((0,y,W,y+40),fill=(40,52,30)); d.text((12,y+5),nm,fill='white',font=F(26)); y+=46
        for z in zs: A.alpha_composite(z.crop((0,0,min(W,z.width),z.height)),(max(0,(W-z.width)//2),y)); y+=z.height
    A.convert('RGB').save(f'{D}/tafel-{n}.webp',quality=86)
for n,fs in (('1-fussvolk',['krieger','waechter']),('2-schuetzen',['schuetze','magier']),('3-reiter',['reiterei','ritter']),('4-greif',['greif']),('5-maschinen',['katapult','tribok']),('6-schwarz',['schwarzritter','basilisk']),('7-trolle',['troll','riese']),('8-drache',['drache'])): tafel(n,fs)
# Übersicht: jede Figur Stufe 0 neben 5
Z=[]
for f in NAME:
    k=300/(max(M[f+'_0'][3],M[f+'_5a'][3])-min(M[f+'_0'][2],M[f+'_5a'][2])); z=zeile(f,['0','5a'],k); q=Image.new('RGBA',(z.width,z.height+30),GR); q.alpha_composite(z,(0,30)); ImageDraw.Draw(q).text((11,4),NAME[f],fill=(255,226,120),font=F(24)); Z.append(q)
R=[Z[i:i+2] for i in range(0,len(Z),2)]; W=2*max(z.width for z in Z)+20; A=Image.new('RGBA',(W,sum(max(z.height for z in r)+14 for r in R)),GR); y=0
for r in R:
    x=0
    for i,z in enumerate(r): A.alpha_composite(z,((W//2)*i,y)); x+=z.width+30
    y+=max(z.height for z in r)+14
A.convert('RGB').save(D+'/tafel-0-uebersicht.webp',quality=86)
