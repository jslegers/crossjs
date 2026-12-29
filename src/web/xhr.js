/**
 * @module xhr
 */
/** XMLHttpRequest on top of fetch (native or vendored undici) */
export function createXMLHttpRequest(fetchImpl) {
  const getFetch = async () => {
    if (fetchImpl) return fetchImpl;
    if (typeof fetch === "function") return fetch;
    const { resolveHttpFetch } = await import("./fetch-http.js");
    const h = await resolveHttpFetch();
    return h.fetch;
  };

  return function XMLHttpRequest() {
    const xhr = {
      readyState: 0,
      status: 0,
      statusText: "",
      responseText: "",
      response: null,
      responseType: "",
      onreadystatechange: null,
      onload: null,
      onerror: null,
      onloadend: null,
      _method: "GET",
      _url: "",
      _headers: {},
      _aborted: false,
      open(method, url) {
        xhr._method = method;
        xhr._url = url;
        xhr.readyState = 1;
        xhr.onreadystatechange && xhr.onreadystatechange();
      },
      setRequestHeader(k, v) {
        xhr._headers[k] = v;
      },
      abort() {
        xhr._aborted = true;
      },
      getAllResponseHeaders() {
        return xhr._rawHeaders || "";
      },
      getResponseHeader(name) {
        const h = xhr._headerMap || {};
        return h[name.toLowerCase()] ?? null;
      },
      async send(body) {
        xhr.readyState = 2;
        xhr.onreadystatechange && xhr.onreadystatechange();
        try {
          const f = await getFetch();
          const res = await f(xhr._url, { method: xhr._method, headers: xhr._headers, body });
          if (xhr._aborted) return;
          xhr.status = res.status;
          xhr.statusText = res.statusText;
          xhr.readyState = 3;
          xhr.onreadystatechange && xhr.onreadystatechange();
          const map = {};
          let raw = "";
          res.headers.forEach((v, k) => {
            map[k.toLowerCase()] = v;
            raw += `${k}: ${v}\r\n`;
          });
          xhr._headerMap = map;
          xhr._rawHeaders = raw;
          xhr.responseText = await res.text();
          xhr.response = xhr.responseText;
          xhr.readyState = 4;
          xhr.onreadystatechange && xhr.onreadystatechange();
          xhr.onload && xhr.onload();
          xhr.onloadend && xhr.onloadend();
        } catch (e) {
          xhr.readyState = 4;
          xhr.onerror && xhr.onerror(e);
          xhr.onloadend && xhr.onloadend();
        }
      }
    };
    return xhr;
  };
}

export function installXHR(target = globalThis) {
  if (typeof target.XMLHttpRequest === "function") return { installed: [] };
  target.XMLHttpRequest = createXMLHttpRequest();
  return { installed: ["XMLHttpRequest"] };
}
