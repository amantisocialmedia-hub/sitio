// Encuadres exclusivos de las fichas. Los índices se refieren a las imágenes
// originales del catálogo, que también se usan en la portada y el carrito.
type Frame = [left: number, top: number, right: number, bottom: number]
interface Shot {
  source: number | string
  width: number
  height: number
  frame: Frame
  label: string
  outline?: string
}
export type StudioPhoto = Omit<Shot, 'source'> & { src: string }

function shot(source: Shot['source'], width: number, height: number, frame: Frame, label = 'Producto', outline?: string): Shot {
  return { source, width, height, frame, label, outline }
}

const pack = (w: number, h = w) => shot(0, w, h, [0, 0, w, h], 'Presentación original')

// En estas dos fotos el producto está dentro de un blíster. Mostramos su
// silueta real sobre blanco y la foto completa en la siguiente miniatura.
const classic = 'M223 527 Q230 504 239 480 Q257 426 280 336 Q297 257 312 224 Q329 192 356 181 Q373 175 376 197 Q376 216 347 327 Q314 440 299 513 L289 547 Q286 556 257 549 Q225 539 223 527Z'
const teardrop = 'M336 156 Q354 134 371 155 Q385 178 370 236 Q364 254 343 292 Q306 364 298 418 L288 487 L272 532 Q269 539 242 531 Q216 522 216 515 L231 464 Q233 457 249 427 Q275 380 288 294 Q299 196 336 156Z'

const frames: Record<string, Shot[]> = {
  '4061504001128': [
    shot('1.png',880,880,[264,125,614,757]), shot('2.png',880,880,[0,0,880,880],'Detalle de la punta'), pack(550),
  ],
  '716770002433': [shot(0,600,600,[209,164,391,567],'Producto',classic), pack(600)],
  '716770064714': [shot(0,600,600,[200,131,395,551],'Producto',teardrop), pack(600)],
  '716770050205': [
    shot('1.jpg',1280,1280,[332,36,970,1154]), shot('2.jpg',1280,1280,[0,0,1280,1280],'Medidas'),
    shot('3.jpg',1280,1280,[0,0,1280,1280],'Compartimento de las pilas'), shot('4.jpg',1280,1280,[0,0,1280,1280],'Presentación original'),
  ],
  '716222264044': [shot(0,904,908,[318,63,585,844],'Presentación original'), shot(0,904,908,[294,529,607,849],'Detalle de la etiqueta')],
  '716770041104': [shot(0,550,550,[347,168,432,515]), pack(550)],
  '716770070005': [shot(1,1600,1600,[636,34,969,1520]), pack(1600)],
  '716770055859': [shot(1,424,600,[0,200,424,398]), pack(600)],
  '716770057624': [shot(1,800,1132,[207,0,594,1132]), pack(800,1132)],
  '603912323726': [
    shot('1.jpg',1932,2500,[530,104,1384,2402]), shot('2.jpg',1932,2500,[38,630,1896,1791],'Vista lateral'),
    shot(1,480,800,[11,250,472,551],'Detalle de la base'), shot('3.jpg',1932,2500,[0,0,1932,2500],'Presentación original'),
  ],
  '716770033291': [shot(0,800,800,[530,20,674,713]), pack(800)],
  '716770093493': [shot(0,648,800,[271,365,645,684]), pack(648,800)],
  '716770074652': [shot(0,800,800,[510,227,657,760]), pack(800)],
  '716770087126': [shot(0,647,652,[411,201,573,551]), pack(647,652)],
  '716770066848': [shot(0,800,800,[522,148,667,708]), pack(800)],
  '815768012468': [shot(0,550,550,[297,265,493,550]), pack(550)],
  '716770056429': [shot(1,560,560,[4,150,556,434]), pack(560)],
  '716770074003': [shot(0,800,800,[513,299,661,730]), pack(800)],
  '716770065841': [shot(1,800,800,[40,198,762,652]), shot(0,550,550,[360,130,456,515],'Vista frontal'), pack(550)],
  '716770085412': [shot('1.jpg',1280,1280,[405,20,1016,1260]), shot('2.jpg',1280,1280,[0,0,1280,1280],'Presentación original')],
  '716770088567': [shot(0,750,750,[492,180,656,735]), pack(750)],
  '716770062710': [shot(1,700,700,[46,218,668,610],'Conjunto completo'), shot(2,700,700,[104,18,603,684],'Vista frontal'), pack(750)],
  '716770060051': [shot('1.jpg',1280,1280,[508,30,775,1187]), shot('2.jpg',1280,1280,[80,420,1200,856],'Vista lateral'), shot('3.jpg',1280,1280,[0,0,1280,1280],'Presentación original')],
  '4053856997679': [shot(1,800,800,[278,131,559,661],'Vista frontal'), shot(2,800,800,[246,123,512,659],'Vista lateral'), shot(3,800,800,[279,124,508,665],'Vista posterior'), shot(0,800,800,[185,104,616,689],'Presentación original')],
  '716770025289': [shot(0,1500,1500,[628,582,1405,1321],'Conjunto completo'), pack(1500)],
  '716770088642': [shot(1,445,591,[126,0,302,591]), shot(0,700,800,[241,102,460,697],'Presentación original')],
  '818631028917': [shot(1,800,800,[287,8,490,797]), pack(800)],
  '603912759617': [shot(0,550,550,[317,204,541,476],'Conjunto completo'), pack(550)],
  '716222215060': [shot(0,800,800,[300,83,499,742]), shot(0,800,800,[275,463,524,712],'Detalle de la etiqueta')],
  '716770060068': [shot(0,550,550,[346,156,441,504]), pack(550)],
}

export function studioGallery(product?: { sku?: string, images?: string[] }): StudioPhoto[] | undefined {
  const sku = product?.sku
  const images = product?.images
  if (!sku || !frames[sku] || !images?.length) return
  const result: StudioPhoto[] = []
  for (const { source, ...photo } of frames[sku]) {
    const src = typeof source === 'number' ? images[source] : `/products/estudio/${sku}-${source}`
    // Si el catálogo sustituye la foto, no aplicar un encuadre de otra toma.
    if (!src || (typeof source === 'number' && !src.includes(`-${sku}_${source + 1}.`))) return
    result.push({ src, ...photo })
  }
  return result
}
