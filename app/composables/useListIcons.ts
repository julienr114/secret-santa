import {
  LIST_COLORS,
  LIST_ICON_GROUP_KEYS,
  LIST_ICON_GROUPS,
} from '#server/utils/lists';
import { LIST_SHADES } from '~/utils/listShades';

/**
 * What the icon sheet of a list offers: the families of symbols and the
 * colours, named in the language of the page.
 * @returns The families and the colours.
 */
export const useListIcons = () => {
  const { tk } = useT();
  const families = computed(() =>
    LIST_ICON_GROUP_KEYS.map((key) => ({
      key,
      label: tk(`lists.icon.groups.${key}`),
      emojis: LIST_ICON_GROUPS[key],
    })),
  );
  const colors = computed(() =>
    LIST_COLORS.map((key) => ({
      key,
      label: tk(`lists.icon.colors.${key}`),
      ...LIST_SHADES[key],
    })),
  );
  return { families, colors };
};
