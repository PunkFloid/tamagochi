// Příprava na 2. etapu: návštěvy mezi zvířátky přes internet (i z iPhonu).
//
// Zatím se nic neposílá, hra běží jen v zařízení. Až přijde 2. etapa:
//  1. Přibude malý server (např. Supabase nebo Firebase), kam se uloží "vizitka" zvířátka.
//  2. Kamarádka dostane kód (třeba MICI-4821) a jejím zvířátkem přijde na návštěvu.
//  3. Hra si vizitku stáhne a návštěvníka nakreslí do domečku vedle naší kočičky.
//
// Proto má každé zvířátko své id a každé zařízení své deviceId (viz storage.js).

export const ONLINE_ENABLED = false;

// Co o zvířátku prozradíme na návštěvě: jen jméno, druh a vzhled. Nic dalšího.
export function petCard(pet, deviceId) {
  return {
    petId: pet.id,
    deviceId,
    species: pet.species,
    name: pet.name,
    gender: pet.gender,
    color: pet.color,
  };
}

// V 2. etapě: odeslat vizitku na server a získat kód pro kamarádku.
export async function publishPet() {
  throw new Error('Návštěvy zatím nejsou hotové (2. etapa).');
}

// V 2. etapě: podle kódu načíst zvířátko kamarádky.
export async function fetchVisitor() {
  throw new Error('Návštěvy zatím nejsou hotové (2. etapa).');
}
