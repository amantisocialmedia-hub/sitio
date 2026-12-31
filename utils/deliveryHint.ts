type Destination={line1:string;line2:string;city:string;colonia:string;state:string;postal_code:string}
const streetKey=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.,#\s]+/g,' ').trim()

export function suggestDestination(saved:Destination|undefined,current:Destination){
  if(!saved?.line1 || !/^\d{5}$/.test(saved.postal_code))return false
  const typed=streetKey(current.line1)
  const street=streetKey(saved.line1)
  return street.includes(typed) && (street!==typed || !current.city.trim() || !current.state.trim() || !current.postal_code.trim())
}
export function addressOnly({line1,line2,city,colonia,state,postal_code}:Destination){
  return {line1,line2,city,colonia,state,postal_code}
}
