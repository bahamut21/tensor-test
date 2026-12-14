<script setup type="ts">
import * as v from 'valibot'

const logger = useClientLogger('qna-client')

useHead({
  script: [
    {
      key: 'tensorflow-js',
      src: 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@latest/dist/tf.min.js',
      defer: true,
      onload: () => initTensorFlow()
    },
    {
      key: 'tensorflow-qna',
      src: 'https://cdn.jsdelivr.net/npm/@tensorflow-models/qna',
      defer: true,
      onload: () => initQnaModel()
    }
  ]
})

const schema = v.object({
  searchText: v.pipe(v.string(), v.minLength(8, 'Search text is required')),
  question: v.pipe(v.string(), v.minLength(8, 'Question is required'))
})

const answer = ref('')
const dna = ref(null)

const state = reactive({
  searchText: 'we believe cats are the real stars of youtube',
  question: 'What are the real stars of youtube?'
})

const initTensorFlow = () => {
  if (window?.tf) {
    logger.info(`TensorFlow.js library loaded with version ${window.tf.version.tfjs}`)
  }
}

const initQnaModel = () => {
  if (window?.qna) {
    dna.value = window.qna
    logger.info(`QnA model initialized with version ${window.qna?.version || 'unknown'}`)
  }
}

const findAnswers = () => {
  if (dna.value) {
    const timeStart = performance.now()
    dna.value.load().then((model) => {
      model.findAnswers(state.question, state.searchText).then((answers) => {
        const timeEnd = performance.now()
        logger.info(`Time taken: ${timeEnd - timeStart} ms`)
        logger.info(`Answers found: ${JSON.stringify(answers)}`)
        answer.value = answers[0]?.text || 'No answer found.'
      })
    })
  }
}
</script>

<template>
  <UCard
    title="Front Question Answer Page"
    description="Front-end question answering using pre trained model in TensorFlow.js."
  >
    <UForm
      :schema="schema"
      :state="state"
      class="space-y-4"
      @submit="findAnswers"
    >
      <UFormField
        label="Search Text"
        name="searchText"
        size="xl"
      >
        <UInput
          v-model="state.searchText"
          placeholder="Enter search text"
          class="w-full"
        />
      </UFormField>
      <UFormField
        label="Question"
        name="question"
        size="xl"
      >
        <UInput
          v-model="state.question"
          placeholder="Enter your question"
          class="w-full"
        />
      </UFormField>
      <UFormField
        label="Answer"
        name="answer"
        size="xl"
      >
        <UInput
          v-model="answer"
          placeholder="Answer will appear here"
          readonly
          class="w-full"
        />
      </UFormField>
      <UButton type="submit">
        Find Answers
      </UButton>
    </UForm>
  </UCard>
</template>
