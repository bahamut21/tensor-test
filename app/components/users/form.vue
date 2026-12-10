<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'
import type { RegisterUser } from '~~/shared/types/db'
import { registerUserSchema } from '~~/shared/types/db'

const toast = useToast()

const state = reactive<RegisterUser>({
  name: '',
  email: '',
  password: '',
  avatar: '',
  confirmPassword: ''
})
const loading = ref(false)

const validateForm = async (event: FormSubmitEvent<RegisterUser>): Promise<void> => {
  loading.value = true
  try {
    // Envoie les données validées à ta route Nitro
    await $fetch('/api/users', {
      method: 'POST',
      body: event.data
    })

    toast.add({ title: 'Utilisateur créé avec succès !', color: 'success' })
    const newState = Object.entries(state).reduce((acc, [key]) => (acc[key] = '', acc), {} as RegisterUser)
    Object.assign(state, newState)
  } catch (err: any) {
    toast.add({ title: 'Erreur lors de la création', description: err.message, color: 'error' })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UCard
    title="User Form"
    description="Complete this form please"
  >
    <UForm
      :schema="registerUserSchema"
      :state="state"
      class="space-y-4"
      @submit="validateForm"
    >
      <UFormField
        name="name"
        label="Name"
        size="xl"
      >
        <UInput
          v-model="state.name"
          placeholder="Enter your name"
          class="w-full"
        />
      </UFormField>
      <UFormField
        name="email"
        label="Email"
        size="xl"
      >
        <UInput
          v-model="state.email"
          placeholder="Enter your email"
          class="w-full"
        />
      </UFormField>
      <UFormField
        name="avatar"
        label="Avatar"
        size="xl"
      >
        <UInput
          v-model="state.avatar"
          placeholder="Enter your avatar URL"
          class="w-full"
        />
      </UFormField>
      <UFormField
        name="password"
        label="Password"
        size="xl"
      >
        <UInput
          v-model="state.password"
          placeholder="Enter your password"
          class="w-full"
        />
      </UFormField>
      <UFormField
        name="confirmPassword"
        label="Confirm Password"
        size="xl"
      >
        <UInput
          v-model="state.confirmPassword"
          placeholder="Confirm your password"
          class="w-full"
        />
      </UFormField>
      <UButton
        type="submit"
        :loading="loading"
      >
        Submit
      </UButton>
    </UForm>
  </UCard>
</template>
