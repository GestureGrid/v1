import { useCallback, useEffect, useRef, useState } from 'react'

// Opens the webcam once for the lifetime of the screen and stops it on unmount.
// status: 'requesting' | 'live' | 'denied' | 'unavailable' | 'error'
export function useCamera() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [status, setStatus] = useState('requesting')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('unavailable')
      return undefined
    }
    setStatus('requesting')
    navigator.mediaDevices
      .getUserMedia({ video: { width: 640, height: 480 }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) videoRef.current.srcObject = stream
        setStatus('live')
      })
      .catch((err) => {
        if (cancelled) return
        console.error('Camera error', err)
        if (err?.name === 'NotAllowedError' || err?.name === 'SecurityError') setStatus('denied')
        else if (err?.name === 'NotFoundError' || err?.name === 'OverconstrainedError') setStatus('unavailable')
        else setStatus('error')
      })
    return () => {
      cancelled = true
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [attempt])

  // The <video> may mount after the stream arrives; attach it then.
  const attach = useCallback((node) => {
    videoRef.current = node
    if (node && streamRef.current && node.srcObject !== streamRef.current) node.srcObject = streamRef.current
  }, [])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  return { videoRef, attach, status, retry }
}
