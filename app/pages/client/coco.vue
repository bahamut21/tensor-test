<script setup type="ts">
import { link } from '#build/ui';

const logger = useClientLogger('coco-client')

useHead({
  script: [
    {
      key: 'tensorflow-js',
      src: 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@latest/dist/tf.min.js',
      defer: true,
      onload:() => initTensorFlow()
    },
    {
      key: 'tensorflow-coco',
      src: 'https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd',
      defer: true,
      onload:() => initCocoModel()
    }
  ]
})

const webcam = ref(null);
const liveView = ref(null);
const demos = ref(null);
const webcamButton = ref(null);
const cocoSsdModel = ref(null);

onMounted(() => {
    // Check if webcam access is supported.
    const supported = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    if (supported) {
        logger.info('webcam access is supported by your browser');
    } else {
        logger.warn('webcam access is not supported by your browser');
    }
    
});


const enableCam = async (event) => {
      // Only continue if the COCO-SSD has finished loading.
  if (!cocoSsdModel.value) {
    logger.warn('COCO-SSD model has not finished loading yet.');
    return;
  }
  try {
    event.target.classList.add('removed'); // Hide the button once clicked.
    await activateWebcam();
    const model = await cocoSsdModel.value.load();
    logger.info('COCO-SSD model loaded successfully.');
    demos.value.classList.remove('ninvisible');
    await predictWebcam(model);
  } catch (error) {
    logger.error('Error loading COCO-SSD model:', error);
  }
}

const activateWebcam = async (constraints={ video: true }) => { // parameters to force video but not audio.
    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      webcam.value.srcObject = stream;
    //   webcam.value.on('loadeddata', predictWebcam);
    } catch (error) {
      logger.error('Error accessing webcam:', error);
    }
}


const predictWebcam = async (model) => {
  if (!model) {
    logger.warn('COCO-SSD model has not finished loading yet.');
    return;
  }
  const predictions = await model.detect(webcam.value);
  // Here you can handle the predictions, e.g., draw bounding boxes on the video.
  drawPredictions(predictions);
  requestAnimationFrame(() => predictWebcam(model));
}

const drawPredictions = (predictions) => {
  const liveViewElement = liveView.value;
  // Clear any previous drawings.
  console.log('Clearing previous canvas elements...', liveViewElement.firstChild.tagName);
  Array.from(liveViewElement.children).filter(child => child.tagName === 'CANVAS').forEach(canvas => liveViewElement.removeChild(canvas));
  predictions.forEach(prediction => {
    if (prediction.score < 0.7) return; // Skip low-confidence predictions.
    const [x, y, width, height] = prediction.bbox;
    const canvas = document.createElement('canvas');
    canvas.width = webcam.value.width;
    canvas.height = webcam.value.height;
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.pointerEvents = 'none'; // Allow clicks to pass through the canvas.
    // canvas.style.backgroundColor = 'rgba(255, 111, 0, 0.85)';
    canvas.style.border = '1px dashed rgba(255, 255, 255, 0.7)';
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#FF6F00';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);
    ctx.font = '16px Arial';
    ctx.fillStyle = '#FF6F00';
    ctx.fillText(`${prediction.class} (${(prediction.score * 100).toFixed(1)}%)`, x, y > 10 ? y - 5 : 10);
    liveViewElement.appendChild(canvas);
  });
}

const initTensorFlow = () => {
  if (window?.tf) {
    logger.info(`TensorFlow.js library loaded with version ${window.tf.version.tfjs}`)
  }
}

const initCocoModel = () => {
  if (window?.cocoSsd) {
    cocoSsdModel.value = window.cocoSsd;
    logger.info(`COCO-SSD model initialized with version ${window.cocoSsd?.version || 'unknown'}`)
  }
}
</script>

<template>
  <UCard>
    <template #header>
      <UHeading>Front COCO-SSD Page (Client)</UHeading>
      <UText>Multiple object detection using pre trained model in TensorFlow.js.</UText>
    </template>
    <UText>Wait for the model to load before clicking the button to enable the webcam - at which point it will become visible to use.</UText>
    
    <section ref="demos" class="ninvisible">
  
      <UText>Hold some objects up close to your webcam to get a real-time classification! When ready click "enable webcam" below and accept access to the webcam when the browser asks (check the top left of your window)</UText>
      
      <div ref="liveView" class="camView">
          <video ref="webcam" autoplay muted width="640" height="480"></video>
          <UButton ref="webcamButton" @click="enableCam">Enable Webcam</UButton>
      </div>
    </section>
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

.removed {
  display: none;
}

.ninvisible {
  opacity: 0.2;
}

.camView {
  position: relative;
  float: left;
  width: calc(100% - 20px);
  margin: 10px;
  cursor: pointer;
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