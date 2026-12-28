/* ============================================================
   RUNWAY LOOP
   Models walk left -> right, growing as they approach the
   center, then wrap around forever.

   1. Edit MODELS below (name, detail, price, image).
   2. For a real walk cycle, give a model a `frames` array.
   ============================================================ */

const MODELS = [
  { name: "Balloon sleeve leather top", detail: "Nappa leather with asymmetric zip closure.", price: "$2,545", src: "assets/models/model-1.svg" },
  { name: "Column wool dress",          detail: "Floor-length knit with a high neck.",          price: "$1,150", src: "assets/models/model-2.svg" },
  { name: "Tailored trousers",          detail: "Straight leg, pressed crease, wool crepe.",    price: "$350",   src: "assets/models/model-3.svg" },
  { name: "Satin slip skirt",           detail: "Bias cut, midi length.",                       price: "$425",   src: "assets/models/model-4.svg" },
  { name: "Cropped bomber",             detail: "Boxy fit in washed cotton twill.",             price: "$837",   src: "assets/models/model-5.svg" },
  { name: "Pleated midi dress",         detail: "Fine pleats, relaxed sleeve.",                 price: "$949", src: "assets/models/model-6.svg" },

  /* Walk-cycle example (swap in your own frames):
  { name: "Look 07", detail: "...", price: "£900",
    frames: ["assets/walk/07-01.png", "assets/walk/07-02.png", "assets/walk/07-03.png", "assets/walk/07-04.png"] },
  */
];

/* ---------- Settings ---------- */
const SPEED     = 95;   // px per second the models travel
const STEP_HZ   = 1.6;  // footsteps per second (bob + sway)
const FRAME_FPS = 8;    // speed of frame-based walk cycles
const MIN_SCALE = 0.3;  // size of a model entering at the far left

/* ---------- Elements ---------- */
const stage  = document.getElementById("stage");
const track  = document.getElementById("track");
const info   = document.getElementById("info");
const pName  = document.getElementById("pName");
const pDetail= document.getElementById("pDetail");
const pPrice = document.getElementById("pPrice");
// const addBtn = document.getElementById("add");
// const bagBtn = document.getElementById("bag");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let items = [];
let gap = 240, total = 0, offset = 0;
let paused = false, hovering = false;
let lastTime = performance.now();
let activeModel = null;
let bagCount = 0;

/* ---------- Build ---------- */
function build() {
  track.innerHTML = "";
  items = [];

  const W = stage.clientWidth;
  gap = Math.max(150, Math.min(W / 4.2, 320));

  // Repeat the list until it is wider than the screen, so wrap-around happens offscreen.
  const copies = Math.max(1, Math.ceil((W + gap * 3) / (MODELS.length * gap)));
  const list = Array.from({ length: copies }, () => MODELS).flat();
  total = list.length * gap;

  list.forEach((m, i) => {
    const el = document.createElement("div");
    el.className = "model";

    const img = new Image();
    img.src = m.frames ? m.frames[0] : m.src;
    img.alt = m.name;
    img.draggable = false;
    el.appendChild(img);
    track.appendChild(el);

    if (m.frames) m.frames.forEach(f => (new Image()).src = f); // preload

    items.push({ el, img, m, i, frame: 0 });
  });
}

/* ---------- Animation ---------- */
function tick(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (!paused && !hovering && !reduceMotion) offset += SPEED * dt;

  const W  = stage.clientWidth;
  const cx = W / 2;
  const t  = now / 1000;
  const walking = !paused && !hovering && !reduceMotion;

  let closest = null, closestDist = Infinity;

  for (const it of items) {
    // x position, wrapped so models loop forever
    const x = (((it.i * gap + offset) % total) + total) % total - gap * 1.5;

    const dist = Math.abs(x - cx);
    const d = Math.min(1, dist / cx);

    let s, opacity;
    if (x <= cx) {
      // approaching: small -> full size at center
      s = MIN_SCALE + (1 - MIN_SCALE) * Math.pow(1 - d, 1.5);
      opacity = 0.35 + 0.65 * (1 - d);
    } else {
      // passing the camera: grows a little more, then fades out
      s = 1 + 0.25 * d;
      opacity = Math.max(0, 1 - Math.pow(d, 1.8));
    }

    // walking motion: little bounce and sway on every step
    let bob = 0, sway = 0;
    if (walking) {
      const phase = t * STEP_HZ * Math.PI * 2 + it.i * 1.7;
      bob  = -Math.abs(Math.sin(phase)) * 9 * s;
      sway = Math.sin(phase) * 0.8;
    }

    it.el.style.transform = `translate3d(${x}px, ${bob}px, 0) rotate(${sway}deg) scale(${s})`;
    it.el.style.opacity = opacity.toFixed(3);
    it.el.style.zIndex = Math.round(s * 100);

    // frame-based walk cycle
    if (it.m.frames && walking) {
      const f = Math.floor(t * FRAME_FPS + it.i * 3) % it.m.frames.length;
      if (f !== it.frame) { it.frame = f; it.img.src = it.m.frames[f]; }
    }

    if (dist < closestDist && x <= cx + gap * 0.5) { closestDist = dist; closest = it.m; }
  }

  if (closest && closest !== activeModel) showInfo(closest);

  requestAnimationFrame(tick);
}

/* ---------- Product panel ---------- */
function showInfo(m) {
  activeModel = m;
  info.classList.add("swap");
  setTimeout(() => {
    pName.textContent = m.name;
    pDetail.textContent = m.detail;
    pPrice.textContent = m.price;
    info.classList.remove("swap");
  }, 180);
}

/* Bag and Add-to-bag are hidden; re-enable together with the markup.
addBtn.addEventListener("click", () => {
  bagCount += 1;
  bagBtn.textContent = `Bag (${bagCount})`;
});
*/

/* ---------- Controls ---------- */
stage.addEventListener("mouseenter", () => (hovering = true));
stage.addEventListener("mouseleave", () => (hovering = false));
window.addEventListener("keydown", e => {
  if (e.code === "Space" && !(e.target instanceof HTMLButtonElement)) {
    e.preventDefault();
    paused = !paused;
  }
});

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(build, 150);
});

/* ---------- Go ---------- */
build();
requestAnimationFrame(tick);
