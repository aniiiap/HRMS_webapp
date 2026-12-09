import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle, Camera, CheckCircle2, Loader2, RefreshCw, ShieldCheck, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { api, messageFromError } from '../../api/client'
import { detectSingleFace, euclideanDistance, FACE_MATCH_THRESHOLD, loadFaceModels } from '../../utils/faceApi'

export default function FaceClockModal({
  open,
  mode: initialMode = 'verify',
  punchType = null,
  enrolledDescriptor = null,
  onClose,
  onEnrolled,
  onVerified,
}) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const timerRef = useRef(null)
  const verifyRef = useRef({ matchCount: 0, bestMatch: null, startedAt: 0 })

  const hasValidDescriptor = Array.isArray(enrolledDescriptor) && enrolledDescriptor.length === 128
  const mode = initialMode === 'verify' && !hasValidDescriptor ? 'enroll' : initialMode
  const descriptor = enrolledDescriptor
  const [stage, setStage] = useState('initializing') // initializing | ready | verifying | matched | mismatch | saving | error
  const [hint, setHint] = useState('Starting camera...')
  const [faceReady, setFaceReady] = useState(false)
  const [liveDescriptor, setLiveDescriptor] = useState(null)
  const [enrollConfirmed, setEnrollConfirmed] = useState(false)

  useEffect(() => {
    if (!open) return
    setEnrollConfirmed(false)
  }, [initialMode, enrolledDescriptor, open])

  function stopCamera() {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }

  function captureSnapshot() {
    const video = videoRef.current
    if (!video || !video.videoWidth || !video.videoHeight) return ''
    const canvas = document.createElement('canvas')
    canvas.width = 360
    canvas.height = Math.round((video.videoHeight / video.videoWidth) * 360) || 270
    const ctx = canvas.getContext('2d')
    if (!ctx) return ''
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.72)
  }

  useEffect(() => {
    if (!open) {
      stopCamera()
      return undefined
    }

    let cancelled = false
    verifyRef.current = { matchCount: 0, bestMatch: null, startedAt: Date.now() }
    setStage('initializing')
    setFaceReady(false)
    setLiveDescriptor(null)
    setHint('Starting camera...')

    async function init() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStage('error')
        setHint('Camera requires HTTPS or localhost.')
        return
      }
      try {
        const [stream] = await Promise.all([
          navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
            audio: false,
          }),
          loadFaceModels(),
        ])
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => {})
        }
        verifyRef.current = { matchCount: 0, bestMatch: null, startedAt: Date.now() }
        setStage(mode === 'enroll' ? 'ready' : 'verifying')
        setHint(
          mode === 'enroll'
            ? 'Center your face, confirm below, and click Save.'
            : 'Look at the camera to verify your face...'
        )
      } catch (err) {
        if (!cancelled) {
          setStage('error')
          setHint(
            err?.name === 'NotAllowedError'
              ? 'Camera permission denied. Please allow camera access.'
              : 'Could not access camera. Please check your device.'
          )
        }
      }
    }

    void init()
    return () => {
      cancelled = true
      stopCamera()
    }
  }, [open, mode])

  useEffect(() => {
    if (!open || (stage !== 'ready' && stage !== 'verifying')) return undefined
    let active = true

    async function tick() {
      if (!active) return
      try {
        const res = await detectSingleFace(videoRef.current)
        if (!active) return

        if (res.status === 'none') {
          setFaceReady(false)
          setHint('Position your face inside the oval.')
        } else if (res.status === 'multiple') {
          setFaceReady(false)
          setHint('Only one person should be in frame.')
        } else if (res.status === 'ok') {
          setFaceReady(true)
          setLiveDescriptor(res.descriptor)

          if (mode === 'enroll') {
            setHint('Face ready. Confirm below and click Save.')
          } else if (stage === 'verifying') {
            const v = verifyRef.current
            const dist = euclideanDistance(descriptor, res.descriptor)
            if (dist <= FACE_MATCH_THRESHOLD) {
              v.matchCount += 1
              if (!v.bestMatch || dist < v.bestMatch.dist) {
                v.bestMatch = { dist, descriptor: res.descriptor }
              }
              if (dist <= 0.44 || v.matchCount >= 2) {
                setStage('matched')
                setHint('Face verified! Completing punch...')
                const photo = captureSnapshot()
                stopCamera()
                setStage('saving')
                try {
                  await onVerified?.({ face_descriptor: v.bestMatch.descriptor, face_photo: photo })
                  onClose?.()
                } catch (err) {
                  setStage('mismatch')
                  setHint(messageFromError(err) || 'Punch failed. Please try again.')
                }
                return
              }
              setHint('Matching face...')
            } else {
              v.matchCount = 0
              if (Date.now() - v.startedAt > 3500) {
                setStage('mismatch')
                setHint('Face did not match. Adjust lighting and try again.')
                return
              }
              setHint('Verifying face...')
            }
          }
        }
      } catch {
        // Ignore transient frame errors while video initializes
      }
      if (active) {
        timerRef.current = setTimeout(tick, 100)
      }
    }

    timerRef.current = setTimeout(tick, 60)
    return () => {
      active = false
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [open, stage, mode, descriptor, onVerified, onClose])

  async function handleEnroll() {
    if (!liveDescriptor) {
      toast.error('Position your face inside the oval first.')
      return
    }
    if (!enrollConfirmed) {
      toast.error('Please confirm this is your own face.')
      return
    }
    const capturedDescriptor = liveDescriptor
    const photo = captureSnapshot()
    setStage('saving')
    setHint('Saving face...')
    try {
      const { data } = await api.post('/api/attendance/enroll-face/', {
        face_descriptor: capturedDescriptor,
      })
      onEnrolled?.(data)
    } catch (err) {
      setStage('ready')
      toast.error(messageFromError(err))
      setHint('Could not save face. Please try again.')
      return
    }

    if (punchType) {
      stopCamera()
      setHint('Face saved! Completing punch...')
      try {
        await onVerified?.({ face_descriptor: capturedDescriptor, face_photo: photo })
        onClose?.()
      } catch {
        // onVerified already surfaces the punch error toast
        toast.success('Face saved successfully.')
        onClose?.()
      }
    } else {
      toast.success('Face saved successfully.')
      stopCamera()
      onClose?.()
    }
  }

  function handleRetry() {
    verifyRef.current = { matchCount: 0, bestMatch: null, startedAt: Date.now() }
    setStage(mode === 'enroll' ? 'ready' : 'verifying')
    setHint(
      mode === 'enroll'
        ? 'Center your face, confirm below, and click Save.'
        : 'Look at the camera to verify your face...'
    )
  }

  if (!open) return null

  const title =
    mode === 'enroll'
      ? 'Register Authorized Face'
      : punchType === 'check_out'
        ? 'Face Verification — Clock Out'
        : 'Face Verification — Clock In'

  const statusPill =
    stage === 'matched' || stage === 'saving'
      ? { label: 'Verified', cls: 'bg-emerald-500/90 text-white' }
      : stage === 'mismatch' || stage === 'error'
        ? { label: 'Action needed', cls: 'bg-rose-500/90 text-white' }
        : faceReady
          ? { label: 'Face detected', cls: 'bg-brand-600/90 text-white' }
          : { label: 'Scanning...', cls: 'bg-slate-900/75 text-slate-200' }

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm sm:p-4">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400">
              <Camera size={17} />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white sm:text-base">{title}</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {mode === 'enroll' ? 'One-time face setup' : 'Live face verification'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera()
              onClose?.()
            }}
            className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3 p-4 sm:p-5">
          {mode === 'enroll' && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>One-time setup: Use your own real face — it will be locked for future Clock-In/Out.</span>
            </div>
          )}

          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-950 ring-1 ring-slate-200/70 dark:ring-slate-800">
            <video
              ref={videoRef}
              muted
              playsInline
              className="h-full w-full -scale-x-100 object-cover"
            />
            <div className="pointer-events-none absolute left-3 top-3 z-10">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md ${statusPill.cls}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${faceReady ? 'bg-white animate-pulse' : 'bg-slate-400'}`} />
                {statusPill.label}
              </span>
            </div>
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div
                className={`h-44 w-36 rounded-full border-2 transition-all duration-200 sm:h-52 sm:w-40 ${
                  stage === 'matched'
                    ? 'border-emerald-400 shadow-[0_0_0_9999px_rgba(2,6,23,0.45)]'
                    : faceReady
                      ? 'border-brand-400 shadow-[0_0_0_9999px_rgba(2,6,23,0.45)]'
                      : 'border-white/50 shadow-[0_0_0_9999px_rgba(2,6,23,0.58)]'
                }`}
              />
            </div>
            {(stage === 'initializing' || stage === 'saving') && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-slate-950/65 text-white backdrop-blur-[2px]">
                <Loader2 className="h-7 w-7 animate-spin" />
                <span className="text-xs font-medium">{stage === 'saving' ? 'Processing...' : 'Loading camera...'}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
            {stage === 'matched' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
            ) : (
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
            )}
            <span>{hint}</span>
          </div>

          {mode === 'enroll' && stage === 'ready' && (
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
              <input
                type="checkbox"
                checked={enrollConfirmed}
                onChange={(e) => setEnrollConfirmed(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span>I confirm this is my own face.</span>
            </label>
          )}

          {(mode === 'enroll' && stage === 'ready') || stage === 'mismatch' || stage === 'error' ? (
            <div className="flex items-center justify-end gap-2 pt-0.5">
              {mode === 'enroll' && stage === 'ready' && (
                <button
                  type="button"
                  disabled={!faceReady || !enrollConfirmed}
                  onClick={() => void handleEnroll()}
                  className="btn-primary w-full justify-center disabled:opacity-50"
                >
                  Capture &amp; Save Face
                </button>
              )}
              {(stage === 'mismatch' || stage === 'error') && (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="btn-primary w-full justify-center gap-1.5"
                >
                  <RefreshCw size={15} />
                  Try Again
                </button>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  )
}
