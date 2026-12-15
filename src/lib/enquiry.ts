export type Enquiry = {
  school: string
  name: string
  role: string
  email: string
  phone: string
  city: string
  students: string
  grades: string[]
  timeframe: string
  message: string
}

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>

export const EMPTY_ENQUIRY: Enquiry = {
  school: '',
  name: '',
  role: '',
  email: '',
  phone: '',
  city: '',
  students: '',
  grades: [],
  timeframe: '',
  message: '',
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^\+?[\d\s()-]{7,18}$/

export function validateEnquiry(d: Enquiry): EnquiryErrors {
  const e: EnquiryErrors = {}
  if (d.school.trim().length < 3) e.school = 'Please enter your school’s name.'
  if (d.name.trim().length < 2) e.name = 'Please enter your name.'
  if (!d.role) e.role = 'Please select your role.'
  if (!EMAIL.test(d.email.trim())) e.email = 'Please enter a valid email address.'
  if (!PHONE.test(d.phone.trim())) e.phone = 'Please enter a valid phone number.'
  if (d.city.trim().length < 2) e.city = 'Please enter your city.'
  if (d.grades.length === 0) e.grades = 'Select at least one grade band.'
  if (d.message.length > 1000) e.message = 'Please keep your message under 1000 characters.'
  return e
}

export const ENQUIRY_ENDPOINT = (import.meta.env.VITE_ENQUIRY_ENDPOINT as string | undefined)?.trim() || ''
export const CONTACT_EMAIL = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim() || ''

export class EnquiryError extends Error {
  kind: 'not-configured' | 'network' | 'server'
  constructor(kind: EnquiryError['kind'], message: string) {
    super(message)
    this.kind = kind
  }
}

/**
 * POSTs the enquiry as JSON to VITE_ENQUIRY_ENDPOINT.
 * Resolves only when the server responds with 2xx — never fakes success.
 */
export async function submitEnquiry(data: Enquiry, signal?: AbortSignal): Promise<void> {
  if (!ENQUIRY_ENDPOINT) {
    throw new EnquiryError(
      'not-configured',
      'Online enquiries aren’t connected yet, so your details were not sent.',
    )
  }
  let res: Response
  try {
    res = await fetch(ENQUIRY_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ ...data, submittedAt: new Date().toISOString(), source: 'website' }),
      signal,
    })
  } catch {
    throw new EnquiryError('network', 'We couldn’t reach our server. Please check your connection and try again.')
  }
  if (!res.ok) {
    throw new EnquiryError('server', `Your enquiry wasn’t received (error ${res.status}). Please try again shortly.`)
  }
}
