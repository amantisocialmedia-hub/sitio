import {beforeEach,expect,it,vi} from 'vitest'
import {campaignHeaders,campaignCode,landingCode,campaignLabel,rememberCampaign} from '../../utils/orderCampaign'
const ad='?utm_source=google&utm_medium=cpc&utm_id=123&utm_content=456'
beforeEach(()=>{sessionStorage.clear();vi.useRealTimers()})
it('mantiene campaña y anuncio al navegar',()=>{
  rememberCampaign(ad,true)
  rememberCampaign('',true)
  expect(campaignHeaders()).toEqual({'x-amanti-campaign':'google:123:456'})
  expect(campaignLabel('google:123:456')).toBe('Google Ads · 123 · Anuncio 456')
})
it('sin consentimiento no guarda el origen',()=>{
  rememberCampaign(ad,false)
  expect(campaignHeaders()).toEqual({})
})
it('descarta el identificador de clic y texto libre',()=>{
  expect(landingCode('?gclid=xyz&utm_campaign=nombre')).toBe('google:sin-id')
  expect(campaignCode('google:123:abc')).toBe('')
  expect(landingCode('?utm_source=google&utm_medium=organic')).toBe('')
})
it('sustituye el origen anterior',()=>{
  rememberCampaign(ad,true)
  rememberCampaign('?utm_source=instagram&utm_campaign=se_vale_tener_ganas',true)
  expect(campaignHeaders()['x-amanti-campaign']).toBe('instagram:se_vale_tener_ganas')
  rememberCampaign('?utm_source=unknown',true)
  expect(campaignHeaders()).toEqual({})
})
it('caduca a los 30 minutos',()=>{
  vi.useFakeTimers()
  rememberCampaign(ad,true)
  vi.advanceTimersByTime(1800000)
  expect(campaignHeaders()).toEqual({})
  vi.useRealTimers()
})
