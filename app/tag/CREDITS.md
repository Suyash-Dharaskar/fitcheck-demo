# What is in this folder, and under what licence

Two files, served **same-origin** out of the web build. Nothing here is
fetched from a CDN at runtime, and nothing is in the JavaScript bundle:
`lib/photos.web.ts` fetches both by URL, and only when the owner taps the
button. A tester who never asks for a guess downloads none of it.

The ONNX Runtime that executes the model is **not duplicated here** — it is
the MIT build already sitting in `public/cutout/`, loaded once and shared.

| File | What | Licence | Size |
|---|---|---|---|
| `vision.onnx` | Marqo-FashionSigLIP, vision tower, q4f16-quantised | **Apache-2.0** | 51.2 MB |
| `prototypes.json` | 29 class-name embeddings, computed offline | ours | 205 KB |

## Where each came from

- **vision.onnx** — `onnx/vision_model_q4f16.onnx` from
  [`Marqo/marqo-fashionSigLIP`](https://huggingface.co/Marqo/marqo-fashionSigLIP),
  whose model card declares **Apache-2.0**. It is the smallest of the eight
  published variants (bnb4 is 52.9 MB, q4 58.3 MB, int8 89.6 MB, fp32
  354.5 MB), and quantisation costs almost nothing here — see below.

- **prototypes.json** — ours, built by `scratchpad/protos_fp32.py` against the
  model's **full-precision text tower**. Nothing of the text tower ships.

## The trick: the text tower runs once, at authoring time

A CLIP-style model compares a picture against *sentences*. Doing that in a
browser would mean shipping the text tower too — 441 MB at full precision.

It is not needed, because every class name this app can assign is known before
the app is built. So the 29 name embeddings are computed once on a laptop and
shipped as a 205 KB JSON. The browser runs the vision tower only and takes a
dot product. **51 MB instead of ~500.**

Build the prototypes with **`text_model.onnx`, full precision**, never the
int8 one. Measured 2026-10-21: int8 prototypes scored **47.1%** where fp32
scored **58.8%** on the same photographs with the same vision model. Twelve
points, for a cost paid once at build time. The tell is cheap — with int8 the
two most similar prototypes were *kurta* and *kurti*, which are different
garments; with fp32 they were *jacket* and *coat*, which is the sensible
answer. Vision quantisation barely matters by comparison.

## What it actually scores, on our own photographs

Measured against the 19 photographs in `assets/demo/`, labelled by
`components/sampleCloset.ts`:

| Question | Score |
|---|---|
| Which of the 7 **categories**? | **89.5%** (17/19) |
| Which of the 29 **garment names**, top-1? | 58.8% |
| Which of the 29 **garment names**, top-3? | 82.4% |

The category number is the one that matters, because the category chip is the
field `app/add.tsx` actually has. Most of the naming errors are *inside* one
category — a short-sleeved shirt read as a t-shirt is still a `top`, a kurta
set read as a salwar kameez is still `ethnic` — so collapsing to the drawer
throws the error away. The two remaining misses are both dresses, read as a
t-shirt and a kurti.

This is **not** the 82.1% top-1 in the July benchmark. That was measured on
683 e-commerce catalogue photographs; ours are flat-lays on bedsheets. The gap
is the distribution, not a bug.

## One thing that did NOT work

The benchmark's rule 3 says to threshold on the top1-minus-top2 **margin**. At
category level that rule does not hold: the margins on the three wrong answers
were 0.007, 0.013 and 0.010, while five correct answers scored 0.000-0.004. A
margin gate would have thrown away more right answers than wrong ones, so
there isn't one. The guess is simply shown as a guess instead.
