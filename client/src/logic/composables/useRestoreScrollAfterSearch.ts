import { watch, type Ref } from 'vue';

export function useRestoreScrollAfterSearch(hasSearch: Readonly<Ref<boolean>>) {
  let scrollBeforeSearch: number | null = null;

  watch(hasSearch, (searching) => {
    if (searching) {
      scrollBeforeSearch = window.scrollY;
    }
  }, { flush: 'sync' });

  watch(hasSearch, (searching) => {
    if (searching || scrollBeforeSearch === null) return;

    window.scrollTo({ top: scrollBeforeSearch, behavior: 'instant' });
    scrollBeforeSearch = null;
  }, { flush: 'post' });
}
