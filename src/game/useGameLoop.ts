import { useEffect, useRef } from 'react'

export function useGameLoop(
  update: (deltaTime: number) => void,
  draw: () => void,
) {
  const rafRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)

  useEffect(() => {
    const loop = (time: number) => {
      const deltaTime = lastTimeRef.current === 0
        ? 0
        : (time - lastTimeRef.current) / 1000
      lastTimeRef.current = time

      update(deltaTime)
      draw()

      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [update, draw])
}
