import { useEffect, useState } from 'react'

/**
 * 값이 바뀌고 잠시 멈췄을 때만 따라 바뀌는 값이에요. 글자를 칠 때마다 API 를 부르지 않게 해요.
 *   const query = useDebounced(text, 300)
 */
export function useDebounced<T>(value: T, delayMs: number) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
