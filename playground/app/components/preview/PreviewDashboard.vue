<script setup lang="ts">
const ic = usePreviewIcon()
const menuOpen = ref(false)

const stats = [
  { label: 'Revenue', value: '$48,210', delta: '+12.4%', up: true, icon: ic('circle-dollar-sign') },
  { label: 'Orders', value: '1,284', delta: '+4.1%', up: true, icon: ic('shopping-cart') },
  { label: 'Customers', value: '9,412', delta: '-1.2%', up: false, icon: ic('users') },
  { label: 'Refunds', value: '38', delta: '+0.3%', up: false, icon: ic('undo-2') }
]

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']
const series = [
  [30, 45, 38, 60, 52, 70, 64, 80],
  [20, 28, 35, 30, 42, 38, 50, 55],
  [12, 18, 15, 22, 28, 25, 30, 36]
]
const split = [
  { label: 'Direct', value: 38 }, { label: 'Search', value: 24 }, { label: 'Social', value: 16 },
  { label: 'Email', value: 11 }, { label: 'Referral', value: 7 }, { label: 'Other', value: 4 }
]

const activity = [
  { user: 'Lindsay Walton', action: 'paid invoice #4600', time: '2m ago', img: 5 },
  { user: 'Courtney Henry', action: 'opened a ticket', time: '18m ago', img: 8 },
  { user: 'Tom Cook', action: 'upgraded to Pro', time: '1h ago', img: 15 }
]
</script>

<template>
  <!-- Fixed-height shell: the sidebar stays put and only the panel scrolls, like UDashboardGroup -->
  <div class="flex h-dvh">
    <aside class="hidden md:flex w-60 shrink-0 flex-col border-e border-default bg-elevated/25 overflow-y-auto">
      <PreviewDashboardSidebar />
    </aside>

    <!-- Below md the sidebar moves into a slideover, opened from the navbar -->
    <USlideover v-model:open="menuOpen" side="left" title="Acme Inc." :ui="{ content: 'max-w-72', body: 'p-0 sm:p-0' }">
      <template #content>
        <PreviewDashboardSidebar />
      </template>
    </USlideover>

    <main class="flex flex-1 min-w-0 flex-col">
      <header class="h-(--ui-header-height) shrink-0 flex items-center justify-between gap-4 border-b border-default px-4 sm:px-6">
        <div class="flex items-center gap-1.5">
          <UButton :icon="ic('menu')" color="neutral" variant="ghost" class="md:hidden -ms-1.5" aria-label="Open menu" @click="menuOpen = true" />
          <h1 class="font-semibold text-highlighted">
            Home
          </h1>
        </div>
        <div class="flex items-center gap-2">
          <UButton :icon="ic('bell')" color="neutral" variant="ghost" />
          <UButton :icon="ic('plus')" label="New" />
        </div>
      </header>

      <div class="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <UCard v-for="s in stats" :key="s.label" variant="subtle">
            <div class="flex items-center gap-3">
              <div class="rounded-md bg-primary/10 p-2">
                <UIcon :name="s.icon" class="size-5 text-primary" />
              </div>
              <div class="min-w-0">
                <p class="text-xs uppercase text-muted">
                  {{ s.label }}
                </p>
                <p class="text-xl font-semibold text-highlighted">
                  {{ s.value }}
                </p>
              </div>
              <UBadge :color="s.up ? 'success' : 'error'" variant="subtle" class="ms-auto" :label="s.delta" />
            </div>
          </UCard>
        </div>

        <div class="grid gap-4 lg:grid-cols-3">
          <UCard class="lg:col-span-2">
            <template #header>
              <div class="flex items-center justify-between">
                <p class="font-semibold text-highlighted">
                  Sales
                </p>
                <div class="flex gap-3 text-xs text-muted">
                  <span v-for="(n, i) in ['Online', 'Retail', 'Partners']" :key="n" class="flex items-center gap-1">
                    <span class="size-2 rounded-full" :style="{ background: `var(--ui-chart-${i + 1})` }" />{{ n }}
                  </span>
                </div>
              </div>
            </template>
            <div class="flex items-end gap-3 h-48">
              <div v-for="(m, mi) in months" :key="m" class="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <div class="flex items-end gap-0.5 w-full h-full">
                  <div
                    v-for="(s, si) in series"
                    :key="si"
                    class="flex-1 rounded-t-sm"
                    :style="{ height: `${s[mi]}%`, background: `var(--ui-chart-${si + 1})` }"
                  />
                </div>
                <span class="text-xs text-dimmed">{{ m }}</span>
              </div>
            </div>
          </UCard>

          <UCard>
            <template #header>
              <p class="font-semibold text-highlighted">
                Traffic sources
              </p>
            </template>
            <div class="flex h-3 rounded-full overflow-hidden">
              <div v-for="(s, i) in split" :key="s.label" :style="{ width: `${s.value}%`, background: `var(--ui-chart-${i + 1})` }" />
            </div>
            <ul class="mt-4 space-y-2 text-sm">
              <li v-for="(s, i) in split" :key="s.label" class="flex items-center gap-2">
                <span class="size-2.5 rounded-sm" :style="{ background: `var(--ui-chart-${i + 1})` }" />
                <span class="text-toned">{{ s.label }}</span>
                <span class="ms-auto font-medium text-highlighted">{{ s.value }}%</span>
              </li>
            </ul>
          </UCard>
        </div>

        <UCard>
          <template #header>
            <p class="font-semibold text-highlighted">
              Recent activity
            </p>
          </template>
          <ul class="divide-y divide-default">
            <li v-for="a in activity" :key="a.user" class="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <UAvatar :src="`https://i.pravatar.cc/80?img=${a.img}`" :alt="a.user" size="sm" />
              <p class="min-w-0 text-sm">
                <span class="font-medium text-highlighted">{{ a.user }}</span> <span class="text-muted">{{ a.action }}</span>
              </p>
              <span class="ms-auto shrink-0 whitespace-nowrap text-xs text-dimmed">{{ a.time }}</span>
            </li>
          </ul>
        </UCard>
      </div>
    </main>
  </div>
</template>
