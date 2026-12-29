const configuredOrigin = document.querySelector('meta[name="crossjs-parent-origin"]')?.content;
const allowedOrigin = configuredOrigin && configuredOrigin !== 'https://app.example.com' ? new URL(configuredOrigin).origin : null;
const parentWindow = window.parent;
function send(message) { parentWindow.postMessage(message, allowedOrigin); }
function isTrusted(event) {
  return event.source === parentWindow && event.origin === allowedOrigin && allowedOrigin !== null;
}
window.addEventListener('message', async (event) => {
  if (!isTrusted(event)) return;
  const message = event.data || {};
  if (message.type !== 'crossjs:execute' || !Number.isSafeInteger(message.id)) return;
  let moduleUrl;
  try {
    if (!message.payload || typeof message.payload.code !== 'string') throw new TypeError('Expected module source text');
    const source = message.payload.code;
    if (source.length > 1024 * 1024) throw new RangeError('Sandbox module exceeds 1 MiB');
    moduleUrl = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    const mod = await import(moduleUrl);
    const callable = typeof mod.default === 'function' ? mod.default : mod.run;
    if (typeof callable !== 'function') throw new TypeError('Sandbox module must export a default function or named run function');
    const context = message.payload.context && typeof message.payload.context === 'object' ? message.payload.context : {};
    const result = await callable(Object.freeze({ ...context, postMessage: (value) => send({ type: 'crossjs:message', value }) }));
    send({ type: 'crossjs:result', id: message.id, result });
  } catch (error) {
    send({ type: 'crossjs:result', id: message.id, error: String(error?.message || error) });
  } finally {
    if (moduleUrl) URL.revokeObjectURL(moduleUrl);
  }
});
send({ type: 'crossjs:ready' });
