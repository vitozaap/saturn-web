import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

// Unit and component tests (jsdom). No @vitejs/plugin-react: Vite compiles
// TSX with the automatic runtime from tsconfig's "jsx": "react-jsx", and the
// React Compiler only matters for the Next build. E2E lives in Playwright.
export default defineConfig({
    resolve: {
        alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
    },
    test: {
        environment: "jsdom",
        setupFiles: ["./vitest.setup.ts"],
        include: ["**/*.test.{ts,tsx}"],
        exclude: ["node_modules/**", ".next/**", "e2e/**"],
        restoreMocks: true,
        unstubGlobals: true,
    },
})
