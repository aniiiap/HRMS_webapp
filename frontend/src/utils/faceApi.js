import * as faceapi from '@vladmandic/face-api'

const MODEL_URL = '/models/face-api'
export const FACE_MATCH_THRESHOLD = 0.50

let modelsPromise = null

export function loadFaceModels() {
  if (!modelsPromise) {
    modelsPromise = Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
    ]).catch((err) => {
      modelsPromise = null
      throw err
    })
  }
  return modelsPromise
}

function pointDist(a, b) {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.hypot(dx, dy)
}

function eyeAspectRatio(eye) {
  if (!eye || eye.length < 6) return 0.3
  const v1 = pointDist(eye[1], eye[5])
  const v2 = pointDist(eye[2], eye[4])
  const h = pointDist(eye[0], eye[3])
  if (!h) return 0.3
  return (v1 + v2) / (2 * h)
}

export function computeEyeAspectRatio(landmarks) {
  const left = eyeAspectRatio(landmarks.getLeftEye())
  const right = eyeAspectRatio(landmarks.getRightEye())
  return (left + right) / 2
}

export function euclideanDistance(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return Infinity
  let sum = 0
  for (let i = 0; i < a.length; i += 1) {
    const d = a[i] - b[i]
    sum += d * d
  }
  return Math.sqrt(sum)
}

export async function detectSingleFace(videoEl) {
  if (!videoEl || videoEl.readyState < 2) return { status: 'loading' }
  const detections = await faceapi
    .detectAllFaces(
      videoEl,
      new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 })
    )
    .withFaceLandmarks(true)
    .withFaceDescriptors()

  if (!detections || detections.length === 0) return { status: 'none' }
  if (detections.length > 1) return { status: 'multiple' }

  const d = detections[0]
  const ear = computeEyeAspectRatio(d.landmarks)
  const nose = d.landmarks.getNose()?.[3]
  return {
    status: 'ok',
    descriptor: Array.from(d.descriptor),
    ear,
    noseX: nose ? nose.x / (videoEl.videoWidth || 1) : 0.5,
  }
}
