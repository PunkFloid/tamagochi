// Zásoby: co se dá koupit v obchodě, kolik toho je v balíčku a co to se zvířátkem udělá. Bez stránky.

export const WARES = {
  food: { name: 'rybičky', dog: 'kostičky', icon: 'fish', dogIcon: 'bone', pack: 4, unit: '4 porce', gives: { food: 35 } },
  milk: { name: 'mlíčko', icon: 'milk', pack: 4, unit: '4 misky', gives: { food: 20 } },
  treat: { name: 'pamlsky', icon: 'treat', pack: 4, unit: '4 kousky', gives: { food: 15, fun: 10 } },
  shampoo: { name: 'šampon', icon: 'shampoo', pack: 3, unit: '3 koupele' },
};
export const FOODS = Object.keys(WARES).filter((id) => WARES[id].gives);
export const foodCount = (stock) => FOODS.reduce((sum, id) => sum + stock[id], 0);
export const wareName = (id, species) => (species === 'dog' && WARES[id].dog) || WARES[id].name;
export const wareIcon = (id, species) => (species === 'dog' && WARES[id].dogIcon) || WARES[id].icon;
