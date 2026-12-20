import React, { useEffect } from 'react'
import { applyRouteSEO, generateBreadcrumbSchema } from '../lib/seo'
import StructuredData from './StructuredData'

/**
 * SEO component managing dynamic document.title, meta description, canonical, robots, and JSON-LD.
 */
export default function SEO({
  pathname = '/',
  title = null,
  description = null,
  ogType = null,
  noindex = false,
  breadcrumbs = [],
  schema = null
}) {
  useEffect(() => {
    document.querySelectorAll('script[data-prerendered-schema="true"]').forEach((el) => el.remove())
    applyRouteSEO(pathname, { title, description, noindex, ogType })
  }, [pathname, title, description, noindex, ogType])

  const breadcrumbSchemaData = breadcrumbs && breadcrumbs.length > 0 ? generateBreadcrumbSchema(breadcrumbs) : null

  return (
    <>
      {breadcrumbSchemaData && <StructuredData data={breadcrumbSchemaData} />}
      {schema && <StructuredData data={schema} />}
    </>
  )
}
