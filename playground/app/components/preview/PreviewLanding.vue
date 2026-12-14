<script setup lang="ts">
const ic = usePreviewIcon()

const features = [
  { title: 'Fast by default', description: 'Server-side rendering and smart prefetching.', icon: ic('zap') },
  { title: 'Accessible', description: 'Built on Reka UI with WAI-ARIA patterns.', icon: ic('accessibility') },
  { title: 'Themeable', description: 'Design tokens, CSS variables and app.config.', icon: ic('palette') },
  { title: 'Type-safe', description: 'Autocompletion for props, slots and themes.', icon: ic('shield-check') },
  { title: 'Dark mode', description: 'Every component looks right in both modes.', icon: ic('moon') },
  { title: 'Icons', description: 'Over 200,000 icons from Iconify.', icon: ic('smile') }
]

const links = [
  { label: 'Features', to: '#features' },
  { label: 'Pricing', to: '#pricing' },
  { label: 'Docs', to: '#' }
]

const plans = [
  { title: 'Hobby', price: '$0', description: 'For side projects.', features: ['1 project', 'Community support'], button: { label: 'Start free', color: 'neutral' as const, variant: 'subtle' as const } },
  { title: 'Pro', price: '$19', description: 'For growing teams.', features: ['Unlimited projects', 'Priority support', 'Analytics'], highlight: true, badge: 'Popular', button: { label: 'Get Pro' } },
  { title: 'Enterprise', price: 'Custom', description: 'For large organizations.', features: ['SSO', 'Audit logs', 'SLA'], button: { label: 'Contact us', color: 'neutral' as const, variant: 'outline' as const } }
]
</script>

<template>
  <div>
    <UHeader title="Acme" to="#">
      <UNavigationMenu :items="links" />

      <template #right>
        <UButton label="Sign in" color="neutral" variant="ghost" class="hidden sm:inline-flex" />
        <UButton label="Get started" />
      </template>

      <!-- Mobile menu (the header's toggle opens it below lg) -->
      <template #body>
        <UNavigationMenu :items="links" orientation="vertical" class="-mx-2.5" />
        <USeparator class="my-4" />
        <UButton label="Sign in" color="neutral" variant="subtle" block />
      </template>
    </UHeader>

    <UPageHero
      title="Ship beautiful apps, faster."
      description="A preview of your theme on a real landing page: typography, spacing, colors and radius together."
      :links="[{ label: 'Get started', trailingIcon: ic('arrow-right'), size: 'xl' }, { label: 'Documentation', color: 'neutral', variant: 'subtle', size: 'xl', icon: ic('book-open') }]"
    >
      <template #headline>
        <UBadge variant="subtle" label="New · v4 is out" />
      </template>
    </UPageHero>

    <UPageSection id="features" title="Everything you need" description="Six features in a grid, using primary for icons.">
      <UPageGrid>
        <UPageCard v-for="f in features" :key="f.title" v-bind="f" spotlight />
      </UPageGrid>
    </UPageSection>

    <UPageSection id="pricing" title="Pricing" description="Plans for every stage.">
      <UPricingPlans class="md:grid md:grid-cols-3 md:gap-x-4">
        <UPricingPlan v-for="p in plans" :key="p.title" v-bind="p" />
      </UPricingPlans>
    </UPageSection>

    <UPageSection>
      <UPageCTA
        title="Ready to build?"
        description="Export your theme and drop it into any Nuxt UI project."
        variant="subtle"
        :links="[{ label: 'Export theme', icon: ic('download') }]"
      />
    </UPageSection>

    <UFooter>
      <template #left>
        <p class="text-sm text-muted">
          © 2026 Acme Inc.
        </p>
      </template>
      <template #right>
        <UButton icon="i-simple-icons-github" color="neutral" variant="ghost" />
      </template>
    </UFooter>
  </div>
</template>
