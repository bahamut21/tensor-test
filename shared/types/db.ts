import { users } from '@nuxthub/db/schema'
import { createInsertSchema, createSelectSchema, createUpdateSchema } from 'drizzle-zod'
import { z } from 'zod'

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
  name: schema => schema.min(2, 'Le nom doit contenir au moins 2 caractères'),
  password: schema => schema.min(6, 'Le mot de passe doit contenir au moins 6 caractères')
    .check((ctx) => {
      if (!/[A-Z]/.test(ctx.value)) {
        ctx.issues.push({
          code: 'custom',
          message: 'Il manque une majuscule',
          input: ctx.value
        })
      }
      if (!/[a-z]/.test(ctx.value)) {
        ctx.issues.push({
          code: 'custom',
          message: 'Il manque une minuscule',
          input: ctx.value
        })
      }
      if (!/[^A-Za-z0-9]/.test(ctx.value)) {
        ctx.issues.push({
          code: 'custom',
          message: 'Il manque un caractère spécial',
          input: ctx.value
        })
      }
    })
})
export type NewUser = z.infer<typeof insertUserSchema>
export type UpdateUser = z.infer<typeof updateUserSchema>
export type User = typeof users.$inferSelect
export type PublicUser = Omit<User, 'password'>
export const registerUserSchema = insertUserSchema
  .extend({
    confirmPassword: z.string()
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    // Indique à Nuxt UI sur quel <UFormField> afficher l'erreur
    path: ['confirmPassword']
  })

export type RegisterUser = z.infer<typeof registerUserSchema>

export const loginUserSchema = z.object({
  email: z.string().email('Format d\'email invalide'),
  password: z.string().min(1, 'Mot de passe requis')
})

export type LoginUser = z.infer<typeof loginUserSchema>
