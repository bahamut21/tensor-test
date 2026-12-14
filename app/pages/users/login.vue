<script setup lang="ts">
definePageMeta({
  auth: {
    unauthenticatedOnly: true,
    navigateAuthenticatedTo: '/dashboard'
  }
})
</script>

<template>
  <div class="flex flex-row items-center min-h-screen">
    <users-login class="basis-1/1 md:basis-1/2" />
  </div>
</template>
