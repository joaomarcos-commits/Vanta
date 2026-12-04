document.addEventListener("DOMContentLoaded", () => {
  const grid = document.querySelector("#homeFeatured");
  if (!grid || !window.VANTA_CARS) return;
  const cars = window.VANTA_CARS.filter(car => car.featured).slice(0, 3);
  grid.innerHTML = cars.map(car => VantaUtils.carCard(car)).join("");
  VantaUtils.wireFavoriteButtons(grid);
});