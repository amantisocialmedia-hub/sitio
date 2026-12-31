import {scoreProduct} from '../../composables/usePersonalization'
import {it,expect} from 'vitest'
import {fitsQuizBudget as fits} from '../../utils/quizBudget'
it('solo recomienda productos disponibles y con precio',()=>{
  expect(fits({price:250,agotado:true},'bajo')).toBe(false)
  expect(fits({price:0},'alto')).toBe(false)
})
it('respeta los límites elegidos',()=>{
  const prices=[197,500,501,1500,1501]
  expect(prices.filter(price=>fits({price},'bajo'))).toEqual([197,500])
  expect(prices.filter(price=>fits({price},'medio'))).toEqual([500,501,1500])
  expect(prices.filter(price=>fits({price},'alto'))).toEqual(prices)
})

it('prioriza la guía para principiantes frente a extensiones o fundas económicas',()=>{
  const a={who:'mi',vibe:'suave',exp:'principiante',budget:'bajo'}
  const option={slug:'buzz-long-bullet',price:249,name:'Toque violeta',category:'vibradores'}
  const other={slug:'sample',name:'Extensión',price:199,category:'vibradores',rating:5}
  expect(Number.isFinite(scoreProduct(option,a))).toBe(true)
  expect(scoreProduct(option,a)).toBeGreaterThan(scoreProduct(other,a))
})
