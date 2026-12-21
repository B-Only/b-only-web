import { useEffect, useState } from 'react'

/**
 * 0.3초 안에 불러오면 스켈레톤을 안 보여줘요 (깜빡임 방지, P-예외-08).
 *
 *   const showSkeleton = useDelayedFlag(query.isPending)
 *   if (showSkeleton) return <Skeleton />
 *   if (query.isPending) return null
 */
export function useDelayedFlag(flag: boolean, delayMs = 300) {
  const [delayed, setDelayed] = useState(false)

  useEffect(() => {
    if (!flag) return
    const timer = setTimeout(() => setDelayed(true), delayMs)
    // flag 가 false 가 되면 정리하면서 처음 상태로 돌려요
    return () => {
      clearTimeout(timer)
      setDelayed(false)
    }
  }, [flag, delayMs])

  return flag && delayed
}
