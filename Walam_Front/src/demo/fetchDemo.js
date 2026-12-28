/** Un `fetch` que contesta `api` en vez de la red. Tarda un poco, como una API de verdad. */
export const fetchDemo = (api, delay = 250) => async (url, { method, headers = {}, body } = {}) => {
  await new Promise((resolve) => setTimeout(resolve, delay))
  const { status, body: content } = api.answer({
    method,
    url,
    token: headers.Authorization?.replace('Bearer ', ''),
    key: headers['Idempotency-Key'],
    body: body && JSON.parse(body)
  })
  return new Response(JSON.stringify(content), {
    status,
    headers: { 'Content-Type': status < 400 ? 'application/json' : 'application/problem+json' }
  })
}
