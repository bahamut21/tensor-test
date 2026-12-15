import util from 'util'
import { createConsola } from 'consola'

const logger = createConsola({
  level: process.env.NODE_ENV === 'production' ? 3 : 4 // 3 = info, 4 = debug
})
Object.assign(util, {
  isNullOrUndefined: val => val === null || val === undefined
})
logger.withTag('Tensor GPU').info('Tensor GPU utility loaded')
