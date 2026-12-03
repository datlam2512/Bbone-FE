import { useEffect, useState } from 'react'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * Reveals `text` a few characters per frame, restarting whenever `key` changes.
 * Long replies speed up so none takes much more than three seconds. Pass a null key to show it whole.
 */
export function useTypewriter(key, text = '') {
  const [progress, setProgress] = useState({ key: null, count: 0 })
  const animate = Boolean(key) && !prefersReducedMotion()
  const count = !animate ? text.length : progress.key === key ? progress.count : 0

  useEffect(() => {
    if (!animate) return
    const perSecond = Math.max(55, text.length / 3)
    let frame = 0
    let start = null
    const step = (time) => {
      start ??= time
      const next = Math.min(text.length, Math.ceil(((time - start) / 1000) * perSecond))
      // Never move backwards after skip() has already shown everything.
      setProgress((current) =>
        current.key === key && current.count >= next ? current : { key, count: next },
      )
      if (next < text.length) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [key, text, animate])

  return {
    count,
    typing: count < text.length,
    skip: () => setProgress({ key, count: text.length }),
  }
}
