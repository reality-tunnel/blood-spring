<img src="assets/demo.svg" alt="A beating heart made of numbers. Under it, a GPT writes functions in Blood, letter by letter." width="100%">

# blood-spring 🩸

Enrobed in the SVG above there lives a GPT, running in the CSS of an SVG, right in this README

This one is trained on the blood codebase but you could do whatever.

This repo is a bit more general as well, it lets you write html and css and really any translation animation using blood.

It just so happens that CSS has calc(), exp() and max(), enough for karpathy's microgpt.
Also an often overlooked feature in CSS is using matrices for buttery smooth translations... If you nest html elements, each with a css translation, the browser chains them and does the matrix multiplication for you. That's what moves everything here. Then by the power of the cascade; nested elements also inherit whatever the ones before them worked out.. which you know is very silly and is all the memory a transformer needs. Then you can put that wherever you can post things that don't have javascript.

blood-spring lets you write web pages in [Blood](https://github.com/anomalyco/blood) and spits out a single HTML file without a drop of JavaScript. Real spring physics, working GPTs, animate 20,000 dom elements! Whatever all in CSS.

**[dream](https://reality-tunnel.github.io/blood-spring/)** is the big version of that GPT. It was trained on 41,000 Blood functions, including the ones it's built from, and makes up new ones while its heart beats. The heart is the model: all 18,496 parameters. Actual output:

```
fn recode(value: str) -> str
fn herr_noted(s: str) -> str
fn pp_refails_cont(ha: str) -> u64
```

**[cards](https://reality-tunnel.github.io/blood-spring/cards.html)** is a deck of cards on springs. Reversible without losing speed, which fun fact, CSS transitions can't do.

**[trailer](https://reality-tunnel.github.io/blood-spring/trailer.html)** Looks like video is just HTML/CSS.

## Write a page

```blood
namespace hand

pub fn main() -> u8 { provide { std.sys.Host, std.tasks.PoolTasks } { page.publish("Cards", draw) } }

fn draw(mut p: page.Page) {
    p.swing("open", "Show", "Stack")
    p.springs("", "pull: 2025; link: 6750; drag: 7")
    p.scene(".hand", size: "700px 420px") { p =>
        for i in 0..7u64 {
            p.part(".c$i", at: "275px 90px", size: "150px 210px", origin: "75px 400px", style: "background: #eee; outline: 1px solid",
                closed: "rotate(0deg)", open: "rotate(${i.to_i64() * 11 - 33}deg)", follows: "previous") { p => p.put("b", "${i + 4} ♠") }
        }
    }
}
```

This makes some cards, each on a spring tied to the one below. Save it as `demo/hand.blood`, run `just page hand`, and you get a page of 3 KB, gzipped.

| | |
|---|---|
| `p.div(".a#b[title=x]") { p => }` | An element, named as in CSS, with others inside |
| `p.put("b.rank", "A")` | An element with text |
| `p.css("...")` | CSS as it is |
| `p.toggle(id, open, close)` | A switch. The scene after it is open while it is on |
| `p.swing(id, open, close)` | The same, but you can reverse it on the way, twice before it settles |
| `p.choice("feel", ["Calm", "Feral"])` | One of several |
| `p.scene(".s", size:, perspective:, within:)` | What moves, and how exact: 1px if you don't say |
| `p.part(".x", ...)` | `at`, `size`, `origin`, `closed`, `open`, `follows`, `with`, `style` |
| `p.springs("calm", "pull: 900; link: 3000; drag: 17")` | `pull` for the first part, `link` for those that follow, `drag` against bouncing. `p.opens` and `p.closes` for one way only |

## How CSS can think

The model is [Karpathy's microgpt](https://gist.github.com/karpathy/8627fe009c40f57531cb18360106ce95), twice as wide, trained in Blood. CSS can add, multiply, and compute `exp()` and `max()`, which turns out to be enough to run a GPT.

The cascade is its memory: each character is nested inside the one before it and inherits what the earlier ones computed. The weights only show up once in the CSS, and every character runs the same rules. The redder a character is, the less sure the model is about it.

Each line takes your browser about half a second, and Karpathy's microGPT writes the exact same ones with our weights.

We sampled 1,000 of them, and served them to the Blood compiler. 3/4 compiled, with only 3 of those from the training data.

## How CSS can spring

A CSS transition can follow any curve you hand it with `linear()`. blood-spring solves all the springs together, fits a curve with just a few points to each part, and proves that **no corner ever lands more than a pixel from where a real spring would put it** on screen, nesting and perspective included.

The catch with plain CSS transitions is that reversing one mid-flight kills its speed. Here, each part has three layers that take turns, so their sum moves like one spring. The proof covers each way on its own. Reversals we only tested: the cards stayed within 0.74 px however badly we timed them. And three layers means three moves at once: reverse it a third time before the first move has settled, and it stumbles like any other transition.

## Make them yourself

    just page cards         # also dream and trailer
    just test
    just learn lines.txt    # a new model from your own lines, takes about ten minutes

You need Blood 0.0.28 and [just](https://github.com/casey/just).

## More demos

This branch has everything on `main`, and:

- **[life](demo/life.html)**: a GPT with 4,656 parameters that learned nine sentences about itself and tells its life story. On the last page it gets too warm and forgets its words.
- **[map](demo/map.html)**: six hinged panels that spring open. You can turn it around halfway.
- **[notify](demo/notify.html)**: 200 notifications burst out of a phone.
- **[zoom](demo/zoom.html)**: 20,000 of them.
- `gpt/every.txt`: the same GPT, trained on every kind of line instead of functions only. Try `just page dream`, then `./makedream gpt/every.txt 40 0.5`. It says things like `if !std.push_u32() { return }`. (It puts an `fn` in front of everything. Ignore that.)

`just page life` builds the first one, and so on.

Built on the work of [these people](CREDITS.md). MIT. Code the GPT learned from, [listed here](gpt/NOTICE.md).
