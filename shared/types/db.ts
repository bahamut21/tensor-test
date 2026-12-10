import type { users } from '@nuxthub/db/schema'

// Select types (for reading data)
export type User = typeof users.$inferSelect

// Insert types (for creating data)
export type NewUser = typeof users.$inferInsert

// User without password for public API responses
export type PublicUser = Omit<User, 'password'>

// Only the fields needed for user creation form
export type UserForm = Pick<NewUser, 'name' | 'email' | 'password'>
