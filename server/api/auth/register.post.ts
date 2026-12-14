import { repository } from '~~/server/utils/db'
import { users } from '~~/server/db/schema'
import { eq } from 'drizzle-orm'
import type { RegisterUser } from '~~/shared/types/db'
import { registerUserSchema } from '~~/shared/types/db'
import type { MySqlRawQueryResult } from 'drizzle-orm/mysql2'
import { hashPassword } from '~~/server/utils/password'

export default defineEventHandler(async (event): Promise<{ token: string }> => {
  const validUser: RegisterUser = await readValidatedBody(event, registerUserSchema.parse)
  if (validUser.password !== validUser.confirmPassword) {
    throw new Error('Passwords do not match')
  }
  const result: MySqlRawQueryResult = await repository.insert(users).values({
    ...validUser,
    password: hashPassword(validUser.password)
  })
  const [user] = await repository
    .select()
    .from(users)
    .where(eq(users.email, validUser.email))
    .limit(1)
  if (!user) {
    throw new Error('User not found after registration')
  }
  const token = await signToken({ id: user.id, email: user.email })

  return { token }
})
