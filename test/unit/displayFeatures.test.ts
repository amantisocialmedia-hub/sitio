import {expect,it} from 'vitest'
import {displayFeatures} from '../../utils/displayFeatures'
import data from '../../data/products.json'
it('keeps existing features and never guesses unknown specs',()=>{
  expect(displayFeatures({description:'Modelo nuevo'})).toEqual([])
  expect(displayFeatures({features:['A'],description:'Su silueta ovalada'})).toEqual(['A'])
})
it('provides a feature on each existing product page',()=>{
  expect(data.products.filter(p=>!displayFeatures(p).length).map(p=>p.slug)).toEqual([])
})
