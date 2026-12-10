import { sql } from 'drizzle-orm'
import type { MySqlRawQueryResult } from 'drizzle-orm/mysql2'
import z from 'zod'
import { users } from '~~/server/db/schema'
import type { UpdateUser } from '~~/shared/types/db'
import { updateUserSchema } from '~~/shared/types/db'

export default defineEventHandler(async (event): Promise<MySqlRawQueryResult> => {
  const query = getQuery(event)
  const querySchema = z.object({
    id: z.coerce.number().int().optional()
  })
  const parsedQuery = querySchema.safeParse(query)
  if (!parsedQuery.success) {
    throw new Error('User ID is required')
  }
  const validUpdate: UpdateUser = await readValidatedBody(event, updateUserSchema.parse)
  const userId = parsedQuery.data.id
  const result: MySqlRawQueryResult = await repository.update(users).set(validUpdate).where(sql`${users.id} = ${userId}`)
  return result
})
