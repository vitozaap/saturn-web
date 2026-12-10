// The API as the Next server sees it during e2e: only what server code calls
// (the format matrix for /converter, the header's session check). Everything
// the browser calls is stubbed per test with page.route (e2e/fixtures.ts).
// Run with Node ≥22 (type stripping): node e2e/mock-api.ts
import { createServer } from "node:http"

import { FORMATS_FIXTURE } from "../lib/convert/fixtures/formats.ts"

const PORT = Number(process.env.MOCK_API_PORT ?? 3199)

createServer((req, res) => {
    const url = new URL(req.url ?? "/", `http://localhost:${PORT}`)
    const json = (body: unknown) => {
        res.writeHead(200, { "Content-Type": "application/json" })
        res.end(JSON.stringify(body))
    }
    if (url.pathname === "/converter/formats") return json(FORMATS_FIXTURE)
    if (url.pathname === "/api/auth/get-session") return json(null)
    res.writeHead(404).end()
}).listen(PORT, () => console.log(`mock API on :${PORT}`))
