export interface CardAttempt {
  orderId:string
  paypalOrderId:string
  basket:string
  total:number
}

export function readCardAttempt(raw:string|null,order:unknown):CardAttempt|null {
  if(!raw||typeof order!=='string'||!order)return null
  try {
    const {orderId,paypalOrderId,basket,total}=JSON.parse(raw)
    if(orderId!==order || typeof paypalOrderId!=='string'||!paypalOrderId
      || typeof basket!=='string'||!Number.isFinite(total)||total<=0)return null
    return {orderId,paypalOrderId,basket,total}
  }catch{return null}
}

export function matchesPaidCart(attempt:CardAttempt,receipt:{paid:boolean;total:number|null},basket:string){
  return receipt.paid===true && receipt.total===attempt.total && !!basket && attempt.basket===basket
}
