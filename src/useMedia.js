import { useEffect, useState } from 'react'
export default function useMedia(q) {
  const [m, set] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const l = matchMedia(q), f = () => set(l.matches)
    l.addEventListener('change', f); f()
    return () => l.removeEventListener('change', f)
  }, [q])
  return m
}
