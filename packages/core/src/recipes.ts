import type { ComponentOverride } from './theme'

export type RecipeCategory = 'shape' | 'type' | 'depth' | 'defaults' | 'density' | 'motion' | 'data'

export interface Recipe {
  id: string
  label: string
  category: RecipeCategory
  description: string
  components: Record<string, ComponentOverride>
}

export const RECIPE_CATEGORIES: Record<RecipeCategory, string> = {
  shape: 'Shape',
  type: 'Typography',
  depth: 'Depth & surfaces',
  defaults: 'Default variants',
  density: 'Size & density',
  motion: 'Motion & focus',
  data: 'Data display'
}

const FIELDS = ['input', 'textarea', 'select', 'selectMenu', 'inputMenu', 'inputNumber', 'inputTags']
const OVERLAYS = ['modal', 'slideover', 'popover', 'dropdownMenu', 'contextMenu', 'tooltip']
const SIZED = ['button', 'input', 'textarea', 'select', 'selectMenu', 'inputMenu', 'inputNumber', 'inputTags', 'badge', 'checkbox', 'radioGroup', 'switch', 'tabs']

const each = (names: string[], override: ComponentOverride) =>
  Object.fromEntries(names.map(n => [n, structuredClone(override)]))

/** One-click component style tweaks, merged into theme.components. */
export const RECIPES: Recipe[] = [
  /* Shape */
  {
    id: 'pill',
    label: 'Pill controls',
    category: 'shape',
    description: 'Fully rounded buttons, form fields and badges.',
    components: {
      ...each(['button', 'badge', ...FIELDS.filter(f => f !== 'textarea')], { slots: { base: 'rounded-full' } })
    }
  },
  {
    id: 'square',
    label: 'Square corners',
    category: 'shape',
    description: 'No rounding on controls, cards and overlays, whatever the radius.',
    components: {
      ...each(['button', 'badge', ...FIELDS], { slots: { base: 'rounded-none' } }),
      card: { slots: { root: 'rounded-none' } },
      ...each(['modal', 'slideover', 'popover', 'dropdownMenu'], { slots: { content: 'rounded-none' } })
    }
  },
  {
    id: 'round-overlays',
    label: 'Rounded overlays',
    category: 'shape',
    description: 'Extra-rounded modals, popovers and menus.',
    components: {
      modal: { slots: { content: 'sm:rounded-2xl' } },
      ...each(['popover', 'dropdownMenu', 'contextMenu'], { slots: { content: 'rounded-xl' } }),
      card: { slots: { root: 'rounded-2xl' } }
    }
  },
  {
    id: 'square-avatars',
    label: 'Square avatars',
    category: 'shape',
    description: 'Avatars with rounded corners instead of circles.',
    components: { avatar: { slots: { root: 'rounded-md' } } }
  },

  /* Typography */
  {
    id: 'bold-buttons',
    label: 'Bold buttons',
    category: 'type',
    description: 'Semibold labels with a subtle shadow.',
    components: { button: { slots: { base: 'font-semibold shadow-xs' } } }
  },
  {
    id: 'uppercase',
    label: 'Uppercase labels',
    category: 'type',
    description: 'Tracked uppercase text on buttons, badges and tabs.',
    components: {
      button: { slots: { base: 'uppercase tracking-wide' } },
      badge: { slots: { base: 'uppercase tracking-wide' } },
      tabs: { slots: { label: 'uppercase tracking-wide text-xs' } }
    }
  },
  {
    id: 'mono-accents',
    label: 'Mono accents',
    category: 'type',
    description: 'Monospace badges, kbds and table headers for a technical feel.',
    components: {
      badge: { slots: { base: 'font-mono' } },
      kbd: { slots: { base: 'font-mono' } },
      table: { slots: { th: 'font-mono text-xs uppercase tracking-wide' } }
    }
  },
  {
    id: 'display-titles',
    label: 'Display titles',
    category: 'type',
    description: 'Tighter, bolder titles on cards, modals and alerts.',
    components: {
      modal: { slots: { title: 'text-lg font-bold tracking-tight' } },
      slideover: { slots: { title: 'text-lg font-bold tracking-tight' } },
      alert: { slots: { title: 'font-semibold' } },
      pageCard: { slots: { title: 'text-lg tracking-tight' } }
    }
  },

  /* Depth & surfaces */
  {
    id: 'elevated-cards',
    label: 'Elevated cards',
    category: 'depth',
    description: 'Cards and modals with a soft shadow instead of a ring.',
    components: {
      card: { slots: { root: 'shadow-md ring-0' } },
      modal: { slots: { content: 'shadow-2xl' } }
    }
  },
  {
    id: 'flat',
    label: 'Flat',
    category: 'depth',
    description: 'Removes shadows from overlays, toasts and buttons.',
    components: {
      ...each(OVERLAYS, { slots: { content: 'shadow-none' } }),
      toast: { slots: { root: 'shadow-none' } },
      button: { slots: { base: 'shadow-none' } }
    }
  },
  {
    id: 'glass',
    label: 'Glass overlays',
    category: 'depth',
    description: 'Translucent, blurred menus, popovers, tooltips and modals.',
    components: {
      ...each(['popover', 'dropdownMenu', 'contextMenu', 'selectMenu', 'inputMenu'], { slots: { content: 'bg-default/75 backdrop-blur-xl' } }),
      tooltip: { slots: { content: 'bg-default/80 backdrop-blur-xl' } },
      modal: { slots: { overlay: 'bg-elevated/40 backdrop-blur-sm', content: 'bg-default/85 backdrop-blur-xl' } }
    }
  },
  {
    id: 'hard-shadows',
    label: 'Hard shadows',
    category: 'depth',
    description: 'Neo-brutalist offset shadows on buttons, cards and overlays.',
    components: {
      button: { slots: { base: 'shadow-[3px_3px_0_0_var(--ui-border-inverted)] active:translate-x-px active:translate-y-px active:shadow-[1px_1px_0_0_var(--ui-border-inverted)]' } },
      card: { slots: { root: 'ring-2 ring-inverted shadow-[5px_5px_0_0_var(--ui-border-inverted)]' } },
      ...each(['modal', 'popover', 'dropdownMenu'], { slots: { content: 'ring-2 ring-inverted shadow-[6px_6px_0_0_var(--ui-border-inverted)]' } })
    }
  },
  {
    id: 'inverted-tooltips',
    label: 'Inverted tooltips',
    category: 'depth',
    description: 'High-contrast tooltips on the inverted background.',
    components: { tooltip: { slots: { content: 'bg-inverted text-inverted ring-0', kbds: 'opacity-80' } } }
  },

  /* Default variants */
  {
    id: 'soft-defaults',
    label: 'Soft by default',
    category: 'defaults',
    description: 'Buttons and badges default to the soft variant.',
    components: {
      button: { defaultVariants: { variant: 'soft' } },
      badge: { defaultVariants: { variant: 'soft' } }
    }
  },
  {
    id: 'outline-defaults',
    label: 'Outline by default',
    category: 'defaults',
    description: 'Buttons, badges and alerts default to the outline variant.',
    components: {
      button: { defaultVariants: { variant: 'outline' } },
      badge: { defaultVariants: { variant: 'outline' } },
      alert: { defaultVariants: { variant: 'outline' } }
    }
  },
  {
    id: 'subtle-inputs',
    label: 'Subtle inputs',
    category: 'defaults',
    description: 'Form fields default to the subtle variant.',
    components: each(FIELDS, { defaultVariants: { variant: 'subtle' } })
  },
  {
    id: 'underline-tabs',
    label: 'Underline tabs',
    category: 'defaults',
    description: 'Tabs default to the link (underline) variant.',
    components: { tabs: { defaultVariants: { variant: 'link' } } }
  },
  {
    id: 'subtle-cards',
    label: 'Subtle cards',
    category: 'defaults',
    description: 'Cards and alerts default to the subtle variant.',
    components: {
      card: { defaultVariants: { variant: 'subtle' } },
      alert: { defaultVariants: { variant: 'subtle' } }
    }
  },

  /* Size & density */
  {
    id: 'compact',
    label: 'Compact',
    category: 'density',
    description: 'Controls default to size sm, and cards use tighter padding.',
    components: {
      ...each(SIZED, { defaultVariants: { size: 'sm' } }),
      card: { slots: { header: 'p-3 sm:px-4', body: 'p-3 sm:p-4', footer: 'p-3 sm:px-4' } }
    }
  },
  {
    id: 'spacious',
    label: 'Spacious',
    category: 'density',
    description: 'Controls default to size lg, and cards get roomier padding.',
    components: {
      ...each(SIZED, { defaultVariants: { size: 'lg' } }),
      card: { slots: { header: 'p-5 sm:px-8', body: 'p-5 sm:p-8', footer: 'p-5 sm:px-8' } }
    }
  },

  /* Motion & focus */
  {
    id: 'tactile',
    label: 'Tactile buttons',
    category: 'motion',
    description: 'Buttons press down slightly when clicked.',
    components: { button: { slots: { base: 'transition-all active:scale-[0.97]' } } }
  },
  {
    id: 'focus-rings',
    label: 'Strong focus rings',
    category: 'motion',
    description: 'Thick, offset focus rings on buttons and fields for accessibility.',
    components: {
      button: { slots: { base: 'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30' } },
      ...each(FIELDS, { slots: { base: 'focus-visible:ring-4 focus-visible:ring-primary/30' } })
    }
  },

  /* Data display */
  {
    id: 'striped-tables',
    label: 'Striped tables',
    category: 'data',
    description: 'Alternating row backgrounds and a tinted header.',
    components: { table: { slots: { thead: 'bg-elevated/60', tr: 'even:bg-elevated/30' } } }
  },
  {
    id: 'dense-tables',
    label: 'Dense tables',
    category: 'data',
    description: 'Tighter table cells for data-heavy screens.',
    components: { table: { slots: { th: 'py-2 px-3', td: 'py-2 px-3' } } }
  }
]

/**
 * Append `incoming` classes, moving any that already exist to the end:
 * tailwind-merge lets the last conflicting class win, so a re-applied recipe
 * must come after whatever it is meant to override.
 */
export function mergeClasses(existing = '', incoming = '') {
  const add = incoming.split(/\s+/).filter(Boolean)
  const keep = existing.split(/\s+/).filter(c => c && !add.includes(c))
  return [...new Set([...keep, ...add])].join(' ')
}

export function applyRecipe(components: Record<string, ComponentOverride>, recipe: Recipe) {
  for (const [name, override] of Object.entries(recipe.components)) {
    const target = (components[name] ??= {})
    if (override.slots) {
      target.slots ??= {}
      for (const [slot, cls] of Object.entries(override.slots)) target.slots[slot] = mergeClasses(target.slots[slot], cls)
    }
    if (override.defaultVariants) target.defaultVariants = { ...target.defaultVariants, ...override.defaultVariants }
  }
}

/** Every class typed into component overrides, for the Tailwind safelist. */
export function collectClasses(components: Record<string, ComponentOverride>) {
  const set = new Set<string>()
  for (const o of Object.values(components)) {
    for (const v of Object.values(o.slots ?? {})) v.split(/\s+/).filter(Boolean).forEach(c => set.add(c))
  }
  return [...set].sort().join(' ')
}
