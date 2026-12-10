import { users } from '@nuxthub/db/schema'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import type { z } from 'zod'

// Select types (for reading data)
// export type User = typeof users.$inferSelect
// Insert types (for creating data)
// export type NewUser = typeof users.$inferInsert
// User without password for public API responses
// export type PublicUser = Omit<User, 'password'>
// Only the fields needed for user creation form
export type UserForm = Pick<NewUser, 'name' | 'email' | 'password'>

// drizzle-zod users methods for insert, select, and update schemas
export const selectUserSchema = createSelectSchema(users)
export const updateUserSchema = createUpdateSchema(users)
export const insertUserSchema = createInsertSchema(users, {
  email: schema => schema.email('Format d\'email invalide'),
  name: schema => schema.min(2, 'Le nom doit contenir au moins 2 caractères')
})
export type NewUser = z.infer<typeof insertUserSchema>
export type UpdateUser = z.infer<typeof updateUserSchema>
export type User = typeof users.$inferSelect
export type PublicUser = Omit<User, 'password'>
