(() => {
  const body = document.body;
  const root = body.dataset.root || "./";
  const page = body.dataset.page || "home";
  const header = document.querySelector("#site-header");
  const footer = document.querySelector("#site-footer");
  const navItems = [
    ["INÍCIO", "index.html"], ["COLEÇÃO", "collection.html"],
    ["FABRICANTES", "manufacturers.html"], ["COMPARAR", "compare.html"],
    ["SALVOS", "saved.html"], ["SOBRE A VANTA", "about.html"],
    ["CONTATO", "contact.html"], ["CONFIGURADOR 3D", "configurator.html"]
  ];
  if (header) {
    header.innerHTML = `
      <header class="site-header">
        <a class="brand" href="${root}index.html" aria-label="Página inicial da VANTA">VANTA<span>.</span></a>
        <div class="header-actions">
          <span class="location-label">東京 / TÓQUIO</span>
          <button class="header-icon" id="themeToggle" aria-label="Alternar tema de iluminação" title="Alternar tema">◐</button>
          <button class="menu-trigger" id="menuOpen" aria-expanded="false"><span>MENU</span><i></i><i></i></button>
        </div>
      </header>
      <nav class="fullscreen-menu" id="fullscreenMenu" aria-hidden="true">
        <div class="menu-top"><a class="brand" href="${root}index.html">VANTA<span>.</span></a><button id="menuClose" aria-label="Fechar menu">FECHAR <b>×</b></button></div>
        <div class="menu-content"><p class="eyebrow">NAVEGAÇÃO / ナビゲーション</p>
          ${navItems.map((item, index) => `<a href="${root}${item[1]}" ${page === item[0].toLowerCase().split(" ")[0] ? 'aria-current="page"' : ""}><small>0${index + 1}</small>${item[0]}</a>`).join("")}
          <div class="menu-bottom"><span>MÁQUINAS SELECIONADAS. HISTÓRIAS EXTRAORDINÁRIAS.</span><span>TÓQUIO, JAPÃO · DESDE 2026</span></div>
        </div>
      </nav>
      <div class="cursor-dot"></div><div class="cursor-ring"></div>`;
  }
  if (footer) {
    footer.innerHTML = `
      <footer class="site-footer">
        <div class="footer-main"><div><a class="brand" href="${root}index.html">VANTA<span>.</span></a><p>ALÉM DO COMUM.<br><span class="jp">東京から世界へ</span></p></div>
        <div class="footer-links"><div><span>EXPLORAR</span><a href="${root}collection.html">Coleção</a><a href="${root}manufacturers.html">Fabricantes</a><a href="${root}compare.html">Comparar</a></div><div><span>VANTA</span><a href="${root}about.html">Sobre a VANTA</a><a href="${root}contact.html">Contato</a><a href="${root}saved.html">Veículos salvos</a></div></div>
        <a class="back-top" href="#">VOLTAR AO TOPO ↑</a></div>
        <div class="footer-bottom"><span>© 2026 VANTA. PROJETO CONCEITUAL FICTÍCIO.</span><div><button id="soundToggle" class="footer-control">SOM: DESLIGADO</button></div><span>CRIADO PARA O EXTRAORDINÁRIO.</span></div>
      </footer>`;
  }

  const menu = document.querySelector("#fullscreenMenu");
  const menuOpen = document.querySelector("#menuOpen");
  const menuClose = document.querySelector("#menuClose");
  const setMenu = (open) => {
    menu?.classList.toggle("open", open);
    menu?.setAttribute("aria-hidden", String(!open));
    menuOpen?.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
  };
  menuOpen?.addEventListener("click", () => setMenu(true));
  menuClose?.addEventListener("click", () => setMenu(false));
  menu?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", event => { if (event.key === "Escape") setMenu(false); });

  const savedTheme = localStorage.getItem("vanta-theme") || "dark";
  document.documentElement.dataset.theme = savedTheme;
  const themeButton = document.querySelector("#themeToggle");
  const updateThemeButton = () => { if (themeButton) themeButton.textContent = document.documentElement.dataset.theme === "dark" ? "◐" : "☼"; };
  updateThemeButton();
  themeButton?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("vanta-theme", next);
    updateThemeButton();
  });

  let audioContext = null;
  const soundButton = document.querySelector("#soundToggle");
  let soundOn = false;
  soundButton?.addEventListener("click", () => {
    soundOn = !soundOn;
    soundButton.textContent = soundOn ? "SOM: LIGADO" : "SOM: DESLIGADO";
    if (soundOn && !audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioContext = new AudioCtx();
    }
    if (soundOn && audioContext) {
      if (audioContext.state === "suspended") audioContext.resume();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 540;
      gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.025, audioContext.currentTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.12);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.13);
    }
  });

  const dot = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  if (dot && ring && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    let x = 0, y = 0, rx = 0, ry = 0;
    document.addEventListener("mousemove", event => {
      x = event.clientX; y = event.clientY;
      dot.style.left = `${x}px`; dot.style.top = `${y}px`;
    });
    const animate = () => {
      rx += (x - rx) * 0.17; ry += (y - ry) * 0.17;
      ring.style.left = `${rx}px`; ring.style.top = `${ry}px`;
      requestAnimationFrame(animate);
    };
    animate();
    document.querySelectorAll("a,button,select,input,textarea").forEach(el => {
      el.addEventListener("mouseenter", () => ring.classList.add("hover"));
      el.addEventListener("mouseleave", () => ring.classList.remove("hover"));
    });
  }

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  document.querySelectorAll(".back-top").forEach(link => link.addEventListener("click", event => {
    event.preventDefault(); window.scrollTo({top:0, behavior:"smooth"});
  }));
  window.VantaUtils = {
    money(value) { return new Intl.NumberFormat("pt-BR", {style:"currency",currency:"USD",maximumFractionDigits:0}).format(value); },
    getCar(id) { return window.VANTA_CARS?.find(car => car.id === id); },
    carCard(car) {
      const favorite = window.VantaStore?.isFavorite(car.id);
      const rootPath = body.dataset.root || "./";
      return `<article class="vehicle-card reveal visible">
        <a class="vehicle-card-image" href="${rootPath}vehicle.html?id=${encodeURIComponent(car.id)}" style="--card-image:url('${car.image}')">
          <span class="vehicle-tag">${car.tag}</span><span class="vehicle-arrow">↗</span>
        </a>
        <div class="vehicle-card-info">
          <div><p class="vehicle-brand">${car.brand} / ${car.origin.toUpperCase()}</p><h3><a href="${rootPath}vehicle.html?id=${encodeURIComponent(car.id)}">${car.name}</a></h3><p class="vehicle-type">${car.type}</p></div>
          <button class="favorite-button ${favorite ? "active" : ""}" data-favorite="${car.id}" aria-label="Salvar ${car.name}" aria-pressed="${favorite}">${favorite ? "♥" : "♡"}</button>
        </div>
        <div class="vehicle-card-bottom"><strong>${this.money(car.price)}</strong><a href="${rootPath}vehicle.html?id=${encodeURIComponent(car.id)}">CONHECER <span>↗</span></a></div>
      </article>`;
    },
    wireFavoriteButtons(scope = document) {
      scope.querySelectorAll("[data-favorite]").forEach(button => {
        if (button.dataset.wired) return;
        button.dataset.wired = "true";
        button.addEventListener("click", event => {
          event.preventDefault();
          const active = window.VantaStore.toggleFavorite(button.dataset.favorite);
          button.classList.toggle("active", active);
          button.setAttribute("aria-pressed", String(active));
          button.textContent = active ? "♥" : "♡";
          document.dispatchEvent(new CustomEvent("vanta:favorites-changed"));
        });
      });
    }
  };
})();