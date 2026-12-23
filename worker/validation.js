/**
 * Strict server-side validation, normalization, sanitization, and CSV safety helpers.
 * Shared across waitlist submission and admin endpoints.
 */

export const PROFESSIONAL_ROLES = Object.freeze([
  'Aspiring Founder',
  'Existing Founder',
  'Developer / Engineer',
  'Business / Strategy',
  'Product / Design',
  'Marketing / Growth',
  'Other'
]);

export const JOIN_REASONS = Object.freeze([
  'Looking for a co-founder',
  'Looking for someone to join my startup',
  'Have an idea and want to build a team',
  'Want to meet other founders',
  'Want to participate in startup discussions'
]);

export const WAITLIST_STATUSES = Object.freeze([
  'New',
  'Contacted',
  'Invited',
  'Converted',
  'Archived'
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function cleanText(value, maxLen = 500) {
  if (typeof value !== 'string') return '';
  // Strip control characters except newline/tab where allowed, collapse surrounding whitespace.
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function cleanSingleLine(value, maxLen = 200) {
  return cleanText(value, maxLen).replace(/\s+/g, ' ');
}

export function normalizeEmail(value) {
  return cleanSingleLine(value, 254).toLowerCase();
}

export function isValidEmail(email) {
  return Boolean(email) && email.length <= 254 && EMAIL_RE.test(email);
}

export function normalizeOptionalUrl(value, { allowLinkedInOnly = false } = {}) {
  const raw = cleanSingleLine(value, 500);
  if (!raw) return { ok: true, value: null };
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    return { ok: false, error: 'Enter a valid URL starting with https://' };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, error: 'URL must start with https:// or http://' };
  }
  if (allowLinkedInOnly) {
    const host = parsed.hostname.toLowerCase();
    if (host !== 'linkedin.com' && !host.endsWith('.linkedin.com')) {
      return { ok: false, error: 'Enter a valid LinkedIn profile URL (linkedin.com/...).' };
    }
  }
  return { ok: true, value: parsed.toString() };
}

export function normalizeSkills(input) {
  let list = [];
  if (Array.isArray(input)) {
    list = input.map((item) => cleanSingleLine(String(item ?? ''), 60));
  } else if (typeof input === 'string') {
    list = input.split(',').map((item) => cleanSingleLine(item, 60));
  }
  const unique = [];
  const seen = new Set();
  for (const skill of list) {
    if (!skill) continue;
    const key = skill.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(skill);
    if (unique.length >= 15) break;
  }
  return unique;
}

export function validateWaitlistPayload(payload) {
  const errors = {};
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, errors: { _form: 'Invalid submission payload.' } };
  }

  const fullName = cleanSingleLine(payload.full_name ?? payload.fullName ?? '', 120);
  if (fullName.length < 2) {
    errors.full_name = 'Enter your full name (at least 2 characters).';
  }

  const email = normalizeEmail(payload.email ?? '');
  if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.';
  }

  const role = cleanSingleLine(payload.role ?? '', 80);
  if (!PROFESSIONAL_ROLES.includes(role)) {
    errors.role = 'Choose your primary professional role.';
  }

  const skillsList = normalizeSkills(payload.skills);
  if (skillsList.length === 0) {
    errors.skills = 'Add at least one skill or area of expertise.';
  }

  const reason = cleanSingleLine(payload.reason_for_joining ?? payload.reasonForJoining ?? '', 120);
  if (!JOIN_REASONS.includes(reason)) {
    errors.reason_for_joining = 'Select your primary reason for joining Catalyst.';
  }

  const linkedin = normalizeOptionalUrl(payload.linkedin_url ?? payload.linkedinUrl ?? '', { allowLinkedInOnly: true });
  if (!linkedin.ok) errors.linkedin_url = linkedin.error;

  const portfolio = normalizeOptionalUrl(payload.portfolio_url ?? payload.portfolioUrl ?? '');
  if (!portfolio.ok) errors.portfolio_url = portfolio.error;

  const startupDescription = cleanText(payload.startup_description ?? payload.startupDescription ?? '', 1000) || null;
  const city = cleanSingleLine(payload.city ?? '', 100) || null;
  const additionalInformation = cleanText(payload.additional_information ?? payload.additionalInformation ?? '', 1000) || null;

  const consentRaw = payload.consent_given ?? payload.consentGiven;
  const consentGiven = consentRaw === true || consentRaw === 1 || consentRaw === '1' || consentRaw === 'true' || consentRaw === 'on';
  if (!consentGiven) {
    errors.consent_given = 'Please accept the Privacy Policy to join the waitlist.';
  }

  const source = cleanSingleLine(payload.source ?? 'website', 60) || 'website';
  const turnstileToken = cleanText(
    payload.turnstile_token ?? payload.turnstileToken ?? payload['cf-turnstile-response'] ?? '',
    4096
  );

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    turnstileToken,
    data: {
      full_name: fullName,
      email,
      role,
      skills: skillsList.join(', '),
      reason_for_joining: reason,
      linkedin_url: linkedin.value,
      portfolio_url: portfolio.value,
      startup_description: startupDescription,
      city,
      additional_information: additionalInformation,
      consent_given: 1,
      source
    }
  };
}

/**
 * Escapes a single CSV field and neutralizes spreadsheet formula injection (=, +, -, @, \t, \r).
 */
export function csvEscape(value) {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function isValidStatus(status) {
  return WAITLIST_STATUSES.includes(status);
}

export function isValidUuid(id) {
  return typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}
