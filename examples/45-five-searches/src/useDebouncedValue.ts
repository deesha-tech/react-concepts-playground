import { useEffect, useState } from 'react';

/** Returns `value`, but only once it has stopped changing for `ms` milliseconds. */
export function useDebouncedValue<T>(value: T, ms: number): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);       // another keystroke? start the wait again
  }, [value, ms]);
  return settled;
}
