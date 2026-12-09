import { GlobalRegistrator } from "@happy-dom/global-registrator";

// The DOM is what the component tests need; the server-side fetch primitives
// are what the proxy tests exercise, so happy-dom does not get to replace them.
const native = {
  fetch: globalThis.fetch,
  Headers: globalThis.Headers,
  Request: globalThis.Request,
  Response: globalThis.Response,
  FormData: globalThis.FormData,
  AbortController: globalThis.AbortController,
  AbortSignal: globalThis.AbortSignal,
};

GlobalRegistrator.register();

Object.assign(globalThis, native);
