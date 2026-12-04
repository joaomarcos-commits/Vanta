document.addEventListener("DOMContentLoaded", () => {
  const mount = document.querySelector("#vehicleDetails");
  if (!mount) return;
  const id = new URLSearchParams(location.search).get("id") || VANTA_CARS[0].id;
  const car = VantaUtils.getCar(id) || VANTA_CARS[0];
  document.title = `${car.name} — VANTA`;
  const money = VantaUtils.money(car.price);
  mount.innerHTML = `
    <section class="vehicle-hero">
      <div class="vehicle-hero-image" style="background-image:url('${car.image}'),url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1800&q=88')"></div><div class="vehicle-hero-shade"></div>
      <div class="vehicle-hero-content wrap"><a class="back-link" href="collection.html">← VOLTAR À COLEÇÃO</a><p class="eyebrow">${car.brand.toUpperCase()} / ${car.origin.toUpperCase()} / ${car.year}</p><h1 class="display">${car.name.toUpperCase().replace(" ","<br>")}</h1><p class="vehicle-hero-type">${car.tag} · ${car.type.toUpperCase()}</p></div>
      <span class="vehicle-hero-index">ACERVO VANTA / ${String(VANTA_CARS.indexOf(car)+1).padStart(3,"0")}</span>
    </section>
    <section class="section-pad vehicle-detail-section">
      <div class="vehicle-detail-top"><div><p class="eyebrow">A MÁQUINA / VISÃO GERAL</p><h2 class="display small-display">UM ESTUDO DE<br><em>DESEMPENHO.</em></h2></div><div class="vehicle-price-block"><span>VALOR DE MERCADO ILUSTRATIVO</span><strong>${money}</strong><small>ANÚNCIO DEMONSTRATIVO · SEM OFERTA REAL</small></div></div>
      <div class="vehicle-overview-grid"><div class="vehicle-description"><p>${car.description}</p><div class="vehicle-actions"><button class="button button-primary" id="addCompare">ADICIONAR À COMPARAÇÃO +</button><button class="button button-outline" id="vehicleFavorite">${VantaStore.isFavorite(car.id)?"♥ SALVO":"♡ SALVAR VEÍCULO"}</button><a class="button button-ghost" href="configurator.html">ABRIR CONFIGURADOR ↗</a></div><p class="inline-feedback" id="vehicleFeedback" role="status"></p></div><div class="vehicle-facts"><div><span>FABRICANTE</span><strong>${car.brand}</strong></div><div><span>ORIGEM</span><strong>${car.origin}</strong></div><div><span>MOTORIZAÇÃO</span><strong>${car.engine}</strong></div><div><span>TRAÇÃO</span><strong>${car.drive}</strong></div></div></div>
      <div class="spec-grid">
        <div><span>POTÊNCIA MÁXIMA</span><strong>${car.power.toLocaleString("pt-BR")} <small>CV</small></strong></div>
        <div><span>TORQUE</span><strong>${car.torque.toLocaleString("pt-BR")} <small>NM</small></strong></div>
        <div><span>0—100 KM/H</span><strong>${car.zero.toFixed(1)} <small>SEG</small></strong></div>
        <div><span>VELOCIDADE MÁXIMA</span><strong>${car.topSpeed} <small>KM/H</small></strong></div>
        <div><span>PESO</span><strong>${car.weight.toLocaleString("pt-BR")} <small>KG</small></strong></div>
      </div>
      <div class="gallery-heading"><div><p class="eyebrow">FORMA / FUNÇÃO</p><h2 class="display small-display">DETALHES EM<br><em>MOVIMENTO.</em></h2></div><span>GALERIA DE REFERÊNCIA VISUAL</span></div>
      <div class="vehicle-gallery">${car.gallery.map((src,i)=>`<button class="gallery-image gallery-${i+1}" style="background-image:url('${src}'),url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1800&q=88')" aria-label="Abrir imagem do veículo ${i+1}"><span>0${i+1} / VISUALIZAR</span></button>`).join("")}</div>
      <p class="disclaimer">As especificações e os valores são demonstrativos e fazem parte deste marketplace conceitual fictício. Confira todas as informações com os fabricantes antes de tomar decisões no mundo real.</p>
    </section>`;
  document.querySelector("#addCompare").addEventListener("click", () => {
    const result = VantaStore.addComparison(car.id);
    document.querySelector("#vehicleFeedback").textContent = result.message;
    if (result.ok) document.querySelector("#addCompare").textContent = "ADICIONADO À COMPARAÇÃO ✓";
  });
  document.querySelector("#vehicleFavorite").addEventListener("click", event => {
    const active = VantaStore.toggleFavorite(car.id);
    event.currentTarget.textContent = active ? "♥ SALVO" : "♡ SALVAR VEÍCULO";
  });
  mount.querySelectorAll(".gallery-image").forEach(button => button.addEventListener("click", () => {
    const image = button.style.backgroundImage.slice(5,-2);
    const overlay = document.createElement("div");
    overlay.className = "lightbox";
    overlay.innerHTML = `<button aria-label="Fechar imagem">×</button><img src="${image}" alt="Detalhe de ${car.name}">`;
    overlay.addEventListener("click", () => overlay.remove());
    document.body.append(overlay);
  }));
});