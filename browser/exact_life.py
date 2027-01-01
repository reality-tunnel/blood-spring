# Where the strips of the autobiography are on their springs, solved by eigenvectors, and where the browsers put them.
# uv run --with numpy python3 browser/exact_life.py  ->  browser/exact_life.json (for check_life.mjs)
import re,json,numpy as np
h=open("demo/life.html").read(); W,P,N=40,1300,60
f={k:float(v) for k,v in re.findall(r"(pull|link|drag|stiff): ([\d.]+)",open("gpt/book.blood").read())}; ms=int(re.search(r"transition:transform (\d+)ms",h)[1])
K=np.zeros((W,W))
for i in range(W):
    if i==0: K[0,0]+=f["pull"]
    else: j=(i-1)//3; K[i,i]+=f["link"]; K[j,j]+=f["link"]; K[i,j]-=f["link"]; K[j,i]-=f["link"]
e,V=np.linalg.eigh(K); D=(f["drag"]+f["stiff"]*e)[:,None]; t=ms/1000*np.arange(N)/N; w=np.sqrt((e[:,None]-D*D/4).astype(complex)); a,b=np.exp((-D/2+1j*w)*t),np.exp((-D/2-1j*w)*t)
u=V@((V.T@np.ones(W))[:,None]*np.real((a+b)/2+D/2*(a-b)/(2j*w)))
strips=[(int(w_),[[float(x) for x in re.findall(r"-?[\d.]+(?=px|deg|,|\))",p.replace("translate3d",""))] for p in re.findall(r"--t\d:([^;\"]*)",st)]) for w_,st in re.findall(r'class="strip w(\d+)" style="([^"]*)"',h)]
def R(ax,d):
    d=np.radians(d); M=np.tile(np.eye(3),(len(d),1,1)); i,j={"x":(1,2),"y":(2,0),"z":(0,1)}[ax]; M[:,i,i]=M[:,j,j]=np.cos(d); M[:,i,j]=-np.sin(d); M[:,j,i]=np.sin(d); return M
out={}
for a_,b_ in((8,0),(0,1),(1,2),(2,3),(3,4),(4,5),(5,6),(6,7),(7,8),(3,8),(8,3),(6,0)):
    rows=[]
    for k in range(0,len(strips),3):
        w_,p=strips[k]; s,g=np.array(p[a_]),np.array(p[b_]); q=g+(s-g)*u[w_][:,None]; M=R("y",q[:,3])@R("x",q[:,4])@R("z",q[:,5]); ends=[]
        for X in(-202,202):
            for Y in(-6,6):
                v=(M@np.stack([X*q[:,6],Y*q[:,7],0*q[:,0]],1)[:,:,None])[:,:,0]+q[:,:3]; c=P/(P-v[:,2]); ends+=[v[:,0]*c,v[:,1]*c]
        rows.append(np.round(np.stack(ends,1),4).tolist())
    out[f"{a_},{b_}"]=rows
json.dump(dict(ms=ms,at=(t*1000).tolist(),ways=out),open("browser/exact_life.json","w")); print(len(strips),"strips",ms,"ms")
