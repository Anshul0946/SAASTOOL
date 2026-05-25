export function normalizeDomain(domain: string): string {
  if (!domain) return ''
  let cleaned = domain.trim().toLowerCase()

  // Remove protocol
  cleaned = cleaned.replace(/^(https?:\/\/)?(www\.)?/, '')

  // Remove path and query string (trailing slashes etc.)
  cleaned = cleaned.split('/')[0]
  cleaned = cleaned.split('?')[0]

  return cleaned
}

export function isValidDomain(host: string): boolean {
  if (!host) return false

  // Basic host regex: must contain at least one dot, valid chars, and a TLD
  const regex = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/i
  return regex.test(host)
}
