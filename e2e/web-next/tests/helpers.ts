const API = process.env.API_URL ?? 'http://localhost:4200'
const MAILPIT = process.env.MAILPIT_URL ?? 'http://localhost:4225'

export async function resetState() {
  const reset = await fetch(`${API}/testing/reset`, { method: 'POST' })
  if (!reset.ok) throw new Error(`reset failed: ${reset.status}`)
  await fetch(`${MAILPIT}/api/v1/messages`, { method: 'DELETE' })
}

export async function waitForMail(subject: string, timeoutMs = 10_000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    const res = await fetch(`${MAILPIT}/api/v1/messages`)
    const body = (await res.json()) as { messages: { Subject: string; To: { Address: string }[] }[] }
    const found = body.messages.find((m) => m.Subject === subject)
    if (found) return found
    await new Promise((r) => setTimeout(r, 250))
  }
  return undefined
}
