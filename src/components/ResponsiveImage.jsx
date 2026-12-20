import React from 'react'

/**
 * Renders responsive WebP <picture> with PNG fallback, explicit dimensions (CLS prevention), and lazy loading.
 */
export default function ResponsiveImage({
  src,
  alt,
  className = '',
  style = undefined,
  sizes = '(max-width: 768px) 100vw, 640px',
  width = undefined,
  height = undefined,
  loading = 'lazy',
  decoding = 'async',
  onClick = undefined
}) {
  if (!src) return null

  const isPublicPng = typeof src === 'string' && src.startsWith('/') && src.toLowerCase().endsWith('.png')
  if (!isPublicPng) {
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        style={style}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
        onClick={onClick}
      />
    )
  }

  const base = src.slice(0, -4)
  return (
    <picture onClick={onClick} style={{ display: 'contents' }}>
      <source
        type="image/webp"
        srcSet={`${base}-640w.webp 640w, ${base}.webp 1400w`}
        sizes={sizes}
      />
      <img
        src={src}
        alt={alt}
        className={className}
        style={style}
        width={width}
        height={height}
        loading={loading}
        decoding={decoding}
      />
    </picture>
  )
}
