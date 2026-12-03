// Sends one webcam frame to the recognition server. In development Vite forwards
// /predict to server.py on :5000. When deployed, VITE_API_URL holds the server's
// full address (e.g. https://name-gesture-grid.hf.space/predict).
const PREDICT_URL = import.meta.env.VITE_API_URL || '/predict'

export async function sendForPrediction(dataUrl) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 20000)
  try {
    const resp = await fetch(PREDICT_URL, {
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
