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

const webcam: Ref<HTMLVideoElement | null> = ref(null)
const webcamMediaStream: Ref<MediaStream | null> = ref(null)
const liveView: Ref<HTMLElement | null> = ref(null)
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
  requestAnimationFrame(() => predictWebcam(model))
}

const drawPredictions = (predictions: Array<{ class: string, score: number, bbox: [number, number, number, number] }>) => {
  const liveViewElement = liveView.value
  // Clear any previous drawings.
  Array.from(liveViewElement.children).filter(child => child.tagName === 'CANVAS').forEach(canvas => liveViewElement.removeChild(canvas))
  predictions.forEach((prediction) => {
    if (prediction.score < 0.7) return // Skip low-confidence predictions.
    const [x, y, width, height] = prediction.bbox
    const canvas = document.createElement('canvas')
    canvas.width = webcam.value.width
    canvas.height = webcam.value.height
    canvas.style.position = 'absolute'
    canvas.style.top = '0'
    canvas.style.left = '0'
    canvas.style.pointerEvents = 'none' // Allow clicks to pass through the canvas.
    // canvas.style.backgroundColor = 'rgba(255, 111, 0, 0.85)';
    canvas.style.border = '1px dashed rgba(255, 255, 255, 0.7)'
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.strokeStyle = '#FF6F00'
    ctx.lineWidth = 2
    ctx.strokeRect(x, y, width, height)
    ctx.font = '16px Arial'
    ctx.fillStyle = '#FF6F00'
    ctx.fillText(`${prediction.class} (${(prediction.score * 100).toFixed(1)}%)`, x, y > 10 ? y - 5 : 10)
    liveViewElement.appendChild(canvas)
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
  >
    <div
      ref="liveView"
      :style="camViewStyle"
    >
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

<style scoped>
body {
  font-family: helvetica, arial, sans-serif;
  margin: 2em;
  color: #3D3D3D;
}

h1 {
  font-style: italic;
  color: #FF6F00;
}

video {
  display: block;
}

section {
  opacity: 1;
  transition: opacity 500ms ease-in-out;
}

.camView p {
  position: absolute;
  padding: 5px;
  background-color: rgba(255, 111, 0, 0.85);
  color: #FFF;
  border: 1px dashed rgba(255, 255, 255, 0.7);
  z-index: 2;
  font-size: 12px;
}

.highlighter {
  background: rgba(0, 255, 0, 0.25);
  border: 1px dashed #fff;
  z-index: 1;
  position: absolute;
}
</style>
