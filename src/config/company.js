/**
 * SriVoraTech Centralized Company Configuration
 * Single source of truth for company contact details, branding, NAP, and legal identifiers.
 */

const readPublicEnv = (key) => {
  const metaVal = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env[key] : ''
  const procVal = typeof process !== 'undefined' && process.env ? process.env[key] : ''
  return String(metaVal || procVal || '').trim()
}

const directoryProfiles = [
  { label: 'Google Business Profile', url: readPublicEnv('VITE_GOOGLE_BUSINESS_URL') },
  { label: 'JustDial', url: readPublicEnv('VITE_JUSTDIAL_URL') },
  { label: 'Sulekha', url: readPublicEnv('VITE_SULEKHA_URL') },
  { label: 'IndiaMART', url: readPublicEnv('VITE_INDIAMART_URL') }
].filter((item) => /^https:\/\//i.test(item.url))

export const COMPANY_CONFIG = {
  name: 'SriVoraTech',
  legalName: 'SriVoraTech Technologies',
  tagline: 'Custom Software, Applied AI & Cloud Engineering',
  domain: 'https://www.srivoratech.in',
  canonicalUrl: 'https://www.srivoratech.in',

  // Official Communication Channels
  email: {
    support: 'contact@srivoratech.in',
    founder: 'srikanth@srivoratech.in',
    alternateFounder: 'contact@srivoratech.in',
  },

  phone: {
    display: '+91 91820 30946',
    international: '+919182030946',
    whatsapp: '919182030946',
    whatsappLink: 'https://wa.me/919182030946?text=Hi%20SriVoraTech%2C%20I%20would%20like%20to%20discuss%20a%20project',
  },

  location: {
    streetAddress: 'HITEC City',
    city: 'Hyderabad',
    state: 'Telangana',
    postalCode: '500081',
    country: 'India',
    countryCode: 'IN',
    addressDisplay: 'HITEC City, Hyderabad, Telangana 500081, India',
    openingHoursDisplay: 'Mon–Sat, 9:00 AM – 8:00 PM IST',
    openingHoursSchema: {
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '09:00',
      closes: '20:00',
    },
    geo: {
      latitude: '17.4486',
      longitude: '78.3808',
    },
  },

  // Regions with remote delivery capability; Hyderabad is primary operational base
  serviceAreas: ['India', 'United States', 'United Kingdom', 'Canada', 'Australia', 'United Arab Emirates'],

  leadership: [
    {
      id: 'badisa-srikanth',
      name: 'Badisa Srikanth',
      title: 'Founder & Chief Executive Officer (CEO)',
      email: 'srikanth@srivoratech.in',
      linkedin: 'https://www.linkedin.com/in/srikanth-badisa-7090b4317',
      github: 'https://github.com/Rajupeace',
      bio: 'Founder & CEO of SriVoraTech specializing in full-stack software architecture, cloud platforms, and applied AI engineering.',
    },
    {
      id: 'badisa-vamsi-krishna',
      name: 'Badisa Vamsi Krishna',
      title: 'Co-Founder & Chief Operating Officer (COO)',
      email: 'vamsi@srivoratech.in',
      linkedin: 'https://www.linkedin.com/in/vamsi-krishna-badisa-460621371',
      bio: 'Operations and delivery lead managing sprint execution, QA governance, and client communication.',
    },
    {
      id: 'garapati-sai-manindra',
      name: 'Garapati Sai Manindra',
      title: 'Chief Technology Officer (CTO)',
      email: 'sai@srivoratech.in',
      linkedin: 'https://www.linkedin.com/in/sai-manindra-garapati-430b20317',
      bio: 'Technology lead driving distributed backends, DevOps automation, Kubernetes, and AI workflows.',
    },
  ],

  social: {
    linkedin: 'https://www.linkedin.com/company/srivoratech',
    github: 'https://github.com/Rajupeace/SriVoraTech',
    twitter: 'https://x.com/srivorateclrqn',
    instagram: 'https://www.instagram.com/srivora_tech',
    facebook: 'https://www.facebook.com/p/SriVoratech-SriVoratech-61591870486562/',
  },

  directories: {
    googleBusiness: readPublicEnv('VITE_GOOGLE_BUSINESS_URL'),
    justdial: readPublicEnv('VITE_JUSTDIAL_URL'),
    sulekha: readPublicEnv('VITE_SULEKHA_URL'),
    indiamart: readPublicEnv('VITE_INDIAMART_URL'),
    activeList: directoryProfiles
  },

  yearEstablished: 2024,
  copyrightYear: new Date().getFullYear(),
}

export const COMPANY = {
  ...COMPANY_CONFIG,
  website: COMPANY_CONFIG.canonicalUrl,
  contactEmail: COMPANY_CONFIG.email.support,
  phone: COMPANY_CONFIG.phone.display,
  phoneRaw: COMPANY_CONFIG.phone.whatsapp,
  socials: COMPANY_CONFIG.social,
}

export default COMPANY_CONFIG
