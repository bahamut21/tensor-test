import { eq } from 'drizzle-orm'
import { users } from '~~/server/db/schema'
import { verifyToken } from '~~/server/utils/jwt'
import { repository } from '~~/server/utils/db'

export default defineEventHandler(async (event) => {
  const authHeader = getHeader(event, 'authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    throw createError({ statusCode: 401, statusMessage: 'Token manquant' })
  }

  const token = authHeader.slice(7)

  try {
    const payload = await verifyToken(token)

    const [user] = await repository
      .select({
        id: users.id,
        name: users.name,
        email: users.email
      })
      .from(users)
      .where(eq(users.id, payload.id))
      .limit(1)

    if (!user) {
      throw createError({ statusCode: 401, statusMessage: 'Utilisateur introuvable' })
    }

    // Correspond à dataResponsePointer: '/user'
    return { user }
  } catch {
    throw createError({ statusCode: 401, statusMessage: 'Session invalide ou expirée' })
  }
})
