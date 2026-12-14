<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const ic = usePreviewIcon()

const nav: NavigationMenuItem[] = [
  { label: 'Home', icon: ic('house'), active: true },
  { label: 'Inbox', icon: ic('inbox'), badge: '4' },
  { label: 'Customers', icon: ic('users') },
  { label: 'Reports', icon: ic('chart-column') },
  { label: 'Settings', icon: ic('settings') }
]
</script>

<template>
  <div class="flex h-full flex-col gap-4 p-4">
    <div class="flex items-center gap-2 font-semibold text-highlighted">
      <UIcon :name="ic('hexagon')" class="size-6 text-primary" />
      Acme Inc.
    </div>
    <UInput :icon="ic('search')" placeholder="Search…" size="sm">
      <template #trailing>
        <UKbd value="K" />
      </template>
    </UInput>
    <UNavigationMenu :items="nav" orientation="vertical" />
    <div class="mt-auto">
      <UUser name="Jane Cooper" description="Admin" :avatar="{ src: 'https://i.pravatar.cc/80?img=32' }" />
    </div>
  </div>
</template>
