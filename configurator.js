document.addEventListener("DOMContentLoaded", () => {
  const mount = document.querySelector("#car3d");
  if (!mount) return;
  const initial = VantaStore.configuration() || {body:"#8b42d6",bodyName:"ROXO NEON",wheel:"#35323d",wheelName:"CROMO ESCURO",finish:"ACETINADO"};
  const state = {...initial};
  const summary = document.querySelector("#configSummary");
  const updateSummary = () => {
    document.querySelector("#bodyColorName").textContent = state.bodyName;
    document.querySelector("#wheelColorName").textContent = state.wheelName;
    document.querySelector("#finishName").textContent = state.finish.toUpperCase();
    summary.textContent = `${state.bodyName} / ${state.wheelName} / ${state.finish.toUpperCase()}`;
  };
  function wireChoices(selector, callback) {
    document.querySelectorAll(selector).forEach(button => {
      button.addEventListener("click", () => {
        button.parentElement.querySelectorAll("button").forEach(item => item.classList.remove("selected"));
        button.classList.add("selected");
        callback(button);
        updateSummary();
      });
    });
  }
  wireChoices("#bodySwatches .swatch", button => { state.body=button.dataset.color; state.bodyName=button.dataset.name; setBodyColor(state.body); });
  wireChoices("#wheelSwatches .swatch", button => { state.wheel=button.dataset.color; state.wheelName=button.dataset.name; setWheelColor(state.wheel); });
  wireChoices(".choice", button => { state.finish=button.dataset.finish; setFinish(state.finish); });
  document.querySelectorAll("#bodySwatches .swatch").forEach(b=>b.classList.toggle("selected",b.dataset.color===state.body));
  document.querySelectorAll("#wheelSwatches .swatch").forEach(b=>b.classList.toggle("selected",b.dataset.color===state.wheel));
  document.querySelectorAll(".choice").forEach(b=>b.classList.toggle("selected",b.dataset.finish===state.finish));
  updateSummary();

  let bodyMaterial = null, wheelMaterials = [], renderer, scene, camera, carGroup;
  function setBodyColor(color) { if (bodyMaterial) bodyMaterial.color.set(color); }
  function setWheelColor(color) { wheelMaterials.forEach(material=>material.color.set(color)); }
  function setFinish(finish) {
    if (!bodyMaterial) return;
    bodyMaterial.metalness = finish==="metallic" ? .92 : finish==="gloss" ? .65 : .35;
    bodyMaterial.roughness = finish==="gloss" ? .12 : finish==="metallic" ? .24 : .42;
  }
  function fallback(message) {
    mount.innerHTML = `<div class="stage-fallback"><span>VANTA</span><p>${message}</p></div>`;
    document.querySelector("#stageStatus").textContent = "VISUALIZAÇÃO 3D · MODO ALTERNATIVO";
  }
  if (!window.THREE) {
    fallback("Biblioteca 3D indisponível. Verifique sua conexão para carregar a visualização interativa.");
    return;
  }
  try {
    const THREE = window.THREE;
    scene = new THREE.Scene();
    scene.background = new THREE.Color("#100c18");
    scene.fog = new THREE.Fog("#100c18", 8, 22);
    camera = new THREE.PerspectiveCamera(38, mount.clientWidth / Math.max(1,mount.clientHeight), .1, 100);
    camera.position.set(5.0,2.65,6.2);
    camera.lookAt(0,-0.04,0);
    camera.updateProjectionMatrix();
    renderer = new THREE.WebGLRenderer({antialias:true,alpha:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    renderer.setSize(Math.max(1,mount.clientWidth),Math.max(1,mount.clientHeight));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);
    const ambient = new THREE.HemisphereLight("#e7d9ff","#1d1429",2.1); scene.add(ambient);
    const key = new THREE.DirectionalLight("#ffffff",3.2); key.position.set(4,8,5); key.castShadow=true; scene.add(key);
    const purple = new THREE.PointLight("#a855f7",34,12); purple.position.set(-4,2,1); scene.add(purple);
    const rim = new THREE.PointLight("#8bd8ff",20,10); rim.position.set(4,1,-4); scene.add(rim);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:"#111019",roughness:.72,metalness:.22}));
    floor.rotation.x=-Math.PI/2; floor.position.y=-.82; floor.receiveShadow=true; scene.add(floor);
    const grid = new THREE.GridHelper(30,60,"#4e2a6e","#26202f"); grid.position.y=-.81; grid.material.transparent=true; grid.material.opacity=.23; scene.add(grid);

    carGroup = new THREE.Group();
    carGroup.scale.setScalar(1.12);
    scene.add(carGroup);
    bodyMaterial = new THREE.MeshStandardMaterial({color:state.body,metalness:.35,roughness:.42});
    const glassMaterial = new THREE.MeshPhysicalMaterial({color:"#151b29",metalness:.65,roughness:.12,transparent:true,opacity:.94});
    const carbonMaterial = new THREE.MeshStandardMaterial({color:"#090a0f",metalness:.45,roughness:.4});
    function box(w,h,d,material,x,y,z,bevel=false) {
      const geometry = new THREE.BoxGeometry(w,h,d,bevel?2:1,1,bevel?2:1);
      const mesh = new THREE.Mesh(geometry,material); mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; carGroup.add(mesh); return mesh;
    }
    // Stylized procedural concept car: intentionally abstract, not a scanned production model.
    box(4.5,.48,1.85,bodyMaterial,0,-.23,0,true);
    box(3.45,.22,1.72,bodyMaterial,-.15,-.02,0,true);
    box(2.05,.78,1.42,glassMaterial,.12,.46,0,true);
    box(1.05,.16,1.86,carbonMaterial,-1.92,-.05,0);
    box(.55,.12,1.9,carbonMaterial,2.05,-.19,0);
    box(.22,.09,1.88,bodyMaterial,2.21,-.12,0);
    box(.72,.12,.12,new THREE.MeshStandardMaterial({color:"#e2d9ff",emissive:"#a855f7",emissiveIntensity:2}),-2.2,-.22,-.64);
    box(.72,.12,.12,new THREE.MeshStandardMaterial({color:"#e2d9ff",emissive:"#a855f7",emissiveIntensity:2}),-2.2,-.22,.64);
    const wheelGeo = new THREE.CylinderGeometry(.48,.48,.28,32);
    wheelMaterials = [];
    const rimMat = new THREE.MeshStandardMaterial({color:state.wheel,metalness:.9,roughness:.24});
    const tireMat = new THREE.MeshStandardMaterial({color:"#08090d",roughness:.9});
    [[-1.4,.72],[-1.4,-.72],[1.35,.72],[1.35,-.72]].forEach(([x,z])=>{
      const tire=new THREE.Mesh(wheelGeo,tireMat); tire.rotation.x=Math.PI/2; tire.position.set(x,-.38,z); tire.castShadow=true; carGroup.add(tire);
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.3,24),rimMat); wheel.rotation.x=Math.PI/2; wheel.position.set(x,-.38,z*1.02); carGroup.add(wheel);
    });
    wheelMaterials.push(rimMat);
    const wing = box(.18,.08,2.0,carbonMaterial,1.75,.35,0);
    const pylon1=box(.08,.38,.08,carbonMaterial,1.65,.15,-.62);
    const pylon2=box(.08,.38,.08,carbonMaterial,1.65,.15,.62);
    carGroup.rotation.y=-.32;
    setBodyColor(state.body); setWheelColor(state.wheel); setFinish(state.finish);

    let pointerDown=false,lastX=0,lastY=0,autoRotate=true;
    renderer.domElement.addEventListener("pointerdown",e=>{pointerDown=true;lastX=e.clientX;lastY=e.clientY;autoRotate=false;renderer.domElement.setPointerCapture(e.pointerId);});
    renderer.domElement.addEventListener("pointermove",e=>{if(!pointerDown)return;const dx=e.clientX-lastX;const dy=e.clientY-lastY;carGroup.rotation.y+=dx*.008;carGroup.rotation.x=Math.max(-.25,Math.min(.25,carGroup.rotation.x+dy*.003));lastX=e.clientX;lastY=e.clientY;});
    renderer.domElement.addEventListener("pointerup",()=>{pointerDown=false;});
    renderer.domElement.addEventListener("wheel",e=>{camera.position.z=Math.max(5,Math.min(12,camera.position.z+e.deltaY*.004));});
    function resize(){if(!mount.clientWidth)return;camera.aspect=mount.clientWidth/mount.clientHeight;camera.updateProjectionMatrix();renderer.setSize(Math.max(1,mount.clientWidth),Math.max(1,mount.clientHeight));}
    window.addEventListener("resize",resize);
    const clock=new THREE.Clock();
    function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();if(autoRotate)carGroup.rotation.y=-.32+Math.sin(t*.18)*.12;renderer.render(scene,camera);}
    animate();
    document.querySelector("#stageStatus").textContent="VISUALIZAÇÃO 3D · PRONTA";
  } catch(error) {
    console.error(error);
    fallback("Não foi possível iniciar a visualização 3D neste navegador.");
  }
  document.querySelector("#saveConfiguration").addEventListener("click",()=>{
    VantaStore.saveConfiguration(state);
    document.querySelector("#saveConfiguration").textContent="CONFIGURAÇÃO SALVA ✓";
    setTimeout(()=>document.querySelector("#saveConfiguration").textContent="SALVAR CONFIGURAÇÃO ↗",1800);
  });
});
