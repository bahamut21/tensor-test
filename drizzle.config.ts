import 'dotenv/config'
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  out: './server/drizzle',
  schema: './server/db/schema.ts',
  dialect: 'mysql',
  casing: 'snake_case',
  dbCredentials: {
    url: process.env.DATABASE_URL!
  }
})
