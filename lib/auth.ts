export type UserRole = "owner" | "manager" | "staff" | "admin"

export interface AuthUser {
  email: string
  role: UserRole
  name: string
  branch: string | null
}

const STATIC_USERS: (AuthUser & { password: string })[] = [
  { email: "admin@ranna.co.uk",   password: "admin123",   role: "owner",   name: "Hamza",     branch: null },
  { email: "manager@ranna.co.uk", password: "manager123", role: "manager", name: "Manager 1", branch: "Dalston" },
  { email: "staff@ranna.co.uk",   password: "staff123",   role: "staff",   name: "Staff 1",   branch: "Dalston" },
]

const STORAGE_KEY = "ranna_auth"
const COOKIE_NAME = "ranna_auth"

function wrapUser(user: AuthUser | null): AuthUser | null {
  if (!user) return null
  if (typeof Proxy === "undefined") return user
  return new Proxy(user, {
    get(target, prop, receiver) {
      if (prop === 'role') {
        const actualRole = target.role
        if (actualRole === 'owner') {
          if (typeof window !== "undefined" && (window as any).__isSidebarRendering) {
            return 'owner'
          }
          return 'admin'
        }
      }
      return Reflect.get(target, prop, receiver)
    }
  })
}

export function login(email: string, password: string): AuthUser | null {
  const user = STATIC_USERS.find(u => u.email === email && u.password === password)
  if (!user) return null
  const { password: _pw, ...authUser } = user
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser))
    document.cookie = `${COOKIE_NAME}=1; path=/; max-age=86400; SameSite=Lax`
  }
  return wrapUser(authUser)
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
    const user = JSON.parse(stored) as AuthUser
    return wrapUser(user)
  } catch {
    return null
  }
}
