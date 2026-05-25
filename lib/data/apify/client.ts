interface RunApifyOptions<TInput> {
  actorId: string
  input: TInput
  timeoutMs?: number
}

export async function runApifyActor<TInput, TResult>({
  actorId,
  input,
  timeoutMs = 60000,
}: RunApifyOptions<TInput>): Promise<TResult[] | null> {
  const tokens = [
    process.env.APIFY_TOKEN_1,
    process.env.APIFY_TOKEN_2,
    process.env.APIFY_TOKEN_3,
    process.env.APIFY_TOKEN_4,
  ].filter(Boolean) as string[]

  if (tokens.length === 0) {
    console.warn(`[Apify Client] No tokens configured. Skipping actor run for: ${actorId}`)
    return null
  }

  // Iterate tokens
  for (const token of tokens) {
    try {
      const url = `https://api.apify.com/v2/acts/${actorId}/run-sync-get-dataset-items?token=${token}&timeout=${Math.round(timeoutMs / 1000)}`
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      })

      if (response.ok) {
        const data = (await response.json()) as TResult[]
        return data
      } else {
        console.error(
          `[Apify Client] Token failed with status: ${response.status} for actor: ${actorId}`
        )
      }
    } catch (err) {
      console.error(`[Apify Client] Network or timeout error with token for actor: ${actorId}`, err)
    }
  }

  console.error(`[Apify Client] All tokens failed or timed out for actor: ${actorId}`)
  return null
}
