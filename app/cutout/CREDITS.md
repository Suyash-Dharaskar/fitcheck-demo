# What is in this folder, and under what licence

These three files are served **same-origin** out of the web build. Nothing
here is fetched from a CDN at runtime — the app makes no outbound request, and
that is not an accident: `check-no-network.mjs` fails the build on an
`https://` literal in app source, which is what keeps the privacy claim true.

They are not in the JavaScript bundle either. `lib/photos.web.ts` imports the
runtime with a dynamic `import()` and fetches the model by URL, so a tester who
never adds a photograph never downloads any of it.

| File | What | Licence | Size |
|---|---|---|---|
| `ort-wasm-simd-threaded.wasm` | ONNX Runtime Web, the WebAssembly build | **MIT** (Microsoft) | 13.6 MB |
| `ort-wasm-simd-threaded.mjs` | its loader shim | **MIT** (Microsoft) | 19 KB |
| `u2netp.onnx` | U²-Net (small), the segmentation weights | **Apache-2.0** | 4.36 MB |

## Where each came from

- **ONNX Runtime Web** — `onnxruntime-web@1.30.0` from npm, copied out of
  `node_modules/onnxruntime-web/dist/`. The package declares `"license":
  "MIT"` in its own `package.json`.

- **u2netp.onnx** — the small U²-Net, as distributed by
  [`rembg`](https://github.com/danielgatis/rembg) (MIT), whose weights come
  from [`xuebinqin/U-2-Net`](https://github.com/xuebinqin/U-2-Net), licensed
  **Apache-2.0**. Both were checked at source on 2026-10-21.

All three sit inside the project's shipping rule, which admits
MIT / Apache-2.0 / BSD / CC0 / CC-BY and OFL-1.1 for fonts.

## Why this model and not BEN2

The licence dossier settled on BEN2 (MIT) for the native stack, and BEN2 is
**209 MiB** — which is why background removal was recorded for months as
blocked on a native build with download-on-first-run.

u2netp is **4.36 MB**, forty-eight times smaller, and was measured on
2026-10-21 cutting out four real photographs of clothes on beds and floors in
a browser: 1.7 s to load, 1.4–2.0 s each, clean edges including the gap
between two trouser legs. It is also the model that produced every cutout in
`assets/demo/`.

BEN2 remains the better model and the right choice if the native build ever
happens. This is the one that works today.
