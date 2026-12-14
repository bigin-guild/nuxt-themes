<script setup lang="ts">
import type { AccordionItem, DropdownMenuItem, NavigationMenuItem, TableColumn, TabsItem } from '@nuxt/ui'

const ic = usePreviewIcon()

const colors = ['primary', 'secondary', 'tertiary', 'info', 'success', 'warning', 'error', 'neutral'] as const
const variants = ['solid', 'outline', 'soft', 'subtle', 'ghost', 'link'] as const
const sizes = ['xs', 'sm', 'md', 'lg', 'xl'] as const

const toast = useToast()

const text = ref('')
const email = ref('hello@example.com')
const fruit = ref('Apple')
const fruits = ['Apple', 'Banana', 'Blueberry', 'Grapes', 'Pineapple']
const tags = ref(['vue', 'nuxt'])
const checked = ref(true)
const enabled = ref(true)
const plan = ref('pro')
const slider = ref(40)
const rating = ref(3)
const page = ref(3)
const open = ref(false)
const slideover = ref(false)
const pin = ref<string[]>([])
const color = ref('#00C16A')

const tabs: TabsItem[] = [
  { label: 'Account', icon: ic('user'), slot: 'account' as const },
  { label: 'Password', icon: ic('lock'), slot: 'password' as const },
  { label: 'Billing', icon: ic('credit-card'), disabled: true }
]

const accordion: AccordionItem[] = [
  { label: 'Is it accessible?', icon: ic('accessibility'), content: 'Yes. It adheres to the WAI-ARIA design pattern.' },
  { label: 'Is it styled?', icon: ic('palette'), content: 'Yes. It comes with default styles that match your theme.' },
  { label: 'Is it animated?', icon: ic('sparkles'), content: 'Yes. It is animated by default, but you can disable it.' }
]

const menu: DropdownMenuItem[][] = [
  [{ label: 'Profile', icon: ic('user'), kbds: ['meta', 'p'] }, { label: 'Billing', icon: ic('credit-card') }],
  [{ label: 'Settings', icon: ic('cog') }, { label: 'Logout', icon: ic('log-out'), color: 'error' }]
]

const nav: NavigationMenuItem[] = [
  { label: 'Overview', icon: ic('house'), active: true },
  { label: 'Projects', icon: ic('folder'), badge: 4 },
  { label: 'Team', icon: ic('users') },
  { label: 'Settings', icon: ic('settings') }
]

const people = [
  { id: 4600, name: 'Lindsay Walton', email: 'lindsay@example.com', role: 'Member', status: 'paid', amount: 594 },
  { id: 4599, name: 'Courtney Henry', email: 'courtney@example.com', role: 'Admin', status: 'failed', amount: 276 },
  { id: 4598, name: 'Tom Cook', email: 'tom@example.com', role: 'Member', status: 'refunded', amount: 315 },
  { id: 4597, name: 'Whitney Francis', email: 'whitney@example.com', role: 'Owner', status: 'paid', amount: 529 }
]
const statusColor = { paid: 'success', failed: 'error', refunded: 'neutral' } as const
const columns: TableColumn<typeof people[number]>[] = [
  { accessorKey: 'id', header: '#', cell: ({ row }) => `#${row.getValue('id')}` },
  { accessorKey: 'name', header: 'Name' },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => h(resolveComponent('UBadge'), { color: statusColor[row.original.status as keyof typeof statusColor], variant: 'subtle', class: 'capitalize' }, () => row.original.status) },
  { accessorKey: 'amount', header: () => h('div', { class: 'text-right' }, 'Amount'), cell: ({ row }) => h('div', { class: 'text-right font-medium' }, `$${row.original.amount}`) }
]

const steps = [
  { title: 'Address', description: 'Add your address', icon: ic('house') },
  { title: 'Shipping', description: 'Set shipping', icon: ic('truck') },
  { title: 'Checkout', description: 'Confirm order', icon: ic('check') }
]
</script>

<template>
  <UContainer class="py-8 space-y-10">
    <PreviewSection title="Buttons" description="Every color × variant, then sizes and states.">
      <div class="space-y-3 overflow-x-auto">
        <div v-for="v in variants" :key="v" class="flex flex-wrap items-center gap-2">
          <span class="w-14 text-xs text-muted">{{ v }}</span>
          <UButton v-for="c in colors" :key="c" :color="c" :variant="v" :label="c" />
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2 mt-4">
        <UButton v-for="s in sizes" :key="s" :size="s" :label="`Size ${s}`" :icon="ic('rocket')" />
        <UButton loading label="Loading" />
        <UButton disabled label="Disabled" />
        <UButton :icon="ic('plus')" />
        <UFieldGroup>
          <UButton color="neutral" variant="outline" label="Left" />
          <UButton color="neutral" variant="outline" label="Middle" />
          <UButton color="neutral" variant="outline" :icon="ic('chevron-down')" />
        </UFieldGroup>
      </div>
    </PreviewSection>

    <PreviewSection title="Badges, chips & avatars">
      <div class="flex flex-wrap items-center gap-2">
        <UBadge v-for="c in colors" :key="c" :color="c" :label="c" />
      </div>
      <div class="flex flex-wrap items-center gap-2 mt-2">
        <UBadge v-for="c in colors" :key="c" :color="c" variant="subtle" :label="c" />
      </div>
      <div class="flex flex-wrap items-center gap-4 mt-4">
        <UChip v-for="c in ['primary', 'success', 'warning', 'error'] as const" :key="c" :color="c">
          <UAvatar src="https://i.pravatar.cc/80?img=12" alt="Avatar" />
        </UChip>
        <UAvatarGroup :max="3">
          <UAvatar src="https://i.pravatar.cc/80?img=5" alt="A" />
          <UAvatar src="https://i.pravatar.cc/80?img=8" alt="B" />
          <UAvatar src="https://i.pravatar.cc/80?img=15" alt="C" />
          <UAvatar src="https://i.pravatar.cc/80?img=20" alt="D" />
        </UAvatarGroup>
        <UAvatar alt="Nuxt UI" />
        <UKbd value="meta" /> <UKbd value="K" />
        <UTooltip text="Tooltip text" :kbds="['meta', 'K']">
          <UButton color="neutral" variant="subtle" label="Hover me" />
        </UTooltip>
      </div>
    </PreviewSection>

    <PreviewSection title="Form controls">
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <UFormField label="Name" help="Your full name." required>
          <UInput v-model="text" placeholder="Jane Doe" :icon="ic('user')" class="w-full" />
        </UFormField>
        <UFormField label="Email" error="This email is already taken.">
          <UInput v-model="email" class="w-full" />
        </UFormField>
        <UFormField label="Fruit">
          <USelectMenu v-model="fruit" :items="fruits" class="w-full" />
        </UFormField>
        <UFormField label="Select">
          <USelect v-model="fruit" :items="fruits" class="w-full" />
        </UFormField>
        <UFormField label="Tags">
          <UInputTags v-model="tags" class="w-full" />
        </UFormField>
        <UFormField label="Quantity">
          <UInputNumber :default-value="4" class="w-full" />
        </UFormField>
        <UFormField label="Message" class="sm:col-span-2">
          <UTextarea placeholder="Write something…" class="w-full" />
        </UFormField>
        <UFormField label="Code">
          <UPinInput v-model="pin" :length="5" />
        </UFormField>
      </div>
      <div class="grid gap-6 mt-6 sm:grid-cols-3">
        <div class="space-y-3">
          <UCheckbox v-model="checked" label="Remember me" description="Keep me signed in" />
          <UCheckbox label="Indeterminate" default-value="indeterminate" />
          <USwitch v-model="enabled" label="Notifications" />
          <USwitch loading label="Syncing" />
        </div>
        <URadioGroup v-model="plan" legend="Plan" :items="[{ label: 'Free', value: 'free' }, { label: 'Pro', value: 'pro' }, { label: 'Team', value: 'team' }]" />
        <div class="space-y-4">
          <USlider v-model="slider" />
          <UProgress v-model="slider" />
          <UProgress animation="carousel" color="secondary" />
          <UInputRating v-model="rating" />
          <UColorPicker v-model="color" size="sm" />
        </div>
      </div>
    </PreviewSection>

    <PreviewSection title="Feedback">
      <div class="grid gap-3 sm:grid-cols-2">
        <UAlert title="Heads up!" description="Change the theme in the editor and watch this page follow." :icon="ic('terminal')" />
        <UAlert color="success" variant="subtle" title="Saved" description="Your theme has been saved." :icon="ic('circle-check')" />
        <UAlert color="warning" variant="soft" title="Careful" description="Some colors have low contrast." :icon="ic('triangle-alert')" />
        <UAlert color="error" variant="outline" title="Error" description="Something went wrong." :icon="ic('circle-x')" close />
      </div>
      <div class="flex flex-wrap gap-2 mt-4">
        <UButton label="Toast" color="neutral" variant="outline" @click="toast.add({ title: 'Theme applied', description: 'All components updated.', icon: ic('check') })" />
        <UButton label="Error toast" color="error" variant="soft" @click="toast.add({ title: 'Failed', description: 'Try again later.', color: 'error' })" />
        <UModal v-model:open="open" title="Modal title" description="Modals use the elevated background and border tokens.">
          <UButton label="Open modal" color="neutral" variant="subtle" />
          <template #body>
            <p class="text-sm text-muted">Body content of the modal.</p>
          </template>
          <template #footer>
            <UButton label="Cancel" color="neutral" variant="outline" @click="open = false" />
            <UButton label="Confirm" @click="open = false" />
          </template>
        </UModal>
        <USlideover v-model:open="slideover" title="Slideover">
          <UButton label="Open slideover" color="neutral" variant="subtle" />
          <template #body>
            <USkeleton class="h-32 w-full" />
          </template>
        </USlideover>
        <UDropdownMenu :items="menu">
          <UButton label="Dropdown" color="neutral" variant="outline" :trailing-icon="ic('chevron-down')" />
        </UDropdownMenu>
        <UPopover>
          <UButton label="Popover" color="neutral" variant="outline" />
          <template #content>
            <div class="p-4 text-sm w-56">Popover content.</div>
          </template>
        </UPopover>
      </div>
    </PreviewSection>

    <PreviewSection title="Navigation">
      <!-- Scrolls sideways on narrow screens instead of truncating every label -->
      <div class="overflow-x-auto">
        <UNavigationMenu :items="nav" class="min-w-max border-b border-default" />
      </div>
      <div class="flex flex-wrap items-center justify-between gap-4 mt-4">
        <UBreadcrumb :items="[{ label: 'Home', icon: ic('house') }, { label: 'Components' }, { label: 'Breadcrumb' }]" />
        <UPagination v-model:page="page" :total="100" />
      </div>
      <UTabs :items="tabs" class="mt-4">
        <template #account>
          <p class="text-sm text-muted p-2">Make changes to your account here.</p>
        </template>
        <template #password>
          <p class="text-sm text-muted p-2">Change your password here.</p>
        </template>
      </UTabs>
      <UStepper :items="steps" :default-value="1" class="mt-6" />
    </PreviewSection>

    <PreviewSection title="Data display">
      <div class="grid gap-4 md:grid-cols-3">
        <UCard v-for="v in ['outline', 'subtle', 'soft'] as const" :key="v" :variant="v">
          <template #header>
            <p class="font-semibold text-highlighted">Card · {{ v }}</p>
          </template>
          <p class="text-sm text-muted">Cards use the default, muted and elevated backgrounds.</p>
          <template #footer>
            <UButton size="sm" label="Action" />
          </template>
        </UCard>
      </div>
      <UTable :data="people" :columns="columns" class="mt-4 border border-default rounded-lg" />
      <UAccordion :items="accordion" class="mt-4" />
      <UEmpty :icon="ic('inbox')" title="No messages" description="You're all caught up." :actions="[{ label: 'Refresh', icon: ic('refresh-cw'), color: 'neutral', variant: 'subtle' }]" class="mt-4" />
    </PreviewSection>
  </UContainer>
</template>
