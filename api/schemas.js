import { z } from 'zod'

export const contactPayloadSchema = z.object({
  name: z.string({ error: 'Name must be a valid text string.' }).max(100, 'Name must not exceed 100 characters.').optional(),
  fullName: z.string({ error: 'Full name must be a valid text string.' }).max(100, 'Full name must not exceed 100 characters.').optional(),
  email: z.unknown(),
  phone: z.string({ error: 'Phone must be a valid text string.' }).max(30, 'Phone number must not exceed 30 characters.').optional().nullable(),
  company: z.string({ error: 'Company must be a valid text string.' }).max(100, 'Company name must not exceed 100 characters.').optional().nullable(),
  budget: z.string({ error: 'Budget selection must be a valid text string.' }).max(50, 'Budget selection must not exceed 50 characters.').optional().nullable(),
  service: z.string({ error: 'Service must be a valid text string.' }).max(80).optional().nullable(),
  message: z.string({ error: 'Message must be a valid text string.' }).max(5000, 'Message must not exceed 5000 characters.').optional(),
  whySriVoraTech: z.string({ error: 'Message must be a valid text string.' }).max(5000, 'Message must not exceed 5000 characters.').optional(),
  botCheck: z.unknown().optional(),
  _gotcha: z.unknown().optional(),
  website_url: z.unknown().optional(),
  isTest: z.boolean().optional()
})

export const careersPayloadSchema = z.object({
  type: z.string().max(40).optional(),
  fullName: z.string({ error: 'Full name is required.' }).trim().min(2, 'Full name is required (min 2 characters).').max(120),
  email: z.string({ error: 'Email is required.' }).trim().email('Please enter a valid email address.').max(254),
  phone: z.string({ error: 'Phone number is required.' }).trim().min(7, 'Please enter a valid phone number.').max(32),
  category: z.string().max(100).optional(),
  role: z.string({ error: 'Please select a role.' }).trim().min(2, 'Please select a role.').max(100),
  skills: z.string({ error: 'Please list at least one skill.' }).trim().min(2, 'Please list at least one skill.').max(400),
  portfolio: z.string().trim().max(500).optional().or(z.literal('')),
  resume: z.string().trim().max(500).optional().or(z.literal('')),
  resumeLink: z.string().trim().max(500).optional().or(z.literal('')),
  whySriVoraTech: z.string({ error: 'Please tell us why you want to join.' }).trim().min(5, 'Please share why you would like to join SriVoraTech (min 5 chars).').max(2000),
  college: z.string().max(160).optional(),
  degree: z.string().max(120).optional(),
  graduationYear: z.string().max(20).optional(),
  company: z.string().max(160).optional(),
  designation: z.string().max(120).optional(),
  yearsOfExperience: z.string().max(40).optional(),
  noticePeriod: z.string().max(40).optional()
})

export const reviewSubmitSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100),
  email: z.string().trim().email('Valid email address is required.').max(254),
  star: z.coerce.number().int().min(1, 'Star rating must be between 1 and 5.').max(5, 'Star rating must be between 1 and 5.'),
  comment: z.string().trim().min(10, 'Review comment must be at least 10 characters.').max(2000),
  company: z.string().max(120).optional().default(''),
  profileImage: z.string().max(450 * 1024).optional().default('')
})

export const reviewEditSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  comment: z.string().trim().min(5).max(2000).optional(),
  company: z.string().max(120).optional(),
  adminReply: z.string().max(1000).optional(),
  star: z.coerce.number().int().min(1).max(5).optional()
})

export const adminLoginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required.').max(100),
  password: z.string().min(1, 'Password is required.').max(200)
})

export const portalLoginSchema = z.object({
  email: z.string().trim().email('Valid client email is required.').max(254),
  password: z.string().min(1, 'Access password is required.').max(200)
})

export const portalFeedbackSchema = z.object({
  projectId: z.string().trim().min(2, 'Valid projectId is required.').max(100),
  note: z.string().trim().min(3, 'Feedback note must be at least 3 characters.').max(1000)
})

export const newsletterSchema = z.object({
  email: z.string({ error: 'Email address is required.' }).trim().email('Please enter a valid email address.').max(254)
})
