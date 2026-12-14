import { contentIcon, type IconSet } from '@nuxt-themes/core'

/** Icon set of the theme shown in the preview iframe (set by pages/preview.vue). */
export const usePreviewIconSet = () => useState<IconSet>('preview-icon-set', () => 'lucide')

/** `i('house')` → the house icon in the previewed theme's icon set. */
export function usePreviewIcon() {
  const set = usePreviewIconSet()
  return (name: string) => contentIcon(name, set.value)
}
