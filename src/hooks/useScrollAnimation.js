import { useEffect, useRef, useState } from 'react'

function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function useScrollAnimation(options = {}) {
  const ref = useRef(null)
  const [isVisible, setIsVisible] = useState(() => prefersReducedMotion())

  useEffect(() => {
    if (prefersReducedMotion()) {
      setIsVisible(true)
      return
    }

    const element = ref.current
    if (!element) return

    // Immediate check if element is already inside, above, or near viewport on mount
    const checkImmediate = () => {
      const rect = element.getBoundingClientRect()
      if (rect.top <= window.innerHeight * 0.98) {
        setIsVisible(true)
        return true
      }
      return false
    }

    if (checkImmediate()) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.unobserve(element)
        }
      },
      {
        threshold: options.threshold !== undefined ? options.threshold : 0.01,
        rootMargin: options.rootMargin || '160px 0px 80px 0px',
      }
    )

    observer.observe(element)

    const handleScrollCheck = () => {
      if (checkImmediate()) {
        observer.disconnect()
        window.removeEventListener('scroll', handleScrollCheck)
      }
    }

    const handleAnchorJump = () => {
      // Reveal elements in or above the viewport immediately after anchor jump
      requestAnimationFrame(() => {
        if (checkImmediate()) {
          observer.disconnect()
          window.removeEventListener('scroll', handleScrollCheck)
        }
      })
    }

    window.addEventListener('scroll', handleScrollCheck, { passive: true })
    window.addEventListener('svt_jump_anchor', handleAnchorJump)

    // Safety fallback so content never remains hidden
    const fallbackTimer = setTimeout(() => {
      setIsVisible(true)
      observer.disconnect()
      window.removeEventListener('scroll', handleScrollCheck)
    }, 1000)

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', handleScrollCheck)
      window.removeEventListener('svt_jump_anchor', handleAnchorJump)
      clearTimeout(fallbackTimer)
    }
  }, [])

  return [ref, isVisible]
}
