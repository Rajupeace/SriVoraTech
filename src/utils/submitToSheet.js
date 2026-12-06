/**
 * Unified Form Submission Utility
 * Routes all Contact and Careers form submissions directly through verified
 * SriVoraTech backend API endpoints (/api/contact and /api/apply/*).
 * No external webhooks or server URLs are exposed in client bundles.
 */

const backendEndpoints = {
  fresher: '/api/apply/fresher',
  experience: '/api/apply/experienced',
  experienced: '/api/apply/experienced',
  contact: '/api/contact'
}

/**
 * Submit form data with verified server response handling.
 * @param {'fresher' | 'experience' | 'experienced' | 'contact'} formType
 * @param {Object} data
 * @returns {Promise<{ success: boolean, enquiryId?: string, applicationId?: string, message?: string, error?: string }>}
 */
export async function submitToSheet(formType, data) {
  if (formType === 'contact') {
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(data)
      })

      const result = await response.json().catch(() => null)

      if (!response.ok || !result?.success) {
        return {
          success: false,
          error: result?.message || result?.error || `Server error (${response.status}) processing enquiry.`
        }
      }

      return {
        success: true,
        enquiryId: result.enquiryId,
        message: result.message
      }
    } catch {
      return {
        success: false,
        error: 'Network error submitting enquiry. Please email contact@srivoratech.in directly.'
      }
    }
  }

  const endpoint = backendEndpoints[formType]
  if (!endpoint) {
    return {
      success: false,
      error: 'Unsupported form type.'
    }
  }

  try {
    const hasFile = Object.values(data || {}).some(v => typeof File !== 'undefined' && v instanceof File)
    let response

    if (hasFile) {
      const formData = new FormData()
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value)
        }
      })
      response = await fetch(endpoint, {
        method: 'POST',
        body: formData
      })
    } else {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(data)
      })
    }

    const body = await response.json().catch(() => null)
    if (!response.ok || !body?.success) {
      return {
        success: false,
        error: body?.message || body?.error || `Unable to submit application (${response.status}).`
      }
    }

    return {
      success: true,
      applicationId: body.applicationId,
      message: body.message
    }
  } catch {
    return {
      success: false,
      error: 'Network error submitting application. Please email contact@srivoratech.in directly.'
    }
  }
}
