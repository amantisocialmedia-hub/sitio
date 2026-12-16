// Etiquetas de presentación. Los filtros conservan los nombres y rutas del catálogo.
const etiquetas: Record<string, string> = {
  Masturbadores: 'Placer masculino',
  Dildos: 'Formas y texturas',
  'Pocket Pussy': 'De bolsillo',
  'Masturbador Vibrador': 'Con vibración',
  'Masturbador Con App': 'Con aplicación',
  'Huevo Masturbador': 'Formato huevo',
  'Muñecas Y Torsos': 'Siluetas',
  '★ Porn Stars': 'Colección de autor',
  'Anillos Para Pene': 'Anillos íntimos',
  'Fundas Para Pene': 'Fundas íntimas',
  'Dildo Doble Penetración': 'Doble estímulo',
  'Monster Dildo': 'Tallas XL',
}
export function tituloPortada(nombre: string) {
  return etiquetas[nombre] ?? nombre.replace(/^Dildo /, '')
}
