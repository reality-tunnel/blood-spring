# Where every corner of a scene really is on the screen. Reads the .scene file by itself and shares no
# code with the compiler; only the length of the motion comes from its style sheet. Each spring mode is
# solved on its own by formula, where the compiler steps a matrix, so it agrees with 1e-9 px or better.
# uv run --with numpy python3 browser/exact_scene.py cards [moments]
# A scene that turns freely is also turned around seven times, as one true spring is: from the place and speed it has.
import re,sys,json,numpy as np
name=sys.argv[1]; N=int(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2]!="clicks" else 397
# `cards clicks`: with the real clicks and frames that browser/clicks.mjs has recorded.
real=json.load(open("browser/clicks.json")) if "clicks" in sys.argv else None
if real: N=len(real["frames"])
text=re.sub(r"/\*.*?\*/","",open(f"demo/{name}.scene").read(),flags=re.S); css=open(f"demo/{name}.html").read()
blocks=[(h.split(None,1),dict([x.strip() for x in d.split(":",1)] for d in b.split(";") if d.strip())) for h,b in re.findall(r"([^{}]+)\{([^}]*)\}",text)]
px=lambda t:[float(x.removesuffix("px")) for x in t.split()]
scene=next(d for h,d in blocks if h[0]=="scene"); parts=[(h[1].strip()[1:],d) for h,d in blocks if h[0]=="part"]; byname=dict(parts)
P=px(scene["perspective"])[0] if "perspective" in scene else np.inf; W,H=px(scene["size"])
fns=lambda t:[(f,[float(re.sub("px|deg","",a)) for a in v.split(",")]) for f,v in re.findall(r"(\w+)\(([^)]*)\)",t)]
def eye(): return np.tile(np.eye(4),(N,1,1))
def T(x=0,y=0,z=0): M=eye(); M[:,0,3],M[:,1,3],M[:,2,3]=x,y,z; return M
def matrix(f,v):
    M=eye()
    if f.startswith("translate"): return T(*v) if f in("translate","translate3d") else T(**{f[-1].lower():v[0]})
    if f.startswith("scale"):
        if f!="scaleY": M[:,0,0]=v[0]
        if f!="scaleX": M[:,1,1]=v[0]
        return M
    a=np.radians(v[0]); i,j={"X":(1,2),"Y":(2,0),"Z":(0,1)}[f[6:] or "Z"]
    M[:,i,i]=M[:,j,j]=np.cos(a); M[:,i,j]=-np.sin(a); M[:,j,i]=np.sin(a); return M
moves=[n for n,d in parts if d.get("closed",0)!=d.get("open",0)]; mix={n:[w[1:] for w in byname[n].get("with","."+n).split()] for n in moves}
own={n:i for i,n in enumerate(n for n,d in parts if (n in moves and n in mix[n]) or (n not in moves and "follows" in d))}; n=len(own); out={}; known={}
for h,f in blocks:
    if h[0] not in("opens","closes"): continue
    kind,sel=h[0],(h[1].strip() if len(h)==2 else ":root")
    if "like" in f:
        # Other springs altogether, f^2 times as strong: the claim is that the same curves fit them.
        g,was=next((g,ms) for (k,s),(g,ms) in known.items() if k==kind and f["like"] in [x.strip() for x in s.split(",")])
        ms=float(f["time"].removesuffix("ms")); q=was/ms; f=dict(pull=g["pull"]*q*q,link=g.get("link",0)*q*q,drag=g["drag"]*q,stiff=g.get("stiff",0)/q)
    else:
        f={k:float(v) for k,v in f.items()}; ms=int(re.search("^"+re.escape(sel)+r"(?:,[^{}]*)? \{ /\*[^*]*\*/\s*--"+kind.removesuffix("s")+r"-time: (\d+)ms",css,re.M)[1]); known[kind,sel]=(f,ms)
    K=np.zeros((n,n))
    for o,i in own.items():
        led=[own[w[1:]] for w in byname[o].get("follows","").split()]
        if not led: K[i,i]+=f["pull"]
        for j in led: K[i,i]+=f["link"]; K[j,j]+=f["link"]; K[i,j]-=f["link"]; K[j,i]-=f["link"]
    e,V=np.linalg.eigh(K); D=(f["drag"]+f.get("stiff",0)*e)[:,None]; at=ms*np.arange(N)/N; t=at/1000; w=np.sqrt((e[:,None]-D*D/4).astype(complex))
    # exp(+-i w t) with the fading taken in first, or a stiff mode would overflow before it fades.
    a,b=np.exp((-D/2+1j*w)*t),np.exp((-D/2-1j*w)*t); u=V@((V.T@np.ones(n))[:,None]*np.real((a+b)/2+D/2*(a-b)/(2j*w)))
    def draw(u):
      world={}; pts=[]
      for p,d in parts:
          left=sum(u[own[o]] for o in mix[p])/len(mix[p]) if p in moves else np.zeros(N)
          M=world[d["in"][1:]] if "in" in d else T(-W/2,-H/2)
          pw,ph=px(d["size"]); ox,oy=px(d["origin"]) if "origin" in d else (pw/2,ph/2); a=px(d["at"]) if "at" in d else [0,0]
          M=M@T(a[0]+ox,a[1]+oy); c,o=[fns(d.get(q,d.get("transform",""))) for q in("closed","open")]
          if kind=="closes": c,o=o,c
          for (fn,s),(_,g) in zip(c,o): M=M@matrix(fn,[b*(q/b)**left if fn.startswith("scale") and scene.get("turns")=="freely" else b+(q-b)*left for q,b in zip(s,g)])
          world[p]=M=M@T(-ox,-oy)
          for X,Y in((0,0),(pw,0),(0,ph),(pw,ph)):
              v=M@np.array([X,Y,0,1]); k=1/(1-v[:,2]/P); pts.append(np.stack([v[:,0]*k,v[:,1]*k],1))
      return np.round(np.stack(pts,1),6).tolist()
    out[kind+" "+sel]=dict(kind=kind,at=at.tolist(),pts=draw(u))
    if scene.get("turns")=="freely" and kind=="opens":
        # No layer is sent again before it rests, which is the promise: the third click back is a whole motion ago.
        clicks=[round(ms*x) for x in (0,.21,.33,1.02,1.25,1.4,2.05)]; when=np.linspace(0,clicks[-1]+ms,N)
        if real: clicks,when=real["clicks"],np.array([f[0] for f in real["frames"]])
        y=V.T@np.ones(n); dy=np.zeros(n); u2=np.zeros((n,N)); c,o=clicks+[1e9],V.T@np.ones(n); goal=0
        for q in range(len(clicks)):
            goal=(q+1)%2; rest=(1-goal)*o
            def go(s): s=np.atleast_1d(s)/1000; a=np.exp((-D/2+1j*w[:,:1])*s); b=np.exp((-D/2-1j*w[:,:1])*s); W=w[:,:1]; y0=(y-rest)[:,None]; v0=dy[:,None]; A=(y0+(v0+D/2*y0)/(1j*W))/2; B=(y0-(v0+D/2*y0)/(1j*W))/2; return np.real(A*a+B*b)+rest[:,None],np.real(A*a*(-D/2+1j*W)+B*b*(-D/2-1j*W))
            k=(when>=c[q])&(when<c[q+1]); u2[:,k]=V@go(when[k]-c[q])[0]
            if q+1<len(clicks): a_,b_=go(c[q+1]-c[q]); y,dy=a_[:,0],b_[:,0]
        out[kind+" "+sel]["turns"]=dict(clicks=clicks,at=when.tolist(),pts=draw(u2))
json.dump(dict(parts=[p for p,_ in parts],feels=out),open(f"browser/exact_{name}.json","w")); print(name,{k:len(v["at"]) for k,v in out.items()})
