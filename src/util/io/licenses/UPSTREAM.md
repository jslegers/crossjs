# I/O codec attribution

- **Bzip2 decoder** in `bzip2.cjs` is adapted from [SheetJS/bz2](https://github.com/SheetJS/bz2), Copyright 2019 SheetJS LLC, MIT License. The adapted decoder is marked in its source file. The MIT notice is retained in `licenses/sheetjs-bz2-MIT.txt`.
- **ZIP container implementation** is an independent implementation informed by JSZip's ZIP record parsing, CRC verification, UTF-8 handling and central-directory approach. No JSZip source is copied. JSZip is dual licensed MIT/GPL-3.0-or-later.
- **DEFLATE interoperability** follows pako's zlib-compatible raw-DEFLATE format and chunk-oriented design principles. No pako source is copied. Pako uses MIT for its own files and zlib license for its `src/zlib` port.

Upstream projects:
- https://github.com/Stuk/jszip
- https://github.com/nodeca/pako
- https://github.com/SheetJS/bz2
