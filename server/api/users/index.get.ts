import { repository } from '~~/server/utils/db'
import { users } from '~~/server/db/schema'
import { getTableColumns } from 'drizzle-orm'

export default defineEventHandler(async (event): Promise<PublicUser[]> => {
  // remove password from the selected columns
  const { password, ...publicUser } = getTableColumns(users)

  const response = await repository.select({ ...publicUser }).from(users)
  return response
})
