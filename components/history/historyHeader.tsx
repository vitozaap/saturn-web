/** Title block of the history screen, shared by the page and its loading state. */
export function HistoryHeader() {
    return (
        <div>
            <p className="label-mono">Sua conta</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-display">Histórico</h1>
            <p className="mt-2 text-sm text-pretty text-muted-foreground">
                Tudo o que você comprimiu e converteu, do mais recente ao mais antigo. Cada arquivo fica disponível por 24h.
            </p>
        </div>
    )
}
