# Setzt eine Figur (RGBA aus figur.py) auf eine weiße Karte mit Goldrahmen: python karte.py FIGUR.png AUSGABE.png BREITE HÖHE FÜLLUNG
import sys, numpy as np, cv2, ranken
f=cv2.imread(sys.argv[1],-1).astype(np.float32); W,H=int(sys.argv[3]),int(sys.argv[4]); k=float(sys.argv[5]); img=ranken.karte(W,H)[...,::-1].copy()
y,x=np.where(f[...,3]>20); f=f[y.min():y.max()+1,x.min():x.max()+1]; z=min(W*k/f.shape[1],H*k/f.shape[0]); a=f[...,3:]/255; f=np.dstack([f[...,:3]*a,a*255]); f=cv2.resize(f,None,fx=z,fy=z,interpolation=cv2.INTER_AREA if z<1 else cv2.INTER_CUBIC)
h,w=f.shape[:2]; ox,oy=(W-w)//2,(H-h)//2; r=img[oy:oy+h,ox:ox+w]; r[:]=r*(1-f[...,3:]/255)+f[...,:3]; cv2.imwrite(sys.argv[2],img.clip(0,255).astype(np.uint8))
