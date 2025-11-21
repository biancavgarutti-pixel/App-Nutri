import React, { useState, useCallback } from 'react';
import { Search, Loader2, ChefHat, Clock, Flame, ChevronDown, ChevronUp } from 'lucide-react';
import { searchRecipes } from '../services/geminiService';
import { Recipe } from '../types';

const Recipes: React.FC = () => {
  const [query, setQuery] = useState('');
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setSearched(true);
    setExpandedId(null);
    
    try {
      const results = await searchRecipes(query);
      setRecipes(results);
    } catch (err) {
      console.error("Failed to load recipes");
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] pb-24">
      {/* Header & Search */}
      <div className="sticky top-0 z-10 bg-darker pt-2 pb-4">
        <h1 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
          <ChefHat className="w-6 h-6 text-emerald-500" />
          Cozinha Zero Açúcar
        </h1>
        <form onSubmit={handleSearch} className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar receitas (ex: bolo de chocolate, café)..."
            className="w-full bg-card border border-white/10 text-white pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 placeholder-gray-500"
          />
          <Search className="absolute left-3 top-3.5 w-5 h-5 text-gray-500" />
          {loading && (
            <div className="absolute right-3 top-3.5">
              <Loader2 className="w-5 h-5 text-emerald-500 animate-spin" />
            </div>
          )}
        </form>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar">
        {recipes.length === 0 && !loading && !searched && (
           <div className="text-center mt-20 text-gray-500">
             <ChefHat className="w-16 h-16 mx-auto mb-4 opacity-20" />
             <p>Busque qualquer prato para ver uma versão estrita sem açúcar.</p>
             <div className="mt-4 flex flex-wrap gap-2 justify-center">
               {['Brownie Low Carb', 'Mousse de Abacate', 'Pudim de Chia', 'Panqueca de Banana'].map(term => (
                 <button 
                    key={term}
                    onClick={() => { setQuery(term); handleSearch({ preventDefault: () => {} } as any); }}
                    className="text-xs bg-card hover:bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/20 transition-colors"
                 >
                   {term}
                 </button>
               ))}
             </div>
           </div>
        )}

        {recipes.length === 0 && !loading && searched && (
          <div className="text-center mt-20 text-gray-500">
            <p>Nenhuma receita encontrada. Tente outra palavra-chave.</p>
          </div>
        )}

        {recipes.map((recipe) => {
          const isExpanded = expandedId === recipe.id;
          return (
            <div key={recipe.id} className="bg-card border border-white/5 rounded-2xl overflow-hidden transition-all duration-300">
              <div 
                onClick={() => toggleExpand(recipe.id)}
                className="p-4 cursor-pointer hover:bg-white/5 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-bold text-white">{recipe.title}</h3>
                  {isExpanded ? <ChevronUp className="text-gray-500 w-5 h-5" /> : <ChevronDown className="text-gray-500 w-5 h-5" />}
                </div>
                <p className="text-gray-400 text-sm mt-1 line-clamp-2">{recipe.description}</p>
                
                <div className="flex items-center gap-4 mt-3">
                  <div className="flex items-center gap-1 text-xs text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md">
                    <Clock className="w-3 h-3" />
                    {recipe.prepTime}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-orange-400 bg-orange-500/10 px-2 py-1 rounded-md">
                    <Flame className="w-3 h-3" />
                    {recipe.calories} kcal
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="px-4 pb-6 bg-black/20 border-t border-white/5">
                  <div className="mt-4">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-2">Ingredientes</h4>
                    <ul className="space-y-2">
                      {recipe.ingredients.map((ing, i) => (
                        <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5 shrink-0"></span>
                          {ing}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-2">Modo de Preparo</h4>
                    <ol className="space-y-4">
                      {recipe.instructions.map((inst, i) => (
                        <li key={i} className="text-sm text-gray-300 flex gap-3">
                          <span className="font-bold text-emerald-500 shrink-0">{i + 1}.</span>
                          {inst}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Recipes;