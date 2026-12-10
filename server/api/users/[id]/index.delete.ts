import z from 'zod'
import { sql } from 'drizzle-orm'
import { users } from '~~/server/db/schema'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const querySchema = z.object({
    id: z.coerce.number().int().optional()
  })
  const parsedQuery = querySchema.safeParse(query)
  if (!parsedQuery.success) {
    throw new Error('User ID is required')
  }
  const userId = parsedQuery.data.id
  const user = await repository.select().from(users).where(sql`${users.id} = ${userId}`).limit(1)
  if (!user || user.length === 0) {
    throw new Error('Cannot remove user: User id not found')
  }
  const result = await repository.delete(users).where(sql`${users.id} = ${userId}`)
  return result
})
