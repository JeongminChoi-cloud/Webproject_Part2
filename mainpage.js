const COLORS = [
"#ff4fbf", // pink
"#ff0000", // red
"#ff7a00", // orange
"#ffd400", // yellow
"#b7ff00", // yellow-green
"#00c853", // green
"#5ad7ff", // sky blue
"#1e5bff", // blue
"#8a2be2", // purple
"#000000", // black
"#9e9e9e", // gray
"#ffffff"  // white
];

const COLOR_IMAGES = {
  0: [
    {
      file: "pink1.jpg",
      slug: "pink1",
      title: "Pink Look 01"
    },
    {
      file: "pink2.jpg",
      slug: "pink2",
      title: "Pink Look 02"
    }
  ],
  1: [
    {
      file: "red1.jpg",
      slug: "red1",
      title: "Red Look 01"
    }
  ]
};

function lerp(a,b,t){
return a+(b-a)*t;
}

function hexToRgb(hex){
const h = hex.replace("#","");
const n = parseInt(h,16);
return {
r:(n>>16)&255,
g:(n>>8)&255,
b:n&255
};
}

function mixHex(c1,c2,t){
const A = hexToRgb(c1);
const B = hexToRgb(c2);

const r = Math.round(lerp(A.r,B.r,t));
const g = Math.round(lerp(A.g,B.g,t));
const b = Math.round(lerp(A.b,B.b,t));

return `rgb(${r},${g},${b})`;
}

function gradientAt(pct){
const n = COLORS.length;
const x = pct*(n-1);
const i = Math.floor(x);
const t = x-i;

const c1 = COLORS[i];
const c2 = COLORS[i+1] || COLORS[i];

return mixHex(c1,c2,t);
}

const track = document.querySelector(".track");
const thumb = document.querySelector(".circle");
const dot = document.querySelector(".center-dot");
const cluster = document.querySelector(".photo-cluster");
const connectionLayer = document.querySelector(".connection-layer");

let dragging = false;
let currentColorIndex = -1;

const PHOTO_LAYOUTS = {};
const IMAGE_META = {};

function getNearestColorIndex(pct){
return Math.round(pct * (COLORS.length - 1));
}

function randomBetween(min, max){
return Math.random() * (max - min) + min;
}

function distanceBetween(x1, y1, x2, y2){
const dx = x2 - x1;
const dy = y2 - y1;
return Math.sqrt(dx * dx + dy * dy);
}

function rectsOverlap(a, b){
return !(
a.right < b.left ||
a.left > b.right ||
a.bottom < b.top ||
a.top > b.bottom
);
}

function clamp(value, min, max){
return Math.max(min, Math.min(max, value));
}

function loadImageMeta(src){
return new Promise((resolve) => {
const img = new Image();

img.onload = () => {
resolve({
src,
naturalWidth: img.naturalWidth,
naturalHeight: img.naturalHeight
});
};

img.onerror = () => {
resolve({
src,
naturalWidth: 120,
naturalHeight: 160
});
};

img.src = src;
});
}

async function preloadAllImages(){
  const files = Object.values(COLOR_IMAGES)
    .flat()
    .map(item => item.file);

  const uniqueFiles = [...new Set(files)];
  const metaList = await Promise.all(uniqueFiles.map(loadImageMeta));

  metaList.forEach((meta) => {
    IMAGE_META[meta.src] = meta;
  });
}

function getRandomPhotoPlacement(existingRects, meta){
const clusterWidth = cluster.clientWidth;
const clusterHeight = cluster.clientHeight;

const centerX = clusterWidth / 2;
const centerY = clusterHeight / 2;

const minDistanceFromCenter = 225;
const maxDistanceFromCenter = 1000;

const forbiddenBox = {
left: centerX - 150,
right: centerX + 150,
top: centerY - 150,
bottom: centerY + 150
};

for(let attempt = 0; attempt < 160; attempt++){
const displayWidth = randomBetween(95, 165);
const aspectRatio = meta.naturalHeight / meta.naturalWidth;
const displayHeight = displayWidth * aspectRatio;

const angle = randomBetween(0, Math.PI * 2);
const distance = randomBetween(minDistanceFromCenter, maxDistanceFromCenter);

const photoCenterX = centerX + Math.cos(angle) * distance;
const photoCenterY = centerY + Math.sin(angle) * distance;

const left = photoCenterX - displayWidth / 2;
const top = photoCenterY - displayHeight / 2;

if(left < 0 || top < 0 || left + displayWidth > clusterWidth || top + displayHeight > clusterHeight){
continue;
}

const rect = {
left,
top,
right: left + displayWidth,
bottom: top + displayHeight
};

if(rectsOverlap(rect, forbiddenBox)){
continue;
}

let hitExisting = false;

for(const existing of existingRects){
if(rectsOverlap(rect, existing)){
hitExisting = true;
break;
}
}

if(hitExisting) continue;

const rectCenterX = left + displayWidth / 2;
const rectCenterY = top + displayHeight / 2;

if(distanceBetween(centerX, centerY, rectCenterX, rectCenterY) < minDistanceFromCenter){
continue;
}

return {
left,
top,
width: displayWidth,
height: displayHeight,
rect
};
}

const displayWidth = randomBetween(95, 165);
const aspectRatio = meta.naturalHeight / meta.naturalWidth;
const displayHeight = displayWidth * aspectRatio;

const fallbackPositions = [
{ left: 30, top: 30 },
{ left: clusterWidth - displayWidth - 30, top: 30 },
{ left: 30, top: clusterHeight - displayHeight - 30 },
{ left: clusterWidth - displayWidth - 30, top: clusterHeight - displayHeight - 30 }
];

for(const pos of fallbackPositions){
const rect = {
left: pos.left,
top: pos.top,
right: pos.left + displayWidth,
bottom: pos.top + displayHeight
};

if(!rectsOverlap(rect, forbiddenBox)){
return {
left: pos.left,
top: pos.top,
width: displayWidth,
height: displayHeight,
rect
};
}
}

return {
left: clusterWidth - displayWidth - 30,
top: 30,
width: displayWidth,
height: displayHeight,
rect: {
left: clusterWidth - displayWidth - 30,
top: 30,
right: clusterWidth - 30,
bottom: 30 + displayHeight
}
};
}

function buildLayoutsOnce(){
  Object.keys(COLOR_IMAGES).forEach((key) => {
    const colorIndex = Number(key);
    const items = COLOR_IMAGES[colorIndex];
    const placedRects = [];

    PHOTO_LAYOUTS[colorIndex] = items.map((item) => {
      const meta = IMAGE_META[item.file] || {
        naturalWidth: 120,
        naturalHeight: 160
      };

      const placement = getRandomPhotoPlacement(placedRects, meta);
      placedRects.push(placement.rect);

      return {
        file: item.file,
        slug: item.slug,
        title: item.title,
        left: placement.left,
        top: placement.top,
        width: placement.width,
        height: placement.height
      };
    });
  });
}

function getPhotoAnchorPoint(item, originX, originY){
const left = item.left;
const right = item.left + item.width;
const top = item.top;
const bottom = item.top + item.height;
const centerX = item.left + item.width / 2;
const centerY = item.top + item.height / 2;

const dx = originX - centerX;
const dy = originY - centerY;

if(Math.abs(dx) > Math.abs(dy)){
if(dx < 0){
return { x: left, y: centerY };
}
return { x: right, y: centerY };
}

if(dy < 0){
return { x: centerX, y: top };
}
return { x: centerX, y: bottom };
}

function createEndCurvedStraightPath(x1, y1, x2, y2){
const dx = x2 - x1;
const dy = y2 - y1;
const length = Math.sqrt(dx * dx + dy * dy);

if(length === 0){
return `M ${x1} ${y1} L ${x2} ${y2}`;
}

const ux = dx / length;
const uy = dy / length;
const nx = -uy;
const ny = ux;

const curveLen = clamp(length * 0.18, 28, 58);
const bend = clamp(length * 0.09, 10, 28);

const p1x = x1 + ux * curveLen;
const p1y = y1 + uy * curveLen;

const p2x = x2 - ux * curveLen;
const p2y = y2 - uy * curveLen;

const c1x = x1 + ux * (curveLen * 0.35) + nx * bend;
const c1y = y1 + uy * (curveLen * 0.35) + ny * bend;

const c2x = p1x - ux * (curveLen * 0.25);
const c2y = p1y - uy * (curveLen * 0.25);

const c3x = p2x + ux * (curveLen * 0.25);
const c3y = p2y + uy * (curveLen * 0.25);

const c4x = x2 - ux * (curveLen * 0.35) - nx * bend;
const c4y = y2 - uy * (curveLen * 0.35) - ny * bend;

return [
`M ${x1} ${y1}`,
`C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p1x} ${p1y}`,
`L ${p2x} ${p2y}`,
`C ${c3x} ${c3y}, ${c4x} ${c4y}, ${x2} ${y2}`
].join(" ");
}

function drawConnections(layouts){
connectionLayer.innerHTML = "";

const clusterWidth = cluster.clientWidth;
const clusterHeight = cluster.clientHeight;
const centerX = clusterWidth / 2;
const centerY = clusterHeight / 2;

connectionLayer.setAttribute("viewBox", `0 0 ${clusterWidth} ${clusterHeight}`);

layouts.forEach((item) => {
const anchor = getPhotoAnchorPoint(item, centerX, centerY);

const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
path.setAttribute(
"d",
createEndCurvedStraightPath(
centerX,
centerY,
anchor.x,
anchor.y
)
);
path.setAttribute("class", "connection-path");

connectionLayer.appendChild(path);
});
}

function renderImages(colorIndex){
  if(colorIndex === currentColorIndex) return;
  currentColorIndex = colorIndex;

  cluster.querySelectorAll(".color-photo").forEach((img) => img.remove());

  const layouts = PHOTO_LAYOUTS[colorIndex] || [];

  drawConnections(layouts);

  layouts.forEach((item) => {
    const img = document.createElement("img");
    img.src = item.file;
    img.alt = item.title || "";
    img.className = "color-photo";

    img.style.left = item.left + "px";
    img.style.top = item.top + "px";
    img.style.width = item.width + "px";
    img.style.height = item.height + "px";

    img.addEventListener("click", () => {
      window.location.href = `detail.html?item=${encodeURIComponent(item.slug)}`;
    });

    cluster.appendChild(img);

    requestAnimationFrame(() => {
      img.classList.add("show");
    });
  });
}

function setByClientX(clientX){
const r = track.getBoundingClientRect();
const x = Math.min(Math.max(clientX - r.left, 0), r.width);
const pct = x / r.width;

thumb.style.left = (pct * 100) + "%";
dot.style.background = gradientAt(pct);

const nearestIndex = getNearestColorIndex(pct);
renderImages(nearestIndex);
}

thumb.addEventListener("pointerdown", (e) => {
dragging = true;
thumb.setPointerCapture(e.pointerId);
setByClientX(e.clientX);
});

thumb.addEventListener("pointermove", (e) => {
if(!dragging) return;
setByClientX(e.clientX);
});

thumb.addEventListener("pointerup", () => {
dragging = false;
});

thumb.addEventListener("pointercancel", () => {
dragging = false;
});

track.addEventListener("pointerdown", (e) => {
setByClientX(e.clientX);
});

const pages = [
  ["Index","mainpage.html"],
  ["News","news.html"],
  ["About","about.html"],
  ["Contact","contact.html"]
];

const nav = document.querySelector(".nav");
const current = location.pathname.split("/").pop() || "mainpage.html";

pages.forEach(([label, file]) => {
  const btn = document.createElement("button");
  btn.className = "pill";
  btn.textContent = label;

  if(current === file) btn.classList.add("active");

  btn.onclick = () => {
    window.location.href = file;
  };

  nav.appendChild(btn);
});

async function init(){
await preloadAllImages();
buildLayoutsOnce();
dot.style.background = COLORS[0];
renderImages(0);
}

init();