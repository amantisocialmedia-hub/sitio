// Short labels from the catalog description only. Explicit specifications take priority.
export function displayFeatures(p:{features?:string[];description?:string}){
  if(p.features?.length)return p.features
  const copy=p.description||''
  if(copy.includes('Dos balas en un mismo conjunto'))return ['Dos balas']
  if(copy.includes('El diseño de conejo combina dos puntos'))return ['Dos puntos de contacto']
  if(copy.includes('Su forma de varita permite dirigir el masaje'))return ['Varita con mango']
  if(copy.includes('Su silueta ovalada'))return ['Forma ovalada']
  if(copy.includes('Un formato pequeño que ocupa poco espacio'))return ['Tamaño compacto']
  if(copy.includes('Un formato de esferas'))return ['Diseño de esferas']
  if(copy.includes('El diseño tipo plug se distingue por su base'))return ['Diseño con base']
  if(copy.includes('El formato de bala concentra la vibración'))return ['Vibración localizada']
  return []
}
