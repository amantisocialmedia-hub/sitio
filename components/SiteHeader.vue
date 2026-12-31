<script setup lang="ts">
const route = useRoute()
const homeLinks = [
  { label: 'Tienda', to: '/tienda' },
  { label: 'Primera vez', to: '/blog/guia-para-principiantes#elige' },
  { label: 'En pareja', to: '/tienda?cat=parejas' },
  { label: 'Más vendidos', to: '/tienda?seleccion=top' },
  { label: 'Novedades', to: '/tienda?seleccion=nuevos' },
]
const isFloralHome = computed(() => true)
const nombreMenu = (nombre: string) => isFloralHome.value ? tituloPortada(nombre) : nombre
const cart = useCartStore()
const wishlist = useWishlistStore()
const router = useRouter()
const { user } = useAuth()

const showDiscreta = ref(true)
const drawerOpen = ref(false)
const q = ref('')
const searchOpen = ref(false)
const searchInput = ref<HTMLInputElement>()
async function toggleSearch() {
  searchOpen.value = !searchOpen.value
  if (searchOpen.value) {
    await nextTick()
    searchInput.value?.focus()
  }
}
watch(() => route.path, () => { searchOpen.value = false })

// Pop del badge al cambiar el carrito / favoritos.
const cartBump = ref(false)
const wishBump = ref(false)
let ct: ReturnType<typeof setTimeout>, wt: ReturnType<typeof setTimeout>
watch(() => cart.totalItems, () => { cartBump.value = true; clearTimeout(ct); ct = setTimeout(() => (cartBump.value = false), 320) })
watch(() => wishlist.count, () => { wishBump.value = true; clearTimeout(wt); wt = setTimeout(() => (wishBump.value = false), 320) })

// Modo discreto (botón 👁) + barra superior con mensajes rotativos.
const { on: discreetOn, toggle: toggleDiscreet, init: initDiscreet } = useDiscreet()
const discretaMsgs = [
  'Entrega 100% discreta · empaque neutro 📦',
  '+235 reseñas reales ★ 4.9',
  'Hecho en México, sin tabúes 🇲🇽',
  'Pregúntanos lo que sea por WhatsApp 💬',
]
const discretaIdx = ref(0)
let di: ReturnType<typeof setInterval>
function onKey(e: KeyboardEvent) { if (e.key === 'Escape' && discreetOn.value) toggleDiscreet() }

// Header estilo Cake: en móvil se esconde al bajar y reaparece al subir (así deja de tapar el
// producto al hacer scroll — reporte de Raúl, jul-2026). Solo aplica en móvil (ver main.css).
const navHidden = ref(false)
let lastY = 0
function onScroll() {
  const y = window.scrollY || 0
  if (y < 120) navHidden.value = false             // cerca del top: siempre visible
  else if (y > lastY + 6) navHidden.value = true   // bajando → se esconde
  else if (y < lastY - 6) navHidden.value = false  // subiendo → reaparece
  lastY = y
}
onMounted(() => {
  initDiscreet()
  di = setInterval(() => { discretaIdx.value = (discretaIdx.value + 1) % discretaMsgs.length }, 4500)
  window.addEventListener('keydown', onKey)
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => {
  clearInterval(di)
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('scroll', onScroll)
})

function goSearch() {
  drawerOpen.value = false
  searchFocused.value = false
  const term=q.value.trim()
  searchOpen.value=false
  router.push({ path: '/tienda', query: term ? { q: term } : {} })
}

// Buscador instantáneo: resultados en vivo mientras se escribe (catálogo en cliente).
const { products, peso, bySubcategory, subcategories: subs } = useProducts()
const searchFocused = ref(false)
const results = computed(() => {
  const t = q.value.trim().toLowerCase()
  if (t.length < 2) return []
  // Mismo comparador que la tienda (utils/buscar.ts). Antes este miraba la
  // categoria pero NO la descripcion, y como ahi viven los sabores, «coco» no
  // devolvia nada.
  return products
    .filter(p => coincideBusqueda(p, t))
    .sort((a,b)=>Number(!!a.agotado)-Number(!!b.agotado))
    .slice(0, 6)
})
const alternative=computed(()=>results.value.length ? '' : busquedaAlternativa(products,q.value))
const showResults = computed(() => searchFocused.value && q.value.trim().length >= 2)
// Elegir un resultado del pop sin pasar por /tienda?q=: esa busqueda no la ve nadie mas,
// asi que se registra aqui. Es ademas la que mas dice, porque acabo en clic.
const { search: trackSearch } = useAnalytics()
function pickResult() {
  trackSearch(q.value, results.value.length)
  searchFocused.value = false
  q.value = ''
}
function onSearchBlur() { setTimeout(() => { searchFocused.value = false }, 160) }

// Mega-menú estilo Cake. Los rótulos de subcategoría se resuelven contra la taxonomía
// del catálogo (composables/useProducts). El menú es DINÁMICO: una subcategoría solo
// aparece si tiene al menos 1 producto (ver `mega`), y al elegirla se filtra SOLO sus
// productos vía /tienda?cat=&sub= (ver itemHref).
const subByLabel = new Map(subs.map(s => [s.label, s]))

const megaBase = [
  {
    label: 'Juguetes Sexuales', to: '/tienda',
    items: ['Vibradores', 'Masturbadores', 'Dildos', 'Anales', 'Lubricantes', 'Oral', 'Succionadores', 'Anillos Para Pene', 'Fundas Para Pene', 'Juguetes BDSM', 'Kegel', 'Accesorios'],
  },
  {
    label: 'Vibradores', to: '/tienda?cat=vibradores',
    items: ['Vibrador Conejo', 'Bala Vibradora', 'Vibrador Butterfly', 'Calzón Vibrador', 'Vibrador Punto G', 'Vibrador Con App', 'Vibrador Control Remoto', 'Dedal Vibrador', 'Vibrador Con Empuje', 'Huevo Vibrador', 'Vibrador Masajeador', 'Vibrador Para Parejas', 'Vibrador Con Succionador', 'Succionador De Clítoris', 'Vibradores Anales'],
  },
  {
    label: 'Masturbadores', to: '/tienda?cat=masturbadores',
    items: ['Pocket Pussy', 'Masturbador Vibrador', 'Masturbador Con App', 'Huevo Masturbador', 'Bombas De Vacío', 'Muñecas Y Torsos', 'Masajeador De Próstata', 'Fundas Y Extensiones', '★ Porn Stars'],
  },
  {
    label: 'Dildos', to: '/tienda?cat=dildos',
    items: ['Dildo Realista', 'Dildo Vibrador', 'Dildo Con Ventosa', 'Dildo Strap-On', 'Dildo Strapless', 'Dildo Control Remoto', 'Dildo Anal', 'Dildo Doble Penetración', 'Dildo Eyaculador', 'Dildo Hueco', 'Dildo De Cristal', 'Monster Dildo'],
  },
  // Lencería OCULTA del menú (QA jul-2026): la categoría no existe en el catálogo (0
  // productos) y el rótulo mandaba a /tienda completa ("dildos bajo Lencería").
  // Para reactivarla: descomentar cuando haya productos reales con category 'lenceria'
  // (y dar de alta sus subcategorías en composables/useProducts.ts).
  // {
  //   label: 'Lencería', to: '/tienda',
  //   items: ['Disfraces', 'Femenina', 'Masculina', 'Trajes De Baño'],
  // },
  {
    label: 'Blog', to: '/blog', blog: true,
    items: ['Tips Sexuales', 'Salud Sexual', 'Juguetes Sexuales', 'Estilo De Vida', 'Relaciones Y Amores'],
  },
  { label: 'Quiz', to: '/quiz', items: [] as string[] },
]

// Oculta las subcategorías sin productos (las del Blog no dependen del catálogo).
const mega = computed(() => megaBase.map(m => ({
  ...m,
  items: (m as { blog?: boolean }).blog
    ? m.items
    : m.items.filter((it) => {
        const sub = subByLabel.get(it)
        return sub ? bySubcategory(sub.slug).length > 0 : false
      }),
})))

// Resuelve cada rótulo a su URL real de catálogo. Subcategoría con palabras clave →
// /tienda?cat=X&sub=Y (filtra SOLO sus productos); categoría completa → /tienda?cat=X.
function itemHref(m: { label: string; to: string; blog?: boolean }, it: string) {
  if (m.blog) return '/blog'
  const sub = subByLabel.get(it)
  if (!sub) return m.to
  // Subcategoría transversal (varias categorías): solo ?sub=. Un ?cat= volvería a recortar
  // el resultado a una sola categoría y tiraría la mitad de sus productos.
  if (Array.isArray(sub.category)) return `/tienda?sub=${sub.slug}`
  const base = `/tienda?cat=${sub.category}`
  return sub.keywords?.length ? `${base}&sub=${sub.slug}` : base
}
</script>

<template>
  <div v-if="isFloralHome && CAMPANA.activa" class="floral-announcement">{{ CAMPANA_PCT }}% de descuento · Tu precio ya lo incluye</div>
  <div v-else-if="isFloralHome" class="home-benefits"><span>Envío 100% discreto</span><span>Envíos a todo México</span><span>Pago seguro</span></div>
  <div v-else class="strip0"></div>
  <header class="nav" :class="{ 'nav--hidden': navHidden && !searchOpen, 'nav--floral': isFloralHome }">
    <div class="nav-in">
      <NuxtLink to="/" class="logo" aria-label="AMANTI — Inicio">
        <span class="logo-iso" aria-hidden="true"></span>
        <span class="logo-word">AMANTI<span class="logo-r" aria-hidden="true">®</span></span>
      </NuxtLink>

      <ul v-if="isFloralHome" class="menu boutique-menu">
        <li v-for="link in homeLinks" :key="link.to"><NuxtLink :to="link.to" :class="{current:route.fullPath===link.to}">{{ link.label }}</NuxtLink></li>
      </ul>
      <ul v-else class="menu">
        <li v-for="m in mega" :key="m.label">
          <NuxtLink :to="m.to">{{ nombreMenu(m.label) }}</NuxtLink>
          <div v-if="m.items.length" class="dropdown">
            <NuxtLink v-for="it in m.items" :key="it" :to="itemHref(m, it)">
              {{ nombreMenu(it) }}<span class="chev">›</span>
            </NuxtLink>
          </div>
        </li>
      </ul>

      <div class="nav-right">
        <button v-if="isFloralHome" class="ic home-search" type="button" aria-label="Buscar productos" aria-controls="search-panel" :aria-expanded="searchOpen" @click="toggleSearch">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        </button>
        <NuxtLink to="/cuenta" class="hide-sm">{{ user ? 'Mi cuenta' : 'Entrar' }}</NuxtLink>
        <button class="ic discreet-btn" :class="{ on: discreetOn }" @click="toggleDiscreet" :aria-pressed="discreetOn" :aria-label="discreetOn ? 'Desactivar modo discreto' : 'Activar modo discreto'" title="Modo discreto (oculta lo sensible)">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
            <circle cx="12" cy="12" r="3" />
            <path v-if="discreetOn" d="M4 4l16 16" />
          </svg>
        </button>
        <NuxtLink to="/favoritos" class="ic" aria-label="Favoritos">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 20.5S3.5 15.5 3.5 9.3A4 4 0 0 1 12 7a4 4 0 0 1 8.5 2.3c0 6.2-8.5 11.2-8.5 11.2z" />
          </svg>
          <!-- Los contadores salen de localStorage: el servidor no los conoce. Sin
               ClientOnly el SSR pinta 0 y la hidratación queda desalineada. -->
          <ClientOnly>
            <span v-if="wishlist.count" class="cart-c" :class="{ bump: wishBump }">{{ wishlist.count }}</span>
          </ClientOnly>
        </NuxtLink>
        <NuxtLink to="/carrito" class="ic" aria-label="Carrito">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" />
            <path d="M2.5 3h2.2l2.2 11.6a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.3L20.5 7H5.3" />
          </svg>
          <ClientOnly>
            <span v-if="cart.totalItems" class="cart-c" :class="{ bump: cartBump }">{{ cart.totalItems }}</span>
          </ClientOnly>
        </NuxtLink>
        <button class="burger" @click="drawerOpen = true" aria-label="Menú">☰</button>
      </div>
    </div>
    <!-- Aviso del modo discreto: sin él, en móvil todo queda difuminado "sin explicación"
         (QA). Vive dentro del nav sticky → siempre visible mientras el modo esté activo,
         y tocarlo también desactiva. -->
    <Transition name="dnote">
      <button v-if="discreetOn" class="discreet-note" @click="toggleDiscreet" aria-label="Desactivar modo discreto">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
          <circle cx="12" cy="12" r="3" />
          <path d="M4 4l16 16" />
        </svg>
        <span role="status">Modo discreto activado — toca el ojo o aquí para volver</span>
      </button>
    </Transition>
  </header>

  <div v-if="showDiscreta && !isFloralHome" class="discreta">
    <Transition name="drot" mode="out-in">
      <span class="discreta-rot" :key="discretaIdx">{{ discretaMsgs[discretaIdx] }}</span>
    </Transition>
    <button class="x" @click="showDiscreta = false" aria-label="Cerrar">✕</button>
  </div>

  <div id="search-panel" v-show="!isFloralHome || searchOpen" class="searchrow" :class="{ 'boutique-search': isFloralHome }" @keydown.esc="searchOpen = false">
    <div class="wrap search-with-links">
      <div class="searchbox" :class="{ open: showResults }">
        <input ref="searchInput" v-model="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="Busca por nombre, marca o sensación" aria-label="Buscar productos"
               @keyup.enter="goSearch" @focus="searchFocused = true" @blur="onSearchBlur" />
        <button class="sic" @click="goSearch" aria-label="Buscar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg></button>
        <div v-if="showResults" class="searchpop">
          <NuxtLink v-for="p in results" :key="p.slug" :to="`/tienda/${p.slug}`" class="sr-item" @click="pickResult">
            <span class="sr-th" :style="{ background: p.bg }">
              <img v-if="p.images?.length" :src="p.images[0]" :alt="p.name" loading="lazy" />
              <span v-else>A</span>
            </span>
            <span class="sr-info">
              <span class="sr-name">{{ p.name }}</span>
              <span class="sr-cat">{{ p.brand }}</span>
            </span>
            <span class="sr-price">{{ p.agotado ? 'Agotado' : peso(p.price) }}</span>
          </NuxtLink>
          <div v-if="!results.length" class="sr-empty">Sin coincidencias para “{{ q }}”.<button v-if="alternative" class="other-search" @mousedown.prevent @click="q=alternative;goSearch()">Buscar “{{alternative}}” →</button><button v-else class="other-search" @mousedown.prevent @click="q='';goSearch()">Explorar la tienda →</button></div>
          <button v-else class="sr-all" @click="goSearch">Ver todos los resultados →</button>
        </div>
      </div>
      <SocialLinks class="desktop-links" />
    </div>
  </div>

  <!-- Drawer móvil: acordeón para alcanzar las subcategorías (no solo los rótulos) -->
  <div class="drawer" :class="{ open: drawerOpen }">
    <div class="bg" @click="drawerOpen = false"></div>
    <nav class="panel" aria-label="Menú principal" @keydown.esc="drawerOpen=false">
      <button type="button" class="menu-close" @click="drawerOpen=false">Cerrar ×</button>
      <template v-if="isFloralHome">
        <NuxtLink v-for="link in homeLinks" :key="link.to" :to="link.to" :class="{current:route.fullPath===link.to}" @click="drawerOpen = false">{{ link.label }}</NuxtLink>
      </template>
      <div v-for="m in (isFloralHome ? [] : mega)" :key="m.label" class="drawer-group">
        <details v-if="m.items.length">
          <summary>{{ nombreMenu(m.label) }}</summary>
          <NuxtLink :to="m.to" class="sub" @click="drawerOpen = false">Ver todo {{ nombreMenu(m.label) }}</NuxtLink>
          <NuxtLink v-for="it in m.items" :key="it" :to="itemHref(m, it)" class="sub" @click="drawerOpen = false">{{ nombreMenu(it) }}</NuxtLink>
        </details>
        <NuxtLink v-else :to="m.to" @click="drawerOpen = false">{{ nombreMenu(m.label) }}</NuxtLink>
      </div>
      <NuxtLink to="/cuenta" @click="drawerOpen = false">{{ user ? 'Mi cuenta' : 'Entrar' }}</NuxtLink>
      <NuxtLink to="/favoritos" @click="drawerOpen = false">Favoritos <ClientOnly>({{ wishlist.count }})</ClientOnly></NuxtLink>
      <NuxtLink to="/carrito" @click="drawerOpen = false">Carrito <ClientOnly>({{ cart.totalItems }})</ClientOnly></NuxtLink>
      <SocialLinks />
    </nav>
  </div>
</template>

<style scoped>
.nav.nav--floral{background:#fffaf5!important}
.nav--floral .nav-in{max-width:calc(1260px + 8vw);padding-inline:4vw;height:64px;min-height:0;padding-block:0}
.home-benefits{display:flex;align-items:center;justify-content:center;background:#710b2a;color:#fff8f0;font:500 clamp(10px,2.75vw,13px)/1.4 Arial,sans-serif;padding:5px 3px}
.home-benefits span+span:before{content:'·';margin:0 clamp(4px,1.6vw,20px);color:#ff9468}
.nav.nav--floral .boutique-menu>li>a.current{color:#761032;font-weight:600;text-decoration:underline;text-decoration-color:#ff683f;text-decoration-thickness:2px;text-underline-offset:7px}
.nav--floral .boutique-menu{gap:clamp(2px,1vw,15px)}
@media(max-width:1100px){.nav--floral .boutique-menu>li>a{padding:8px 5px;font-size:14px}}
.boutique-menu>li>a{font:500 15px Arial,sans-serif;text-transform:none;letter-spacing:.01em;padding:12px}
.boutique-search{position:sticky;top:76px;background:#fffaf5;z-index:99;padding:8px 0 14px}
@media(max-width:700px){.boutique-search{top:62px}}
.nav--floral .home-search{background:transparent;border:0;cursor:pointer;padding:0;min-width:26px;min-height:36px;display:inline-flex;align-items:center;justify-content:center}
@media(max-width:700px){
 .nav--floral .nav-in{height:56px}
 .nav--floral .nav-right{gap:8px}
 .nav--floral .logo-word{font-size:17px;letter-spacing:.14em}
 .nav--floral .logo-iso{width:32px}
}
@media(max-width:390px){.nav--floral .logo-iso{display:none}.nav--floral .nav-right{gap:5px}}

.floral-announcement{background:#710b2a;color:#fff8f0;text-align:center;padding:9px 16px;font-size:clamp(12px,1.3vw,18px)}
.nav.nav--floral{background:#fff8f0}
.nav--floral .logo,.nav--floral .logo-word,.nav--floral .menu>li>a,.nav--floral .nav-right>a,.nav--floral .ic,.nav--floral .burger{color:#710b2a}
.nav--floral .logo-iso{background-color:#710b2a}

@media(max-width:560px){ .hide-sm{display:none} }
/* acordeón del drawer */
.drawer-group details summary{
  list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;
  padding:14px 24px;font-family:var(--fh);font-weight:600;color:var(--purple);
  border-bottom:1px solid #F9EFE7;text-transform:uppercase;font-size:.92rem;
}
.drawer-group details summary::-webkit-details-marker{display:none}
.drawer-group details summary::after{content:'+';color:var(--magenta);font-weight:700;font-size:1.2rem}
.drawer-group details[open] summary::after{content:'–'}
.drawer .panel a.sub{
  padding:11px 24px 11px 36px;font-family:var(--fb);font-weight:500;font-size:.88rem;
  text-transform:none;color:var(--purple);background:#FCF6F0;
}
.search-with-links .desktop-links { display:none }
@media (min-width:1081px) {
  .search-with-links { display:flex; gap:18px; align-items:center; justify-content:center }
  .search-with-links .searchbox { flex:1; margin:0 }
  .search-with-links .desktop-links { display:flex; margin:0 }
}
@media(max-width:435px){
.nav.nav--floral .nav-in{padding-inline:3vw;gap:2px}
.nav.nav--floral .nav-right{gap:1px}
.nav.nav--floral .nav-right :is(.ic,.burger){width:clamp(36px,10.6vw,44px);min-width:0;height:44px;padding:0;display:inline-flex;justify-content:center;align-items:center}
.nav.nav--floral .logo-iso{display:none}
}
@media(max-width:345px){.nav.nav--floral .logo-word{font-size:15px;letter-spacing:.1em}}
.searchpop{max-height:min(54dvh,460px);overflow-y:auto;overscroll-behavior:contain}
@media(max-width:480px){.searchbox input{font-size:16px}.sr-name{font-size:14px}}
</style>
