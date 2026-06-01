export type UserRole = "admin" | "manager" | "staff"

export interface AuthUser {
  email: string
  role: UserRole
  name: string
  branch: string | null
}

const STATIC_USERS: (AuthUser & { password: string })[] = [
  { email: "admin@ranna.co.uk",   password: "admin123",   role: "admin",   name: "Alex Admin",   branch: null },
  { email: "manager@ranna.co.uk", password: "manager123", role: "manager", name: "Maya Manager", branch: "Dalston" },
  { email: "staff@ranna.co.uk",   password: "staff123",   role: "staff",   name: "Sam Staff",    branch: "Dalston" },
]

const STORAGE_KEY = "ranna_auth"
const COOKIE_NAME = "ranna_auth"

export function login(email: string, password: string): AuthUser | null {
  const user = STATIC_USERS.find(u => u.email === email && u.password === password)
  if (!user) return null
  const { password: _pw, ...authUser } = user
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser))
    document.cookie = `${COOKIE_NAME}=1; path=/; max-age=86400; SameSite=Lax`
  }
  return authUser
}

export function logout() {
  if (typeof window !== "undefined") {
    localStorage.removeItem(STORAGE_KEY)
    document.cookie = `${COOKIE_NAME}=; path=/; max-age=0`
  }
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return null
  try {
    return JSON.parse(stored) as AuthUser
  } catch {
    return null
  }
}
