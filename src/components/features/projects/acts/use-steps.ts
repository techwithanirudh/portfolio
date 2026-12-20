import { useEffect, useState } from 'react'

/** Counts up by one after each delay, and stays on the last step */
export function useSteps(delays: readonly number[]) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const delay = delays[step]
    if (delay === undefined) {
      return
    }
    const timer = setTimeout(() => setStep((current) => current + 1), delay)
    return () => clearTimeout(timer)
  }, [delays, step])

  return step
}
