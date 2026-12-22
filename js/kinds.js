// Jaké zvířátko to je (kočka nebo pes, holka nebo kluk): české tvary slov a věci, které k němu patří.

const WORDS = {
  cat: {
    f: { nom: 'kočička', acc: 'kočičku', dat: 'kočičce', loc: 'kočičce' },
    m: { nom: 'kocourek', acc: 'kocourka', dat: 'kocourkovi', loc: 'kocourkovi' },
  },
  dog: {
    f: { nom: 'fenka', acc: 'fenku', dat: 'fence', loc: 'fence' },
    m: { nom: 'pejsek', acc: 'pejska', dat: 'pejskovi', loc: 'pejskovi' },
  },
};

const THINGS = {
  cat: { food: 'rybičku', foodIcon: 'fish', toy: 'klubíčko', toyIcon: 'yarn', purrs: 'přede' },
  dog: { food: 'kostičku', foodIcon: 'bone', toy: 'míček', toyIcon: 'ball', purrs: 'vrtí ocáskem' },
};

export function words(pet) {
  const species = pet?.species === 'dog' ? 'dog' : 'cat';
  const gender = pet?.gender === 'm' ? 'm' : 'f';
  return {
    name: pet ? pet.name : '',
    species,
    gender,
    g: (fem, masc) => (gender === 'f' ? fem : masc),
    ...WORDS[species][gender],
    ...THINGS[species],
  };
}
