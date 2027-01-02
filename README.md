<img src="assets/demo.svg" alt="A beating heart made of numbers. Under it, a GPT writes functions in Blood, letter by letter." width="100%">

# blood-spring 🩸

Enrobed in the SVG above there lives a GPT, running in the CSS of an SVG, right in this README

This one is trained on the blood codebase but you could do whatever.

This repo is a bit more general as well, it lets you write html and css and really any translation animation using blood.

It just so happens that CSS has calc(), exp() and max(), enough for karpathy's microgpt.
Also an often overlooked feature in CSS is using matrices for buttery smooth translations... If you nest html elements, each with a css translation, the browser chains them and does the matrix multiplication for you. That's what moves everything here. Then by the power of the cascade; nested elements also inherit whatever the ones before them worked out.. which you know is very silly and is all the memory a transformer needs. Then you can put that wherever you can post things that don't have javascript.

blood-spring lets you write web pages in [Blood](https://github.com/anomalyco/blood) and spits out a single HTML file without a drop of JavaScript. Real spring physics, working GPTs, animate 20,000 dom elements! Whatever all in CSS.

<a href="https://reality-tunnel.github.io/blood-spring/radio.html"><picture><source media="(prefers-color-scheme: light)" srcset="assets/radio-day.jpg"><img src="assets/radio-night.jpg" alt="A radio mast at the sea sends out a song. Each star in the sky plays what the mast sent a moment ago. Click to hear it." width="100%"></picture></a>

**[radio](https://reality-tunnel.github.io/blood-spring/radio.html)** · **[hang](https://reality-tunnel.github.io/blood-spring/hang.html)** · **[dream](https://reality-tunnel.github.io/blood-spring/)** · **[CSS that writes CSS](https://reality-tunnel.github.io/blood-spring/finish.html)** · **[pong](https://reality-tunnel.github.io/blood-spring/pong.html)** · **[cards](https://reality-tunnel.github.io/blood-spring/cards.html)** · **[trailer](https://reality-tunnel.github.io/blood-spring/trailer.html)**

## Give this to your agent

```
Make me a web page with https://github.com/reality-tunnel/blood-spring
It turns Blood into one HTML file without JavaScript, and everything in it moves on real springs, in CSS.

Clone it. You need Blood 0.0.30 (https://github.com/anomalyco/blood) and just.
The comments are the docs. Start with page.blood, then what you need:
  time.blood    what happens by itself, and any motion you can calculate
  stops.blood   carousels, tabs, dials
  paint.blood   colours on springs
  machine.blood numbers that go on by themselves, for games
  throw.blood   things to grab and throw
  liquid.blood  a tank of something
  song.blood    pages that move to a song
  gpt/          a GPT in CSS. `just learn lines.txt` trains it on your own lines
Copy the nearest demo: demo/hang.blood, demo/radio.blood, demo/pong.blood, demo/cards.blood, gpt/finish.blood.
Write demo/mine.blood with `namespace mine`, run `just page mine`, open demo/mine.html.
Then see that it works, in real browsers and not only in your head:
  serve/checks.blood    what has to be true of each page. Add yours: open it, press, let time pass, look
  `just press 3 Chrome mine` does it three times, `just press` does all of them in Safari too
A check never waits for real time: `passes(400)` is 400 ms on the page and none here. Break the page once on purpose, to
see your check fail. One that only fails now and then is worse than none.
If it says something is too hard, make the springs calmer or `within` larger. No JavaScript.

What I want:
```

## More demos

This branch has everything on `main`, and:

- **[life](demo/life.html)**: a GPT with 4,656 parameters that learned nine sentences about itself and tells its life story. On the last page it gets too warm and forgets its words.
- **[map](demo/map.html)**: six hinged panels that spring open. You can turn it around halfway.
- **[notify](demo/notify.html)**: 200 notifications burst out of a phone.
- **[zoom](demo/zoom.html)**: 20,000 of them.
- `gpt/every.txt`: the same GPT, trained on every kind of line instead of functions only. Try `just page dream`, then `./makedream gpt/every.txt 40 0.5`. It says things like `if !std.push_u32() { return }`. (It puts an `fn` in front of everything. Ignore that.)

`just page life` builds the first one, and so on.

Built on the work of [these people](CREDITS.md). MIT. What the GPTs read is [listed here](gpt/NOTICE.md).
