import { useEffect, useRef } from 'react'

export default function HeroCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const isSmallOrTouch = window.innerWidth < 768 || window.matchMedia?.('(pointer: coarse)').matches
    if (prefersReducedMotion || isSmallOrTouch) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId = 0
    let idleId = null
    let startTimer = null
    let cancelled = false
    let observer = null
    let inView = true
    let handleResize = null
    let handleMouseMove = null
    let handleMouseLeave = null
    const parentEl = canvas.parentElement

    const startAnimation = () => {
      if (cancelled) return
      let width = (canvas.width = window.innerWidth)
      let height = (canvas.height = parentEl?.offsetHeight || 720)

      handleResize = () => {
        if (!canvas || cancelled) return
        width = canvas.width = window.innerWidth
        height = canvas.height = parentEl?.offsetHeight || 720
      }
      window.addEventListener('resize', handleResize, { passive: true })

      const mouse = { x: -1000, y: -1000, radius: 140 }
      handleMouseMove = (e) => {
        const rect = canvas.getBoundingClientRect()
        mouse.x = e.clientX - rect.left
        mouse.y = e.clientY - rect.top
      }
      handleMouseLeave = () => {
        mouse.x = -1000
        mouse.y = -1000
      }

      parentEl?.addEventListener('mousemove', handleMouseMove, { passive: true })
      parentEl?.addEventListener('mouseleave', handleMouseLeave)

      const particleCount = Math.min(Math.floor(width / 45), 22)
      const particles = []
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          radius: Math.random() * 2 + 1,
          alpha: Math.random() * 0.25 + 0.15,
        })
      }

      const render = () => {
        if (cancelled) return
        if (!inView) {
          animationFrameId = 0
          return
        }
        ctx.clearRect(0, 0, width, height)

        for (let i = 0; i < particles.length; i++) {
          const p1 = particles[i]
          p1.x += p1.vx
          p1.y += p1.vy

          if (p1.x < 0 || p1.x > width) p1.vx *= -1
          if (p1.y < 0 || p1.y > height) p1.vy *= -1

          const dxMouse = p1.x - mouse.x
          const dyMouse = p1.y - mouse.y
          const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse)
          if (distMouse < mouse.radius) {
            const force = (mouse.radius - distMouse) / mouse.radius
            const angle = Math.atan2(dyMouse, dxMouse)
            p1.x += Math.cos(angle) * force * 1.5
            p1.y += Math.sin(angle) * force * 1.5
          }

          ctx.beginPath()
          ctx.arc(p1.x, p1.y, p1.radius, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(0, 103, 244, ${p1.alpha})`
          ctx.fill()

          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j]
            const dx = p1.x - p2.x
            const dy = p1.y - p2.y
            const dist = Math.sqrt(dx * dx + dy * dy)

            if (dist < 110) {
              const lineAlpha = (1 - dist / 110) * 0.12
              ctx.beginPath()
              ctx.moveTo(p1.x, p1.y)
              ctx.lineTo(p2.x, p2.y)
              ctx.strokeStyle = `rgba(0, 103, 244, ${lineAlpha})`
              ctx.lineWidth = 0.75
              ctx.stroke()
            }
          }
        }

        animationFrameId = requestAnimationFrame(render)
      }

      if (typeof IntersectionObserver !== 'undefined' && parentEl) {
        observer = new IntersectionObserver((entries) => {
          inView = Boolean(entries[0]?.isIntersecting)
          if (inView && !animationFrameId && !cancelled) {
            animationFrameId = requestAnimationFrame(render)
          }
        })
        observer.observe(parentEl)
      }

      animationFrameId = requestAnimationFrame(render)
    }

    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(startAnimation, { timeout: 1000 })
    } else {
      startTimer = setTimeout(startAnimation, 350)
    }

    return () => {
      cancelled = true
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId)
      }
      if (startTimer !== null) clearTimeout(startTimer)
      if (observer) observer.disconnect()
      if (handleResize) window.removeEventListener('resize', handleResize)
      if (handleMouseMove) parentEl?.removeEventListener('mousemove', handleMouseMove)
      if (handleMouseLeave) parentEl?.removeEventListener('mouseleave', handleMouseLeave)
      if (animationFrameId) cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        opacity: 0.45,
      }}
    />
  )
}
