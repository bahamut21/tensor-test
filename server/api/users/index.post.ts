import { repository } from '~~/server/utils/db'
import { users } from '~~/server/db/schema'
import type { RegisterUser } from '~~/shared/types/db'
import { registerUserSchema } from '~~/shared/types/db'
import type { MySqlRawQueryResult } from 'drizzle-orm/mysql2'

export default defineEventHandler(async (event): Promise<MySqlRawQueryResult> => {
  const validUser: RegisterUser = await readValidatedBody(event, registerUserSchema.parse)
  // Supprime la propriété confirmPassword avant d'insérer l'utilisateur dans la base de données
  if (validUser.password !== validUser.confirmPassword) {
    throw new Error('Passwords do not match')
  }
  // TODO: hash the password before inserting into the database
  const result: MySqlRawQueryResult = await repository.insert(users).values(validUser)
  return result
})
