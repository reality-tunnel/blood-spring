# Pages are written in Blood, in demo/ and gpt/. `just page cards` writes demo/cards.html.

page name:
    blood build {{ if name == "life" { "gpt" } else { name } }}.main --opt 3 -o make{{name}}
    ./make{{name}} > demo/{{name}}.new && mv demo/{{name}}.new demo/{{name}}.html

all: (page "cards") (page "dream") (page "trailer") hero

# The picture on top of the README.
hero:
    blood build hero.main --opt 3 -o makehero
    ./makehero > assets/demo.new && mv assets/demo.new assets/demo.svg

test:
    blood test

# A new mind, from a file with one short line for each thing it should learn. Takes some minutes.
learn lines steps="16000":
    blood build learn.main --opt 3 -o makelearn
    ./makelearn {{lines}} {{steps}} 32 1 > gpt/dream.new && mv gpt/dream.new gpt/dream.txt

# The functions in folders of Blood code, one on each line: what our mind has read.
gather *folders:
    @rg -oIN -g '*.blood' '^\s*(pub |priv )?fn ([A-Za-z_][A-Za-z0-9_.]*\([^{}"]*\)( -> [^{}"]+)?) \{' -r '$2' {{folders}} | LC_ALL=C rg '^[A-Za-z0-9_ ()\[\]<>:,.-]{9,43}$' - | LC_ALL=C sort -u

# The trailer as a film with sound: demo/trailer.mp4. PLAYWRIGHT is the folder of playwright-core.
film: (page "trailer")
    rm -rf film && for a in 0 5 10 15 20 25; do node browser/film.mjs demo/trailer.html film 30 60 $a $((a+5)) & done; wait
    uv run -q --with numpy python3 browser/sound.py film/sound.wav
    ffmpeg -y -v error -framerate 60 -i film/%05d.jpg -i film/sound.wav -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -af loudnorm=I=-16:TP=-1.2:LRA=11 -ar 48000 -shortest demo/trailer.mp4

# The corners of a scene in the browsers, against an independent calculation.
check name moments="100":
    ./make{{name}} scene > demo/{{name}}.scene
    uv run -q --with numpy python3 browser/exact_scene.py {{name}} {{moments}}
    node browser/check_scene.mjs {{name}}
