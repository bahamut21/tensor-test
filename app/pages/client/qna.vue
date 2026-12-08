<script setup type="ts">
import * as v from 'valibot'

useHead({
  script: [
    {
      key: 'tensorflow-js',
      src: 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@latest/dist/tf.min.js',
      defer: true,
      onload:() => initTensorFlow()
    },
    {
      key: 'tensorflow-qna',
      src: 'https://cdn.jsdelivr.net/npm/@tensorflow-models/qna',
      defer: true,
      onload:() => initQnaModel()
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
  question: 'What are the real stars of youtube?',
})

const initTensorFlow = () => {
  // Accès via window.tf côté client uniquement
  if (window?.tf) {
    const {tf} = window
    console.log('Version de TensorFlow.js :', tf.version.tfjs)
  }
}

const initQnaModel = () => {
  if (window?.qna) {
    dna.value = window.qna
    console.log('QnA library loaded:', dna.value)
  }
}

const findAnswers = () => {
  if (dna.value) {
    const timeStart = performance.now()
    dna.value.load().then(model => {
      model.findAnswers(state.question, state.searchText).then(answers => {
        const timeEnd = performance.now()
        console.log('Answers found:', answers)
        console.log('Time taken:', timeEnd - timeStart, 'ms')
        console.log('Frame per second:', 1000 / (timeEnd - timeStart))
        answer.value = answers[0]?.text || 'No answer found.'
      })
    })
  }
}
</script>

<template>
  <UCard>
    <template #header>
      <h1>Front Question Answer Page (Client) with QNA</h1>
      <p>This page will use TensorFlow.js for front-end question answering.</p>
    </template>
    <UForm :schema="schema" :state="state" class="space-y-4" @submit="findAnswers">
      <UFormField label="Search Text" name="searchText" size="xl">
        <UInput v-model="state.searchText" placeholder="Enter search text" class="w-full" />
      </UFormField>
      <UFormField label="Question" name="question" size="xl">
        <UInput v-model="state.question" placeholder="Enter your question" class="w-full" />
      </UFormField>
      <UFormField label="Answer" name="answer" size="xl">
        <UInput v-model="answer" placeholder="Answer will appear here" readonly class="w-full" />
      </UFormField>
      <UButton type="submit">Find Answers</UButton>
    </UForm>
  </UCard>
</template>