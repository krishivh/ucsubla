// Who can do what, based on the email domain:
//   UCLA (@ucla.edu, @g.ucla.edu)  browse, message, post listings
//   Any other .edu                 browse, message
//   Everyone else                  browse only (cannot sign in)
// The database enforces the same rules in supabase/migrations/20261202_edu_access.sql.

const UCLA_DOMAINS = ['ucla.edu', 'g.ucla.edu'];

function emailDomain(email: string | null | undefined): string {
  const parts = (email ?? '').toLowerCase().trim().split('@');
  return parts.length === 2 && parts[0] ? parts[1] : '';
}

export function isUclaEmail(email: string | null | undefined): boolean {
  return UCLA_DOMAINS.includes(emailDomain(email));
}

export function isEduEmail(email: string | null | undefined): boolean {
  return emailDomain(email).endsWith('.edu');
}

/** Short school name shown next to a person, e.g. "UCLA" or "smc.edu". */
export function schoolLabel(email: string | null | undefined): string | null {
  if (isUclaEmail(email)) return 'UCLA';
  return isEduEmail(email) ? emailDomain(email) : null;
}

/** The address we actually send the sign-in code to. */
export function normalizeEmail(email: string): string {
  // Existing UCLA accounts are stored as @ucla.edu, so keep mapping to it.
  return email.toLowerCase().trim().replace(/@g\.ucla\.edu$/, '@ucla.edu');
}
