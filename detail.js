const DETAIL_DATA = {
  pink1: {
    title: "Pink Look 01",
    designer: "Designer name",
    season: "Spring / Summer 2025",
    description: "Short description for pink1.",
    mainImages: [
      "pink1.jpg",
      "pink2.jpg"
    ],
    thumbnails: [
      "pink1.jpg",
      "pink2.jpg",
      "red1.jpg",
      "pink1.jpg",
      "pink2.jpg",
      "red1.jpg",
      "pink1.jpg",
      "pink2.jpg",
      "red1.jpg",
      "pink1.jpg",
      "pink2.jpg",
      "red1.jpg"
    ]
  },

  pink2: {
    title: "Pink Look 02",
    designer: "Designer name",
    season: "Spring / Summer 2025",
    description: "Short description for pink2.",
    mainImages: [
      "pink2.jpg",
      "pink1.jpg"
    ],
    thumbnails: [
      "pink2.jpg",
      "pink1.jpg",
      "red1.jpg",
      "pink2.jpg",
      "pink1.jpg",
      "red1.jpg",
      "pink2.jpg",
      "pink1.jpg",
      "red1.jpg",
      "pink2.jpg",
      "pink1.jpg",
      "red1.jpg"
    ]
  },

  red1: {
    title: "Red Look 01",
    designer: "Designer name",
    season: "Autumn / Winter 2025",
    description: "Short description for red1.",
    mainImages: [
      "red1.jpg",
      "pink1.jpg"
    ],
    thumbnails: [
      "red1.jpg",
      "pink1.jpg",
      "pink2.jpg",
      "red1.jpg",
      "pink1.jpg",
      "pink2.jpg",
      "red1.jpg",
      "pink1.jpg",
      "pink2.jpg",
      "red1.jpg",
      "pink1.jpg",
      "pink2.jpg"
    ]
  }
};

const pages = [
  ["Index","mainpage.html"],
  ["News","news.html"],
  ["About","about.html"],
  ["Contact","contact.html"]
];

const nav = document.querySelector(".nav");
const current = location.pathname.split("/").pop() || "detail.html";

pages.forEach(([label, file]) => {
  const btn = document.createElement("button");
  btn.className = "pill";
  btn.textContent = label;

  if(current === file) btn.classList.add("active");

  btn.onclick = () => location.href = file;
  nav.appendChild(btn);
});

const params = new URLSearchParams(window.location.search);
const slug = params.get("item") || "pink1";
const data = DETAIL_DATA[slug] || DETAIL_DATA.pink1;

const detailTitle = document.getElementById("detailTitle");
const designer = document.getElementById("designer");
const season = document.getElementById("season");
const description = document.getElementById("description");
const mainScroll = document.getElementById("mainScroll");
const thumbGrid = document.getElementById("thumbGrid");

detailTitle.textContent = data.title;
designer.textContent = data.designer;
season.textContent = data.season;
description.textContent = data.description;

function renderMainImages(images){
  mainScroll.innerHTML = "";

  images.forEach((src) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.className = "main-image";
    mainScroll.appendChild(img);
  });
}

function renderThumbs(images){
  thumbGrid.innerHTML = "";

  images.forEach((src, index) => {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.className = "thumb";

    if(index === 0){
      img.classList.add("active");
    }

    img.addEventListener("click", () => {
      renderMainImages([src]);

      thumbGrid.querySelectorAll(".thumb").forEach(t => t.classList.remove("active"));
      img.classList.add("active");
    });

    thumbGrid.appendChild(img);
  });
}

renderMainImages(data.mainImages);
renderThumbs(data.thumbnails);