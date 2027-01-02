<img src="assets/demo.svg" alt="A beating heart made of numbers. Under it, a GPT writes functions in Blood, and each letter runs down into its number." width="100%">

# blood-spring 🩸

Enrobed in the SVG above there lives a GPT, running in the CSS of an SVG, right in this README

This one is trained on the blood codebase but you could do whatever.

This repo is a bit more general as well, it lets you write html and css and really any translation animation using blood.

It just so happens that CSS has calc(), exp() and max(), enough for karpathy's microgpt.
Also an often overlooked feature in CSS is using matrices for buttery smooth translations... If you nest html elements, each with a css translation, the browser chains them and does the matrix multiplication for you. That's what moves everything here. Then by the power of the cascade; nested elements also inherit whatever the ones before them worked out.. which you know is very silly and is all the memory a transformer needs. Then you can put that wherever you can post things that don't have javascript.

blood-spring lets you write web pages in [Blood](https://github.com/anomalyco/blood) and spits out a single HTML file without a drop of JavaScript. Real spring physics, working GPTs, animate 20,000 dom elements! Whatever all in CSS.

<a href="https://reality-tunnel.github.io/blood-spring/radio.html"><picture><source media="(prefers-color-scheme: light)" srcset="assets/radio-day.jpg"><img src="assets/radio-night.jpg" alt="A radio mast at the sea sends out a song. Each star in the sky plays what the mast sent a moment ago. Click to hear it." width="100%"></picture></a>

**[radio](https://reality-tunnel.github.io/blood-spring/radio.html)** · **[hang](https://reality-tunnel.github.io/blood-spring/hang.html)** · **[dream](https://reality-tunnel.github.io/blood-spring/)** · **[CSS that writes CSS](https://reality-tunnel.github.io/blood-spring/finish.html)** · **[a GPT that abducts a cow](https://reality-tunnel.github.io/blood-spring/roswell.html)** · **[pong](https://reality-tunnel.github.io/blood-spring/pong.html)** · **[cards](https://reality-tunnel.github.io/blood-spring/cards.html)** · **[trailer](https://reality-tunnel.github.io/blood-spring/trailer.html)**

<img src="assets/tokens.svg" alt="Words are typed, and a font turns them into coloured tokens. Then it shows the number of each token." width="100%">

A GPT doesn't read letters, it reads tokens. This is a font that does the same: its ligatures are the tokenizer. In a page you can type into it.

## Give this to your agent

```
Make me a web page with https://github.com/reality-tunnel/blood-spring
It turns Blood into one HTML file without JavaScript, and everything in it moves on real springs, in CSS.

Clone it. You need Blood 0.0.30 (https://github.com/anomalyco/blood) and just.
The comments are the docs. Start with page.blood, then what you need:
  output.blood  what comes out: a page, an element for any other page, or a picture for a README. What it can't do is a compile error
  rules.blood   what has to be true for people who can't see, hear or hold a mouse. A page that breaks one isn't written
  component.blood  custom elements without script
  markup.blood  HTML of your own that the compiler reads: a picture without a description doesn't compile
  time.blood    what happens by itself, and any motion you can calculate
  stops.blood   carousels, tabs, dials
  paint.blood   colours on springs
  drawn.blood   a font in which words are drawings: type cow and there is one. And one that melts
  tokens.blood  a font that reads in tokens, like a GPT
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
  `just flame Safari "press .button; | wait 2000" mine.html` shows what the browser works on, as flame graphs. With two pages
  it says if one is faster, and how sure that is
A check never waits for real time: `passes(400)` is 400 ms on the page and none here. Break the page once on purpose, to
see your check fail. One that only fails now and then is worse than none.
If it says something is too hard, make the springs calmer or `within` larger. No JavaScript.

What I want:
```

More on the [`demos`](../../tree/demos) branch. Built on the work of [these people](CREDITS.md). MIT. What the GPTs read is [listed here](gpt/NOTICE.md).
