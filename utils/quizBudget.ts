export function fitsQuizBudget(product:{price:number;agotado?:boolean},budget:string) {
  if(product.agotado || !Number.isFinite(product.price) || product.price<=0)return false
  if(budget==='bajo')return product.price<=500
  if(budget==='medio')return product.price>=500 && product.price<=1500
  return true
}
