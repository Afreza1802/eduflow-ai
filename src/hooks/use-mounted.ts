"use client";

import * as React from "react";

const emptySubscribe = () => () => {};

/**
 * Mengembalikan `true` setelah komponen terpasang di sisi klien tanpa memicu setState di useEffect.
 */
export function useMounted(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
