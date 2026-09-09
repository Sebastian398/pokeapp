import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    
    // 1. Obtener la colección actual
    const resCol = await fetch(`${baseUrl}/api/collection`);
    if (!resCol.ok) throw new Error('No se pudo obtener la colección');
    const collection = await resCol.json();
    
    // 🔧 FILTRAR SOLO LOS QUE SON TRUE (Pokémon realmente atrapados)
    const capturedIds = Object.keys(collection.captured || {}).filter(id => collection.captured[id] === true);
    
    const allTypes = ["normal", "fire", "water", "grass", "electric", "ice", "fighting", "poison", "ground", "flying", "psychic", "bug", "rock", "ghost", "dragon", "dark", "steel", "fairy"];
    const typeCounts: Record<string, number> = {};
    allTypes.forEach(t => typeCounts[t] = 0);

    if (capturedIds.length === 0) {
      return NextResponse.json({ 
        typeCounts, 
        totalCaptured: 0,
        totalExisting: 1302 // Total aproximado de Pokémon existentes
      });
    }

    // 2. Obtener los tipos de los Pokémon atrapados
    const batchSize = 20;
    for (let i = 0; i < capturedIds.length; i += batchSize) {
      const batch = capturedIds.slice(i, i + batchSize);
      
      const promises = batch.map(async (id) => {
        try {
          const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
          if (!res.ok) return null;
          const data = await res.json();
          return data.types.map((t: any) => t.type.name);
        } catch {
          return null;
        }
      });
      
      const results = await Promise.all(promises);
      results.forEach(types => {
        if (types) {
          types.forEach((typeName: string) => {
            if (typeCounts[typeName] !== undefined) {
              typeCounts[typeName]++;
            }
          });
        }
      });
    }

    return NextResponse.json({ 
      typeCounts, 
      totalCaptured: capturedIds.length, // 🔧 Total REAL de Pokémon únicos atrapados
      totalExisting: 1302
    });
  } catch (error) {
    console.error("Error en API de stats:", error);
    return NextResponse.json({ error: "Error al calcular estadísticas" }, { status: 500 });
  }
}