import z from 'zod'

export default defineEventHandler((event): { message: string, size?: number, errors?: any } => {
  const query = getQuery(event)
  const querySchema = z.object({
    size: z.coerce.number().int().optional()
  })
  const parsedQuery = querySchema.safeParse(query)
  if (!parsedQuery.success) {
    return { message: 'Invalid query', size: undefined, errors: parsedQuery.error }
  }
  return { message: 'get crud test success', size: parsedQuery.data.size }
})
