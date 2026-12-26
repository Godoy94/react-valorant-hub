import { useCallback, useEffect, useState } from "react";

export type AsyncStatus = "loading" | "success" | "error";

interface State<T> {
  status: AsyncStatus;
  data: T | null;
  error: string;
}

/** Carrega dados assíncronos com cancelamento, erro e nova tentativa. */
export function useAsyncData<T>(loader: (signal: AbortSignal) => Promise<T>) {
  const [state, setState] = useState<State<T>>({ status: "loading", data: null, error: "" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    loader(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: "success", data, error: "" });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const message = err instanceof Error ? err.message : "Erro inesperado.";
        setState({ status: "error", data: null, error: message });
      });
    return () => controller.abort();
  }, [loader, attempt]);

  const retry = useCallback(() => {
    setState((s) => ({ ...s, status: "loading", error: "" }));
    setAttempt((a) => a + 1);
  }, []);

  return { ...state, retry };
}
