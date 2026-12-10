
import { useEffect, useRef, useState } from 'react'
import { Camera, Upload, RotateCcw, Trash2, Image, ShieldCheck } from 'lucide-react'
import './PlantScanner.css'

export default function PlantScanner({ selectedCrop }) {
  const [preview, setPreview] = useState('')
  const [cameraError, setCameraError] = useState('')
  const [cameraActive, setCameraActive] = useState(false)

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const fileInputRef = useRef(null)

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }

    setCameraActive(false)
  }

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  async function startCamera() {
    setCameraError('')

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Camera access is unavailable. Use localhost or HTTPS, or upload a photo.'
      )
      return
    }

    try {
      stopCamera()

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
        },
        audio: false,
      })

      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      setCameraActive(true)
    } catch (error) {
      setCameraError(
        error.name === 'NotAllowedError'
          ? 'Camera permission was denied. Allow camera access in your browser settings.'
          : 'Unable to open the camera. Please try uploading a photo.'
      )
    }
  }

  function capturePhoto() {
    const video = videoRef.current
    const canvas = canvasRef.current

    if (!video || !canvas || !video.videoWidth) {
      setCameraError('Camera is not ready. Please try again.')
      return
    }

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const context = canvas.getContext('2d')
    context.drawImage(video, 0, 0, canvas.width, canvas.height)

    setPreview(canvas.toDataURL('image/jpeg', 0.9))
    stopCamera()
    setCameraError('')
  }

  function handleUpload(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg']

    if (!allowedTypes.includes(file.type)) {
      setCameraError('Please select a JPG or PNG image.')
      event.target.value = ''
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setCameraError('Image size must be less than 10 MB.')
      event.target.value = ''
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      setPreview(reader.result)
      setCameraError('')
      stopCamera()
    }

    reader.onerror = () => {
      setCameraError('Unable to read this image. Please try another file.')
    }

    reader.readAsDataURL(file)
  }

  function removePhoto() {
    setPreview('')
    setCameraError('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <section className="ts-scanner">
      <div className="ts-scanner-heading">
        <div>
          <span className="ts-section-label">DAY 2 • PLANT SCANNER</span>
          <h2>Capture Your Crop</h2>
          <p>
            Select a clear photograph of a leaf for a future crop-health
            assessment.
          </p>
        </div>
        <div className="ts-scanner-shield">
          <ShieldCheck size={25} />
        </div>
      </div>

      <div className="ts-selected-crop">
        <span>Selected crop</span>
        <strong>{selectedCrop || 'No crop selected'}</strong>
      </div>

      <div className="ts-scanner-preview">
        {preview ? (
          <img src={preview} alt="Selected crop leaf preview" />
        ) : cameraActive ? (
          <video ref={videoRef} autoPlay playsInline muted />
        ) : (
          <div className="ts-scanner-empty">
            <Image size={52} />
            <h3>No image selected</h3>
            <p>Open your camera or upload a leaf photograph.</p>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} hidden />

      {cameraError && (
        <div className="ts-scanner-error" role="alert">
          {cameraError}
        </div>
      )}

      <div className="ts-scanner-actions">
        {!cameraActive && !preview && (
          <button className="ts-scanner-primary" onClick={startCamera}>
            <Camera size={18} />
            Open Camera
          </button>
        )}

        {cameraActive && (
          <>
            <button className="ts-scanner-primary" onClick={capturePhoto}>
              <Camera size={18} />
              Capture Photo
            </button>

            <button className="ts-scanner-secondary" onClick={stopCamera}>
              Close Camera
            </button>
          </>
        )}

        <button
          className="ts-scanner-secondary"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload size={18} />
          Upload Image
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png"
          onChange={handleUpload}
          hidden
        />

        {preview && (
          <>
            <button className="ts-scanner-secondary" onClick={startCamera}>
              <RotateCcw size={18} />
              Retake
            </button>

            <button className="ts-scanner-remove" onClick={removePhoto}>
              <Trash2 size={18} />
              Remove
            </button>
          </>
        )}
      </div>

      <div className="ts-scanner-note">
        <ShieldCheck size={17} />
        <span>
          Your image is only previewed in this step. AI diagnosis will be
          connected separately.
        </span>
      </div>
    </section>
  )
}
