import { defineConfig, devices } from "@playwright/test"

const PORT = 3100
const MOCK_API_PORT = 3199

// E2E against `next dev` on localhost (Next blocks dev assets for other
// origins, 127.0.0.1 included, which leaves the page unhydrated) with a mock API (e2e/mock-api.ts) for server-side
// calls; browser-side calls are stubbed per test (e2e/fixtures.ts).
export default defineConfig({
    testDir: "e2e",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? "github" : "list",
    use: {
        baseURL: `http://localhost:${PORT}`,
        colorScheme: "light",
        trace: "on-first-retry",
    },
    projects: [
        { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 902 } } },
        { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    ],
    webServer: [
        {
            command: "node e2e/mock-api.ts",
            port: MOCK_API_PORT,
            env: { MOCK_API_PORT: String(MOCK_API_PORT) },
            reuseExistingServer: !process.env.CI,
        },
        {
            command: `npx next dev -p ${PORT}`,
            url: `http://localhost:${PORT}/converter`,
            env: { API_URL: `http://127.0.0.1:${MOCK_API_PORT}` },
            reuseExistingServer: !process.env.CI,
            timeout: 120_000,
        },
    ],
})
