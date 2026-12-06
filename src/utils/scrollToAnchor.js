/**
 * Jump cleanly to an in-page section anchor without triggering a blank scroll-reveal flash.
 * Sets URL hash, jumps instantaneously (bypassing CSS smooth scroll so intermediate sections never flash blank),
 * reveals target section, and optionally focuses the section heading.
 */
export function jumpToSection(sectionId, options = {}) {
  const { focusHeading = true, updateHash = true } = options
  const el = document.getElementById(sectionId)
  if (!el) return false

  if (updateHash) {
    const targetHash = `#${sectionId}`
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash)
    }
  }

  // Notify scroll animations to reveal immediately when jumping across the page
  window.dispatchEvent(new CustomEvent('svt_jump_anchor', { detail: { id: sectionId } }))

  // Compute exact top with sticky header clearance and jump instantaneously
  const headerOffset = 92
  const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset)
  window.scrollTo({ top: targetY, left: 0, behavior: 'instant' })

  if (focusHeading) {
    const heading =
      el.querySelector('[data-anchor-focus]') ||
      el.querySelector('h2, h1, input, textarea, select')
    if (heading) {
      if (!heading.hasAttribute('tabindex') && !/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(heading.tagName)) {
        heading.setAttribute('tabindex', '-1')
      }
      heading.focus({ preventScroll: true })
    }
  }

  return true
}
