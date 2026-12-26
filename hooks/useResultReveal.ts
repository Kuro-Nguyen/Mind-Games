'use client'

import { useEffect, useState } from 'react'

// Only defer the presentation. Timers, scoring and input locks use the
// actual completion state so the final move is never charged extra time.
export function useResultReveal(finished: boolean, delay = 1050) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!finished) {
      setVisible(false)
      return
    }
    const id = window.setTimeout(() => setVisible(true), delay)
    return () => window.clearTimeout(id)
  }, [finished, delay])
  return finished && visible
}
