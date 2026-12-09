<script setup lang="ts">
const size = ref<number | undefined>(undefined)
const { data: response, status, error, refresh, clear } = await useFetch<{ message: string, size?: number }>
('/api/crud', { params: { size }, method: 'GET' })
</script>

<template>
  <UCard
    title="Read CRUD Component"
    description="This component reads data from the CRUD API"
  >
    <UButton
      class="mx-2"
      @click="size ? size++ : size = 1"
    >
      size query ++
    </UButton>
    <UButton @click="size ? size-- : size = 0">
      size query --
    </UButton>
    <p>Response Data:</p>
    <p>Message: {{ response?.message }} {{ response?.size ? 'with query: ' + response.size : '' }}</p>
  </UCard>
</template>
