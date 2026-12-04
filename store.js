(() => {
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  window.VantaStore = {
    favorites: () => read("vanta-favorites", []),
    toggleFavorite(id) {
      const current = this.favorites();
      const next = current.includes(id) ? current.filter(item => item !== id) : [...current, id];
      write("vanta-favorites", next);
      return next.includes(id);
    },
    isFavorite(id) { return this.favorites().includes(id); },
    comparison: () => read("vanta-comparison", []),
    setComparison(ids) { write("vanta-comparison", [...new Set(ids)].slice(0, 3)); },
    addComparison(id) {
      const current = this.comparison();
      if (current.includes(id)) return { ok: true, message: "Already in comparison." };
      if (current.length >= 3) return { ok: false, message: "Você pode comparar até três veículos." };
      this.setComparison([...current, id]);
      return { ok: true, message: "Veículo adicionado à comparação." };
    },
    configuration: () => read("vanta-configuration", null),
    saveConfiguration(config) { write("vanta-configuration", config); }
  };
})();