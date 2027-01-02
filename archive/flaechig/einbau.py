# einbau.py QUELLE : fertige Bilder (alle.sh, FIGUR_STUFE_aussen.png + .json) → js/figimg.js (verkleinert, in Spieleinheiten eingemessen)
import sys,json,os,io,base64; from PIL import Image; from concurrent.futures import ThreadPoolExecutor
Q=sys.argv[1]; D=os.path.dirname(os.path.abspath(__file__)); PX=8 # Bildpunkte je Spieleinheit
# Spielname: (Datei, Maßstab, Bodenhöhe y, Versatz x)
F=dict(warrior=('krieger',1,5.6,0),defender=('waechter',1,5.6,0),archer=('schuetze',1.05,5.6,0),mage=('magier',1,6.5,0),rider=('reiterei',.9,9.4,0),knight=('ritter',.9,9.4,0),griffin=('greif',.92,9.4,0),
 catapult=('katapult',.88,7.5,0),trebuchet=('tribok',.92,7.5,2),basilisk=('basilisk',.86,8.5,1),blackknight=('schwarzritter',1.2,5.6,0),troll=('troll',1.15,5.6,3),giant=('riese',1.28,5.6,5),dragon=('drache',.84,8,0))
def eins(a):
    n,(f,k,b,dx),t=a; i=Image.open(f'{Q}/{f}_{t}_aussen.png').convert('RGBa'); x0,x1,z0,z1=json.load(open(f'{Q}/{f}_{t}.json')); w,h=(x1-x0)*k,(z1-z0)*k
    i=i.resize((round(w*PX),round(h*PX)),3).convert('RGBA'); o=io.BytesIO(); i.save(o,'webp',quality=82,alpha_quality=85,method=5)
    return f"  {n}_{t}: [{x0*k+dx:.2f}, {b-z1*k:.2f}, {w:.2f}, {h:.2f}, 'data:image/webp;base64,{base64.b64encode(o.getvalue()).decode()}'],\n"
A=[(n,v,t) for n,v in F.items() for t in '0 1 2 3a 3b 4a 4b 5a 5b'.split()]
with ThreadPoolExecutor(4) as ex: Z=list(ex.map(eins,A))
open(D+'/../../js/figimg.js','w').write("// Figuren des Königreichs als Bilder (erzeugt mit archive/flaechig/einbau.py, nicht von Hand ändern).\n// TYP_STUFE: [links, oben, Breite, Höhe (Spieleinheiten), Bild]\nexport const FIG_IMG = {\n"+''.join(Z)+"};\n")
print(sum(map(len,Z))//1024,'KB')
