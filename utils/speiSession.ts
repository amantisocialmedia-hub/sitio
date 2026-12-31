type Receipt = { id:string; concept:string; total:number }
export type PendingSpei = Receipt & { basket:string }

export async function basketDigest(snapshot:string) {
  try {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(snapshot))
    return Array.from(new Uint8Array(hash), n=>n.toString(16).padStart(2,'0')).join('')
  } catch { return '' }
}

// Keep a reference for notifications only. Never restore bank details or payment status from storage.
export function pendingReference({id, concept, total}:Receipt, basket:string):PendingSpei {
  return {id,concept,total,basket}
}

export function readPending(raw:string|null):PendingSpei|null {
  if(!raw) return null
  try {
    const {id,concept,total,basket}=JSON.parse(raw)
    if(typeof id!=='string'||!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)
      || typeof concept!=='string' || (!/^[1-9]\d{4}$/.test(concept) && concept!==folioSpei(id))
      || !Number.isFinite(total)||total<=0
      || typeof basket!=='string'||(basket!==''&&!/^[a-f0-9]{64}$/.test(basket)))return null
    return pendingReference({id,concept,total},basket)
  } catch {return null}
}

export function sameBasket(pending:PendingSpei, digest:string, total:number) {
  return !!digest && digest===pending.basket && total===pending.total
}

export function folioSpei(id:string){return 'AM'+id.replace(/-/g,'').slice(0,12).toUpperCase()}
