document.addEventListener("DOMContentLoaded", () => {
  const grid = document.querySelector("#savedGrid");
  const empty = document.querySelector("#savedEmpty");
  const count = document.querySelector("#savedCount");
  if (!grid) return;
  function render() {
    const cars = VantaStore.favorites().map(id => VantaUtils.getCar(id)).filter(Boolean);
    count.textContent = `${String(cars.length).padStart(2,"0")} VEÍCULOS`;
    grid.innerHTML = cars.map(car => VantaUtils.carCard(car)).join("");
    empty.classList.toggle("hidden", cars.length > 0);
    grid.classList.toggle("hidden", cars.length === 0);
    VantaUtils.wireFavoriteButtons(grid);
  }
  document.addEventListener("vanta:favorites-changed", render);
  render();
});