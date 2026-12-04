document.addEventListener("DOMContentLoaded", () => {
  const mount = document.querySelector("#manufacturerGrid");
  if (!mount) return;
  mount.innerHTML = VANTA_MANUFACTURERS.map((maker,index) => {
    const cars = VANTA_CARS.filter(car => car.brand === maker.name);
    return `<article class="manufacturer-card reveal visible"><div class="maker-card-top"><span class="maker-index">0${index+1} / ${maker.origin.toUpperCase()}</span><span class="maker-mark">${maker.mark}</span></div><h2>${maker.name.toUpperCase()}</h2><p>${maker.note}</p><div class="maker-card-bottom"><span>${cars.length} VEÍCULO${cars.length===1?" EM DESTAQUE":"S EM DESTAQUE"}</span><a href="collection.html?maker=${encodeURIComponent(maker.name)}">EXPLORAR ↗</a></div></article>`;
  }).join("");
});