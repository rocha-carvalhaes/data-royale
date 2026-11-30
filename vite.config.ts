import { defineConfig } from "vite";

// O site é publicado em https://<conta>.github.io/data-royale/, então os caminhos
// precisam partir de /data-royale/. Com domínio próprio, troque a base por "/".
export default defineConfig({
  base: "/data-royale/",
  build: { target: "es2022" },
  optimizeDeps: { exclude: ["@duckdb/duckdb-wasm"] },
});
