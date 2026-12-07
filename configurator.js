document.addEventListener("DOMContentLoaded", () => {
  const mount = document.querySelector("#car3d");
  if (!mount) return;

  const initial = window.VantaStore?.configuration() || {
    body: "#8b42d6",
    bodyName: "ROXO NEON",
    wheel: "#35323d",
    wheelName: "CROMO ESCURO",
    finish: "satin"
  };
  const state = { ...initial };

  const summary = document.querySelector("#configSummary");
  const bodyColorName = document.querySelector("#bodyColorName");
  const wheelColorName = document.querySelector("#wheelColorName");
  const finishName = document.querySelector("#finishName");
  const saveButton = document.querySelector("#saveConfiguration");
  const stageStatus = document.querySelector("#stageStatus");

  let bodyMaterial = null;
  let wheelMaterials = [];
  let renderer = null;
  let scene = null;
  let camera = null;
  let carGroup = null;

  const updateSummary = () => {
    if (bodyColorName) bodyColorName.textContent = state.bodyName;
    if (wheelColorName) wheelColorName.textContent = state.wheelName;
    if (finishName) finishName.textContent = state.finish.toUpperCase();
    if (summary) {
      const finishLabel = state.finish === "satin" ? "ACETINADO" :
        state.finish === "gloss" ? "BRILHANTE" : "METÁLICO";
      summary.textContent = `${state.bodyName} / ${state.wheelName} / ${finishLabel}`;
    }
  };

  const setBodyColor = color => {
    if (bodyMaterial) bodyMaterial.color.set(color);
  };

  const setWheelColor = color => {
    wheelMaterials.forEach(material => material.color.set(color));
  };

  const setFinish = finish => {
    if (!bodyMaterial) return;
    bodyMaterial.metalness = finish === "metallic" ? 0.92 : finish === "gloss" ? 0.68 : 0.38;
    bodyMaterial.roughness = finish === "gloss" ? 0.14 : finish === "metallic" ? 0.24 : 0.43;
  };

  const setSelectedButton = (selector, value, dataKey) => {
    document.querySelectorAll(selector).forEach(button => {
      button.classList.toggle("selected", button.dataset[dataKey] === value);
    });
  };

  const fallback = message => {
    mount.innerHTML = `<div class="stage-fallback"><span>VANTA</span><p>${message}</p></div>`;
    if (stageStatus) stageStatus.textContent = "VISUALIZAÇÃO 3D · INDISPONÍVEL";
  };

  // Bind interface controls before attempting to create WebGL.
  document.querySelectorAll("#bodySwatches .swatch").forEach(button => {
    button.addEventListener("click", () => {
      state.body = button.dataset.color;
      state.bodyName = button.dataset.name;
      setSelectedButton("#bodySwatches .swatch", state.body, "color");
      setBodyColor(state.body);
      updateSummary();
    });
  });

  document.querySelectorAll("#wheelSwatches .swatch").forEach(button => {
    button.addEventListener("click", () => {
      state.wheel = button.dataset.color;
      state.wheelName = button.dataset.name;
      setSelectedButton("#wheelSwatches .swatch", state.wheel, "color");
      setWheelColor(state.wheel);
      updateSummary();
    });
  });

  document.querySelectorAll(".choice").forEach(button => {
    button.addEventListener("click", () => {
      state.finish = button.dataset.finish;
      setSelectedButton(".choice", state.finish, "finish");
      setFinish(state.finish);
      updateSummary();
    });
  });

  setSelectedButton("#bodySwatches .swatch", state.body, "color");
  setSelectedButton("#wheelSwatches .swatch", state.wheel, "color");
  setSelectedButton(".choice", state.finish, "finish");
  updateSummary();

  if (!window.THREE) {
    fallback("Não foi possível carregar a biblioteca 3D. Confira sua conexão e tente atualizar a página.");
    return;
  }

  try {
    const THREE = window.THREE;

    scene = new THREE.Scene();
    scene.background = new THREE.Color("#100c18");
    scene.fog = new THREE.Fog("#100c18", 13, 34);

    const width = Math.max(1, mount.clientWidth);
    const height = Math.max(1, mount.clientHeight);
    const aspect = width / height;

    camera = new THREE.PerspectiveCamera(34, aspect, 0.1, 100);
    const cameraDistance = aspect < 1 ? 13.2 : aspect < 1.35 ? 11.8 : 9.8;
    camera.position.set(-cameraDistance * 0.66, cameraDistance * 0.34, cameraDistance * 0.74);
    camera.lookAt(0, -0.02, 0);
    camera.updateProjectionMatrix();

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor("#100c18", 1);

    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "pan-y";

    const ambient = new THREE.HemisphereLight("#e8dcff", "#20152d", 2.15);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight("#ffffff", 3.1);
    keyLight.position.set(-4, 8, 6);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const purpleLight = new THREE.PointLight("#a855f7", 38, 17);
    purpleLight.position.set(-3.5, 2.2, 2.5);
    scene.add(purpleLight);

    const coolLight = new THREE.PointLight("#83d9ff", 25, 15);
    coolLight.position.set(4, 2, -4);
    scene.add(coolLight);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({ color: "#111019", roughness: 0.7, metalness: 0.2 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.82;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(30, 60, "#75419a", "#292033");
    grid.position.y = -0.805;
    grid.material.transparent = true;
    grid.material.opacity = 0.22;
    scene.add(grid);

    carGroup = new THREE.Group();
    carGroup.scale.setScalar(1.04);
    scene.add(carGroup);

    bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: state.body,
      metalness: 0.38,
      roughness: 0.43,
      clearcoat: 0.9,
      clearcoatRoughness: 0.2
    });

    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: "#111722",
      metalness: 0.55,
      roughness: 0.12,
      transparent: true,
      opacity: 0.92,
      clearcoat: 1
    });

    const carbonMaterial = new THREE.MeshStandardMaterial({
      color: "#08090f",
      metalness: 0.48,
      roughness: 0.38
    });

    const trimMaterial = new THREE.MeshStandardMaterial({
      color: "#4a4057",
      metalness: 0.8,
      roughness: 0.28
    });

    const headlightMaterial = new THREE.MeshStandardMaterial({
      color: "#f0e7ff",
      emissive: "#a855f7",
      emissiveIntensity: 2.7,
      metalness: 0.25,
      roughness: 0.2
    });

    const tailLightMaterial = new THREE.MeshStandardMaterial({
      color: "#ff345f",
      emissive: "#fa1645",
      emissiveIntensity: 2.8
    });

    function makeProfile(points, depth, material, bevelSize = 0.035) {
      const shape = new THREE.Shape();
      shape.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) {
        const point = points[i];
        if (point.length === 4) {
          shape.quadraticCurveTo(point[0], point[1], point[2], point[3]);
        } else {
          shape.lineTo(point[0], point[1]);
        }
      }
      shape.closePath();

      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize,
        bevelThickness: bevelSize
      });
      geometry.translate(0, 0, -depth / 2);
      geometry.computeVertexNormals();

      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      carGroup.add(mesh);
      return mesh;
    }

    function addBox(width, height, depth, material, x, y, z, bevel = 0) {
      const geometry = new THREE.BoxGeometry(width, height, depth);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      carGroup.add(mesh);
      return mesh;
    }

    // Low, wide body silhouette with a tapered nose and raised rear haunches.
    makeProfile([
      [-2.55, -0.43],
      [-2.38, -0.19],
      [-2.08, -0.06, -1.68, 0.02],
      [-0.98, 0.12],
      [-0.42, 0.34, 0.12, 0.36],
      [0.72, 0.31, 1.10, 0.10],
      [1.78, 0.02, 2.30, -0.13],
      [2.50, -0.39],
      [2.30, -0.53],
      [-2.15, -0.55]
    ], 1.94, bodyMaterial, 0.055);

    // Separate dark canopy gives the silhouette a recognizable cockpit.
    makeProfile([
      [-0.98, 0.12],
      [-0.62, 0.39, -0.25, 0.68],
      [0.28, 0.74, 0.62, 0.63],
      [1.08, 0.39, 1.22, 0.10],
      [0.90, 0.09],
      [-0.78, 0.08]
    ], 1.34, glassMaterial, 0.025);

    // Side sills and front/rear aero pieces.
    addBox(2.7, 0.11, 0.17, carbonMaterial, 0.05, -0.40, -0.96);
    addBox(2.7, 0.11, 0.17, carbonMaterial, 0.05, -0.40, 0.96);
    addBox(0.20, 0.08, 2.05, carbonMaterial, -2.40, -0.42, 0);
    addBox(0.38, 0.12, 1.88, carbonMaterial, 2.28, -0.43, 0);

    // Thin front lighting signatures.
    addBox(0.045, 0.055, 0.48, headlightMaterial, -2.47, -0.13, -0.55);
    addBox(0.045, 0.055, 0.48, headlightMaterial, -2.47, -0.13, 0.55);
    // Rear lighting bar.
    addBox(0.035, 0.07, 1.25, tailLightMaterial, 2.48, -0.16, 0);

    // Rear wing with two supports.
    addBox(0.13, 0.10, 1.95, carbonMaterial, 1.82, 0.34, 0);
    addBox(0.08, 0.36, 0.09, carbonMaterial, 1.72, 0.16, -0.61);
    addBox(0.08, 0.36, 0.09, carbonMaterial, 1.72, 0.16, 0.61);

    // Four detailed wheels, oriented with their axles across the vehicle width.
    wheelMaterials = [];
    const tireMaterial = new THREE.MeshStandardMaterial({ color: "#08090d", roughness: 0.88 });
    const rimMaterial = new THREE.MeshStandardMaterial({
      color: state.wheel,
      metalness: 0.9,
      roughness: 0.23
    });
    wheelMaterials.push(rimMaterial);

    function addWheel(x, z) {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(x, -0.34, z);
      carGroup.add(wheelGroup);

      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.47, 0.47, 0.30, 40, 1),
        tireMaterial
      );
      tire.rotation.x = Math.PI / 2;
      tire.castShadow = true;
      wheelGroup.add(tire);

      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.335, 0.335, 0.315, 32),
        rimMaterial
      );
      rim.rotation.x = Math.PI / 2;
      wheelGroup.add(rim);

      const outerRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.315, 0.025, 8, 40),
        trimMaterial
      );
      outerRing.position.z = z > 0 ? 0.17 : -0.17;
      wheelGroup.add(outerRing);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, 0.34, 20),
        trimMaterial
      );
      hub.rotation.x = Math.PI / 2;
      wheelGroup.add(hub);

      for (let i = 0; i < 8; i++) {
        const spoke = new THREE.Mesh(
          new THREE.BoxGeometry(0.035, 0.49, 0.035),
          rimMaterial
        );
        spoke.rotation.z = (Math.PI * 2 * i) / 8;
        spoke.position.z = z > 0 ? 0.17 : -0.17;
        wheelGroup.add(spoke);
      }
    }

    addWheel(-1.48, -0.93);
    addWheel(-1.48, 0.93);
    addWheel(1.42, -0.93);
    addWheel(1.42, 0.93);

    carGroup.rotation.y = -0.24;
    carGroup.position.y = 0.02;

    setBodyColor(state.body);
    setWheelColor(state.wheel);
    setFinish(state.finish);

    // Pointer drag rotates the vehicle; the idle animation is subtle.
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let autoRotate = true;

    renderer.domElement.addEventListener("pointerdown", event => {
      dragging = true;
      autoRotate = false;
      lastX = event.clientX;
      lastY = event.clientY;
      renderer.domElement.setPointerCapture(event.pointerId);
    });

    renderer.domElement.addEventListener("pointermove", event => {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      carGroup.rotation.y += dx * 0.008;
      carGroup.rotation.x = Math.max(-0.16, Math.min(0.16, carGroup.rotation.x + dy * 0.0025));
      lastX = event.clientX;
      lastY = event.clientY;
    });

    const stopDrag = () => { dragging = false; };
    renderer.domElement.addEventListener("pointerup", stopDrag);
    renderer.domElement.addEventListener("pointercancel", stopDrag);
    renderer.domElement.addEventListener("lostpointercapture", stopDrag);

    renderer.domElement.addEventListener("wheel", event => {
      event.preventDefault();
      const aspectNow = mount.clientWidth / Math.max(1, mount.clientHeight);
      const minDistance = aspectNow < 1 ? 9.5 : 7.0;
      const maxDistance = aspectNow < 1 ? 17.0 : 14.0;
      const currentDistance = camera.position.length();
      const nextDistance = THREE.MathUtils.clamp(currentDistance + event.deltaY * 0.006, minDistance, maxDistance);
      camera.position.normalize().multiplyScalar(nextDistance);
    }, { passive: false });

    const resize = () => {
      const newWidth = mount.clientWidth;
      const newHeight = mount.clientHeight;
      if (!newWidth || !newHeight) return;

      const newAspect = newWidth / newHeight;
      camera.aspect = newAspect;

      const nextDistance = newAspect < 1 ? 13.2 : newAspect < 1.35 ? 11.8 : 9.8;
      camera.position.set(-nextDistance * 0.66, nextDistance * 0.34, nextDistance * 0.74);
      camera.lookAt(0, -0.02, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener("resize", resize);
    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(resize);
      observer.observe(mount);
    }

    const clock = new THREE.Clock();
    const animate = () => {
      requestAnimationFrame(animate);
      const time = clock.getElapsedTime();
      if (autoRotate) {
        carGroup.rotation.y = -0.24 + Math.sin(time * 0.22) * 0.10;
      }
      renderer.render(scene, camera);
    };
    animate();

    if (stageStatus) stageStatus.textContent = "VISUALIZAÇÃO 3D · PRONTA";
  } catch (error) {
    console.error("Erro no configurador VANTA:", error);
    fallback("Não foi possível iniciar o modelo 3D neste navegador. Atualize a página e tente novamente.");
  }

  saveButton?.addEventListener("click", () => {
    if (window.VantaStore?.saveConfiguration) {
      window.VantaStore.saveConfiguration(state);
      saveButton.textContent = "CONFIGURAÇÃO SALVA ✓";
      setTimeout(() => { saveButton.textContent = "SALVAR CONFIGURAÇÃO ↗"; }, 1800);
    }
  });
});
