import { createConsola } from 'consola'

export default defineEventHandler((event) => {
  const consola = createConsola({ level: 3 }).withTag('middleware-server-logs')
  consola.info('Requête :', getRequestURL(event).pathname)
})
