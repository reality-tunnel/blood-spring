# The declarations in folders of style sheets, one on each line, for `just learn`:
#   python3 browser/declarations.py bootstrap bulma ... > css.txt
# What many folders have is there many times, as it's worth learning, and what only one has must be simple.
import re,sys,pathlib,collections
found=collections.defaultdict(set)
for folder in sys.argv[1:]:
    for f in pathlib.Path(folder).rglob("*.css"):
        t=re.sub(r"/\*.*?\*/","",f.read_text("utf8","ignore"),flags=re.S)
        for block in re.findall(r"\{([^{}]*)\}",t):
            for d in re.split(r";(?![^(]*\))",block):
                p,_,v=d.partition(":"); p=p.strip().lower(); v=re.sub(r"\s+"," ",v.strip()).lower()
                v=re.sub(r"\s*!\s*important","",v); v=re.sub(r"\s*,\s*",", ",v); v=re.sub(r"(?<![\d])0\.(?=\d)",".",v)
                if not re.fullmatch(r"[a-z]+(-[a-z]+)*",p) or not v: continue
                v=re.sub(r"\b(translate|scale|rotate|skew)([xyz])\(",lambda m:m[1]+m[2].upper()+"(",v).replace("currentcolor","currentColor")
                line=f"{p}: {v}"
                # No prefixes, no names that only mean something in their own sheet, and only plain letters.
                if 8<=len(line)<=38 and re.fullmatch(r"[a-z0-9 #%(),.:/+-]+",re.sub("[XYZ](?=\\()|C(?=olor)","",line)) and not re.search(r"-webkit|-moz|-ms-|-o-|var\(|--|url|progid|expression",line) and p not in("filter","font-family","animation-name","zoom","src","content"): found[line].add(folder)
for line in sorted(found):
    n=len(found[line])
    if n==1 and re.search(r"#|\d\.\d{2}|\.\d{3}|\d{4}|rgb|hsl|calc",line): continue
    print("\n".join([line]*min(max(1,n*n//2),40)))
