/**
 * @module urlpattern-full
 */
/**
 * URLPattern-like matcher — expanded pure-JS subset of the URL Pattern API.
 * Groups: :name, *, optional segments, regexp groups (limited).
 */
export function createURLPatternFull(input = {}, baseURL) {
  const init = typeof input === "string" ? { pathname: input } : { ...input };
  if (baseURL && init.pathname && !init.pathname.startsWith("http") && init.pathname.startsWith("/")) {
    try {
      const u = new URL(init.pathname, baseURL);
      init.pathname = u.pathname;
      init.hostname = init.hostname || u.hostname;
      init.protocol = init.protocol || u.protocol.replace(/:$/, "");
    } catch {
      /* ignore */
    }
  }

  const parts = {
    protocol: compilePart(init.protocol, "protocol"),
    hostname: compilePart(init.hostname, "hostname"),
    port: compilePart(init.port, "port"),
    pathname: compilePart(init.pathname || "*", "pathname"),
    search: compilePart(init.search, "search"),
    hash: compilePart(init.hash, "hash")
  };

  return {
    protocol: init.protocol ?? "*",
    hostname: init.hostname ?? "*",
    port: init.port ?? "*",
    pathname: init.pathname ?? "*",
    search: init.search ?? "*",
    hash: init.hash ?? "*",
    test(value) {
      return !!this.exec(value);
    },
    exec(value) {
      let url;
      try {
        if (typeof value === "string") url = new URL(value, baseURL || "http://localhost/");
        else if (value && typeof value === "object") {
          url = new URL(value.pathname || "/", value.hostname ? `http://${value.hostname}` : baseURL || "http://localhost/");
          if (value.search) url.search = value.search.startsWith("?") ? value.search : `?${value.search}`;
          if (value.hash) url.hash = value.hash.startsWith("#") ? value.hash : `#${value.hash}`;
        } else return null;
      } catch {
        return null;
      }
      const groups = {};
      const check = (part, str) => {
        if (!part.re) return true;
        const m = part.re.exec(str);
        if (!m) return false;
        if (part.names) part.names.forEach((n, i) => {
          if (n) groups[n] = m[i + 1];
        });
        return true;
      };
      if (!check(parts.protocol, url.protocol.replace(/:$/, ""))) return null;
      if (!check(parts.hostname, url.hostname)) return null;
      if (!check(parts.port, url.port || defaultPort(url.protocol))) return null;
      if (!check(parts.pathname, url.pathname)) return null;
      if (!check(parts.search, url.search.startsWith("?") ? url.search.slice(1) : url.search)) return null;
      if (!check(parts.hash, url.hash.startsWith("#") ? url.hash.slice(1) : url.hash)) return null;
      return {
        pathname: { groups: { ...groups }, input: url.pathname },
        hostname: { groups: {}, input: url.hostname },
        inputs: [String(value)]
      };
    }
  };
}

function isNameChar(ch) {
  return (ch >= "A" && ch <= "Z") || (ch >= "a" && ch <= "z") || (ch >= "0" && ch <= "9") || ch === "_";
}
function isNameStart(ch) {
  return (ch >= "A" && ch <= "Z") || (ch >= "a" && ch <= "z") || ch === "_";
}
function defaultPort(protocol) {
  if (protocol === "https:") return "443";
  if (protocol === "http:") return "80";
  return "";
}

function compilePart(pattern, kind) {
  if (pattern == null || pattern === "*") return { re: null, names: [] };
  const names = [];
  let i = 0;
  let reSrc = "^";
  const s = String(pattern);
  while (i < s.length) {
    if (s[i] === ":" && isNameStart(s[i + 1] || "")) {
      i++;
      let name = "";
      while (i < s.length && isNameChar(s[i])) name += s[i++];
      names.push(name);
      // pathname segments vs hostname
      reSrc += kind === "pathname" ? "([^/]+)" : "([^./:]+)";
      continue;
    }
    if (s[i] === "*") {
      names.push(`_${names.length}`);
      reSrc += "(.*)";
      i++;
      continue;
    }
    if (s[i] === "(") {
      // limited regexp group
      let depth = 1;
      let j = i + 1;
      while (j < s.length && depth) {
        if (s[j] === "(") depth++;
        if (s[j] === ")") depth--;
        j++;
      }
      const inner = s.slice(i + 1, j - 1);
      names.push(`_${names.length}`);
      reSrc += `(${inner})`;
      i = j;
      continue;
    }
    const ch = s[i++];
    reSrc += ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  reSrc += "$";
  return { re: new RegExp(reSrc), names };
}

export function installURLPattern(target = globalThis) {
  if (typeof target.URLPattern === "function") return { installed: [] };
  target.URLPattern = class URLPattern {
    constructor(input, baseURL) {
      Object.assign(this, createURLPatternFull(input, baseURL));
    }
  };
  return { installed: ["URLPattern"] };
}
