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
