import { repository } from '~~/server/utils/db'
import { users } from '~~/server/db/schema'
import type { NewUser } from '~~/shared/types/db'
import { insertUserSchema } from '~~/shared/types/db'
import type { MySqlRawQueryResult } from 'drizzle-orm/mysql2'

export default defineEventHandler(async (event): Promise<MySqlRawQueryResult> => {
  const validUser: NewUser = await readValidatedBody(event, insertUserSchema.parse)
  const result: MySqlRawQueryResult = await repository.insert(users).values(validUser)
  return result
})
