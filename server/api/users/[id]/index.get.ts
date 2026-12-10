import z from 'zod'
import { users } from '~~/server/db/schema'
import { getTableColumns, sql } from 'drizzle-orm'
import type { PublicUser } from '~~/shared/types/db'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const querySchema = z.object({
    id: z.coerce.number().int()
  })
  const parsedQuery = querySchema.safeParse(query)
  if (!parsedQuery.success) {
    throw new Error('User ID is required')
  }
  const { password, ...publicUser } = getTableColumns(users)
  const result: PublicUser[] = await repository.select({ ...publicUser }).from(users).where(sql`${users.id} = ${parsedQuery.data.id}`).limit(1)
  if (!result || result.length === 0) {
    throw new Error('User not found')
  }
  return result[0]
})
