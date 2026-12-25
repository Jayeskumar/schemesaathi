import { backend } from './backend';
import type { CatalogSource, RemoteRow } from './catalogSync';

/** The Gen 3 Data API behind refreshCatalog; null when this build has no backend. */
export function catalogSource(): CatalogSource | null {
  const pending = backend();
  if (!pending) return null;
  return {
    async meta() {
      const { data, error } = await (await pending).from('catalog_meta').select('updated_at').eq('id', 1).maybeSingle();
      if (error) return null;
      return { updatedAt: data?.updated_at ?? null };
    },
    async rows() {
      const { data, error } = await (await pending).from('schemes').select('scheme_key, catalog_version, payload');
      if (error) return null;
      return (data ?? []) as RemoteRow[];
    },
  };
}
