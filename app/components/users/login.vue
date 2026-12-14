<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'

const { signIn } = useAuth()
const toast = useToast()
const loading = ref(false)
const logger = useClientLogger()
const state = reactive<LoginUser>({
  email: '',
  password: ''
})

const onLogin = async (event: FormSubmitEvent<LoginUser>): Promise<void> => {
  loading.value = true
  try {
    await signIn(event.data, { callbackUrl: '/dashboard' })
  } catch (error) {
    logger.error(error)
    toast.add({
      title: 'Connexion refusée',
      description: 'Email ou mot de passe incorrect.',
      color: 'error'
    })
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UCard
    class="max-w-md mx-auto p-4"
    title="Connexion"
  >
    <UForm
      :schema="loginUserSchema"
      :state="state"
      class="space-y-4"
      @submit="onLogin"
    >
      <UFormField
        label="Email"
        name="email"
        size="xl"
      >
        <UInput
          v-model="state.email"
          type="email"
          class="w-full"
        />
      </UFormField>

      <UFormField
        label="Mot de passe"
        name="password"
        size="xl"
      >
        <UInput
          v-model="state.password"
          type="password"
          class="w-full"
        />
      </UFormField>
      <div class="flex justify-end">
        <UButton
          type="submit"
          :loading="loading"
        >
          Se connecter
        </UButton>
      </div>
    </UForm>
  </UCard>
</template>
