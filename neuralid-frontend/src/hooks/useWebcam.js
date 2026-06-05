import { useState, useRef, useCallback, useEffect } from 'react'

export function useWebcam({ width = 640, height = 480 } = {}) {
  const videoRef  = useRef(null)
  const streamRef = useRef(null)
  const [active, setActive]   = useState(false)
  const [error,  setError]    = useState(null)

  const start = useCallback(async () => {
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width, height, facingMode: 'user' },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setActive(true)
    } catch (err) {
      setError(err.message || 'Camera access denied')
    }
  }, [width, height])

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setActive(false)
  }, [])

  const captureFrame = useCallback((quality = 0.85) => {
    const video = videoRef.current
    if (!video || !active) return Promise.resolve(null)
    const canvas = document.createElement('canvas')
    canvas.width  = video.videoWidth  || width
    canvas.height = video.videoHeight || height
    canvas.getContext('2d').drawImage(video, 0, 0)
    return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality))
  }, [active, width, height])

  useEffect(() => () => stop(), [stop])

  return { videoRef, active, error, start, stop, captureFrame }
}
