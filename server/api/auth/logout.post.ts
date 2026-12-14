export default defineEventHandler(() => {
  console.log('User logged out')
  return { success: true }
})
