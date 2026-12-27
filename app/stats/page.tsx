"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { 
  FaArrowLeft, FaTrophy, FaChartBar, FaMapMarkedAlt,
  FaFire, FaTint, FaBolt, FaLeaf, FaSnowflake, FaFistRaised,
  FaBiohazard, FaMountain, FaDove, FaBrain, FaBug, FaGem,
  FaGhost, FaDragon, FaMoon, FaShieldAlt, FaMagic, FaStar, FaCircle
} from "react-icons/fa";
import { GENERATIONS } from "@/lib/generations";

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

const typeGradients: Record<string, string> = {
  normal: "from-gray-400 to-gray-600",
  fire: "from-orange-400 to-red-600",
  water: "from-blue-400 to-blue-700",
  electric: "from-yellow-300 to-amber-500",
  grass: "from-green-400 to-emerald-600",
  ice: "from-cyan-300 to-blue-400",
  fighting: "from-red-500 to-red-800",
  poison: "from-purple-400 to-purple-700",
  ground: "from-amber-400 to-yellow-700",
  flying: "from-indigo-300 to-blue-500",
  psychic: "from-pink-400 to-fuchsia-600",
  bug: "from-lime-400 to-green-600",
  rock: "from-yellow-600 to-stone-700",
  ghost: "from-purple-500 to-indigo-700",
  dragon: "from-indigo-500 to-purple-700",
  dark: "from-gray-600 to-gray-900",
  steel: "from-slate-400 to-zinc-600",
  fairy: "from-pink-300 to-rose-500"
};

// 🎨 Iconos de react-icons para cada tipo
const typeIcons: Record<string, React.ReactNode> = {
  normal: <FaStar className="w-6 h-6 text-white" />,
  fire: <FaFire className="w-6 h-6 text-white" />,
  water: <FaTint className="w-6 h-6 text-white" />,
  electric: <FaBolt className="w-6 h-6 text-white" />,
  grass: <FaLeaf className="w-6 h-6 text-white" />,
  ice: <FaSnowflake className="w-6 h-6 text-white" />,
  fighting: <FaFistRaised className="w-6 h-6 text-white" />,
  poison: <FaBiohazard className="w-6 h-6 text-white" />,
  ground: <FaMountain className="w-6 h-6 text-white" />,
  flying: <FaDove className="w-6 h-6 text-white" />,
  psychic: <FaBrain className="w-6 h-6 text-white" />,
  bug: <FaBug className="w-6 h-6 text-white" />,
  rock: <FaGem className="w-6 h-6 text-white" />,
  ghost: <FaGhost className="w-6 h-6 text-white" />,
  dragon: <FaDragon className="w-6 h-6 text-white" />,
  dark: <FaMoon className="w-6 h-6 text-white" />,
  steel: <FaShieldAlt className="w-6 h-6 text-white" />,
  fairy: <FaMagic className="w-6 h-6 text-white" />
};

// 📊 Total aproximado de Pokémon por tipo (hasta Gen 9)
const typeTotals: Record<string, number> = {
  normal: 130, fire: 85, water: 155, electric: 85,
  grass: 115, ice: 60, fighting: 85, poison: 75,
  ground: 70, flying: 105, psychic: 105, bug: 85,
  rock: 70, ghost: 70, dragon: 80, dark: 75,
  steel: 75, fairy: 65
};

interface StatsData {
  typeCounts: Record<string, number>;
  regionCounts: Record<string, number>;
  totalCaptured: number;
  totalExisting: number;
}

// 🎯 Hook para animación de conteo
function useCountUp(target: number, duration: number = 1500, start: boolean = true) {
  const [count, setCount] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (!start) {
      setCount(0);
      return;
    }

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);
      
      // Easing function (ease-out)
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [target, duration, start]);

  return count;
}

export default function StatsPage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);
  const [animationStarted, setAnimationStarted] = useState(false);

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
        // Iniciar animación después de cargar
        setTimeout(() => setAnimationStarted(true), 100);
      } catch (error) {
        console.error("Error cargando estadísticas:", error);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  // 🎯 Contadores animados
  const animatedTotal = useCountUp(stats?.totalCaptured || 0, 1500, animationStarted);
  const animatedPercentage = useCountUp(
    stats ? Math.round((stats.totalCaptured / stats.totalExisting) * 10000) / 100 : 0,
    1500,
    animationStarted
  );

  const sortedTypes = stats ? Object.entries(stats.typeCounts)
    .filter(([_, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]) : [];

  const sortedRegions = stats
    ? GENERATIONS
        .filter(gen => stats.regionCounts[gen.name] > 0)
        .map(gen => ({
          name: gen.name,
          count: stats.regionCounts[gen.name],
          color: gen.color,
          total: gen.endId - gen.startId + 1
        }))
    : [];

  return (
    <main
      suppressHydrationWarning
      className={`${darkMode ? "bg-gradient-to-br from-slate-900 via-gray-900 to-slate-900 text-white" : "bg-gradient-to-br from-blue-50 via-white to-purple-50 text-gray-900"} min-h-screen ${isThemeLoaded ? 'transition-colors duration-75' : ''} relative overflow-hidden`}
    >
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none">
        <div className="w-[1200px] h-[1200px] rounded-full border-[60px] border-current relative">
          <div className="absolute top-1/2 left-0 right-0 h-[60px] bg-current -translate-y-1/2" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[180px] h-[180px] rounded-full border-[60px] border-current bg-transparent" />
        </div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className={`p-3 rounded-full ${darkMode ? "bg-gray-800 hover:bg-gray-700" : "bg-white hover:bg-gray-100"} shadow-lg transition-all duration-75 hover:scale-110`}>
            <FaArrowLeft className="text-xl" />
          </Link>
          <div className="flex items-center gap-3">
            <FaTrophy className={`text-3xl ${darkMode ? "text-yellow-400" : "text-yellow-600"}`} />
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Mis Estadísticas</h1>
              <p className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}>Progreso de tu aventura Pokémon</p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col justify-center items-center py-20 gap-4">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-green-500 border-t-transparent"></div>
            <p className={`${darkMode ? "text-gray-400" : "text-gray-600"} text-sm`}>Calculando estadísticas...</p>
          </div>
        ) : stats ? (
          <div className="space-y-6">

            {/* 🏆 HERO CARD: Progreso General con animación */}
            <div className={`rounded-3xl p-8 border-2 relative overflow-hidden ${darkMode ? "bg-gradient-to-br from-gray-800/90 to-gray-900/90 border-green-500/30" : "bg-gradient-to-br from-white/90 to-green-50/90 border-green-300"}`}>
              <div className={`absolute top-0 right-0 w-64 h-64 ${darkMode ? "bg-green-500/10" : "bg-green-200/30"} rounded-full blur-3xl -translate-y-1/2 translate-x-1/2`} />

              <div className="relative">
                <div className="text-center mb-6">
                  <p className={`text-sm font-bold uppercase tracking-widest mb-2 ${darkMode ? "text-green-400" : "text-green-600"}`}>
                    Progreso de la Pokédex
                  </p>
                  <div className="flex items-baseline justify-center gap-3">
                    <span className={`text-6xl sm:text-7xl font-extrabold tabular-nums ${darkMode ? "text-white" : "text-gray-900"}`}>
                      {animatedTotal}
                    </span>
                    <span className={`text-3xl font-light ${darkMode ? "text-gray-400" : "text-gray-500"}`}>/</span>
                    <span className={`text-4xl sm:text-5xl font-bold ${darkMode ? "text-cyan-400" : "text-blue-600"}`}>
                      {stats.totalExisting}
                    </span>
                  </div>
                  <div className={`mt-4 inline-block px-6 py-2 rounded-full ${darkMode ? "bg-green-500/20 border border-green-500/50" : "bg-green-100 border border-green-300"}`}>
                    <span className={`text-2xl font-extrabold tabular-nums ${darkMode ? "text-green-400" : "text-green-600"}`}>
                      {animatedPercentage.toFixed(2)}%
                    </span>
                    <span className={`text-sm ml-2 ${darkMode ? "text-green-300" : "text-green-700"}`}>completado</span>
                  </div>
                </div>

                {/* Progress bar verde */}
                <div className="space-y-2">
                  <div className={`w-full rounded-full h-8 overflow-hidden shadow-inner ${darkMode ? "bg-gray-700" : "bg-gray-200"}`}>
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-green-400 via-emerald-500 to-teal-500 transition-all duration-1000 shadow-lg relative flex items-center justify-end pr-3"
                      style={{ width: `${Math.max((stats.totalCaptured / stats.totalExisting) * 100, 3)}%` }}
                    >
                      {(stats.totalCaptured / stats.totalExisting) * 100 > 15 && (
                        <span className="text-white text-sm font-bold drop-shadow-lg">
                          {((stats.totalCaptured / stats.totalExisting) * 100).toFixed(1)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 🗺️ REGIONES: Progress bars con X/Y */}
            <div className={`rounded-3xl p-6 sm:p-8 border-2 ${darkMode ? "bg-gray-800/80 border-gray-700" : "bg-white/80 border-gray-200"}`}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`p-3 rounded-xl ${darkMode ? "bg-blue-500/20" : "bg-blue-100"}`}>
                  <FaMapMarkedAlt className={`text-2xl ${darkMode ? "text-blue-400" : "text-blue-600"}`} />
                </div>
                <div>
                  <h2 className={`text-2xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}>
                    Regiones Exploradas
                  </h2>
                  <p className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                    {sortedRegions.length} de {GENERATIONS.length} regiones visitadas
                  </p>
                </div>
              </div>

              {sortedRegions.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🗺️</div>
                  <p className={`${darkMode ? "text-gray-400" : "text-gray-600"} text-lg font-medium`}>
                    Aún no has explorado ninguna región
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {sortedRegions.map((region) => {
                    const percentage = (region.count / region.total) * 100;
                    return (
                      <div key={region.name} className="group">
                        <div className="flex justify-between items-center mb-2">
                          <span className={`font-bold text-base ${darkMode ? "text-gray-200" : "text-gray-800"}`}>
                            {region.name}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className={`text-sm font-medium ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                              {region.count} / {region.total}
                            </span>
                            <span className={`text-sm font-bold px-2 py-0.5 rounded-full ${
                              percentage >= 80
                                ? darkMode ? "bg-green-500/20 text-green-400" : "bg-green-100 text-green-700"
                                : percentage >= 50
                                ? darkMode ? "bg-yellow-500/20 text-yellow-400" : "bg-yellow-100 text-yellow-700"
                                : darkMode ? "bg-red-500/20 text-red-400" : "bg-red-100 text-red-700"
                            }`}>
                              {percentage.toFixed(0)}%
                            </span>
                          </div>
                        </div>
                        <div className={`w-full rounded-full h-4 overflow-hidden shadow-inner ${darkMode ? "bg-gray-700" : "bg-gray-200"}`}>
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${region.color} transition-all duration-1000 shadow-sm relative`}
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

            {/* 🎨 TIPOS: Cards con iconos de react-icons y X/Y */}
            <div className={`rounded-3xl p-6 sm:p-8 border-2 ${darkMode ? "bg-gray-800/80 border-gray-700" : "bg-white/80 border-gray-200"}`}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`p-3 rounded-xl ${darkMode ? "bg-purple-500/20" : "bg-purple-100"}`}>
                  <FaChartBar className={`text-2xl ${darkMode ? "text-purple-400" : "text-purple-600"}`} />
                </div>
                <div>
                  <h2 className={`text-2xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}>
                    Distribución por Tipo
                  </h2>
                  <p className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                    {sortedTypes.length} tipos diferentes en tu colección
                  </p>
                </div>
              </div>

              {sortedTypes.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🎨</div>
                  <p className={`${darkMode ? "text-gray-400" : "text-gray-600"} text-lg font-medium`}>
                    Sin datos de tipos aún
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                  {sortedTypes.map(([typeName, count]) => {
                    const totalOfType = typeTotals[typeName] || 100;
                    const percentage = stats.totalCaptured > 0 ? (count / stats.totalCaptured) * 100 : 0;
                    const typePercentage = (count / totalOfType) * 100;
                    const gradientClass = typeGradients[typeName] || "from-gray-400 to-gray-600";
                    const displayName = typeNamesEs[typeName] || typeName;
                    const icon = typeIcons[typeName] || <FaCircle className="w-6 h-6 text-white" />;

                    return (
                      <div
                        key={typeName}
                        className={`group relative rounded-2xl p-5 border-2 transition-all duration-300 hover:scale-[1.05] hover:-translate-y-1 overflow-hidden ${
                          darkMode
                            ? "bg-gray-700/50 border-gray-600 hover:border-gray-500"
                            : "bg-gray-50 border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        {/* Glow decorativo */}
                        <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${gradientClass} opacity-10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:opacity-20 transition-opacity duration-300`} />

                        {/* Icono del tipo */}
                        <div className={`relative w-12 h-12 rounded-xl bg-gradient-to-br ${gradientClass} flex items-center justify-center shadow-lg mb-3 group-hover:scale-110 transition-transform duration-300`}>
                          {icon}
                        </div>

                        {/* Nombre del tipo */}
                        <h3 className={`text-sm font-bold mb-2 ${darkMode ? "text-gray-200" : "text-gray-800"}`}>
                          {displayName}
                        </h3>

                        {/* Conteo X/Y */}
                        <div className="flex items-baseline gap-1 mb-3">
                          <span className={`text-2xl font-extrabold ${darkMode ? "text-white" : "text-gray-900"}`}>
                            {count}
                          </span>
                          <span className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                            / {totalOfType}
                          </span>
                        </div>

                        {/* Mini progress bar */}
                        <div className={`w-full rounded-full h-2 overflow-hidden ${darkMode ? "bg-gray-600" : "bg-gray-200"}`}>
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${gradientClass} transition-all duration-1000`}
                            style={{ width: `${typePercentage}%` }}
                          />
                        </div>

                        {/* Porcentaje del tipo */}
                        <p className={`text-xs font-bold mt-2 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                          {typePercentage.toFixed(1)}% del tipo
                        </p>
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