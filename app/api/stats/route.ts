import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    
    // 1. Obtener la colección actual
    const resCol = await fetch(`${baseUrl}/api/collection`);
    if (!resCol.ok) throw new Error('No se pudo obtener la colección');
    const collection = await resCol.json();
    
    // Filtrar solo los que son TRUE (Pokémon realmente atrapados)
    const capturedIds = Object.keys(collection.captured || {}).filter(id => collection.captured[id] === true);
    
    // Inicializar contadores
    const allTypes = ["normal", "fire", "water", "grass", "electric", "ice", "fighting", "poison", "ground", "flying", "psychic", "bug", "rock", "ghost", "dragon", "dark", "steel", "fairy"];
    const typeCounts: Record<string, number> = {};
    allTypes.forEach(t => typeCounts[t] = 0);

    // Inicializar contadores por generación
    const generationCounts: Record<string, number> = {
      "Gen 1 (Kanto)": 0,
      "Gen 2 (Johto)": 0,
      "Gen 3 (Hoenn)": 0,
      "Gen 4 (Sinnoh)": 0,
      "Gen 5 (Unova)": 0,
      "Gen 6 (Kalos)": 0,
      "Gen 7 (Alola)": 0,
      "Gen 8 (Galar)": 0,
      "Gen 9 (Paldea)": 0
    };

    if (capturedIds.length === 0) {
      return NextResponse.json({ 
        typeCounts, 
        generationCounts,
        totalCaptured: 0,
        totalExisting: 1025
      });
    }

    // 2. Obtener los tipos y generaciones de los Pokémon atrapados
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
          // Contar tipos
          pokemon.types.forEach((typeName: string) => {
            if (typeCounts[typeName] !== undefined) {
              typeCounts[typeName]++;
            }
          });

          // Contar por generación
          const gen = getGeneration(pokemon.id);
          if (gen && generationCounts[gen] !== undefined) {
            generationCounts[gen]++;
          }
        }
      });
    }

    return NextResponse.json({ 
      typeCounts, 
      generationCounts,
      totalCaptured: capturedIds.length,
      totalExisting: 1025
    });
  } catch (error) {
    console.error("Error en API de stats:", error);
    return NextResponse.json({ error: "Error al calcular estadísticas" }, { status: 500 });
  }
}

function getGeneration(id: number): string | null {
  if (id >= 1 && id <= 151) return "Gen 1 (Kanto)";
  if (id >= 152 && id <= 251) return "Gen 2 (Johto)";
  if (id >= 252 && id <= 386) return "Gen 3 (Hoenn)";
  if (id >= 387 && id <= 493) return "Gen 4 (Sinnoh)";
  if (id >= 494 && id <= 649) return "Gen 5 (Unova)";
  if (id >= 650 && id <= 721) return "Gen 6 (Kalos)";
  if (id >= 722 && id <= 809) return "Gen 7 (Alola)";
  if (id >= 810 && id <= 898) return "Gen 8 (Galar)";
  if (id >= 899 && id <= 1025) return "Gen 9 (Paldea)";
  return null;
}