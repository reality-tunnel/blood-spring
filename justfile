# Pages are written in Blood, in demo/ and gpt/. `just page cards` writes demo/cards.html.

page name:
    blood build {{name}}.main --opt 3 -o make{{name}}
    ./make{{name}} > demo/{{name}}.new && mv demo/{{name}}.new demo/{{name}}.html

all: (page "cards") (page "dream") (page "finish") (page "roswell") (page "pong") (page "hang") (page "trailer") hero

# The picture on top of the README.
hero:
    blood build hero.main --opt 3 -o makehero
    ./makehero > assets/demo.new && mv assets/demo.new assets/demo.svg

# A font that reads in tokens, as a picture for the README.
tokens:
    blood build tokens.main --opt 3 -o maketokens
    ./maketokens > assets/tokens.new && mv assets/tokens.new assets/tokens.svg

test:
    blood test

# A new mind, from a file with one short line for each thing it should learn. Takes some minutes.
learn lines steps="16000":
    blood build learn.main --opt 3 -o makelearn
    ./makelearn {{lines}} {{steps}} 32 1 > gpt/dream.new && mv gpt/dream.new gpt/dream.txt

# The mind in the saucer. SPEC is a folder with custom-elements.html, scripting.html and dom.bs, FILES one with the two saucer reports as text.
# gpt/words.txt, the words that can be finished with Tab, is by hand: what it read at least twice, the most frequent first, and some that people will try.
abduct spec files steps="16000" layers="2":
    blood build abduct.main --opt 3 -o makeabduct
    blood build contact.main --opt 3 -o makecontact
    ./makeabduct {{spec}}/* -- {{files}}/* > makelines.new
    LC_ALL=C sort -u makelines.new > makelines
    ./makecontact makelines {{steps}} 32 {{layers}} > gpt/roswell.new && mv gpt/roswell.new gpt/roswell.txt

# The functions in folders of Blood code, one on each line: what our mind has read.
gather *folders:
    @rg -oIN -g '*.blood' '^\s*(pub |priv )?fn ([A-Za-z_][A-Za-z0-9_.]*\([^{}"]*\)( -> [^{}"]+)?) \{' -r '$2' {{folders}} | LC_ALL=C rg '^[A-Za-z0-9_ ()\[\]<>:,.-]{9,43}$' - | LC_ALL=C sort -u

# The trailer as a film with sound: demo/trailer.mp4.
film: (page "trailer") presser
    rm -rf film && for a in 0 10 20; do ./makepress film {{justfile_directory()}}/demo trailer.html film 60 $a $((a+10)) & done; wait
    blood build trailersound.main --opt 3 -o maketrailersound && ./maketrailersound demo/trailer.html > film/sound.wav
    ffmpeg -y -v error -framerate 60 -i film/%05d.jpg -i film/sound.wav -c:v libx264 -preset slow -crf 20 -vf scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart -af loudnorm=I=-16:TP=-1.2:LRA=11 -ar 48000 -shortest demo/trailer.mp4

# Puts the pages online: https://reality-tunnel.github.io/blood-spring/
site:
    rm -rf .site && git worktree prune && git worktree add --detach .site
    cd .site && git checkout -q --orphan gh-pages-new && git rm -rfq . && cp ../demo/dream.html index.html && cp ../demo/cards.html ../demo/finish.html ../demo/pong.html ../demo/hang.html ../demo/trailer.html ../demo/roswell.html ../demo/radio*.html ../assets/share*.jpg ../assets/icon.png . && cp -r ../demo/songs . && touch .nojekyll && git add -A && git commit -qm "The pages of $(git -C .. rev-parse --short HEAD)" && git push -qf origin HEAD:gh-pages
    git worktree remove --force .site && git branch -D gh-pages-new

# The pictures for links, one for each page, in assets/.
share: (page "card") presser
    ./makepress still {{justfile_directory()}}/demo card.html assets/share.jpg 1280 640 && rm demo/card.html
    ./makepress share {{justfile_directory()}}/demo assets

# The mast that plays the first song on the radio at night and jazz by day: demo/radio.html and its two songs.
radio:
    blood build radio.main --opt 3 -o makeradio
    ./makeradio scene > demo/radio.new && mv demo/radio.new demo/radio.html
    ./makeradio night demo/songs/largo.flac > demo/radio.new && mv demo/radio.new demo/radio-night.html
    ./makeradio day demo/songs/tiger.flac > demo/radio.new && mv demo/radio.new demo/radio-day.html
    ./makeradio off > demo/radio-off.html

# Presses buttons in the real Chrome and the real Safari, and looks: serve/checks.blood says what has to be true. Each check
# runs so many times, as one that fails now and then is worth nothing. Safari needs "Allow remote automation" in its settings
# for developers, and its window in front. `just press 3 Chrome pong` is only Pong, and leaves Safari alone.
press times="2" browser="both" check="": presser
    ./makepress {{justfile_directory()}}/demo {{times}} {{browser}} {{check}}

# What presses, and what shows the pages to it.
presser:
    cd serve && blood build serve.main --opt 3 -o ../makeserve && blood build press.main --opt 3 -o ../makepress

# What the real Chrome or Safari works on while somebody does something, as flame graphs. What is before the `|` isn't
# recorded. With two pages it says if one is faster, and how sure that is.
#   just flame Chrome "press .key; | wait 2000" radio.html
flame browser steps +pages: presser
    ./makepress flame {{justfile_directory()}}/demo flame.html {{browser}} 6 "{{steps}}" {{pages}}

# Asks the real axe about so many made-up pieces of HTML, and shows where rules.blood thinks otherwise. axe is JavaScript and
# not ours (MPL-2.0), so it's fetched once and stays out of here.
axe pieces="3000" from="1": presser
    mkdir -p .axe && printf '<!doctype html><html lang=en><meta charset=utf-8><title>Blank</title><body>' > .axe/blank.html
    test -s .axe/axe.js || curl -fsSo .axe/axe.js https://cdn.jsdelivr.net/npm/axe-core@4.14.1/axe.min.js
    blood build oracle.main --opt 3 -o makeoracle && ./makeoracle {{pieces}} {{from}} > .axe/pieces
    ./makepress axe .axe .axe/axe.js .axe/pieces
