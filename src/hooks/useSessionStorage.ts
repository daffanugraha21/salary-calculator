"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import {
  getSessionSnapshot,
  subscribeToSessionStorage,
  writeSessionSnapshot,
} from "@/lib/storage";

type StateUpdater<T> = T | ((previous: T) => T);

export function useSessionStorage<T>(
  key: string,
  initialValue: T,
  deserialize: (snapshot: string) => T,
): [T, (nextValue: StateUpdater<T>) => void] {
  const fallbackSnapshot = useMemo(() => JSON.stringify(initialValue), [initialValue]);
  const getSnapshot = useCallback(
    () => getSessionSnapshot(key, fallbackSnapshot),
    [fallbackSnapshot, key],
  );
  const getServerSnapshot = useCallback(() => fallbackSnapshot, [fallbackSnapshot]);
  const snapshot = useSyncExternalStore(
    subscribeToSessionStorage,
    getSnapshot,
    getServerSnapshot,
  );
  const value = useMemo(() => deserialize(snapshot), [deserialize, snapshot]);

  const setValue = useCallback(
    (nextValue: StateUpdater<T>) => {
      const currentValue = deserialize(getSnapshot());
      const resolvedValue =
        typeof nextValue === "function"
          ? (nextValue as (previous: T) => T)(currentValue)
          : nextValue;
      writeSessionSnapshot(key, JSON.stringify(resolvedValue));
    },
    [deserialize, getSnapshot, key],
  );

  return [value, setValue];
}
