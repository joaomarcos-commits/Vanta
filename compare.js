document.addEventListener("DOMContentLoaded", () => {
  const selectors = document.querySelector("#compareSelectors");
  const table = document.querySelector("#compareTable");
  if (!selectors || !table) return;
  let selected = VantaStore.comparison();
  if (!selected.length) selected = VANTA_CARS.slice(0,2).map(car => car.id);
  function render() {
    VantaStore.setComparison(selected);
    selectors.innerHTML = [0,1,2].map(index => `<label class="compare-select-card"><span>VEÍCULO 0${index+1}</span><select data-slot="${index}"><option value="">Escolha um veículo</option>${VANTA_CARS.map(car=>`<option value="${car.id}" ${selected[index]===car.id?"selected":""}>${car.name}</option>`).join("")}</select></label>`).join("");
    selectors.querySelectorAll("select").forEach(select => select.addEventListener("change", () => {
      const index = Number(select.dataset.slot);
      const value = select.value;
      if (value && selected.includes(value) && selected[index] !== value) {
        alert("Esse veículo já foi selecionado.");
        render();
        return;
      }
      selected[index] = value;
      selected = selected.filter(Boolean);
      render();
    }));
    const cars = selected.map(id => VantaUtils.getCar(id)).filter(Boolean);
    if (!cars.length) {
      table.innerHTML = `<div class="empty-state"><span class="empty-symbol">⇄</span><h3>ESCOLHA SEUS VEÍCULOS.</h3><p>Selecione os veículos acima para montar uma comparação lado a lado.</p></div>`;
      return;
    }
    const rows = [
      ["PREÇO ILUSTRATIVO", car=>VantaUtils.money(car.price)],
      ["FABRICANTE", car=>car.brand],["ORIGEM",car=>car.origin],["CATEGORIA",car=>car.tag],
      ["POTÊNCIA",car=>`${car.power.toLocaleString("pt-BR")} CV`],["TORQUE",car=>`${car.torque.toLocaleString("pt-BR")} Nm`],
      ["0—100 KM/H",car=>`${car.zero.toFixed(1)} sec`],["VELOCIDADE MÁXIMA",car=>`${car.topSpeed} km/h`],
      ["PESO",car=>`${car.weight.toLocaleString("pt-BR")} kg`],["MOTORIZAÇÃO",car=>car.engine],["TRAÇÃO",car=>car.drive]
    ];
    table.innerHTML = `<div class="compare-vehicle-head"><div class="compare-label-cell">VEÍCULO</div>${cars.map(car=>`<a class="compare-car-head" href="vehicle.html?id=${car.id}"><div style="background-image:url('${car.image}')"></div><small>${car.brand.toUpperCase()}</small><strong>${car.name}</strong><span>VIEW VEÍCULO ↗</span></a>`).join("")}</div><div class="compare-rows">${rows.map((row,index)=>`<div class="compare-row"><span>${row[0]}</span>${cars.map(car=>`<strong>${row[1](car)}</strong>`).join("")}</div>`).join("")}</div>`;
  }
  document.querySelector("#clearCompare").addEventListener("click", () => { selected=[]; render(); });
  render();
});