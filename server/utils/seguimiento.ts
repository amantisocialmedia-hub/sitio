export function rangoReferencia(value: unknown) {
  if (typeof value !== 'string' || value.length>40) return null
  const code=value.trim().replace(/^AM/i,'').replace(/-/g,'').toLowerCase()
  if(!/^(?:[a-f0-9]{12}|[a-f0-9]{32})$/.test(code)) return null
  const uuid=(fill:string)=>code.padEnd(32,fill).replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
  return [uuid('0'),uuid('f')]
}

export function estadoPublico(row:{status:string,shipped_at:string|null,tracking:string|null,shipping_address?:{spei_notice?:string}}){
  const enviado=row.status==='paid' && !!row.shipped_at
  const estado=enviado?'Enviado':row.status==='paid'?'Pago confirmado · En preparación':
    row.status==='cancelled'?'Cancelado':row.status==='refunded'?'Reembolsado':
    row.shipping_address?.spei_notice?'Transferencia en revisión':'Pago pendiente'
  return {estado, guia:enviado?row.tracking:null, salida:enviado?row.shipped_at:null}
}
