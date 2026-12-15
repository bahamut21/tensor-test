<script setup lang="ts">
const { signOut, status } = useAuth()
const logger = useClientLogger()
const isUnauthenticated = computed(() => status.value === 'unauthenticated')
const handleLogout = async () => {
  try {
    await signOut({ callbackUrl: '/users/login', external: true })
  } catch (error) {
    logger.error('Logout failed', error)
  }
}
</script>

<template>
  <div>
    <UButton
      :disabled="isUnauthenticated"
      type="button"
      icon="fe:logout"
      aria-label="deconnexion"
      @click="handleLogout"
    />
  </div>
</template>
