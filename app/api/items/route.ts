import { NextResponse } from 'next/server';

// 🔧 Tipos TypeScript
interface PokeAPILanguage { name: string; }
interface PokeAPINameEntry { name: string; language: PokeAPILanguage; }
interface PokeAPIEffectEntry { effect: string; short_effect: string; language: PokeAPILanguage; }
interface PokeAPIItemCategory { name: string; }
interface PokeAPIItemSprites { default: string | null; }
interface PokeAPIItemDetail {
  name: string;
  names: PokeAPINameEntry[];
  effect_entries: PokeAPIEffectEntry[];
  sprites: PokeAPIItemSprites;
  category: PokeAPIItemCategory;
}
interface PokeAPIItemSummary { name: string; url: string; }
interface PokeAPIItemList { count: number; results: PokeAPIItemSummary[]; }

interface ProcessedItem {
  name: string;
  sprite: string | null;
  description: string;
  category: string;
}

// 🔧 Categorías competitivas (según PokeAPI)
// Excluye: all-mail, collectibles, loot, unused, lore, event-items, plot-advancement, 
// story-progress, mulch, data-cards, jewels, flutes, treasures, apricorn-balls, 
// dream-balls, species-candies, catch-bonus, curry-ingredients, sandwich-ingredients
const COMPETITIVE_CATEGORIES = new Set([
  'stat-boosts',        // X Attack, Guard Spec, etc.
  'effort-drop',        // Health Wing, Muscle Wing, etc.
  'medicine',           // Potion, Super Potion, etc.
  'other',              // Ether, Elixir, Max Ether
  'in-a-pinch',         // Focus Sash, Focus Band, Salac Berry, etc.
  'picky-healing',      // Berry Juice
  'type-protection',    // Shuca Berry, Chople Berry, etc.
  'bide',               // Custap Berry, Enigma Berry
  'hold',               // Leftovers, Black Sludge, etc.
  'choice',             // Choice Band, Choice Scarf, Choice Specs
  'plates',             // Todas las Plates
  'type-enhancement',   // Charcoal, Mystic Water, etc.
  'vitamins',           // Protein, Iron, Calcium, etc.
  'healing',            // Revive, Max Revive
  'pp-recovery',        // PP Up, PP Max
  'revival',            // Revive
  'status-cures',       // Antidote, Paralyze Heal, etc.
  'evolution',          // Evolution Stones
  'standard-balls',     // Poké Ball, Great Ball, Ultra Ball, etc.
  'mega-stones',        // Mega Stones
  'memories',           // Memories (Silvally)
  'z-crystals',         // Z-Crystals
  'nature-mints',       // Mints
  'tera-shard',         // Tera Shards
  'held-items',         // General held items
  'training',           // Exp. Share, Lucky Egg, etc.
  'effort-training',    // Power Weight, Power Bracer, etc.
  'berry',              // Todas las berries
  'special-balls',      // Master Ball, Cherish Ball
  'species-specific',   // Light Ball, Thick Club, etc.
  'loot',               // Nuggets, Star Pieces (útiles para venta)
]);

// Caché de 24 horas
export const revalidate = 86400;

export async function GET() {
  try {
    // 🔧 Solo los primeros 450 objetos (cubre 100% de objetos competitivos)
    // Los IDs 450+ son mayoritariamente cartas, muñecos, llaveros, etc.
    const resList = await fetch('https://pokeapi.co/api/v2/item?limit=450&offset=0');
    if (!resList.ok) throw new Error('No se pudo obtener la lista');
    const dataList: PokeAPIItemList = await resList.json();

    const batchSize = 50;
    const allItems: ProcessedItem[] = [];

    for (let i = 0; i < dataList.results.length; i += batchSize) {
      const batch = dataList.results.slice(i, i + batchSize);
      
      const batchDetails = await Promise.all(
        batch.map(async (item: PokeAPIItemSummary): Promise<ProcessedItem | null> => {
          try {
            const resDetail = await fetch(item.url);
            if (!resDetail.ok) return null;
            const detail: PokeAPIItemDetail = await resDetail.json();
            
            // 🔧 FILTRAR POR CATEGORÍA COMPETITIVA
            const categoryName = detail.category?.name || '';
            if (!COMPETITIVE_CATEGORIES.has(categoryName)) {
              return null; // Descartar objetos no competitivos
            }
            
            const flavorText = detail.effect_entries.find((e) => e.language.name === 'es') 
              || detail.effect_entries.find((e) => e.language.name === 'en');
            
            const spanishName = detail.names.find((n) => n.language.name === 'es')?.name || detail.name;

            return {
              name: spanishName,
              sprite: detail.sprites.default,
              description: flavorText ? (flavorText.short_effect || flavorText.effect) : 'Sin descripción disponible.',
              category: categoryName,
            };
          } catch {
            return null;
          }
        })
      );
      
      allItems.push(...batchDetails.filter((item): item is ProcessedItem => item !== null));
    }

    return NextResponse.json(allItems);
  } catch (error) {
    console.error('Error en API de items:', error);
    return NextResponse.json({ error: 'Error al cargar los objetos' }, { status: 500 });
  }
}