"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaArrowLeft, FaChartBar } from "react-icons/fa";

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

const generationColors: Record<string, string> = {
  "Gen 1 (Kanto)": "bg-red-500",
  "Gen 2 (Johto)": "bg-yellow-500",
  "Gen 3 (Hoenn)": "bg-blue-500",
  "Gen 4 (Sinnoh)": "bg-purple-500",
  "Gen 5 (Unova)": "bg-green-500",
  "Gen 6 (Kalos)": "bg-pink-500",
  "Gen 7 (Alola)": "bg-orange-500",
  "Gen 8 (Galar)": "bg-indigo-500",
  "Gen 9 (Paldea)": "bg-teal-500"
};

interface StatsData {
  typeCounts: Record<string, number>;
  generationCounts: Record<string, number>;
  totalCaptured: number;
  totalExisting: number;
}

export default function StatsPage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);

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
    async function loadStats() {
      try {
        setLoading(true);
        const res = await fetch('/api/stats');
        if (!res.ok) throw new Error("Error al obtener estadísticas");
        const data = await res.json();
        setStats(data);
      } catch (error) {
        console.error("Error cargando estadísticas:", error);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const progressPercentage = stats ? (stats.totalCaptured / stats.totalExisting) * 100 : 0;
  
  // Ordenar tipos por cantidad descendente (solo los que tienen > 0)
  const sortedTypes = stats ? Object.entries(stats.typeCounts)
    .filter(([_, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]) : [];

  // Ordenar generaciones por cantidad descendente (solo las que tienen > 0)
  // 🔧 Orden natural por generación (Gen 1, Gen 2, Gen 3...)
  const generationOrder = [
    "Gen 1 (Kanto)", "Gen 2 (Johto)", "Gen 3 (Hoenn)", "Gen 4 (Sinnoh)",
    "Gen 5 (Unova)", "Gen 6 (Kalos)", "Gen 7 (Alola)", "Gen 8 (Galar)", "Gen 9 (Paldea)"
  ];

const sortedGenerations = stats 
  ? generationOrder
      .filter(gen => stats.generationCounts[gen] > 0)
      .map(gen => [gen, stats.generationCounts[gen]] as [string, number])
  : [];

  return (
    <main 
      suppressHydrationWarning
      className={`${darkMode ? "bg-gradient-to-br from-slate-900 via-gray-900 to-slate-900 text-white" : "bg-gradient-to-br from-blue-50 via-white to-purple-50 text-gray-900"} min-h-screen ${isThemeLoaded ? 'transition-colors duration-75' : ''} relative overflow-hidden`}
    >
      <div className="relative z-10 max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className={`p-3 rounded-full ${darkMode ? "bg-gray-800 hover:bg-gray-700" : "bg-white hover:bg-gray-100"} shadow-lg transition-colors duration-75`}>
            <FaArrowLeft className="text-xl" />
          </Link>
          <div className="flex items-center gap-3">
            <FaChartBar className={`text-3xl ${darkMode ? "text-green-400" : "text-green-600"}`} />
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Estadísticas de mi Colección</h1>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col justify-center items-center py-20 gap-4">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-500 border-t-transparent"></div>
            <p className={`${darkMode ? "text-gray-400" : "text-gray-600"} text-sm`}>Calculando estadísticas...</p>
          </div>
        ) : stats ? (
          <div className="space-y-6">
            
            {/* 🎯 TARJETA 1: Progreso General */}
            <div className={`rounded-2xl p-6 border-2 ${darkMode ? "bg-gray-800/80 border-gray-700" : "bg-white/80 border-gray-200"}`}>
              <h2 className={`text-xl font-bold mb-4 ${darkMode ? "text-white" : "text-gray-900"}`}>
                📊 Progreso de la Pokédex
              </h2>
              
              {/* Formato "X de Y" */}
              <div className="text-center mb-6">
                <p className={`text-5xl font-extrabold ${darkMode ? "text-white" : "text-gray-900"}`}>
                  {stats.totalCaptured}
                  <span className={`text-2xl mx-2 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>de</span>
                  <span className={`text-5xl ${darkMode ? "text-cyan-400" : "text-blue-600"}`}>{stats.totalExisting}</span>
                </p>
                <p className={`text-2xl font-bold mt-2 ${darkMode ? "text-green-400" : "text-green-600"}`}>
                  {progressPercentage.toFixed(2)}%
                </p>
              </div>

              {/* Progress Bar de progreso general */}
              <div className="space-y-2">
                <div className={`w-full rounded-full h-6 overflow-hidden shadow-inner ${darkMode ? "bg-gray-700" : "bg-gray-200"}`}>
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-green-400 via-emerald-500 to-teal-500 transition-all duration-1000 shadow-lg relative flex items-center justify-end pr-2"
                    style={{ width: `${Math.max(progressPercentage, 2)}%` }}
                  >
                    {progressPercentage > 10 && (
                      <span className="text-white text-xs font-bold drop-shadow">
                        {progressPercentage.toFixed(1)}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 🗺️ TARJETA 2: Estadísticas por Generación */}
            <div className={`rounded-2xl p-6 border-2 ${darkMode ? "bg-gray-800/80 border-gray-700" : "bg-white/80 border-gray-200"}`}>
              <h2 className={`text-xl font-bold mb-6 ${darkMode ? "text-white" : "text-gray-900"}`}>
                🗺️ Pokémon por Generación
              </h2>
              
              {sortedGenerations.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">🥚</div>
                  <p className={`${darkMode ? "text-gray-400" : "text-gray-600"} text-lg font-medium`}>
                    Aún no has atrapado ningún Pokémon.
                  </p>
                  <p className={`${darkMode ? "text-gray-500" : "text-gray-500"} text-sm mt-2`}>
                    ¡Ve a la Pokédex y comienza tu colección!
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {sortedGenerations.map(([genName, count]) => {
                    const totalInGen = getGenerationTotal(genName);
                    const percentage = totalInGen > 0 ? (count / totalInGen) * 100 : 0;
                    const colorClass = generationColors[genName] || "bg-gray-500";

                    return (
                      <div key={genName} className="group">
                        <div className="flex justify-between items-center mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className={`w-3 h-3 rounded-full ${colorClass} shadow-sm`} />
                            <span className={`font-semibold ${darkMode ? "text-gray-200" : "text-gray-800"}`}>
                              {genName}
                            </span>
                          </div>
                          <span className={`font-bold text-sm ${darkMode ? "text-white" : "text-gray-900"}`}>
                            {count} <span className="text-xs font-normal text-gray-500">({percentage.toFixed(1)}%)</span>
                          </span>
                        </div>
                        <div className={`w-full rounded-full h-4 overflow-hidden shadow-inner ${darkMode ? "bg-gray-700/70" : "bg-gray-200/70"}`}>
                          <div
                            className={`h-full rounded-full ${colorClass} transition-all duration-1000 shadow-sm relative`}
                            style={{ width: `${percentage}%` }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 🎨 TARJETA 3: Distribución por Tipo */}
            <div className={`rounded-2xl p-6 border-2 ${darkMode ? "bg-gray-800/80 border-gray-700" : "bg-white/80 border-gray-200"}`}>
              <h2 className={`text-xl font-bold mb-6 ${darkMode ? "text-white" : "text-gray-900"}`}>
                🎨 Distribución por Tipo
              </h2>
              
              {sortedTypes.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">🥚</div>
                  <p className={`${darkMode ? "text-gray-400" : "text-gray-600"} text-lg font-medium`}>
                    Aún no has atrapado ningún Pokémon.
                  </p>
                  <p className={`${darkMode ? "text-gray-500" : "text-gray-500"} text-sm mt-2`}>
                    ¡Ve a la Pokédex y comienza tu colección!
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {sortedTypes.map(([typeName, count]) => {
                    const percentage = stats.totalCaptured > 0 ? (count / stats.totalCaptured) * 100 : 0;
                    const colorClass = typeColors[typeName] || "bg-gray-500";
                    const displayName = typeNamesEs[typeName] || typeName;

                    return (
                      <div key={typeName} className="group">
                        <div className="flex justify-between items-center mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className={`w-3 h-3 rounded-full ${colorClass} shadow-sm`} />
                            <span className={`font-semibold capitalize ${darkMode ? "text-gray-200" : "text-gray-800"}`}>
                              {displayName}
                            </span>
                          </div>
                          <span className={`font-bold text-sm ${darkMode ? "text-white" : "text-gray-900"}`}>
                            {count} <span className="text-xs font-normal text-gray-500">({percentage.toFixed(1)}%)</span>
                          </span>
                        </div>
                        <div className={`w-full rounded-full h-4 overflow-hidden shadow-inner ${darkMode ? "bg-gray-700/70" : "bg-gray-200/70"}`}>
                          <div
                            className={`h-full rounded-full ${colorClass} transition-all duration-1000 shadow-sm relative`}
                            style={{ width: `${percentage}%` }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-20">
            <p className={`${darkMode ? "text-gray-400" : "text-gray-600"} text-lg`}>Error al cargar las estadísticas</p>
          </div>
        )}
      </div>
    </main>
  );
}

// Función auxiliar para obtener el total de Pokémon en cada generación
function getGenerationTotal(genName: string): number {
  const totals: Record<string, number> = {
    "Gen 1 (Kanto)": 151,
    "Gen 2 (Johto)": 100,
    "Gen 3 (Hoenn)": 135,
    "Gen 4 (Sinnoh)": 107,
    "Gen 5 (Unova)": 156,
    "Gen 6 (Kalos)": 72,
    "Gen 7 (Alola)": 88,
    "Gen 8 (Galar)": 89,
    "Gen 9 (Paldea)": 127
  };
  return totals[genName] || 0;
}