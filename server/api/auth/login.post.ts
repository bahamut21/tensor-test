import { eq } from 'drizzle-orm'
import { verifyPassword } from '~~/server/utils/password'
import { signToken } from '~~/server/utils/jwt'
import { users } from '~~/server/db/schema'
import { repository } from '~~/server/utils/db'

export default defineEventHandler(async (event) => {
  const { email, password } = await readValidatedBody(event, loginUserSchema.parse)

  const [user] = await repository
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1)

  if (!user || !verifyPassword(user.password, password)) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Email ou mot de passe incorrect'
    })
  }

  const token = await signToken({ id: user.id, email: user.email })

  return { token }
})
