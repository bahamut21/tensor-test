// server/plugins/startup.ts
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('request', () => {
    // hook exécuté à chaque requête
  })
})
