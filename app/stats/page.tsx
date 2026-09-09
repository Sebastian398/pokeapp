"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaArrowLeft, FaChartBar, FaChartPie } from "react-icons/fa";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from "recharts";

const typeColors: Record<string, string> = {
  normal: "#9CA3AF", fire: "#F97316", water: "#3B82F6",
  electric: "#FACC15", grass: "#22C55E", ice: "#22D3EE",
  fighting: "#B91C1C", poison: "#A855F7", ground: "#D97706",
  flying: "#A5B4FC", psychic: "#EC4899", bug: "#84CC16",
  rock: "#A16207", ghost: "#7E22CE", dragon: "#4F46E5",
  dark: "#374151", steel: "#64748B", fairy: "#F9A8D4",
};

const typeNamesEs: Record<string, string> = {
  normal: "Normal", fire: "Fuego", water: "Agua", electric: "Eléctrico",
  grass: "Planta", ice: "Hielo", fighting: "Lucha", poison: "Veneno",
  ground: "Tierra", flying: "Volador", psychic: "Psíquico", bug: "Bicho",
  rock: "Roca", ghost: "Fantasma", dragon: "Dragón", dark: "Siniestro",
  steel: "Acero", fairy: "Hada"
};

interface StatsData {
  typeCounts: Record<string, number>;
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

  // Preparar datos para las gráficas (solo tipos con al menos 1 Pokémon)
  const chartData = stats 
    ? Object.entries(stats.typeCounts)
        .filter(([_, count]) => count > 0)
        .sort((a, b) => b[1] - a[1])
        .map(([typeName, count]) => ({
          name: typeNamesEs[typeName] || typeName,
          value: count,
          color: typeColors[typeName] || "#9CA3AF"
        }))
    : [];

  const progressPercentage = stats 
    ? (stats.totalCaptured / stats.totalExisting) * 100 
    : 0;

  return (
    <main 
      suppressHydrationWarning
      className={`${darkMode ? "bg-gradient-to-br from-slate-900 via-gray-900 to-slate-900 text-white" : "bg-gradient-to-br from-blue-50 via-white to-purple-50 text-gray-900"} min-h-screen ${isThemeLoaded ? 'transition-colors duration-75' : ''} relative overflow-hidden`}
    >
      <div className="relative z-10 max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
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
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className={`rounded-xl p-4 text-center ${darkMode ? "bg-gray-700/50" : "bg-blue-50"}`}>
                  <p className={`text-xs font-bold uppercase tracking-wider ${darkMode ? "text-gray-400" : "text-gray-600"}`}>Atrapados</p>
                  <p className={`text-4xl font-extrabold mt-1 ${darkMode ? "text-cyan-400" : "text-blue-600"}`}>{stats.totalCaptured}</p>
                </div>
                <div className={`rounded-xl p-4 text-center ${darkMode ? "bg-gray-700/50" : "bg-purple-50"}`}>
                  <p className={`text-xs font-bold uppercase tracking-wider ${darkMode ? "text-gray-400" : "text-gray-600"}`}>Total existentes</p>
                  <p className={`text-4xl font-extrabold mt-1 ${darkMode ? "text-purple-400" : "text-purple-600"}`}>{stats.totalExisting}</p>
                </div>
                <div className={`rounded-xl p-4 text-center ${darkMode ? "bg-gray-700/50" : "bg-green-50"}`}>
                  <p className={`text-xs font-bold uppercase tracking-wider ${darkMode ? "text-gray-400" : "text-gray-600"}`}>Completado</p>
                  <p className={`text-4xl font-extrabold mt-1 ${darkMode ? "text-green-400" : "text-green-600"}`}>{progressPercentage.toFixed(1)}%</p>
                </div>
              </div>

              {/* Progress Bar de progreso general */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className={`font-medium ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                    {stats.totalCaptured} de {stats.totalExisting} Pokémon
                  </span>
                  <span className={`font-bold ${darkMode ? "text-green-400" : "text-green-600"}`}>
                    {progressPercentage.toFixed(2)}%
                  </span>
                </div>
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

            {/* 📈 TARJETA 2: Gráfica de Barras por Tipo */}
            <div className={`rounded-2xl p-6 border-2 ${darkMode ? "bg-gray-800/80 border-gray-700" : "bg-white/80 border-gray-200"}`}>
              <div className="flex items-center gap-2 mb-6">
                <FaChartBar className={`text-2xl ${darkMode ? "text-cyan-400" : "text-cyan-600"}`} />
                <h2 className={`text-xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}>
                  Pokémon atrapados por tipo
                </h2>
              </div>
              
              {chartData.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">🥚</div>
                  <p className={`${darkMode ? "text-gray-400" : "text-gray-600"} text-lg font-medium`}>
                    Aún no has atrapado ningún Pokémon.
                  </p>
                </div>
              ) : (
                <div className="w-full h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 60 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#374151" : "#E5E7EB"} />
                      <XAxis 
                        dataKey="name" 
                        angle={-45}
                        textAnchor="end"
                        height={80}
                        style={{ fill: darkMode ? "#D1D5DB" : "#374151", fontSize: '12px' }}
                      />
                      <YAxis 
                        style={{ fill: darkMode ? "#D1D5DB" : "#374151", fontSize: '12px' }}
                        allowDecimals={false}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: darkMode ? '#1F2937' : '#FFFFFF',
                          border: `1px solid ${darkMode ? '#374151' : '#E5E7EB'}`,
                          borderRadius: '8px',
                          color: darkMode ? '#F3F4F6' : '#111827'
                        }}
                        formatter={(value: number) => [`${value} Pokémon`, 'Cantidad']}
                      />
                      <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* 🥧 TARJETA 3: Gráfica de Pastel (Distribución) */}
            <div className={`rounded-2xl p-6 border-2 ${darkMode ? "bg-gray-800/80 border-gray-700" : "bg-white/80 border-gray-200"}`}>
              <div className="flex items-center gap-2 mb-6">
                <FaChartPie className={`text-2xl ${darkMode ? "text-pink-400" : "text-pink-600"}`} />
                <h2 className={`text-xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}>
                  Distribución porcentual por tipo
                </h2>
              </div>
              
              {chartData.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-4">🥚</div>
                  <p className={`${darkMode ? "text-gray-400" : "text-gray-600"} text-lg font-medium`}>
                    Aún no has atrapado ningún Pokémon.
                  </p>
                </div>
              ) : (
                <div className="w-full h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={120}
                        paddingAngle={3}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={true}
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke={darkMode ? '#1F2937' : '#FFFFFF'} strokeWidth={2} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: darkMode ? '#1F2937' : '#FFFFFF',
                          border: `1px solid ${darkMode ? '#374151' : '#E5E7EB'}`,
                          borderRadius: '8px',
                          color: darkMode ? '#F3F4F6' : '#111827'
                        }}
                        formatter={(value: number, name: string) => [`${value} Pokémon (${((value / stats.totalCaptured) * 100).toFixed(1)}%)`, name]}
                      />
                      <Legend 
                        wrapperStyle={{ color: darkMode ? '#D1D5DB' : '#374151' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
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