"use client";

import { useRef, useState } from "react";

/**
 * The pending flag and error sentence of one async submit. `toMessage` returns
 * `null` when the failure was handled elsewhere (an expired session). `run`
 * resolves to whether the work succeeded. `fail` records a synchronous
 * rejection (client-side validation) without starting any work.
 */
export function useAsyncSubmit(toMessage: (err: unknown) => string | null) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  // The ref, not the state: `pending` renders late, so two clicks inside one
  // frame would both read `false` and both submit.
  const running = useRef(false);

  async function run(work: () => Promise<unknown>): Promise<boolean> {
    if (running.current) return false;
    running.current = true;

    setError("");
    setPending(true);
    try {
      await work();
      return true;
    } catch (err) {
      const message = toMessage(err);
      if (message) setError(message);
      return false;
    } finally {
      running.current = false;
      setPending(false);
    }
  }

  return {
    pending,
    error,
    run,
    fail: setError,
    clearError: () => setError(""),
  };
}
