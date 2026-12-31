<script setup lang="ts">
import editorial from '~/data/editorialSeo.json'
import { categoryPath } from '~/utils/seoPaths'

const route = useRoute()
const { products, categories, peso, subcatBySlug, bySubcategory } = useProducts()

const selectedCats = ref<string[]>([])
const selectedSub = ref('') // subcategoría activa (slug), p.ej. ?sub=bala-vibradora
const onlyAmanti = ref(false)
const priceMin = ref<number | null>(null)
const priceMax = ref<number | null>(null)
const sort = ref('relevancia')
const q = ref('')
const quick = ref('') // chip rápido: '' | 'top' | 'nuevos'
const showFilters = ref(false) // toggle de filtros en móvil (en desktop el aside siempre se muestra)

// Selección por tipo de producto a partir de Top ventas de Platanomelón MX y Cake.
const marketPicks = [
  "rosa-loving-joy",
  "duo-vibrating-super-ring",
  "entice-isabella",
  "ovo-s2",
  "ultra-power-bullet-8",
  "ovo-r6-remote-violet-4053856998270",
  "invincible-pink",
  "posh-7-function-lover-s-remote-716770075703",
  "jack-rabbit-advanced",
  "wet-flavored-lubricant-strawberry-3-1-oz-716222264044"
]
function setQuick(v: string) {
  const { sub, seleccion, pagina, ...rest } = route.query
  const next = quick.value === v ? '' : v
  selectedSub.value = ''
  quick.value = next
  navigateTo({ path: '/tienda', query: next ? { ...rest, seleccion: next } : rest })
}

// Bloquea el scroll del fondo mientras el bottom-sheet de filtros está abierto (móvil).
// Al CERRAR los filtros, vuelve al inicio para mostrar los resultados desde arriba (antes el
// scroll quedaba hasta el fondo de la página tras filtrar — reporte de Raúl, jul-2026).
const filterToggle=ref<HTMLButtonElement|null>(null)
const filterPanel=ref<HTMLElement|null>(null)
function resizeFilters(){
  if(window.innerWidth>980 && showFilters.value)showFilters.value=false
}
onMounted(()=>window.addEventListener('resize',resizeFilters))
onBeforeUnmount(()=>window.removeEventListener('resize',resizeFilters))
function filterKey(e:KeyboardEvent){
  if(!showFilters.value || !filterPanel.value)return
  if(e.key==='Escape'){showFilters.value=false;return}
  if(e.key!=='Tab')return
  const nodes=Array.from(filterPanel.value.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),a[href],select')).filter(n=>n.getClientRects().length)
  const first=nodes[0],last=nodes[nodes.length-1]
  if(first && document.activeElement===(e.shiftKey?first:last)){
    e.preventDefault()
    const target=e.shiftKey?last:first
    target.focus()
  }
}
watch(showFilters, (v) => {
  if (!import.meta.client) return
  document.body.style.overflow = v ? 'hidden' : ''
  nextTick(()=>{
    if(v){
      filterPanel.value?.scrollTo({top:0})
      filterPanel.value?.querySelector<HTMLButtonElement>('.filters-x')?.focus({preventScroll:true})
    }else if(window.innerWidth<=980){
      filterToggle.value?.focus({preventScroll:true})
      window.scrollTo({top:0})
    }
  })
})
onBeforeUnmount(() => { if (import.meta.client) document.body.style.overflow = '' })

// La marca casa real es 'AMANTI Select' (el resto son marcas de fabricante).
const amantiCount = computed(() => products.filter(p => p.brand === 'AMANTI Select').length)

// Sincroniza con la URL (?cat= / ?sub= / ?q=)
function syncFromRoute() {
  const pick = route.query.seleccion
  quick.value = pick === 'top' || pick === 'nuevos' ? pick : ''
  const cat = route.query.cat as string | undefined
  const sub = (route.query.sub as string) || ''
  selectedSub.value = sub
  // Si llega ?sub= sin ?cat=, deriva la categoría desde la subcategoría. Solo cuando la
  // subcategoría vive en UNA categoría: si es transversal (p.ej. "Oral", que cruza
  // lubricantes y parejas), fijar una dejaría fuera a la otra mitad de sus productos.
  const subDef = sub ? subcatBySlug(sub) : undefined
  const subCat = typeof subDef?.category === 'string' ? subDef.category : undefined
  selectedCats.value = cat ? [cat] : (subCat ? [subCat] : [])
  q.value = (route.query.q as string) || ''
}
syncFromRoute()
watch(() => route.query, syncFromRoute)

// Al aplicar/cambiar un filtro (categoría, subcategoría, chip rápido o marca), regresa al inicio
// de la página. Antes, al encoger la lista el scroll se quedaba hasta el fondo — "a veces te
// manda hasta acá abajo" / "te regresa hasta mero abajo" (reporte de Raúl, jul-2026).
watch(
  () => [selectedCats.value.join(','), selectedSub.value, quick.value, onlyAmanti.value].join('|'),
  () => { if (import.meta.client) nextTick(() => window.scrollTo({ top: 0 })) },
)

const counts = computed(() => {
  const m: Record<string, number> = {}
  for (const c of categories) m[c.slug] = products.filter(p => p.category === c.slug).length
  return m
})

const curated=['whisper-micro-heated-purple-716770050205','rosa-loving-joy','ultra-power-bullet-8','ovo-s2','classic-probe-716770002433','teardrop-716770064714']
const priorityOf=(slug:string)=>curated.includes(slug)?curated.indexOf(slug):curated.length
const filtered = computed(() => {
  let list = products.slice()
  if (selectedCats.value.length) list = list.filter(p => selectedCats.value.includes(p.category))
  // Filtro de subcategoría: muestra SOLO los productos de esa subcategoría (no toda la categoría).
  if (selectedSub.value) {
    const sub = subcatBySlug(selectedSub.value)
    if (sub) list = list.filter(p => matchesSub(p, sub))
  }
  if (onlyAmanti.value) list = list.filter(p => p.brand === 'AMANTI Select')
  if (quick.value === 'top') list = list.filter(p => !p.agotado && marketPicks.includes(p.slug)).sort((a,b) => marketPicks.indexOf(a.slug) - marketPicks.indexOf(b.slug))
  if (quick.value === 'nuevos') list = list.filter(p => !p.agotado && p.badge === 'nuevo').reverse()
  // Parte la consulta en palabras y las pide todas, sin acentos. Ver utils/buscar.ts:
  // antes era un includes() de la frase completa y «Lubricante coco» daba cero.
  if (q.value) list = list.filter(p => coincideBusqueda(p, q.value))
  if (typeof priceMin.value==='number') list = list.filter(p => p.price >= priceMin.value!)
  if (typeof priceMax.value==='number') list = list.filter(p => p.price <= priceMax.value!)
  switch (sort.value) {
    case 'top': list.sort((a,b) => (marketPicks.indexOf(a.slug) < 0 ? Infinity : marketPicks.indexOf(a.slug)) - (marketPicks.indexOf(b.slug) < 0 ? Infinity : marketPicks.indexOf(b.slug))); break
    case 'nuevos': list.sort((a,b) => products.indexOf(b) - products.indexOf(a)); break
    case 'precio-asc': list.sort((a, b) => a.price - b.price); break
    case 'precio-desc': list.sort((a, b) => b.price - a.price); break
    case 'az': list.sort((a, b) => a.name.localeCompare(b.name)); break
    case 'za': list.sort((a, b) => b.name.localeCompare(a.name)); break
  }
  if(sort.value==='relevancia' && !quick.value && !q.value) list.sort((a,b)=>priorityOf(a.slug)-priorityOf(b.slug))
  return sort.value==='relevancia'?list.sort((a,b)=>Number(!!a.agotado)-Number(!!b.agotado)):list
})

// Busqueda del sitio -> GA4 / Pixel. Se dispara aqui y no en la cabecera porque TODA
// busqueda escrita acaba en /tienda?q= (la lupa y el Enter hacen push a esta ruta), y asi
// tambien cuenta la que llega por un enlace pegado o al recargar. El ultimo termino se
// guarda para no repetir el evento cuando se toca otro filtro con la busqueda puesta.
const { search: trackSearch } = useAnalytics()
let ultimaBusqueda = ''
watch(q, (term) => {
  if (!import.meta.client) return
  const t = (term || '').trim()
  if (!t || t === ultimaBusqueda) return
  ultimaBusqueda = t
  trackSearch(t, filtered.value.length)
}, { immediate: true })

const title = computed(() => {
  if (quick.value === 'top') return 'Más vendidos'
  if (quick.value === 'nuevos') return 'Novedades'
  if (q.value) return `Resultados: “${q.value}”`
  if (selectedSub.value) {
    const sub = subcatBySlug(selectedSub.value)
    if (sub) return sub.label
  }
  if (selectedCats.value.length === 1) return categories.find(c => c.slug === selectedCats.value[0])?.name || 'Tienda'
  return 'Juguetes Sexuales'
})
const blurb = computed(() => {
  if (quick.value === 'top') return 'Una selección de Amanti inspirada en los tipos de juguetes más vendidos en otras tiendas de México.'
  if (quick.value === 'nuevos') return 'Las últimas incorporaciones a la tienda, listas para descubrir.'
  if (selectedCats.value.length === 1) return categories.find(c => c.slug === selectedCats.value[0])?.blurb || ''
  return 'Descubre el universo del placer en AMANTI: vibradores, juguetes para parejas, lubricantes y más. Calidad, discreción y mucha variedad — sin tabúes.'
})

const pages: Record<string, { title: string; description: string; guide: string }> = editorial.categories
const collection = computed(() => {
  if (q.value || selectedSub.value || selectedCats.value.length !== 1) return
  const slug = selectedCats.value[0]
  if (Object.hasOwn(pages, slug)) return pages[slug]
})
const guide = computed(() => {
  const slug = collection.value?.guide
  return slug && Object.hasOwn(editorial.articles, slug)
    ? { slug, title: editorial.articles[slug as keyof typeof editorial.articles].title }
    : null
})
const shopTitle = computed(() => {
  const generic = !quick.value && !q.value && !selectedSub.value && !selectedCats.value.length
  return (collection.value?.title || (generic ? 'Juguetes sexuales y bienestar íntimo en México' : title.value)) + ' — AMANTI'
})
const summary = computed(() => collection.value?.description || blurb.value)
useSeoMeta({
  title: () => shopTitle.value,
  description: () => summary.value,
  ogTitle: () => shopTitle.value,
  ogDescription: () => summary.value,
  ogType: 'website',
})

function toggleCat(slug: string) {
  selectedSub.value = '' // al tocar categorías manualmente, sale del filtro de subcategoría
  selectedCats.value = selectedCats.value.includes(slug)
    ? selectedCats.value.filter(s => s !== slug)
    : [...selectedCats.value, slug]
}
function clearAll() {
  sort.value='relevancia'
  if (Object.keys(route.query).length || route.path!=='/tienda') navigateTo('/tienda')
  selectedCats.value = []; selectedSub.value = ''; onlyAmanti.value = false; quick.value = ''
  priceMin.value = null; priceMax.value = null; q.value = ''
}
// Selección directa desde los chips de categoría siempre visibles: una categoría a la vez
// (lo que el usuario espera al tocar "Vibradores", "Dildos", etc.).
function pickCat(slug: string) {
  selectedSub.value = ''
  quick.value = ''
  onlyAmanti.value = false
  selectedCats.value = slug ? [slug] : []
}

// Conservar el tramo explorado al volver de una ficha dentro de la misma visita.
const batch = 24
const requestedPage = computed(()=>Math.max(1,Math.min(Math.ceil(filtered.value.length/batch),Math.floor(Number(route.query.pagina)||1))))
const start = computed(()=>(requestedPage.value-1)*batch)
const windowState = useState('amanti-catalog-window', () => ({key:'', limit:batch}))
const viewKey = computed(()=>JSON.stringify([start.value,selectedCats.value,selectedSub.value,q.value,quick.value,onlyAmanti.value,priceMin.value,priceMax.value,sort.value]))
const limit = computed(()=>windowState.value.key===viewKey.value ? windowState.value.limit : batch)
const visibleProducts = computed(()=>filtered.value.slice(start.value,start.value+limit.value))
const remaining = computed(()=>filtered.value.length-start.value-visibleProducts.value.length)
const catalogRouter=useRouter()
const nextLink=computed(()=>catalogRouter.resolve({path:route.path,query:{...route.query,pagina:String(requestedPage.value+Math.ceil(visibleProducts.value.length/batch))}}).href)
const alternative=computed(()=>q.value && !filtered.value.length ? busquedaAlternativa(products,q.value) : '')
const grid = ref<HTMLElement>()
async function moreProducts(){
  const first = visibleProducts.value.length
  windowState.value={key:viewKey.value,limit:first+batch}
  await nextTick()
  const link=grid.value?.children[first]?.querySelector('a')
  link?.focus({preventScroll:true})
  link?.scrollIntoView({block:'start'})
}
const activeFilters=computed(()=>selectedCats.value.length+Number(onlyAmanti.value)+Number(!!selectedSub.value)+Number(priceMin.value!=null&&String(priceMin.value)!=='')+Number(priceMax.value!=null&&String(priceMax.value)!==''))
</script>

<template>
<div class="wrap collection" id="catalog-start">
<section class="glass">
<div>
<h1>{{ title==='Juguetes Sexuales'?'¿Qué se te antoja?':tituloPortada(title) }}</h1>
<p aria-live="polite">{{filtered.length}} {{filtered.length===1?'producto':'productos'}}</p></div>
<img src="/home/cristal/duo.webp" alt="">
</section>
<div class="edits">
<button :class="{on:!quick&&!activeFilters&&!q}" @click="clearAll">Todo</button>
<button :class="{on:quick==='top'}" @click="setQuick('top')">Más vendidos</button>
<button :class="{on:quick==='nuevos'}" @click="setQuick('nuevos')">Novedades</button>
<details><summary>Categorías</summary><div><NuxtLink v-for="c in categories" :key="c.slug" :to="categoryPath(c.slug)" @click="($event.currentTarget as HTMLElement).closest('details')?.removeAttribute('open');pickCat(c.slug)">{{tituloPortada(c.name)}}</NuxtLink></div></details><div class="toolbar">
          <button type="button" class="filterbtn" ref="filterToggle" aria-controls="filter-panel" :aria-expanded="showFilters" @click="showFilters = !showFilters">{{ showFilters ? 'Ocultar filtros' : activeFilters ? 'Filtros ('+activeFilters+')' : 'Filtrar' }}</button>
          
          <label for="sort">Ordenar por:</label>
          <select id="sort" v-model="sort">
            <option value="relevancia">Más relevantes</option>
            <option value="top">Más vendidos</option>
            <option value="nuevos">Novedades</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
            <option value="az">Alfabético A-Z</option>
            <option value="za">Alfabético Z-A</option>
          </select>
        </div></div>
    <!-- overlay del bottom-sheet de filtros (solo móvil) -->
    <div v-if="showFilters" class="filters-bg" @click="showFilters = false"></div>

    <div class="shoplayout">
      <!-- sidebar: en desktop fijo; en móvil bottom-sheet que abre el botón "Filtrar" -->
      <aside class="filters" ref="filterPanel" id="filter-panel" :tabindex="showFilters?-1:0" @keydown="filterKey" aria-label="Filtros de productos" :class="{ open: showFilters }">
        <div class="filters-head"><b>Filtros</b><button class="filters-x" @click="showFilters = false" aria-label="Cerrar filtros">✕</button></div>
        <div class="fgroup">
          <h4>Categorías</h4>
          <label v-for="c in categories" :key="c.slug" class="fopt">
            <input type="checkbox" :checked="selectedCats.includes(c.slug)" @change="toggleCat(c.slug)" />
            {{ tituloPortada(c.name) }}<span class="cnt">({{ counts[c.slug] }})</span>
          </label>
        </div>
        <div class="fgroup">
          <h4>Marca</h4>
          <label class="fopt"><input type="checkbox" v-model="onlyAmanti" /> AMANTI Select <span class="cnt">({{ amantiCount }})</span></label>
        </div>
        <div class="fgroup">
          <h4>Precio</h4>
          <div class="pricerow">
            <input type="number" min="0" inputmode="decimal" placeholder="$ min" aria-label="Precio mínimo" v-model.number="priceMin" />
            <span>—</span>
            <input type="number" min="0" inputmode="decimal" placeholder="$ max" aria-label="Precio máximo" v-model.number="priceMax" />
          </div>
        </div>
        <div class="fgroup filters-foot">
          <button class="btn magenta block filters-apply" @click="showFilters = false">Ver {{ filtered.length }} producto{{ filtered.length === 1 ? '' : 's' }}</button>
          <button class="btn outline block" @click="clearAll">Limpiar filtros</button>
        </div>
      </aside>

      <!-- main -->
      <div>
        

        <div v-if="filtered.length" ref="grid" class="grid bloom-grid">
          <ProductCard v-for="(p, i) in visibleProducts" :key="p.slug" :product="p" :priority="i < 4" v-reveal :data-reveal-index="i % 8" />
        </div>
        <div v-else class="emptybox">
          <h3>{{q ? 'No encontramos esa búsqueda' : 'No hay coincidencias'}}</h3>
          <p style="opacity:.7;margin:8px 0 16px">{{q ? 'Prueba con otra palabra o revisa los filtros.' : 'Prueba otro rango de precios o quita un filtro.'}}</p>
          <NuxtLink v-if="alternative" class="other-search" :to="{path:'/tienda',query:{q:alternative}}" @click="priceMin=null;priceMax=null;onlyAmanti=false">Buscar “{{alternative}}” →</NuxtLink>
          <NuxtLink to="/tienda" class="btn outline" @click="clearAll">Ver todo</NuxtLink>
        </div>
        <div v-if="filtered.length>batch" class="catalog-more">
          <NuxtLink v-if="start" :to="{path:route.path,query:{...route.query,pagina:undefined}}">Desde el inicio</NuxtLink>
          <p role="status"><span v-if="start">{{start+1}}–</span>{{start+visibleProducts.length}} de {{filtered.length}} productos</p>
          <progress :value="start+visibleProducts.length" :max="filtered.length" aria-label="Productos en pantalla"></progress>
          <a v-if="remaining" :href="nextLink" class="btn outline" @click.prevent="moreProducts">Ver {{Math.min(batch,remaining)}} más</a>
          <a v-else href="#catalog-start">Volver arriba ↑</a>
        </div>
      </div>
    </div>

    <p v-if="guide" class="collection-guide">
      <NuxtLink :to="'/blog/' + guide.slug">Guía de Amanti · {{ guide.title }} →</NuxtLink>
    </p>

    <!-- mini-FAQ de la tienda (confianza + SEO, sin muro de texto) -->
    <section class="section" style="padding:30px 0 6px">
      <div class="faq" style="max-width:820px;margin:0 auto">
        <details><summary>¿El envío es discreto?</summary><p>Sí. Tu pedido llega en caja sin marca, con remitente genérico. Nadie sabrá qué contiene.</p></details>
        <details><summary>¿Qué materiales usan los juguetes?</summary><p>Los materiales varían según el modelo. Consulta la ficha de cada producto para conocer su composición y la <NuxtLink to="/blog/limpieza-y-cuidado">guía de limpieza y cuidado</NuxtLink> para saber cómo conservarlo.</p></details>
        <details><summary>Es mi primera vez, ¿cuál me recomiendan?</summary><p>Haz nuestro <NuxtLink to="/quiz" style="color:var(--magenta);text-decoration:underline">quiz de 4 preguntas</NuxtLink> y te recomendamos tu match ideal, o escríbenos por WhatsApp sin pena.</p></details>
      </div>
    </section>
  </div>
</template>

<style scoped>
.collection-guide { text-align: center; margin: 24px auto 0; max-width: 820px; line-height: 1.6; }
.collection-guide a { color: var(--purple, #5E1B33); text-decoration: underline; text-underline-offset: 4px; }
/* Fila de categorías siempre visible (chips con scroll horizontal en móvil). */
.catrow {
  display: flex; gap: 8px; overflow-x: auto; padding: 2px 0 12px; margin: 0 0 4px;
  scrollbar-width: none; -webkit-overflow-scrolling: touch;
}
.catrow::-webkit-scrollbar { display: none; }
.catchip {
  flex: 0 0 auto; display: inline-flex; align-items: center; gap: 6px;
  padding: 9px 15px; border-radius: 999px; border: 1px solid #E7D8CC;
  background: #fff; color: var(--purple, #5E1B33);
  font-family: inherit; font-weight: 600; font-size: .9rem; line-height: 1;
  cursor: pointer; white-space: nowrap;
  transition: background .15s ease, border-color .15s ease, color .15s ease;
}
.catchip:hover { border-color: var(--magenta, #E8503A); }
.catchip.on {
  background: var(--purple, #5E1B33); color: #fff; border-color: var(--purple, #5E1B33);
}
.catchip-emo { font-size: 1.05rem; }
.catalog-more{display:grid;justify-items:center;gap:10px;padding:28px 0;font-size:14px}
.catalog-more progress{height:6px;accent-color:#e95c34;margin-bottom:8px}
.catalog-more button{min-height:44px}
.bloom-grid :deep(.pthumb){scroll-margin-top:90px}
@media(max-width:980px){
  .filters:not(.open){visibility:hidden;pointer-events:none}
  .filters.open{visibility:visible}
  .filters .filters-x{min-height:44px;min-width:44px}
}
</style>
