// Student logins use a username instead of an email address. Firebase still needs an email,
// so each username is turned into a private address that is never shown and receives no mail.
export const STUDENT_DOMAIN = 'students.dengue-detectives.local'

// 3–20 small letters, digits and dots; no dot at the start or end, and no two dots together.
export const validUsername = (u) => /^[a-z0-9.]{3,20}$/.test(u) && !/^\.|\.$|\.\./.test(u)
export const cleanUsername = (u) => u.trim().toLowerCase().replace(/\s+/g, '')
export const usernameToEmail = (u) => `${u}@${STUDENT_DOMAIN}`

// Letters and digits only (names typed in Sinhala or Tamil script give an empty slug).
const slug = (s) => (s || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')

// "Nila" + "6A" -> "nila.6a". Used for teacher-created logins.
export function usernameBase(name, cls) {
  const c = slug(cls).slice(0, 5)
  // Leaves 2 characters for a number (nila.6a99), so a username is never longer than 20.
  const n = slug(name).slice(0, 18 - (c ? c.length + 1 : 0)) || 'student'
  return c ? `${n}.${c}` : n.length >= 3 ? n : `${n}.st`
}
// The 1st try is the base itself, then base2, base3, …
export const usernameTry = (base, n) => (n <= 1 ? base : `${base}${n}`)

// Six random digits, from the browser's secure random numbers.
export function randomPassword() {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return String(a[0] % 1000000).padStart(6, '0')
}
