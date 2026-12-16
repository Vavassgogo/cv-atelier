# Third-party components

| Component | Use | Licence |
|---|---|---|
| [Electron](https://www.electronjs.org/) | Desktop shell | MIT |
| [Tectonic](https://tectonic-typesetting.github.io/) 0.15.0 | LaTeX engine, bundled as a separate executable | MIT |
| [PDF.js](https://mozilla.github.io/pdf.js/) (pdfjs-dist) | PDF preview and text extraction | Apache-2.0 |
| TeX Gyre Heros, Termes, Pagella; Latin Modern | Typefaces, fetched by Tectonic from its TeX Live bundle | GUST Font License |
| Carlito, Inter, Open Sans, Fira Sans, EB Garamond | Typefaces, fetched by Tectonic from its TeX Live bundle | SIL Open Font License 1.1 (Open Sans: Apache-2.0 / OFL depending on version) |

The LaTeX layouts are original to this project. Generated `.tex` files use only the standard packages
`geometry`, `fontspec`, `xcolor`, `enumitem`, `graphicx` and `hyperref`.
