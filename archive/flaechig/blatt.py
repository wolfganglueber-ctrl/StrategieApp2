import sys,json;from PIL import Image,ImageDraw
# blatt.py AUS ZIEL px/Einheit art figur... : Zeilen=Figuren, Spalten=Stufen
aus,Z,k,art,*F=sys.argv[1:];k=float(k);T='0 1 2 3a 3b 4a 4b 5a 5b'.split();import os
R=[]
for f in F:
    c=[(t,Image.open(f'{Z}/{f}_{t}_{art}.png'),json.load(open(f'{Z}/{f}_{t}.json'))) for t in T if os.path.exists(f'{Z}/{f}_{t}_{art}.png')]
    R.append((f,[(t,i.resize((round((j[1]-j[0])*k),round((j[3]-j[2])*k)),3),j) for t,i,j in c]))
w=[max(sum(i.width+8 for _,i,_ in c) for _,c in R)][0];hs=[round((max(j[3] for *_,j in c)-min(j[2] for *_,j in c))*k)+22 for _,c in R]
B=Image.new('RGBA',(w,sum(hs)),(122,154,88,255));d=ImageDraw.Draw(B);y=0
for (f,c),h in zip(R,hs):
    x=0;b=max(j[3] for *_,j in c)
    for t,i,j in c: B.alpha_composite(i,(x,y+round((b-j[3])*k)+18));d.text((x+6,y+4),f'{f} {t}',fill='white');x+=i.width+8
    y+=h
B.convert('RGB').save(aus);print(B.size)
