import { NextResponse } from 'next/server';
import { GENERATIONS, getGenerationByPokemonId, getTotalPokemon } from '@/lib/generations';

export async function GET() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    
    const resCol = await fetch(`${baseUrl}/api/collection`);
    if (!resCol.ok) throw new Error('No se pudo obtener la colección');
    const collection = await resCol.json();
    
    const capturedIds = Object.keys(collection.captured || {}).filter(id => collection.captured[id] === true);
    
    const allTypes = ["normal", "fire", "water", "grass", "electric", "ice", "fighting", "poison", "ground", "flying", "psychic", "bug", "rock", "ghost", "dragon", "dark", "steel", "fairy"];
    const typeCounts: Record<string, number> = {};
    allTypes.forEach(t => typeCounts[t] = 0);

    // 🔧 Inicializar contadores por región (automático según GENERATIONS)
    const regionCounts: Record<string, number> = {};
    GENERATIONS.forEach(gen => {
      regionCounts[gen.name] = 0;
    });

    if (capturedIds.length === 0) {
      return NextResponse.json({ 
        typeCounts, 
        regionCounts,
        totalCaptured: 0,
        totalExisting: getTotalPokemon()
      });
    }

    const batchSize = 20;
    for (let i = 0; i < capturedIds.length; i += batchSize) {
      const batch = capturedIds.slice(i, i + batchSize);
      
      const promises = batch.map(async (id) => {
        try {
          const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
          if (!res.ok) return null;
          const data = await res.json();
          return {
            id: parseInt(id),
            types: data.types.map((t: any) => t.type.name)
          };
        } catch {
          return null;
        }
      });
      
      const results = await Promise.all(promises);
      results.forEach(pokemon => {
        if (pokemon) {
          pokemon.types.forEach((typeName: string) => {
            if (typeCounts[typeName] !== undefined) {
              typeCounts[typeName]++;
            }
          });

          // 🔧 Contar por región usando la función automática
          const generation = getGenerationByPokemonId(pokemon.id);
          if (generation && regionCounts[generation.name] !== undefined) {
            regionCounts[generation.name]++;
          }
        }
      });
    }

    return NextResponse.json({ 
      typeCounts, 
      regionCounts,
      totalCaptured: capturedIds.length,
      totalExisting: getTotalPokemon()
    });
  } catch (error) {
    console.error("Error en API de stats:", error);
    return NextResponse.json({ error: "Error al calcular estadísticas" }, { status: 500 });
  }
}