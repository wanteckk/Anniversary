import { gsap } from "gsap";
import { areBothBoarded, boardTraveler, initialBoardingState } from "./travelAdventureState.js";
import { destinations, destinationById } from "./destinations.js";
import { getCanvasScale, projectGlobePoint } from "./globeMath.js";
import { moveLayoutPoint } from "./layoutMath.js";
import "./styles.css";

const ASSETS = { girl: "/source-assets/Character/Girl-transparent.png", boy: "/source-assets/Character/Boy-transparent.png", plane: "/source-assets/Travel Card Details/travel-plane.png", clouds: "/source-assets/Travel Card Details/travel-flight-clouds-reference.png", globe: "/source-assets/Travel Card Details/travel-map-globe.webp", globeTexture: "/source-assets/Travel Card Details/travel-globe-equirectangular-user.webp" };
const app = document.querySelector("#app");
let boardingState = { ...initialBoardingState };
const positions = { girl: null, boy: null };

function storyShell(content, scene = "scene-boarding") {
  const previous = app.querySelector(":scope > .adventure");
  app.insertAdjacentHTML("beforeend", `<main class="adventure ${scene}" aria-label="我们的小小旅行冒险" style="opacity:0">${content}</main>`);
  const next = app.lastElementChild;
  if (!previous) {
    next.style.opacity = "1";
    return;
  }
  gsap.to(previous, { autoAlpha: 0, duration: .28, ease: "power1.out" });
  gsap.to(next, { autoAlpha: 1, duration: .38, ease: "power1.inOut", onComplete: () => previous.remove() });
}

function renderBoarding() {
  storyShell(`<div class="sparkles" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>·</i><i>✧</i></div><header class="intro"><p class="kicker">关于两个人的小故事</p><h1>我们的小小旅行<br /><em>冒险</em> <span>♥</span></h1><p class="hint">把我们拖到飞机上，开启下一章旅程。</p></header><section class="boarding-stage" aria-label="登机场景"><div class="traveler-dock dock-girl"><span class="dock-label"></span></div><div class="plane-target" aria-label="飞机登机区域"><div class="plane-glow"></div><img class="plane" src="${ASSETS.plane}" alt="我们的水彩飞机" draggable="false" /><div class="window-slot window-girl" aria-hidden="true"></div><div class="window-slot window-boy" aria-hidden="true"></div><span class="target-label">把我们放进这里</span></div><div class="traveler-dock dock-boy"><span class="dock-label"></span></div><button class="traveler traveler-girl" data-traveler="girl" type="button" aria-label="把女孩拖到飞机上"><img src="${ASSETS.girl}" alt="女孩旅客" draggable="false" /><span class="drag-badge">拖我</span></button><button class="traveler traveler-boy" data-traveler="boy" type="button" aria-label="把男孩拖到飞机上"><img src="${ASSETS.boy}" alt="男孩旅客" draggable="false" /><span class="drag-badge">拖我</span></button></section><section class="ready-panel" aria-live="polite" hidden><p class="ready-overline">两张机票，一个大梦想</p><h2>准备好一起出发了吗？</h2><button class="start-button" type="button">开始旅程 <span>↗</span></button></section><footer class="scene-footer"><span></span><span class="footer-line"></span><span></span></footer>`);
  setupBoardingInteractions();
}

function burstStars() { const layer = document.createElement("div"); layer.className = "burst-layer"; layer.innerHTML = Array.from({ length: 12 }, () => "<i>✦</i>").join(""); document.querySelector(".adventure").append(layer); gsap.fromTo(layer.children, { x: 0, y: 0, scale: 0, autoAlpha: 0 }, { x: (i) => Math.cos(i * Math.PI / 6) * 110, y: (i) => Math.sin(i * Math.PI / 6) * 82, scale: 1, autoAlpha: 1, duration: .75, stagger: .025, ease: "back.out(2)", onComplete: () => gsap.to(layer, { autoAlpha: 0, duration: .4, delay: .5, onComplete: () => layer.remove() }) }); }

function setupBoardingInteractions() {
  const stage = document.querySelector(".boarding-stage"); const target = document.querySelector(".plane-target"); const readyPanel = document.querySelector(".ready-panel"); const travelers = [...document.querySelectorAll(".traveler")];
  function setInitialPosition(element, traveler) { const dock = document.querySelector(`.dock-${traveler}`); const sr = stage.getBoundingClientRect(); const dr = dock.getBoundingClientRect(); positions[traveler] = { x: dr.left - sr.left + dr.width / 2, y: dr.top - sr.top + dr.height * .6 }; gsap.set(element, { left: positions[traveler].x, top: positions[traveler].y, xPercent: -50, yPercent: -50 }); }
  function isOverPlane(element) { const a = element.getBoundingClientRect(); const b = target.getBoundingClientRect(); const x = a.left + a.width / 2; const y = a.top + a.height / 2; return x > b.left && x < b.right && y > b.top && y < b.bottom; }
  function updateReadyState() { if (!areBothBoarded(boardingState)) return; target.classList.add("ready-for-takeoff"); target.querySelector(".target-label").textContent = "准备起飞"; readyPanel.hidden = false; gsap.fromTo(readyPanel, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .8, ease: "back.out(1.6)" }); gsap.to(target, { y: -4, duration: .42, repeat: -1, yoyo: true, ease: "sine.inOut" }); burstStars(); }
  function board(element, traveler) { if (boardingState[traveler] !== "waiting") return; boardingState = boardTraveler(boardingState, traveler); const windowSlot = document.querySelector(`.window-${traveler}`); windowSlot.appendChild(element); element.classList.add("is-boarded"); gsap.to(element, { left: "50%", top: "-70%", xPercent: -50, yPercent: 0, scale: 1, autoAlpha: 1, duration: .65, ease: "back.in(1.4)", onComplete: updateReadyState }); gsap.fromTo(target, { rotate: 0 }, { rotate: -2, duration: .08, repeat: 3, yoyo: true, ease: "sine.inOut" }); }
  function attachDrag(element, traveler) { let offset = { x: 0, y: 0 }; let dragging = false; element.addEventListener("pointerdown", (event) => { if (boardingState[traveler] !== "waiting") return; dragging = true; element.setPointerCapture(event.pointerId); const r = element.getBoundingClientRect(); offset = { x: event.clientX - (r.left + r.width / 2), y: event.clientY - (r.top + r.height / 2) }; element.classList.add("is-dragging"); gsap.to(element, { scale: 1.08, duration: .18, ease: "back.out(2)" }); }); element.addEventListener("pointermove", (event) => { if (!dragging) return; const r = stage.getBoundingClientRect(); const x = Math.min(r.width - 20, Math.max(20, event.clientX - r.left - offset.x)); const y = Math.min(r.height - 18, Math.max(34, event.clientY - r.top - offset.y)); gsap.set(element, { left: x, top: y, xPercent: -50, yPercent: -50 }); target.classList.toggle("is-hot", isOverPlane(element)); }); const release = (event) => { if (!dragging) return; dragging = false; element.releasePointerCapture?.(event.pointerId); element.classList.remove("is-dragging"); target.classList.remove("is-hot"); if (isOverPlane(element)) board(element, traveler); else gsap.to(element, { left: positions[traveler].x, top: positions[traveler].y, scale: 1, duration: .55, ease: "elastic.out(1, .65)" }); }; element.addEventListener("pointerup", release); element.addEventListener("pointercancel", release); }
  travelers.forEach((element) => setInitialPosition(element, element.dataset.traveler)); travelers.forEach((element) => attachDrag(element, element.dataset.traveler)); window.addEventListener("resize", () => travelers.forEach((element) => { if (!element.classList.contains("is-dragging") && !element.classList.contains("is-boarded")) setInitialPosition(element, element.dataset.traveler); })); document.querySelector(".start-button").addEventListener("click", startJourney);
}

function startJourney() { const plane = document.querySelector(".plane-target"); gsap.timeline({ onComplete: renderFlight }).to(".ready-panel", { autoAlpha: 0, y: 20, duration: .35 }).to(".boarding-stage", { scale: 1.08, duration: .2 }).to(plane, { x: "62vw", y: "-22vh", rotate: 8, duration: 2.6, ease: "power2.in" }); }

function renderFlight() { storyShell(`<div class="flight-sky"><div class="flight-cloud cloud-one"></div><div class="flight-cloud cloud-two"></div><div class="flight-cloud cloud-three"></div><img class="flight-plane" src="${ASSETS.plane}" alt="Our plane in the clouds" /></div>`, "scene-flight"); gsap.fromTo(".flight-plane", { x: "-25vw", y: "60vh", rotate: -8, scale: .7 }, { x: "105vw", y: "-20vh", rotate: 8, scale: 1.2, duration: 2.5, ease: "power2.inOut", onComplete: renderGlobe }); gsap.to(".flight-cloud", { x: "-30vw", duration: 3.5, stagger: .35, ease: "power2.out" }); }

function markerHtml() { return destinations.map((d) => `<button class="destination-pin ${d.visited ? "is-visited" : ""}" data-id="${d.id}" aria-label="查看${d.country}${d.visited ? " · 一起去过" : ""}"><span>${d.flag}</span></button>`).join(""); }

function setupGlobeRotation() {
  const stage = document.querySelector(".globe-wrap");
  const rotator = document.querySelector(".globe-rotator");
  const canvas = document.querySelector(".globe-canvas");
  if (!stage || !rotator || !canvas) return;
  const context = canvas.getContext("2d");
  const textureImage = new Image();
  let texture = null;
  let resizeObserver = null;
  let dragging = false;
  let pointerId = null;
  let lastX = 0;
  let lastY = 0;
  let yaw = 0;
  let pitch = 0;
  let velocityX = 0;
  let velocityY = 0;
  let inertiaFrame = null;
  let renderQueued = false;
  const queueRender = () => {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => {
      renderQueued = false;
      renderSphere();
    });
  };
  const apply = () => { rotator.style.transform = `rotateX(${pitch * .15}deg) rotateY(${yaw * .08}deg)`; queueRender(); };
  function renderSphere() {
    if (!context || !texture) return;
    const rect = stage.getBoundingClientRect();
    const dpr = getCanvasScale(window.innerWidth, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    const rendered = context.createImageData(width, height);
    const cx = width / 2; const cy = height / 2; const radius = Math.min(width, height) * .45;
    for (let py = 0; py < height; py += 1) {
      for (let px = 0; px < width; px += 1) {
        const nx = (px - cx) / radius; const ny = (cy - py) / radius; const squared = nx * nx + ny * ny;
        if (squared > 1) continue;
        const nz = Math.sqrt(1 - squared);
        const yawRad = -yaw * Math.PI / 180; const pitchRad = -pitch * Math.PI / 180;
        const pitchY = ny * Math.cos(pitchRad) - nz * Math.sin(pitchRad);
        const pitchZ = ny * Math.sin(pitchRad) + nz * Math.cos(pitchRad);
        const localX = nx * Math.cos(yawRad) + pitchZ * Math.sin(yawRad);
        const localZ = -nx * Math.sin(yawRad) + pitchZ * Math.cos(yawRad);
        const u = (Math.atan2(localX, localZ) / (Math.PI * 2) + .5 + 1) % 1;
        const v = Math.max(0, Math.min(1, .5 - Math.asin(Math.max(-1, Math.min(1, pitchY))) / Math.PI));
        const tx = Math.min(texture.width - 1, Math.floor(u * texture.width));
        const ty = Math.min(texture.height - 1, Math.floor(v * texture.height));
        const source = (ty * texture.width + tx) * 4; const target = (py * width + px) * 4;
        rendered.data[target] = texture.data[source]; rendered.data[target + 1] = texture.data[source + 1]; rendered.data[target + 2] = texture.data[source + 2]; rendered.data[target + 3] = 255;
      }
    }
    context.putImageData(rendered, 0, 0);
    const pins = [...document.querySelectorAll(".destination-pin")];
    const projected = destinations.map((destination) => projectGlobePoint(destination.globeLatitude, destination.globeLongitude, yaw, pitch));
    pins.forEach((pin, index) => { const point = projected[index]; const visible = point.depth > -.12; pin.style.left = `${point.x}%`; pin.style.top = `${point.y}%`; pin.style.opacity = visible ? `${.65 + Math.max(0, point.depth) * .35}` : ".18"; pin.style.pointerEvents = visible ? "auto" : "none"; pin.style.zIndex = `${Math.round(5 + point.depth * 5)}`; });
  }
  textureImage.onload = () => { const offscreen = document.createElement("canvas"); offscreen.width = textureImage.naturalWidth; offscreen.height = textureImage.naturalHeight; const offscreenContext = offscreen.getContext("2d"); if (!offscreenContext) return; offscreenContext.drawImage(textureImage, 0, 0); texture = offscreenContext.getImageData(0, 0, offscreen.width, offscreen.height); queueRender(); };
  textureImage.src = ASSETS.globeTexture;
  resizeObserver = new ResizeObserver(queueRender); resizeObserver.observe(stage);
  const stopInertia = () => { if (inertiaFrame) cancelAnimationFrame(inertiaFrame); inertiaFrame = null; };
  const coast = () => { velocityX *= .94; velocityY *= .94; yaw += velocityX; pitch = Math.max(-18, Math.min(18, pitch + velocityY)); apply(); if (Math.abs(velocityX) + Math.abs(velocityY) > .08) inertiaFrame = requestAnimationFrame(coast); else inertiaFrame = null; };
  stage.addEventListener("pointerdown", (event) => { if (event.target.closest("button")) return; stopInertia(); dragging = true; pointerId = event.pointerId; lastX = event.clientX; lastY = event.clientY; velocityX = 0; velocityY = 0; stage.setPointerCapture(pointerId); stage.classList.add("is-dragging"); });
  stage.addEventListener("pointermove", (event) => { if (!dragging || event.pointerId !== pointerId) return; const dx = event.clientX - lastX; const dy = event.clientY - lastY; yaw += dx * .42; pitch = Math.max(-18, Math.min(18, pitch - dy * .18)); velocityX = dx * .025; velocityY = -dy * .012; lastX = event.clientX; lastY = event.clientY; apply(); });
  const release = (event) => { if (!dragging || event.pointerId !== pointerId) return; dragging = false; stage.classList.remove("is-dragging"); stage.releasePointerCapture?.(pointerId); inertiaFrame = requestAnimationFrame(coast); };
  stage.addEventListener("pointerup", release); stage.addEventListener("pointercancel", release);
  window.addEventListener("beforeunload", () => resizeObserver?.disconnect(), { once: true });
}

function renderGlobe() { storyShell(`<div class="globe-sky"><div class="globe-stars">✦　✧　✦　·　✧</div><p class="globe-kicker">世界地图</p><h1>我们的旅行<br /><em>愿望清单</em> <span>♥</span></h1><div class="globe-wrap"><div class="globe-rotator"><canvas class="globe-canvas" aria-label="可以互动的水彩地球"></canvas><div class="pin-layer">${markerHtml()}</div></div></div><p class="globe-hint">拖动地球旋转 · 点击标记查看我们的旅行心愿</p></div><footer class="scene-footer"><span></span><span class="footer-line"></span><span></span></footer>`, "scene-globe"); document.querySelectorAll(".destination-pin").forEach((pin) => pin.addEventListener("click", () => renderDestination(pin.dataset.id))); setupGlobeRotation(); gsap.fromTo(".globe-wrap", { scale: .72, autoAlpha: 0, y: 30 }, { scale: 1, autoAlpha: 1, y: 0, duration: 1.1, ease: "back.out(1.4)" }); }

function renderPostcard(place, destination) {
  const photo = place.image
    ? `<img src="${place.image}" alt="${destination.country}${place.name}的旅行照片" />`
    : `<div class="postcard-question" aria-label="照片待添加">?</div>`;
  const modal = document.createElement("div");
  modal.className = "postcard-modal";
  modal.innerHTML = `<div class="postcard-backdrop"></div><article class="postcard"><button class="postcard-close" type="button" aria-label="关闭明信片">×</button><div class="postcard-photo">${photo}</div><p class="postcard-stamp">我们的旅行记忆</p><h2>${place.name}</h2><p>${place.subtitle}</p><div class="postcard-line"></div><p class="postcard-note">${place.image ? "这张照片记录了我们一起走过的风景。" : "等我们把照片放进来，这里会变成一张真正的旅行明信片。"}</p></article></div>`;
  document.querySelector(".destination-page").append(modal);
  const close = () => modal.remove();
  modal.querySelector(".postcard-close").addEventListener("click", close);
  modal.querySelector(".postcard-backdrop").addEventListener("click", close);
  gsap.fromTo(modal.querySelector(".postcard"), { autoAlpha: 0, y: 28, rotate: -2 }, { autoAlpha: 1, y: 0, rotate: 0, duration: .42, ease: "back.out(1.4)" });
}

function renderDestination(id) {
  const d = destinationById[id];
  const map = d.mapImage
    ? `<img class="destination-map-image" src="${d.mapImage}" alt="${d.country}水彩地图" style="--map-zoom:${d.mapZoom ?? 1};--map-position:${d.mapPosition ?? "center"}" />`
    : `<div class="destination-map-placeholder">${d.country}<span>地图正在准备中</span></div>`;
  const saved = getSavedLayout(d.id);
  const places = d.places.map((place) => {
    const layout = { ...place, ...(saved[place.name] ?? {}) };
    return `<button class="place-card ${place.image ? "has-photo" : "is-empty"}" type="button" data-place="${place.name}" data-x="${layout.x}" data-y="${layout.y}" data-scale="${layout.scale ?? 1}" style="left:${layout.x}%;top:${layout.y}%;--place-scale:${layout.scale ?? 1}" aria-label="查看${d.country}${place.name}的旅行明信片"><span class="place-pin" aria-hidden="true"><span>♥</span></span><span class="place-photo">${place.image ? `<img src="${place.image}" alt="" />` : "?"}</span><strong>${place.name}</strong><small>${place.image ? "查看照片" : "照片待添加"}</small><span class="resize-handle" aria-hidden="true"></span></button>`;
  }).join("");
  storyShell(`<div class="destination-page"><div class="destination-map-hero">${map}<div class="destination-map-wash"></div><button class="back-map" type="button" aria-label="返回目的地地图">← 返回世界地图</button><div class="destination-title"><p class="detail-kicker">${d.visited ? "我们已经走过的地方" : "未来想一起去的地方"}</p><h1>${d.country} <span>${d.flag}</span></h1></div><div class="map-memory-note">点击地图上的明信片<br /><small>打开我们在这里的旅行记忆</small></div><div class="map-place-layer">${places}</div><div class="editor-toolbar"><button class="edit-layout-button" type="button">调整明信片布局</button><button class="save-layout-button" type="button" hidden>保存布局</button><span class="editor-status" role="status"></span></div></div><section class="destination-memory"><div class="memory-heading"><p>我们的旅行地图</p><h2>${d.visited ? "我们的足迹" : "想收藏的目的地"}</h2></div></section></div>`, "scene-detail");
  document.querySelector(".back-map").addEventListener("click", renderGlobe);
  setupLayoutEditor(d);
  document.querySelectorAll(".place-card").forEach((card) => card.addEventListener("click", () => {
    if (document.querySelector(".destination-page").classList.contains("is-editing")) return;
    renderPostcard(d.places.find((place) => place.name === card.dataset.place), d);
  }));
  gsap.fromTo(".destination-map-hero", { autoAlpha: 0, scale: 1.03 }, { autoAlpha: 1, scale: 1, duration: .55, ease: "power2.out" });
}

function getSavedLayout(id) {
  try { return JSON.parse(localStorage.getItem(`travel-layout-${id}`) ?? "{}"); } catch { return {}; }
}

function setupLayoutEditor(destination) {
  const page = document.querySelector(".destination-page");
  const stage = document.querySelector(".destination-map-hero");
  const editButton = document.querySelector(".edit-layout-button");
  const saveButton = document.querySelector(".save-layout-button");
  const status = document.querySelector(".editor-status");
  const cards = [...document.querySelectorAll(".place-card")];
  const setStatus = (message) => { status.textContent = message; };
  editButton.addEventListener("click", () => {
    page.classList.add("is-editing");
    editButton.hidden = true;
    saveButton.hidden = false;
    setStatus("拖动明信片，右下角调整大小");
  });
  saveButton.addEventListener("click", () => {
    const layout = Object.fromEntries(cards.map((card) => [card.dataset.place, { x: Number(card.dataset.x), y: Number(card.dataset.y), scale: Number(card.dataset.scale) }]));
    localStorage.setItem(`travel-layout-${destination.id}`, JSON.stringify(layout));
    page.classList.remove("is-editing");
    editButton.hidden = false;
    saveButton.hidden = true;
    setStatus("布局已保存");
  });
  cards.forEach((card) => {
    let action = null;
    let start = null;
    let pendingPointer = null;
    let moveFrame = null;
    const applyMove = (point) => {
      if (!start || action !== "move") return;
      const next = moveLayoutPoint(start, { dx: point.x - start.pointerX, dy: point.y - start.pointerY }, start.rect);
      card.dataset.x = next.x.toFixed(2);
      card.dataset.y = next.y.toFixed(2);
      card.style.left = `${next.x}%`;
      card.style.top = `${next.y}%`;
    };
    card.addEventListener("pointerdown", (event) => {
      if (!page.classList.contains("is-editing")) return;
      event.preventDefault();
      card.setPointerCapture(event.pointerId);
      const rect = stage.getBoundingClientRect();
      action = event.target.closest(".resize-handle") ? "resize" : "move";
      start = { pointerX: event.clientX, pointerY: event.clientY, rect, x: Number(card.dataset.x), y: Number(card.dataset.y), scale: Number(card.dataset.scale) || 1 };
      card.classList.add("is-adjusting");
    });
    card.addEventListener("pointermove", (event) => {
      if (!action || !start) return;
      if (action === "move") {
        event.preventDefault();
        pendingPointer = { x: event.clientX, y: event.clientY };
        if (moveFrame === null) {
          moveFrame = requestAnimationFrame(() => {
            moveFrame = null;
            if (pendingPointer) applyMove(pendingPointer);
          });
        }
      } else {
        event.preventDefault();
        const distance = Math.hypot(event.clientX - start.pointerX, event.clientY - start.pointerY);
        const nextScale = Math.max(.65, Math.min(1.6, start.scale + (distance / 180) * (event.clientX >= start.pointerX ? 1 : -1)));
        card.dataset.scale = nextScale.toFixed(2);
        card.style.setProperty("--place-scale", nextScale);
      }
    });
    const release = () => {
      if (pendingPointer) applyMove(pendingPointer);
      if (moveFrame !== null) cancelAnimationFrame(moveFrame);
      moveFrame = null;
      pendingPointer = null;
      action = null;
      start = null;
      card.classList.remove("is-adjusting");
    };
    card.addEventListener("pointerup", release);
    card.addEventListener("pointercancel", release);
  });
}

renderBoarding();
