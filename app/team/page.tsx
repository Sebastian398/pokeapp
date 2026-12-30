"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { FaArrowLeft, FaPlus, FaTrash, FaShieldAlt, FaBolt, FaSearch, FaLightbulb, FaExclamationTriangle } from "react-icons/fa";
import Swal from "sweetalert2";

interface TeamPokemon {
  id: string;
  name: string;
  types: string[];
  sprite: string;
  abilities: string[];
}

interface TeamAnalysis {
  weaknesses: { type: string; multiplier: number }[];
  resistances: { type: string; multiplier: number }[];
  immunities: string[];
  typeCoverage: string[];
  tips: { text: string; suggestion?: { name: string; sprite: string; reason: string } }[];
}

interface SearchPokemon {
  id: string;
  name: string;
  types: string[];
  sprite: string;
  abilities: string[];
}

interface PokemonSummary {
  name: string;
  url: string;
}

const typeColors: Record<string, string> = {
  normal: "bg-gray-400", fire: "bg-orange-500", water: "bg-blue-500",
  electric: "bg-yellow-400", grass: "bg-green-500", ice: "bg-cyan-400",
  fighting: "bg-red-700", poison: "bg-purple-500", ground: "bg-amber-600",
  flying: "bg-indigo-300", psychic: "bg-pink-500", bug: "bg-lime-500",
  rock: "bg-yellow-700", ghost: "bg-purple-700", dragon: "bg-indigo-600",
  dark: "bg-gray-700", steel: "bg-slate-500", fairy: "bg-pink-300",
};

const typeNamesEs: Record<string, string> = {
  normal: "Normal", fire: "Fuego", water: "Agua", electric: "Eléctrico",
  grass: "Planta", ice: "Hielo", fighting: "Lucha", poison: "Veneno",
  ground: "Tierra", flying: "Volador", psychic: "Psíquico", bug: "Bicho",
  rock: "Roca", ghost: "Fantasma", dragon: "Dragón", dark: "Siniestro",
  steel: "Acero", fairy: "Hada"
};

const typeChart: Record<string, Record<string, number>> = {
  normal:   { rock: 0.5, ghost: 0, steel: 0.5 },
  fire:     { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water:    { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass:    { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice:      { water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison:   { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground:   { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying:   { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic:  { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug:      { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock:     { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost:    { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
  dark:     { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy:    { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

const allTypes = Object.keys(typeChart);

// 🔧 Pokémon sugeridos por tipo (los mejores competitivos de cada tipo)
const suggestedPokemonByType: Record<string, { name: string; id: string }[]> = {
  fire:     [{ name: "Heatran", id: "485" }, { name: "Volcarona", id: "637" }, { name: "Arcanine", id: "59" }],
  water:    [{ name: "Toxapex", id: "748" }, { name: "Swampert", id: "260" }, { name: "Gyarados", id: "130" }],
  grass:    [{ name: "Rillaboom", id: "812" }, { name: "Kartana", id: "798" }, { name: "Ferrothorn", id: "598" }],
  electric: [{ name: "Zapdos", id: "145" }, { name: "Tapu Koko", id: "785" }, { name: "Magnezone", id: "462" }],
  ice:      [{ name: "Weavile", id: "461" }, { name: "Glaceon", id: "471" }, { name: "Lapras", id: "131" }],
  fighting: [{ name: "Lucario", id: "448" }, { name: "Conkeldurr", id: "534" }, { name: "Breloom", id: "286" }],
  poison:   [{ name: "Toxapex", id: "748" }, { name: "Gengar", id: "94" }, { name: "Nidoking", id: "34" }],
  ground:   [{ name: "Garchomp", id: "445" }, { name: "Landorus", id: "645" }, { name: "Excadrill", id: "530" }],
  flying:   [{ name: "Tornadus", id: "641" }, { name: "Dragonite", id: "149" }, { name: "Corviknight", id: "823" }],
  psychic:  [{ name: "Alakazam", id: "65" }, { name: "Metagross", id: "376" }, { name: "Gardevoir", id: "282" }],
  bug:      [{ name: "Scizor", id: "212" }, { name: "Volcarona", id: "637" }, { name: "Heracross", id: "214" }],
  rock:     [{ name: "Tyranitar", id: "248" }, { name: "Aerodactyl", id: "142" }, { name: "Lycanroc", id: "745" }],
  ghost:    [{ name: "Gengar", id: "94" }, { name: "Dragapult", id: "887" }, { name: "Mimikyu", id: "778" }],
  dragon:   [{ name: "Dragonite", id: "149" }, { name: "Garchomp", id: "445" }, { name: "Hydreigon", id: "635" }],
  dark:     [{ name: "Tyranitar", id: "248" }, { name: "Bisharp", id: "625" }, { name: "Hydreigon", id: "635" }],
  steel:    [{ name: "Metagross", id: "376" }, { name: "Scizor", id: "212" }, { name: "Ferrothorn", id: "598" }],
  fairy:    [{ name: "Clefable", id: "36" }, { name: "Tapu Fini", id: "788" }, { name: "Sylveon", id: "700" }],
  normal:   [{ name: "Snorlax", id: "143" }, { name: "Porygon-Z", id: "474" }, { name: "Blissey", id: "242" }],
};

// 🔧 Genera consejos con sugerencias de Pokémon
function generateTips(
  analysis: Omit<TeamAnalysis, "tips">,
  team: TeamPokemon[]
): { text: string; suggestion?: { name: string; sprite: string; reason: string } }[] {
  const tips: { text: string; suggestion?: { name: string; sprite: string; reason: string } }[] = [];
  const teamTypeSet = new Set(team.flatMap(p => p.types));

  // 1. Debilidades críticas (x4)
  const criticalWeaknesses = analysis.weaknesses.filter(w => w.multiplier >= 4);
  if (criticalWeaknesses.length > 0) {
    const weakness = criticalWeaknesses[0];
    const suggested = suggestedPokemonByType[weakness.type]?.[0];
    tips.push({
      text: `⚠️ Tu equipo tiene debilidad x4 a ${typeNamesEs[weakness.type] || weakness.type}. Necesitas un Pokémon que resista este tipo.`,
      suggestion: suggested ? {
        name: suggested.name,
        sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${suggested.id}.png`,
        reason: `Resiste tipo ${typeNamesEs[weakness.type]}`
      } : undefined
    });
  }

  // 2. Debilidades x2 importantes
  const normalWeaknesses = analysis.weaknesses.filter(w => w.multiplier === 2);
  if (normalWeaknesses.length > 0 && criticalWeaknesses.length === 0) {
    const weakness = normalWeaknesses[0];
    const suggested = suggestedPokemonByType[weakness.type]?.[0];
    tips.push({
      text: `⚡ Tu equipo es débil a ${typeNamesEs[weakness.type] || weakness.type} (x2).`,
      suggestion: suggested ? {
        name: suggested.name,
        sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${suggested.id}.png`,
        reason: `Contrarresta tipo ${typeNamesEs[weakness.type]}`
      } : undefined
    });
  }

  // 3. Cobertura de tipos baja
  if (analysis.typeCoverage.length < 8 && team.length >= 3) {
    // Sugerir un tipo que falte
    const missingTypes = allTypes.filter(t => !teamTypeSet.has(t));
    if (missingTypes.length > 0) {
      const suggestedType = missingTypes[Math.floor(Math.random() * Math.min(3, missingTypes.length))];
      const suggested = suggestedPokemonByType[suggestedType]?.[0];
      tips.push({
        text: `🎯 Tu equipo cubre pocos tipos (${analysis.typeCoverage.length}). Añade diversidad ofensiva.`,
        suggestion: suggested ? {
          name: suggested.name,
          sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${suggested.id}.png`,
          reason: `Aporta tipo ${typeNamesEs[suggestedType]}`
        } : undefined
      });
    }
  }

  // 4. Tipos repetidos
  const typeCount: Record<string, number> = {};
  team.forEach(p => p.types.forEach(t => { typeCount[t] = (typeCount[t] || 0) + 1; }));
  const repeatedTypes = Object.entries(typeCount).filter(([_, count]) => count >= 2);
  if (repeatedTypes.length > 0) {
    const types = repeatedTypes.map(([t]) => typeNamesEs[t] || t).join(", ");
    tips.push({
      text: `🔄 Tienes varios Pokémon de tipo ${types}. Esto crea debilidades compartidas.`,
    });
  }

  // 5. Inmunidades destacadas
  if (analysis.immunities.length >= 2) {
    tips.push({
      text: `🛡️ ¡Excelente! Tu equipo tiene ${analysis.immunities.length} inmunidades. Aprovéchalas en batalla.`,
    });
  }

  // 6. Equipo completo y diverso
  if (team.length === 6) {
    const uniqueTypes = new Set(team.flatMap(p => p.types)).size;
    if (uniqueTypes >= 10) {
      tips.push({ text: `⭐ ¡Gran diversidad! Tu equipo cubre ${uniqueTypes} tipos diferentes.` });
    } else {
      tips.push({ text: `💡 Podrías mejorar la diversidad de tipos para cubrir más amenazas.` });
    }
  }

  // 7. Sin resistencias
  if (analysis.resistances.length === 0 && team.length > 0) {
    tips.push({
      text: `💡 Tu equipo no tiene resistencias claras. Considera añadir Pokémon defensivos como Blissey o Toxapex.`,
    });
  }

  return tips.length > 0 ? tips : [{ text: "✅ ¡Tu equipo parece equilibrado!" }];
}

export default function TeamPage() {
  const [team, setTeam] = useState<TeamPokemon[]>([]);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<SearchPokemon[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<TeamAnalysis | null>(null);
  const [darkMode, setDarkMode] = useState(true);
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);
  const [allPokemonList, setAllPokemonList] = useState<PokemonSummary[]>([]);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("darkMode");
    const timer = setTimeout(() => {
      if (saved !== null) setDarkMode(saved === "true");
      setIsThemeLoaded(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isThemeLoaded) {
      localStorage.setItem("darkMode", darkMode.toString());
      document.cookie = `poketheme=${darkMode ? "dark" : "light"}; path=/; max-age=31536000`;
    }
  }, [darkMode, isThemeLoaded]);

  useEffect(() => {
    const saved = localStorage.getItem("pokemonTeam");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as TeamPokemon[];
        const timer = setTimeout(() => setTeam(parsed), 0);
        return () => clearTimeout(timer);
      } catch {}
    }
  }, []);

  useEffect(() => {
    async function loadPokemonList() {
      try {
        const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=1300");
        if (!res.ok) throw new Error("Error al cargar lista");
        const data = await res.json();
        const timer = setTimeout(() => setAllPokemonList(data.results), 0);
        return () => clearTimeout(timer);
      } catch (error) {
        console.error("Error cargando lista de Pokémon:", error);
      }
    }
    loadPokemonList();
  }, []);

  useEffect(() => {
    if (team.length > 0) {
      localStorage.setItem("pokemonTeam", JSON.stringify(team));
    } else {
      localStorage.removeItem("pokemonTeam");
    }
  }, [team]);

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (!search.trim()) {
      const timer = setTimeout(() => setSearchResults([]), 0);
      return () => clearTimeout(timer);
    }

    searchTimeoutRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const query = search.toLowerCase().trim();
        const matched = allPokemonList.filter((p) => 
          p.name.toLowerCase().includes(query)
        ).slice(0, 12);

        if (matched.length === 0) {
          const timer = setTimeout(() => {
            setSearchResults([]);
            setLoading(false);
          }, 0);
          return () => clearTimeout(timer);
        }

        const details = await Promise.all(
          matched.map(async (p) => {
            try {
              const resDetail = await fetch(p.url);
              if (!resDetail.ok) return null;
              const detail = await resDetail.json();
              return {
                id: detail.id.toString(),
                name: detail.name,
                types: detail.types.map((t: { type: { name: string } }) => t.type.name),
                sprite: detail.sprites.other?.["official-artwork"]?.front_default 
                  || detail.sprites.front_default 
                  || "",
                abilities: detail.abilities.map((a: { ability: { name: string } }) => 
                  a.ability.name.replace(/-/g, " ")
                ),
              } as SearchPokemon;
            } catch {
              return null;
            }
          })
        );

        const validDetails = details.filter((d): d is SearchPokemon => d !== null);
        const timer = setTimeout(() => {
          setSearchResults(validDetails);
          setLoading(false);
        }, 0);
        return () => clearTimeout(timer);
      } catch (error) {
        console.error("Error buscando:", error);
        const timer = setTimeout(() => {
          setSearchResults([]);
          setLoading(false);
        }, 0);
        return () => clearTimeout(timer);
      }
    }, 300);

    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [search, allPokemonList]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (team.length === 0) {
        setAnalysis(null);
        return;
      }

      const weaknesses: { type: string; multiplier: number }[] = [];
      const resistances: { type: string; multiplier: number }[] = [];
      const immunities: string[] = [];
      const typeCoverage = new Set<string>();

      team.forEach(pokemon => {
        pokemon.types.forEach(t => typeCoverage.add(t));
      });

      allTypes.forEach(attackerType => {
        let totalMultiplier = 1;
        let hasImmunity = false;

        team.forEach(pokemon => {
          pokemon.types.forEach(defenderType => {
            const effectiveness = typeChart[attackerType]?.[defenderType] || 1;
            totalMultiplier *= effectiveness;
            if (effectiveness === 0) hasImmunity = true;
          });
        });

        if (hasImmunity) {
          immunities.push(attackerType);
        } else if (totalMultiplier < 1) {
          resistances.push({ type: attackerType, multiplier: totalMultiplier });
        } else if (totalMultiplier > 1) {
          weaknesses.push({ type: attackerType, multiplier: totalMultiplier });
        }
      });

      weaknesses.sort((a, b) => b.multiplier - a.multiplier);
      resistances.sort((a, b) => a.multiplier - b.multiplier);

      const tips = generateTips(
        { weaknesses, resistances, immunities, typeCoverage: Array.from(typeCoverage) },
        team
      );

      setAnalysis({ 
        weaknesses, 
        resistances, 
        immunities, 
        typeCoverage: Array.from(typeCoverage),
        tips
      });
    }, 0);

    return () => clearTimeout(timer);
  }, [team]);

  function addPokemon(id: string, name: string, types: string[], sprite: string, abilities: string[]) {
    if (team.length >= 6) return;
    if (team.some(p => p.id === id)) return;

    setTeam(prev => [...prev, { id, name, types, sprite, abilities }]);
    setSearch("");
    setShowSearch(false);
  }

  function removePokemon(id: string) {
    setTeam(prev => prev.filter(p => p.id !== id));
  }

  function clearTeam() {
    Swal.fire({
      title: '¿Vaciar equipo?',
      text: 'Se eliminarán todos los Pokémon de tu equipo',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: darkMode ? '#4b5563' : '#d1d5db',
      confirmButtonText: 'Sí, vaciar',
      cancelButtonText: 'Cancelar',
      background: darkMode ? '#1f2937' : '#ffffff',
      color: darkMode ? '#f3f4f6' : '#111827',
    }).then((result) => {
      if (result.isConfirmed) {
        setTeam([]);
        localStorage.removeItem("pokemonTeam");
      }
    });
  }

  return (
    <main suppressHydrationWarning className={`${darkMode ? "bg-gradient-to-br from-slate-900 via-gray-900 to-slate-900 text-white" : "bg-gradient-to-br from-blue-50 via-white to-purple-50 text-gray-900"} min-h-screen ${isThemeLoaded ? 'transition-colors duration-75' : ''} relative overflow-hidden`}>
      <div className="relative z-10 max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className={`p-3 rounded-full ${darkMode ? "bg-gray-800 hover:bg-gray-700" : "bg-white hover:bg-gray-100"} shadow-lg transition-all duration-75 hover:scale-110`}>
            <FaArrowLeft className="text-xl" />
          </Link>
          <div className="flex items-center gap-3 flex-1">
            <FaShieldAlt className={`text-3xl ${darkMode ? "text-pink-400" : "text-pink-600"}`} />
            <div className="flex-1">
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Mi Equipo</h1>
              <p className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                {team.length} / 6 Pokémon seleccionados
              </p>
            </div>
            {team.length > 0 && (
              <button
                onClick={clearTeam}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-75 ${
                  darkMode ? "bg-red-500/20 text-red-400 hover:bg-red-500/30" : "bg-red-100 text-red-600 hover:bg-red-200"
                }`}
              >
                Vaciar
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, index) => {
                const pokemon = team[index];
                return (
                  <div
                    key={index}
                    className={`relative rounded-2xl border-2 p-4 transition-all duration-300 ${
                      pokemon
                        ? darkMode 
                          ? "bg-gray-800/80 border-gray-700" 
                          : "bg-white/80 border-gray-200"
                        : darkMode
                        ? "bg-gray-800/40 border-gray-700/50 border-dashed"
                        : "bg-white/40 border-gray-300 border-dashed"
                    }`}
                  >
                    {pokemon ? (
                      <>
                        <button
                          onClick={() => removePokemon(pokemon.id)}
                          className={`absolute top-2 right-2 p-1.5 rounded-full transition-all duration-75 ${
                            darkMode ? "bg-red-500/20 text-red-400 hover:bg-red-500/40" : "bg-red-100 text-red-600 hover:bg-red-200"
                          }`}
                        >
                          <FaTrash className="w-3 h-3" />
                        </button>
                        <img
                          src={pokemon.sprite}
                          alt={pokemon.name}
                          className="w-24 h-24 mx-auto object-contain drop-shadow-lg"
                          onError={(e) => { (e.target as HTMLImageElement).src = '/poke-muñeco.png'; }}
                        />
                        <p className={`text-center font-bold capitalize mt-2 ${darkMode ? "text-white" : "text-gray-900"}`}>
                          {pokemon.name}
                        </p>
                        <div className="flex justify-center gap-1 mt-2 flex-wrap">
                          {pokemon.types.map(t => (
                            <span key={t} className={`${typeColors[t] || "bg-gray-500"} text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase`}>
                              {typeNamesEs[t] || t}
                            </span>
                          ))}
                        </div>
                        {pokemon.abilities.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-gray-200/20">
                            <p className={`text-[9px] font-bold uppercase tracking-wider mb-1 ${darkMode ? "text-gray-500" : "text-gray-400"}`}>
                              Habilidades
                            </p>
                            <div className="flex flex-wrap gap-1 justify-center">
                              {pokemon.abilities.map((ability, i) => (
                                <span 
                                  key={i} 
                                  className={`text-[9px] px-2 py-0.5 rounded-full capitalize ${
                                    darkMode ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-700"
                                  }`}
                                >
                                  {ability}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <button
                        onClick={() => setShowSearch(true)}
                        disabled={team.length >= 6}
                        className={`w-full h-full min-h-[200px] flex flex-col items-center justify-center gap-2 transition-all duration-300 ${
                          team.length >= 6 
                            ? "opacity-50 cursor-not-allowed" 
                            : "cursor-pointer hover:scale-105"
                        }`}
                      >
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          darkMode ? "bg-gray-700" : "bg-gray-200"
                        }`}>
                          <FaPlus className={`text-xl ${darkMode ? "text-gray-500" : "text-gray-400"}`} />
                        </div>
                        <span className={`text-sm font-medium ${darkMode ? "text-gray-500" : "text-gray-400"}`}>
                          {team.length >= 6 ? "Equipo lleno" : "Añadir Pokémon"}
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {team.length < 6 && (
              <button
                onClick={() => setShowSearch(true)}
                className="w-full py-3 rounded-2xl font-bold transition-all duration-75 flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg hover:shadow-pink-500/30"
              >
                <FaPlus /> Añadir Pokémon al equipo
              </button>
            )}
          </div>

          <div className="space-y-4">
            {analysis ? (
              <>
                {/* 🔧 Sección de Consejos con sugerencias */}
                <div className={`rounded-2xl p-5 border-2 ${darkMode ? "bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/30" : "bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-300"}`}>
                  <h3 className={`font-bold mb-3 flex items-center gap-2 ${darkMode ? "text-yellow-400" : "text-yellow-700"}`}>
                    <FaLightbulb className="text-lg" /> Consejos
                  </h3>
                  <ul className="space-y-3">
                    {analysis.tips.map((tip, i) => (
                      <li key={i} className={`text-sm ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                        <p>{tip.text}</p>
                        {tip.suggestion && (
                          <div className={`mt-2 flex items-center gap-3 p-2 rounded-lg ${
                            darkMode ? "bg-gray-800/60" : "bg-white/60"
                          }`}>
                            <img 
                              src={tip.suggestion.sprite} 
                              alt={tip.suggestion.name}
                              className="w-12 h-12 object-contain"
                              onError={(e) => { (e.target as HTMLImageElement).src = '/poke-muñeco.png'; }}
                            />
                            <div className="flex-1 min-w-0">
                              <p className={`font-bold capitalize text-sm ${darkMode ? "text-white" : "text-gray-900"}`}>
                                {tip.suggestion.name}
                              </p>
                              <p className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                                💡 {tip.suggestion.reason}
                              </p>
                            </div>
                            <button
                              onClick={() => {
                                // Buscar el Pokémon sugerido y añadirlo
                                const found = allPokemonList.find(p => p.name === tip.suggestion?.name?.toLowerCase());
                                if (found) {
                                  setSearch(tip.suggestion!.name.toLowerCase());
                                  setShowSearch(true);
                                }
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-75 ${
                                darkMode 
                                  ? "bg-pink-500/20 text-pink-400 hover:bg-pink-500/30" 
                                  : "bg-pink-100 text-pink-700 hover:bg-pink-200"
                              }`}
                            >
                              Ver
                            </button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={`rounded-2xl p-5 border-2 ${darkMode ? "bg-gray-800/80 border-red-500/30" : "bg-white/80 border-red-200"}`}>
                  <h3 className={`font-bold mb-3 flex items-center gap-2 ${darkMode ? "text-red-400" : "text-red-600"}`}>
                    <FaExclamationTriangle className="text-lg" /> Debilidades
                  </h3>
                  {analysis.weaknesses.length === 0 ? (
                    <p className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}>¡Sin debilidades!</p>
                  ) : (
                    <div className="space-y-2">
                      {analysis.weaknesses.map(w => (
                        <div key={w.type} className="flex items-center justify-between">
                          <span className={`${typeColors[w.type] || "bg-gray-500"} text-white text-xs font-bold px-3 py-1 rounded-full uppercase`}>
                            {typeNamesEs[w.type] || w.type}
                          </span>
                          <span className={`text-sm font-bold ${w.multiplier >= 4 ? "text-red-500" : "text-orange-500"}`}>
                            x{w.multiplier}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className={`rounded-2xl p-5 border-2 ${darkMode ? "bg-gray-800/80 border-green-500/30" : "bg-white/80 border-green-200"}`}>
                  <h3 className={`font-bold mb-3 flex items-center gap-2 ${darkMode ? "text-green-400" : "text-green-600"}`}>
                    <FaShieldAlt className="text-lg" /> Resistencias
                  </h3>
                  {analysis.resistances.length === 0 ? (
                    <p className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}>Sin resistencias</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {analysis.resistances.map(r => (
                        <span key={r.type} className={`${typeColors[r.type] || "bg-gray-500"} text-white text-xs font-bold px-3 py-1 rounded-full uppercase`}>
                          {typeNamesEs[r.type] || r.type}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {analysis.immunities.length > 0 && (
                  <div className={`rounded-2xl p-5 border-2 ${darkMode ? "bg-gray-800/80 border-blue-500/30" : "bg-white/80 border-blue-200"}`}>
                    <h3 className={`font-bold mb-3 ${darkMode ? "text-blue-400" : "text-blue-600"}`}>
                      🛡️ Inmunidades
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {analysis.immunities.map(t => (
                        <span key={t} className={`${typeColors[t] || "bg-gray-500"} text-white text-xs font-bold px-3 py-1 rounded-full uppercase`}>
                          {typeNamesEs[t] || t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className={`rounded-2xl p-5 border-2 ${darkMode ? "bg-gray-800/80 border-purple-500/30" : "bg-white/80 border-purple-200"}`}>
                  <h3 className={`font-bold mb-3 ${darkMode ? "text-purple-400" : "text-purple-600"}`}>
                    ⚔️ Cobertura de tipos
                  </h3>
                  <p className={`text-xs mb-3 ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                    Tipos que tu equipo puede usar en ataques
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {analysis.typeCoverage.map(t => (
                      <span key={t} className={`${typeColors[t] || "bg-gray-500"} text-white text-xs font-bold px-3 py-1 rounded-full uppercase`}>
                        {typeNamesEs[t] || t}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className={`rounded-2xl p-8 border-2 text-center ${darkMode ? "bg-gray-800/80 border-gray-700" : "bg-white/80 border-gray-200"}`}>
                <div className="text-5xl mb-4">🎯</div>
                <p className={`font-medium ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                  Añade Pokémon para ver el análisis
                </p>
                <p className={`text-sm mt-2 ${darkMode ? "text-gray-500" : "text-gray-500"}`}>
                  El análisis muestra debilidades, resistencias, cobertura y consejos
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {showSearch && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowSearch(false)}>
          <div 
            className={`w-full max-w-2xl rounded-2xl p-6 shadow-2xl ${darkMode ? "bg-gray-900 border border-gray-700" : "bg-white border border-gray-200"}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}>
                Buscar Pokémon
              </h2>
              <button
                onClick={() => setShowSearch(false)}
                className={`p-2 rounded-full ${darkMode ? "hover:bg-gray-800" : "hover:bg-gray-100"}`}
              >
                ✕
              </button>
            </div>

            <div className="relative mb-4">
              <FaSearch className={`absolute left-4 top-1/2 -translate-y-1/2 ${darkMode ? "text-gray-400" : "text-gray-500"}`} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Escribe el nombre del Pokémon..."
                className={`w-full pl-12 pr-4 py-3 rounded-xl border-2 ${
                  darkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-gray-50 border-gray-300 text-gray-900"
                } focus:outline-none focus:ring-2 focus:ring-pink-500`}
                autoFocus
              />
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-pink-500 border-t-transparent mx-auto"></div>
              </div>
            ) : searchResults.length === 0 ? (
              <div className="text-center py-8">
                <p className={`${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                  {search ? "No se encontraron resultados" : "Escribe para buscar"}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-96 overflow-y-auto">
                {searchResults.map(p => {
                  const isAdded = team.some(t => t.id === p.id);
                  return (
                    <button
                      key={p.id}
                      onClick={() => !isAdded && addPokemon(p.id, p.name, p.types, p.sprite, p.abilities)}
                      disabled={isAdded || team.length >= 6}
                      className={`p-3 rounded-xl border-2 transition-all duration-300 ${
                        isAdded
                          ? darkMode ? "bg-green-500/20 border-green-500/50 cursor-not-allowed" : "bg-green-100 border-green-300 cursor-not-allowed"
                          : team.length >= 6
                          ? "opacity-50 cursor-not-allowed"
                          : darkMode 
                          ? "bg-gray-800 border-gray-700 hover:border-pink-500 hover:scale-105" 
                          : "bg-white border-gray-200 hover:border-pink-500 hover:scale-105"
                      }`}
                    >
                      <img src={p.sprite} alt={p.name} className="w-20 h-20 mx-auto object-contain" />
                      <p className={`text-center font-bold capitalize text-sm mt-2 ${darkMode ? "text-white" : "text-gray-900"}`}>
                        {p.name}
                      </p>
                      <div className="flex justify-center gap-1 mt-1">
                        {p.types.map(t => (
                          <span key={t} className={`${typeColors[t] || "bg-gray-500"} text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase`}>
                            {typeNamesEs[t] || t}
                          </span>
                        ))}
                      </div>
                      {isAdded && (
                        <p className="text-xs text-green-500 text-center mt-1 font-bold">✓ Añadido</p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}