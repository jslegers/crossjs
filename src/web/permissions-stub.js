/**
 * Permissions / Notification stubs — explicit capability reports.
 * Full Push/WebRTC/Notification UI requires browser (or Playwright).
 */
export function createPermissions() {
  return {
    async query({ name }) {
      return { state: "prompt", name, onchange: null };
    }
  };
}

export function installPermissions(target = globalThis) {
  const installed = [];
  if (!target.navigator) target.navigator = {};
  if (!target.navigator.permissions) {
    target.navigator.permissions = createPermissions();
    installed.push("navigator.permissions");
  }
  if (typeof target.Notification !== "function") {
    target.Notification = function Notification(title, options) {
      return { title, ...options, close() {} };
    };
    target.Notification.permission = "default";
    target.Notification.requestPermission = async () => "denied";
    installed.push("Notification");
  }
  return { installed };
}

export function webRtcSupport(target = globalThis) {
  return {
    RTCPeerConnection: typeof target.RTCPeerConnection === "function",
    note: "WebRTC is not polyfilled; use a browser or external stack"
  };
}
