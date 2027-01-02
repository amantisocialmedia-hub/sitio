// Origen declarado por el enlace, nunca una prueba de pago ni de atribución de Google.
const key = 'amanti_campaign_v1'
const ttl = 30 * 60 * 1000
export function campaignCode(value: unknown): string {
  return typeof value === 'string' && /^(google|instagram|whatsapp|facebook):(sin-id|se_vale_tener_ganas|[0-9]{1,20})(:[0-9]{1,20})?$/.test(value) ? value : ''
}
export function landingCode(search: string): string {
  const q = new URLSearchParams(search)
  const source = q.get('utm_source')?.toLowerCase()
  const medium = q.get('utm_medium')?.toLowerCase()
  const google = (source === 'google' && (medium === 'cpc' || medium === 'ppc')) ||
    (!source && !!q.get('gclid'))
  if (!google && !['instagram','facebook','whatsapp'].includes(source || '')) return ''
  const id = [q.get('utm_id'), q.get('utm_campaign')].find(v => v && /^(se_vale_tener_ganas|[0-9]{1,20})$/.test(v))
  const ad = q.get('utm_content')
  return campaignCode((google ? 'google' : source) + ':' + (id || 'sin-id') +
    (google && ad && /^[0-9]{1,20}$/.test(ad) ? ':' + ad : ''))
}
export function rememberCampaign(search: string, accepted: boolean) {
  try {
    const code = landingCode(search)
    if (!accepted || (!code && new URLSearchParams(search).has('utm_source'))) sessionStorage.removeItem(key)
    else if (code) sessionStorage.setItem(key, JSON.stringify({ code, time: Date.now() }))
  } catch { /* El almacenamiento es opcional. */ }
}
export function campaignHeaders(): Record<string,string> {
  try {
    const entry = JSON.parse(sessionStorage.getItem(key) || 'null')
    const age = Date.now() - entry?.time
    const code = campaignCode(entry?.code)
    if (age >= 0 && age < ttl && code) return { 'x-amanti-campaign': code }
    sessionStorage.removeItem(key)
  } catch { /* El pago debe funcionar también en modo privado. */ }
  return {}
}
export function campaignLabel(raw: unknown) {
  const [source, id, ad] = campaignCode(raw).split(':')
  const name = ({google:'Google Ads',instagram:'Instagram',whatsapp:'WhatsApp',facebook:'Facebook'} as Record<string,string>)[source]
  return name ? [name, id !== 'sin-id' && id, ad && 'Anuncio ' + ad].filter(Boolean).join(' · ') : ''
}
