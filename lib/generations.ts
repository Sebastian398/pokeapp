// 🔧 Configuración de generaciones - FÁCIL DE EXTENDER
// Cuando salga Gen 10, solo agrega una línea aquí

export interface GenerationConfig {
  name: string;
  region: string;
  startId: number;
  endId: number;
  color: string;
  emoji: string;
}

export const GENERATIONS: GenerationConfig[] = [
  { name: "Kanto", region: "Kanto", startId: 1, endId: 151, color: "from-red-500 to-red-700", emoji: "🔴" },
  { name: "Johto", region: "Johto", startId: 152, endId: 251, color: "from-yellow-500 to-amber-600", emoji: "🟡" },
  { name: "Hoenn", region: "Hoenn", startId: 252, endId: 386, color: "from-blue-500 to-blue-700", emoji: "🔵" },
  { name: "Sinnoh", region: "Sinnoh", startId: 387, endId: 493, color: "from-purple-500 to-purple-700", emoji: "🟣" },
  { name: "Unova", region: "Unova", startId: 494, endId: 649, color: "from-green-500 to-green-700", emoji: "🟢" },
  { name: "Kalos", region: "Kalos", startId: 650, endId: 721, color: "from-pink-500 to-pink-700", emoji: "🩷" },
  { name: "Alola", region: "Alola", startId: 722, endId: 809, color: "from-orange-500 to-orange-700", emoji: "🟠" },
  { name: "Galar", region: "Galar", startId: 810, endId: 898, color: "from-indigo-500 to-indigo-700", emoji: "🟪" },
  { name: "Paldea", region: "Paldea", startId: 899, endId: 1025, color: "from-teal-500 to-teal-700", emoji: "🩵" },
  // 🔮 FUTURE GENERATIONS - Descomenta y ajusta cuando salgan
  // { name: "Gen10", region: "Nueva Región", startId: 1026, endId: 1200, color: "from-cyan-500 to-cyan-700", emoji: "🔷" },
];

// Función para obtener la generación de un Pokémon por su ID
export function getGenerationByPokemonId(id: number): GenerationConfig | null {
  return GENERATIONS.find(gen => id >= gen.startId && id <= gen.endId) || null;
}

// Función para obtener el total de Pokémon existentes
export function getTotalPokemon(): number {
  const lastGen = GENERATIONS[GENERATIONS.length - 1];
  return lastGen ? lastGen.endId : 1025;
}