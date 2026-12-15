<script setup lang="ts">
const logger = useClientLogger('coco-client')

useHead({
  script: [
    {
      key: 'tensorflow-js',
      src: 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@latest/dist/tf.min.js',
      defer: true,
      onload: () => initTensorFlow()
    },
    {
      key: 'tensorflow-coco',
      src: 'https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd',
      defer: true,
      onload: () => initCocoModel()
    }
  ]
})

const canvasRef: Ref<HTMLCanvasElement | null> = ref(null)
const webcam: Ref<HTMLVideoElement | null> = ref()
const webcamMediaStream: Ref<MediaStream | null> = ref(null)
const cocoSsdModel: Ref<any | null> = ref(null)
const model: Ref<any | null> = ref(null)

const camViewStyle = computed(() => ({
  opacity: model.value && webcamMediaStream.value ? '1' : '0.2',
  position: 'relative',
  float: 'left',
  width: 'calc(100% - 20px)',
  margin: '10px',
  cursor: 'pointer'
}))

const canvasStyle = computed(() => ({
  position: 'absolute',
  top: '0',
  left: '0',
  pointerEvents: 'none',
  border: '1px dashed rgba(255, 255, 255, 0.7)',
  width: '640px',
  height: '480px'
}))

onMounted(() => {
  // Check if webcam access is supported.
  const supported = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
  if (supported) {
    logger.info('webcam access is supported by your browser')
  } else {
    logger.warn('webcam access is not supported by your browser')
  }
})

const enableCam = async () => {
  // Only continue if the COCO-SSD has finished loading.
  if (!cocoSsdModel.value) {
    logger.warn('COCO-SSD model has not finished loading yet.')
    return
  }
  try {
    logger.info('COCO-SSD model loaded successfully.')
    await activateWebcam()
    const loadedModel = await cocoSsdModel.value.load()
    model.value = loadedModel
    await predictWebcam(loadedModel)
  } catch (error) {
    logger.error('Error loading COCO-SSD model:', error)
  }
}

const activateWebcam = async (constraints = { video: true }) => { // parameters to force video but not audio.
  try {
    const stream: MediaStream = await navigator.mediaDevices.getUserMedia(constraints)
    webcamMediaStream.value = stream
    console.log('Webcam stream activated:', webcamMediaStream)
    //   webcam.value.on('loadeddata', predictWebcam);
  } catch (error) {
    logger.error('Error accessing webcam:', error)
  }
}

const predictWebcam = async (model) => {
  if (!webcam.value) return
  const predictions = await model.detect(webcam.value)
  drawPredictions(predictions)
  setTimeout(() => requestAnimationFrame(() => predictWebcam(model)), 2000) // Yield to the event loop to allow UI updates.
  // requestAnimationFrame(() => predictWebcam(model))
}

const drawPredictions = (predictions: Array<{ class: string, score: number, bbox: [number, number, number, number] }>) => {
  predictions.forEach(({ score, class: className, bbox }) => {
    if (score < 0.66) return // Skip low-confidence predictions.
    const [x, y, width, height] = bbox
    const ctx = canvasRef.value.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvasRef.value.width || 640, canvasRef.value.height || 480)
    ctx.strokeRect(x, y, width, height)
    ctx.fillText(`${className} (${(score * 100).toFixed(1)}%)`, x, y > 10 ? y - 5 : 10)
    Object.assign(ctx, {
      strokeStyle: '#FF6F00',
      lineWidth: 2,
      font: '16px Arial',
      fillStyle: '#FF6F00'
    })
  })
}

const initTensorFlow = () => {
  if (window?.tf) {
    logger.info(`TensorFlow.js library loaded with version ${window.tf.version.tfjs}`)
  }
}

const initCocoModel = () => {
  if (window?.cocoSsd) {
    cocoSsdModel.value = window.cocoSsd
    logger.info(`COCO-SSD model initialized with version ${window.cocoSsd?.version || 'unknown'}`)
  }
}
</script>

<template>
  <UCard
    title="Front COCO-SSD Page"
    description="Multiple object detection using pre trained model in TensorFlow.js."
    class="mx-auto p-4 flex flex-col items-center"
  >
    <div
      ref="liveView"
      :style="camViewStyle"
    >
      <canvas
        v-if="webcamMediaStream"
        ref="canvasRef"
        width="640"
        height="480"
        :style="canvasStyle"
      />
      <video
        v-if="webcamMediaStream"
        ref="webcam"
        autoplay
        muted
        width="640"
        height="480"
        :srcObject="webcamMediaStream"
      />
      <div v-else>
        <p>Hold some objects up close to your webcam to get a real-time classification! When ready click "enable webcam" below and accept access to the webcam when the browser asks (check the top left of your window)</p>
        <div class="justify-self-center">
          <UIcon
            name="ic:twotone-lens"
            class="size-18 text-error-500"
            @click="enableCam"
          />
        </div>
      </div>
    </div>
  </UCard>
</template>
