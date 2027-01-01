# Goldranken (Akanthus) im Spielkartenstil: jedes Blatt einzeln, geprägtes Gold mit Tuschekontur.
import numpy as np, math, cv2
ST=[(0,(24,8,2)),(.14,(84,34,4)),(.34,(186,104,8)),(.52,(244,180,16)),(.70,(255,222,64)),(.86,(255,247,176)),(1,(255,255,245))]
def stroke(pts,w):
    """Polygon aus Mittellinie und Breiten."""
    p=np.array(pts,float); t=np.gradient(p,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9; n=np.stack([-t[:,1],t[:,0]],1); w=np.asarray(w)[:,None]; return np.vstack([p+n*w,(p-n*w)[::-1]])
def leaf(p,a,l,w,bend,flick=0):
    n=40; x,y=p; P=[]
    for i in range(n+1): t=i/n; P.append((x,y)); x+=math.cos(a)*l/n; y+=math.sin(a)*l/n; a+=(bend+flick*3*t*t)/n
    t=np.linspace(0,1,n+1); W=w*np.sin(np.pi*t**.62)**.85*(1-.15*t)+.3; return stroke(P,W)
def scroll(p,a,R,w,d,leaves=4,turn=8.2,dec=.245,l=1.):
    """Schnecke: log. Spirale ab p, Richtung a, Startradius R, Seite d. Liefert Polygone von hinten nach vorn."""
    n=300; x,y=p; P=[];TH=np.linspace(0,turn,n+1); aa=[]
    for th in TH: P.append((x,y)); aa.append(a+d*th); r=R*math.exp(-dec*th)*(1+.9*math.exp(-th*1.1)); ds=r*turn/n; x+=math.cos(a+d*th)*ds; y+=math.sin(a+d*th)*ds
    u=TH/turn; W=w*(.45+.75*np.sin(np.pi*np.clip(u*1.25,0,1))**.8*(1-.3*u)); k=int(n*.93); W[k:]=w*(.5+.55*np.sin(np.linspace(0,np.pi,n+1-k))**.7); out=[]
    for i in range(leaves):
        th=.15+.95*i; j=int(th/turn*n); s=math.exp(-dec*th)**.8*l
        out.append(leaf(P[j],aa[j]-d*.62,R*1.05*s,w*1.9*s,d*.95,-d*1.5)); out.append(leaf(P[j],aa[j]-d*.22,R*.80*s,w*1.45*s,d*1.0,-d*.9))
    for i in range(2): j=int((.5+1.2*i)/turn*n); out.append(leaf(P[j],aa[j]+d*.35,R*.45*l,w*1.2,d*1.2,d*.6))
    out.append(stroke(P,W)); return out
def mirror(ps,W=None,H=None): return [np.stack([W-p[:,0] if W else p[:,0],H-p[:,1] if H else p[:,1]],1) for p in ps]
def paint(img,poly,out=3.,ss=2):
    """Ein Stück Gold auf img (float RGB oder RGBA)."""
    H,W=img.shape[:2]; lo=np.floor(poly.min(0)-out-3).astype(int); hi=np.ceil(poly.max(0)+out+3).astype(int); lo=np.maximum(lo,0); hi=np.minimum(hi,(W,H)); w,h=hi-lo
    if w<2 or h<2: return
    m=np.zeros((h*ss,w*ss),np.uint8); cv2.fillPoly(m,[np.round((poly-lo)*ss*16).astype(np.int32)],255,cv2.LINE_AA,4); b=(m>127).astype(np.uint8)
    if b.sum()<4: return
    dt=cv2.distanceTransform(b,cv2.DIST_L2,5); R=max(1.5,np.percentile(dt[b>0],98)); hh=np.sqrt(np.clip(1-(1-np.clip(dt/R,0,1))**2,0,1))*R; hh=cv2.GaussianBlur(hh,(0,0),R*.18+.5); gy,gx=np.gradient(hh); nz=1/np.sqrt(1+gx*gx+gy*gy); l=(gx*.52+gy*.66)*nz+.50*nz; l=np.clip(.5+(l-.44)*1.2,0,1)
    c=np.stack([np.interp(l,[s[0] for s in ST],[s[1][k] for s in ST]) for k in range(3)],-1).astype(np.float32); k=int(out*ss)*2+1; o=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))); al=m[...,None]/255.
    c=c*al+np.array([16,7,3])*(1-al); o=cv2.GaussianBlur(o,(0,0),.7)/255.; c=cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA); o=cv2.resize(o,(w,h),interpolation=cv2.INTER_AREA)[...,None]; s=img[lo[1]:hi[1],lo[0]:hi[0]]; s[...,:3]=s[...,:3]*(1-o)+c*o
    if img.shape[2]==4: s[...,3:]=np.maximum(s[...,3:],o*255)
def textur(n=1024):
    """Kachel für Prägung/Stickerei (RGBA Gold), links-rechts spiegelbar."""
    img=np.zeros((n,n,4),float); s=n/1024; ps=[]
    for y0 in(0,512): ps+=scroll((40*s,(y0+470)*s),-1.25,150*s,11*s,1,4)+scroll((420*s,(y0+490)*s),-.9,105*s,9*s,1,3)+scroll((560*s,(y0+215)*s),-2.3,80*s,8*s,-1,3)+scroll((900*s,(y0+480)*s),-1.9,120*s,10*s,-1,4)
    for p in ps: paint(img,p,3.5*s,1)
    return img.clip(0,255).astype(np.uint8)
def karte(W,H):
    """Weiße Spielkarte mit Goldrand und Rankenecken."""
    img=np.full((H,W,3),254.); s=min(W,H)/1024
    w,h=W/s,H/s
    for a,b in(((26,26),(w/2-82,26)),((w/2+82,26),(w-26,26)),((26,h-26),(w/2-82,h-26)),((w/2+82,h-26),(w-26,h-26)),((26,60),(26,h/2-90)),((26,h/2+90),(26,h-60)),((w-26,60),(w-26,h/2-90)),((w-26,h/2+90),(w-26,h-60))): paint(img,stroke(np.linspace(np.array(a)*s,np.array(b)*s,20),np.full(20,3.*s)),1.4*s)
    q=scroll((120*s,58*s),.02,72*s,9*s,1,4)+scroll((58*s,120*s),math.pi/2-.02,72*s,9*s,-1,4)+[leaf((50*s,50*s),.05,150*s,15*s,.25,-.4),leaf((50*s,50*s),math.pi/2-.05,150*s,15*s,-.25,.4)]+[leaf((58*s,58*s),math.pi/4,120*s,19*s,0),leaf((58*s,58*s),math.pi/4-.5,80*s,13*s,-.5),leaf((58*s,58*s),math.pi/4+.5,80*s,13*s,.5)]
    q+=scroll((W/2-14*s,58*s),math.pi+.02,92*s,10*s,-1,4); e=scroll((62*s,H/2-14*s),-math.pi/2+.02,80*s,9*s,1,4); e=e+mirror(e,None,H); q=q+mirror(q,W); al=q+mirror(q,None,H)+e+mirror(e,W)
    for y,d in((34*s,1),(H-34*s,-1)): al+=[leaf((W/2,y),d*(math.pi/2+k),l*s,w*s,-d*k*.9) for k,l,w in((.75,80,13),(-.75,80,13),(.38,98,14),(-.38,98,14),(0,125,18))]
    for x,d in((34*s,0),(W-34*s,math.pi)): al+=[leaf((x,H/2),d+k,l*s,w*s,-k*.9) for k,l,w in((.6,60,11),(-.6,60,11),(0,90,15))]
    for p in al: paint(img,p,2.6*s)
    return img
if __name__=='__main__':
    import sys; cv2.imwrite(sys.argv[1],karte(1024,1434).clip(0,255).astype(np.uint8)[...,::-1]); cv2.imwrite(sys.argv[2],textur()[...,[2,1,0,3]])
