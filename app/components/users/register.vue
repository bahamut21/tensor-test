<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'
import type { RegisterUser } from '~~/shared/types/db'
import { registerUserSchema } from '~~/shared/types/db'

const toast = useToast()
const { signUp } = useAuth()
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
    await signUp(event.data, { callbackUrl: '/dashboard' })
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
    title="Inscription"
    description="Veuillez compléter ce formulaire"
    class="max-w-md mx-auto p-4"
  >
    <UForm
      :schema="registerUserSchema"
      :state="state"
      class="space-y-4"
      @submit="validateForm"
    >
      <UFormField
        name="name"
        label="Nom"
        size="xl"
      >
        <UInput
          v-model="state.name"
          placeholder="Entrez votre nom"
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
          placeholder="Entrez votre email"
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
          placeholder="Entrez l'URL de votre avatar"
          class="w-full"
        />
      </UFormField>
      <UFormField
        name="password"
        label="Mot de passe"
        size="xl"
      >
        <UInput
          v-model="state.password"
          type="password"
          placeholder="Entrez votre mot de passe"
          class="w-full"
        />
      </UFormField>
      <UFormField
        name="confirmPassword"
        label="Confirmez le mot de passe"
        size="xl"
      >
        <UInput
          v-model="state.confirmPassword"
          type="password"
          placeholder="Confirmez votre mot de passe"
          class="w-full"
        />
      </UFormField>
      <div class="flex justify-end">
        <UButton
          type="submit"
          :loading="loading"
        >
          S'inscrire
        </UButton>
      </div>
    </UForm>
  </UCard>
</template>
