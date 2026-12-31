<script setup lang="ts">
import {fitsQuizBudget} from '~/utils/quizBudget'
const { products } = useProducts()
useHead({ title: 'Encuentra tu match — AMANTI' })
useSeoMeta({
  description: 'Responde 4 preguntas y te recomendamos tu juguete ideal. Sin pena, sin tabúes — a tu manera.',
})

interface Answers { who: string; vibe: string; exp: string; budget: string }
const answers = reactive<Answers>({ who: '', vibe: '', exp: '', budget: '' })

const steps = [
  { key: 'who' as const, q: '¿Para quién es?', sub: 'Sin pena — esto queda entre tú y nosotros.', options: [
    { val: 'mi', label: 'Para mí' },
    { val: 'pareja', label: 'En pareja' },
    { val: 'sorpresa', label: 'Sorpréndeme' },
  ] },
  { key: 'vibe' as const, q: '¿Qué te llama hoy?', sub: 'Elige la vibra que más te late.', options: [
    { val: 'suave', label: 'Suave y sensual' },
    { val: 'intenso', label: 'Intenso' },
    { val: 'explorar', label: 'Explorar algo nuevo' },
    { val: 'discreto', label: 'Discreto y silencioso' },
  ] },
  { key: 'exp' as const, q: '¿Tu experiencia?', sub: 'Todos empezamos en algún punto.', options: [
    { val: 'principiante', label: 'Es mi primera vez' },
    { val: 'medio', label: 'Algo de experiencia' },
    { val: 'experto', label: 'Ya sé lo que me gusta' },
  ] },
  { key: 'budget' as const, q: '¿Tu presupuesto?', sub: 'Hay opciones increíbles en todos los rangos.', options: [
    { val: 'bajo', label: 'Hasta $500' },
    { val: 'medio', label: '$500 – $1,500' },
    { val: 'alto', label: 'Lo mejor, sin límite' },
  ] },
]

const stepIdx = ref(0)
const done = ref(false)
const progress = computed(() => Math.round(((done.value ? steps.length : stepIdx.value) / steps.length) * 100))

function choose(key: keyof Answers, val: string) {
  answers[key] = val
  if (stepIdx.value < steps.length - 1) stepIdx.value++
  else { done.value = true; saveAnswers(answers) } // guarda para personalizar el home
}
function back() {
  if (done.value) done.value = false
  else if (stepIdx.value > 0) stepIdx.value--
}
function restart() {
  stepIdx.value = 0
  done.value = false
  ;(Object.keys(answers) as (keyof Answers)[]).forEach((k) => (answers[k] = ''))
}

// Scoring compartido con la personalización del home (usePersonalization).
const { saveAnswers } = usePersonalization()
const matches = computed(() =>
  products.filter(p=>fitsQuizBudget(p,answers.budget)).map((p) => ({ p, s: scoreProduct(p, answers) })).sort((a, b) => b.s - a.s).slice(0, 3).map((x) => x.p),
)

// Cierra el bucle descubrir→comprar: añade el match #1 y abre el mini-carrito.
const cart = useCartStore()
const matchAdded = ref(false)
function addMatch() {
  const p = matches.value[0]
  if (!p || p.agotado) return
  cart.addItem({ slug: p.slug, name: p.name, price: p.price, emoji: p.emoji, bg: p.bg })
  matchAdded.value = true
  setTimeout(() => (matchAdded.value = false), 1400)
  if (import.meta.client) window.dispatchEvent(new CustomEvent('cart:add'))
}
</script>

<template>
  <div class="quiz-wrap">
    <div class="quiz-card">
      <div class="quiz-top">
        <NuxtLink to="/" class="quiz-brand">amanti</NuxtLink>
        <div class="quiz-bar"><div class="quiz-fill" :style="{ width: progress + '%' }"></div></div>
      </div>

      <Transition name="qfade" mode="out-in">
        <!-- preguntas -->
        <div v-if="!done" :key="stepIdx" class="quiz-step">
          <span class="quiz-eyebrow">Pregunta {{ stepIdx + 1 }} de {{ steps.length }}</span>
          <h1>{{ steps[stepIdx].q }}</h1>
          <p class="quiz-sub">{{ steps[stepIdx].sub }}</p>
          <div class="quiz-opts">
            <button
              v-for="o in steps[stepIdx].options"
              :key="o.val"
              class="quiz-opt" :aria-label="o.label"
              :class="{ on: answers[steps[stepIdx].key] === o.val }"
              @click="choose(steps[stepIdx].key, o.val)"
            >
              
              <span class="qo-label">{{ o.label }}</span>
            </button>
          </div>
          <button v-if="stepIdx > 0" class="quiz-back" @click="back">← Atrás</button>
        </div>

        <!-- resultado -->
        <div v-else key="result" class="quiz-result">
          <span class="quiz-eyebrow">Selección Amanti</span>
          <h1>{{ matches.length ? 'A tu ritmo' : 'Probemos otro presupuesto' }}</h1>
          <p class="quiz-sub">{{matches.length?'Elegimos estas opciones según tus respuestas.':'Por ahora no hay opciones disponibles en ese rango.'}}</p>
          <div class="quiz-grid grid">
            <ProductCard v-for="p in matches" :key="p.slug" :product="p"  />
          </div>
          <div class="quiz-actions">
            <button v-if="matches.length" class="btn magenta" :class="{ added: matchAdded }" @click="addMatch">{{ matchAdded ? 'Añadido al carrito' : 'Añadir la primera opción' }}</button>
            <NuxtLink to="/tienda" class="btn outline">Ver toda la tienda</NuxtLink>
            <button class="btn outline" @click="restart">Repetir</button>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.quiz-wrap { min-height: 70vh; display: grid; place-items: center; padding: 36px 18px 70px; }
.quiz-card { width: 100%; max-width: 720px; background: #fff; border: 1px solid #F0E0D4; border-radius: 22px; padding: 34px 32px 38px; box-shadow: 0 40px 80px -50px rgba(91, 42, 134, .5); }
.quiz-top { display: flex; align-items: center; gap: 16px; margin-bottom: 26px; }
.quiz-brand { font-family: var(--fs); font-size: 1.7rem; color: var(--purple); flex: none; }
.quiz-bar { flex: 1; height: 8px; border-radius: 999px; background: #EFE0D4; overflow: hidden; }
.quiz-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, var(--magenta), var(--pink)); transition: width .4s var(--ease-out); }
.quiz-eyebrow { font-family: var(--fb); font-weight: 700; font-size: .78rem; letter-spacing: .12em; text-transform: uppercase; color: var(--magenta); }
.quiz-step h1, .quiz-result h1 { font-size: clamp(1.7rem, 4vw, 2.5rem); margin: 8px 0 6px; }
.quiz-sub { opacity: .72; margin-bottom: 24px; max-width: 48ch; }
.quiz-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.quiz-opt { display: flex; align-items: center; gap: 14px; padding: 18px 20px; border: 2px solid #EEDfD4; border-radius: 14px; background: #fff; cursor: pointer; font-family: inherit; font-size: 1.02rem; font-weight: 600; color: var(--purple); text-align: left; transition: border-color .16s, transform .16s, box-shadow .16s; }
.quiz-opt:hover { border-color: var(--magenta); transform: translateY(-3px); box-shadow: 0 16px 30px -20px rgba(232, 80, 58, .5); }
.quiz-opt.on { border-color: var(--magenta); background: #FFF3EE; }
.qo-emo { font-size: 1.7rem; }
.quiz-back { margin-top: 22px; background: none; border: none; color: var(--magenta); font-weight: 700; cursor: pointer; font-size: .92rem; }
.quiz-grid { margin: 8px 0 24px; }
.quiz-actions { display: flex; gap: 12px; flex-wrap: wrap; }
.qfade-enter-active, .qfade-leave-active { transition: opacity .28s ease, transform .3s var(--ease-out); }
.qfade-enter-from { opacity: 0; transform: translateY(10px); }
.qfade-leave-to { opacity: 0; transform: translateY(-8px); }
@media (max-width: 560px) { .quiz-opts { grid-template-columns: 1fr; } .quiz-card { padding: 24px 20px 30px; } .quiz-grid.grid { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) { .qfade-enter-active, .qfade-leave-active { transition: opacity .12s; } .qfade-enter-from, .qfade-leave-to { transform: none; } }
.quiz-card{background:linear-gradient(120deg,#fff6ed,#fffdf9);border-color:#f3d9cc}
.quiz-opts .quiz-opt{border-width:1px;border-radius:18px;justify-content:space-between;font:500 16px/1.4 system-ui,sans-serif}
.quiz-opt::after{content:'→';color:#c33b24}
.quiz-grid.grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
@media(max-width:680px){.quiz-grid.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.quiz-grid.grid > :nth-child(3):last-child{grid-column:1/-1;width:calc(50% - 6px);justify-self:center}.quiz-card{padding:18px 12px}.quiz-wrap{padding-inline:8px}.quiz-actions>*{width:100%}}
@media(max-width:370px){.quiz-grid.grid > :nth-child(3):last-child{width:100%}.quiz-grid.grid{grid-template-columns:1fr}}
</style>
