// file: ~/auth.d.ts
interface UserSubscription {
  id: number
  active: boolean
}

declare module '#auth' {
  interface SessionData {
    id: string | number
    firstName: string
    lastName: string
    role: 'admin' | 'manager' | 'user'
    subscriptions: UserSubscription[]
  }
}

// Turn this file into a module so TypeScript augments instead of replacing types.
export {}
