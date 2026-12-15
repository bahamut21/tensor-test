<script setup lang="ts">
import type { TreeItem, TreeItemSelectEvent } from '@nuxt/ui'

const route = useRoute()

const items = computed<TreeItem[]> (() => [{
  label: 'TensorFlow client',
  icon: 'i-lucide-book-open',
  children: [
    {
      label: 'Q&A',
      to: '/test/tensorflow/client/qna',
      icon: 'i-lucide-message-square',
      active: route.path.startsWith('/test/tensorflow/client/qna')
    },
    {
      label: 'coco',
      to: '/test/tensorflow/client/coco',
      icon: 'i-lucide-image',
      active: route.path.startsWith('/test/tensorflow/client/coco')
    }
  ]
}, {
  label: 'TensorFlow server',
  icon: 'i-lucide-box',
  children: []
}, {
  label: 'Figma',
  icon: 'i-simple-icons-figma',
  to: 'https://go.nuxt.com/figma-ui',
  target: '_blank'
}, {
  label: 'Releases',
  icon: 'i-lucide-rocket',
  to: 'https://github.com/nuxt/ui/releases',
  target: '_blank'
}])

const goTo = (e: TreeItemSelectEvent<TreeItem>) => {
  if (e.detail?.value?.to) {
    navigateTo(e.detail.value.to)
  }
}
</script>

<template>
  <UHeader
    mode="slideover"
    :ui="{
      toggle: 'lg:inline-flex',
      content: 'lg:block',
      overlay: 'lg:block'
    }"
  >
    <template #left>
      <NuxtLink
        to="/dashboard"
        class="focus-visible:outline-3 outline-primary/25 rounded-md p-1 -ms-1"
      >
        <AppLogo class="w-auto h-6 shrink-0" />
      </NuxtLink>

      <TemplateMenu />
    </template>

    <template #title>
      <Logo class="h-6 w-auto" />
    </template>

    <!-- <UTree :items="items" /> -->

    <template #right>
      <UColorModeButton />

      <UTooltip
        text="Open on GitHub"
        :kbds="['meta', 'G']"
      >
        <UButton
          color="neutral"
          variant="ghost"
          to="https://github.com/nuxt/ui"
          target="_blank"
          icon="i-simple-icons-github"
          aria-label="GitHub"
        />
        <UsersLogout />
      </UTooltip>
    </template>

    <template #body>
      <UTree
        :items="items"
        orientation="vertical"
        class="-mx-2.5"
        @select="goTo"
      />
    </template>
  </UHeader>
</template>
