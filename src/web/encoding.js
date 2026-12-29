/**
 * TextEncoder / TextDecoder pure-JS fallbacks (UTF-8 only).
 * Prefer native implementations.
 */
export function encodingSupport(target = globalThis) {
  return {
    TextEncoder: typeof target.TextEncoder === "function",
    TextDecoder: typeof target.TextDecoder === "function"
  };
}

export function createTextEncoder() {
  return {
    encoding: "utf-8",
    encode(str = "") {
      str = String(str);
      // Prefer native if available on this realm
      if (typeof TextEncoder === "function") {
        return new TextEncoder().encode(str);
      }
      const bytes = [];
      for (let i = 0; i < str.length; i++) {
        let code = str.charCodeAt(i);
        if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
          const low = str.charCodeAt(i + 1);
          if (low >= 0xdc00 && low <= 0xdfff) {
            code = 0x10000 + ((code - 0xd800) << 10) + (low - 0xdc00);
            i++;
          }
        }
        if (code <= 0x7f) bytes.push(code);
        else if (code <= 0x7ff) {
          bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
        } else if (code <= 0xffff) {
          bytes.push(
            0xe0 | (code >> 12),
            0x80 | ((code >> 6) & 0x3f),
            0x80 | (code & 0x3f)
          );
        } else {
          bytes.push(
            0xf0 | (code >> 18),
            0x80 | ((code >> 12) & 0x3f),
            0x80 | ((code >> 6) & 0x3f),
            0x80 | (code & 0x3f)
          );
        }
      }
      return new Uint8Array(bytes);
    },
    encodeInto(str, dest) {
      const encoded = this.encode(str);
      const len = Math.min(encoded.length, dest.length);
      dest.set(encoded.subarray(0, len));
      return { read: str.length, written: len };
    }
  };
}

export function createTextDecoder(label = "utf-8", options = {}) {
  const fatal = !!options.fatal;
  const ignoreBOM = !!options.ignoreBOM;
  if (String(label).toLowerCase().replace(/[_ ]/g, "-") !== "utf-8" &&
      String(label).toLowerCase() !== "utf8" &&
      String(label).toLowerCase() !== "unicode-1-1-utf-8") {
    // Only UTF-8 supported in pure-JS path
  }
  return {
    encoding: "utf-8",
    fatal,
    ignoreBOM,
    decode(input, opts = {}) {
      if (typeof TextDecoder === "function") {
        return new TextDecoder("utf-8", { fatal, ignoreBOM }).decode(input, opts);
      }
      const stream = !!opts.stream;
      void stream; // streaming state not kept in this minimal fallback
      const bytes =
        input == null
          ? new Uint8Array()
          : input instanceof Uint8Array
            ? input
            : new Uint8Array(input);
      let i = 0;
      if (!ignoreBOM && bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
        i = 3;
      }
      const out = [];
      while (i < bytes.length) {
        const b0 = bytes[i++];
        let code;
        if (b0 <= 0x7f) code = b0;
        else if ((b0 & 0xe0) === 0xc0 && i < bytes.length) {
          code = ((b0 & 0x1f) << 6) | (bytes[i++] & 0x3f);
        } else if ((b0 & 0xf0) === 0xe0 && i + 1 < bytes.length) {
          code = ((b0 & 0x0f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f);
        } else if ((b0 & 0xf8) === 0xf0 && i + 2 < bytes.length) {
          code =
            ((b0 & 0x07) << 18) |
            ((bytes[i++] & 0x3f) << 12) |
            ((bytes[i++] & 0x3f) << 6) |
            (bytes[i++] & 0x3f);
        } else if (fatal) {
          throw new TypeError("Invalid UTF-8");
        } else {
          code = 0xfffd;
        }
        if (code > 0xffff) {
          code -= 0x10000;
          out.push(String.fromCharCode(0xd800 + (code >> 10), 0xdc00 + (code & 0x3ff)));
        } else {
          out.push(String.fromCharCode(code));
        }
      }
      return out.join("");
    }
  };
}

export function installEncoding(target = globalThis) {
  const installed = [];
  if (typeof target.TextEncoder !== "function") {
    target.TextEncoder = class TextEncoder {
      get encoding() {
        return "utf-8";
      }
      encode(s) {
        return createTextEncoder().encode(s);
      }
      encodeInto(s, d) {
        return createTextEncoder().encodeInto(s, d);
      }
    };
    installed.push("TextEncoder");
  }
  if (typeof target.TextDecoder !== "function") {
    target.TextDecoder = class TextDecoder {
      #label;
      #opts;
      constructor(label, opts) {
        this.#label = label;
        this.#opts = opts;
      }
      get encoding() {
        return "utf-8";
      }
      decode(input, opts) {
        return createTextDecoder(this.#label, this.#opts).decode(input, opts);
      }
    };
    installed.push("TextDecoder");
  }
  return { installed };
}
