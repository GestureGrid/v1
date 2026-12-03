// Sends one webcam frame to the Flask backend (proxied by Vite to :5000).
export async function sendForPrediction(dataUrl) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 10000)
  try {
    const resp = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: dataUrl }),
      signal: controller.signal,
    })
    if (!resp.ok) return { success: false, error: 'server_error' }
    const result = await resp.json()
    return result || { success: false, error: 'invalid_response' }
  } catch {
    return { success: false, error: 'network' }
  } finally {
    clearTimeout(timeoutId)
  }
}
