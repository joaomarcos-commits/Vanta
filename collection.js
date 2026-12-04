document.addEventListener("DOMContentLoaded", () => {
  const grid = document.querySelector("#collectionGrid");
  if (!grid) return;
  const search = document.querySelector("#searchInput");
  const category = document.querySelector("#categoryFilter");
  const manufacturer = document.querySelector("#manufacturerFilter");
  const sort = document.querySelector("#sortFilter");
  const count = document.querySelector("#resultCount");
  const summary = document.querySelector("#filterSummary");
  const empty = document.querySelector("#emptyState");
  const makers = [...new Set(VANTA_CARS.map(car => car.brand))].sort();
  makers.forEach(name => manufacturer.add(new Option(name, name)));
  const params = new URLSearchParams(location.search);
  if (["japanese","european","track"].includes(params.get("category"))) category.value = params.get("category");
  if (makers.includes(params.get("maker"))) manufacturer.value = params.get("maker");

  function render() {
    const term = search.value.trim().toLowerCase();
    let cars = VANTA_CARS.filter(car => {
      const matchesText = `${car.name} ${car.brand} ${car.origin} ${car.type}`.toLowerCase().includes(term);
      const matchesCategory = category.value === "all" || car.category === category.value;
      const matchesMaker = manufacturer.value === "all" || car.brand === manufacturer.value;
      return matchesText && matchesCategory && matchesMaker;
    });
    if (sort.value === "price-low") cars.sort((a,b) => a.price-b.price);
    if (sort.value === "price-high") cars.sort((a,b) => b.price-a.price);
    if (sort.value === "power") cars.sort((a,b) => b.power-a.power);
    if (sort.value === "name") cars.sort((a,b) => a.name.localeCompare(b.name));
    count.textContent = `${String(cars.length).padStart(2,"0")} VEÍCULOS`;
    summary.textContent = cars.length === VANTA_CARS.length ? "EXIBINDO TODAS AS MÁQUINAS" : `RESULTADOS FILTRADOS / ${cars.length}`;
    grid.innerHTML = cars.map(car => VantaUtils.carCard(car)).join("");
    empty.classList.toggle("hidden", cars.length !== 0);
    grid.classList.toggle("hidden", cars.length === 0);
    VantaUtils.wireFavoriteButtons(grid);
  }
  [search, category, manufacturer, sort].forEach(el => el.addEventListener(el === search ? "input" : "change", render));
  function reset() { search.value = ""; category.value = "all"; manufacturer.value = "all"; sort.value = "featured"; render(); }
  document.querySelector("#clearFilters").addEventListener("click", reset);
  document.querySelector("#emptyReset").addEventListener("click", reset);
  render();
});