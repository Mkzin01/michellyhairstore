import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kv from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import filaEmMemoria from "@opennextjs/cloudflare/overrides/queue/memory-queue";
import d1 from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";

export default defineCloudflareConfig({
  // Páginas da loja já prontas: poupam tempo de processamento por visita.
  incrementalCache: kv,
  // Regista o que a gestão mudou, para a loja se atualizar logo.
  tagCache: d1,
  queue: filaEmMemoria,
  enableCacheInterception: true,
});
