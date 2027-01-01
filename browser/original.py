# Karpathy's own microgpt, unchanged, with our numbers: does it say the same as the style sheet?
# python3 browser/original.py microgpt.py   (https://gist.github.com/karpathy/8627fe009c40f57531cb18360106ce95)
import sys,math
src=open(sys.argv[1]).read(); part=lambda a,b:src[src.index(a):src.index(b)]
letters,shape,numbers=open("gpt/css.txt" if sys.argv[2:] else "gpt/dream.txt").read().split("\n")[:3]; block_size,n_embd,n_head,n_layer=map(int,shape.split()); head_dim=n_embd//n_head; end=len(letters); vocab_size=end+1
exec(part("class Value:","# Initialize the parameters"))
it=iter(int(x)/1000 for x in numbers.split()); matrix=lambda r,c:[[Value(next(it)) for _ in range(c)] for _ in range(r)]
state_dict={"wte":matrix(vocab_size,n_embd),"wpe":matrix(block_size,n_embd)}
for l in range(n_layer):
    for n in("attn_wq","attn_wk","attn_wv","attn_wo"): state_dict[f"layer{l}.{n}"]=matrix(n_embd,n_embd)
    state_dict[f"layer{l}.mlp_fc1"]=matrix(4*n_embd,n_embd); state_dict[f"layer{l}.mlp_fc2"]=matrix(n_embd,4*n_embd)
state_dict["lm_head"]=matrix(vocab_size,n_embd); assert next(it,None) is None
exec(part("def linear(x, w):","# Let there be Adam"))
def chance(i,t,s):
    # the same whole numbers as in gpt/brain.blood
    y=(t*179+s*283+i*73+11)%1021; z=(y*y*3+y*17+i*5+s)%1009; return ((z*z*2+z*29+t*7)%997+.5)/997
# After the file come the first letters of declarations, for the page that finishes them.
for typed,seed,warm in [(x,s,w) for x in sys.argv[2:] for s,w in((1,0),(7,.7))] or [("",0,0)]+[("",s,.6) for s in range(1,13)]:
    keys,values,token,out=[[] for _ in range(n_layer)],[[] for _ in range(n_layer)],end,""
    for pos in range(block_size):
        logits=gpt(token,pos,keys,values); token=letters.index(typed[pos]) if pos<len(typed) else max(range(vocab_size),key=lambda i:logits[i].data-warm*math.log(-math.log(chance(i,pos,seed))))
        if token==end: break
        out+=letters[token]
    print(seed,warm,("" if sys.argv[2:] else "fn ")+out)
