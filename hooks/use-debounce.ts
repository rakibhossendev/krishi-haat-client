"use client"

import { useEffect, useState } from "react"

/**
 * Returns `value` once it has stopped changing for `delay` ms — used to keep
 * live-search inputs from firing an API request on every keystroke.
 */
export function useDebounce<T>(value: T, delay = 400): T {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
