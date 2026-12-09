import { createConsola } from 'consola'

export function useClientLogger(tag = 'app'): ReturnType<typeof createConsola> {
  // Niveau de log (ex: 3 = info, 0 = silencieux en prod)
  const logger = createConsola({ level: 3 })

  return logger.withTag(tag)
}
