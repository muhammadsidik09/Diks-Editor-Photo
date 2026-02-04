const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const upload = document.getElementById("upload");
const brightness = document.getElementById("brightness");
const contrast = document.getElementById("contrast");

let img = new Image();
let mode = "";
let startX, startY;

upload.onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => img.src = reader.result;
  reader.readAsDataURL(file);
};

img.onload = () => {
  canvas.width = img.width;
  canvas.height = img.height;
  draw();
};

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.filter = `
    brightness(${brightness.value}%)
    contrast(${contrast.value}%)
  `;
  ctx.drawImage(img, 0, 0);
}

brightness.oninput = draw;
contrast.oninput = draw;

function applyFilter(type) {
  ctx.filter = type === "grayscale"
    ? "grayscale(100%)"
    : "sepia(100%)";
  ctx.drawImage(img, 0, 0);
}

function rotate() {
  canvas.width = img.height;
  canvas.height = img.width;
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(img, -img.width / 2, -img.height / 2);
  ctx.restore();
}

function setMode(m) {
  mode = m;
}

canvas.addEventListener("touchstart", e => {
  if (mode !== "crop") return;
  const r = canvas.getBoundingClientRect();
  startX = e.touches[0].clientX - r.left;
  startY = e.touches[0].clientY - r.top;
});

canvas.addEventListener("touchend", e => {
  if (mode !== "crop") return;
  const r = canvas.getBoundingClientRect();
  const endX = e.changedTouches[0].clientX - r.left;
  const endY = e.changedTouches[0].clientY - r.top;

  const w = endX - startX;
  const h = endY - startY;

  if (w <= 0 || h <= 0) return;

  const cropped = ctx.getImageData(startX, startY, w, h);
  canvas.width = w;
  canvas.height = h;
  ctx.putImageData(cropped, 0, 0);
  mode = "";
});

function addText() {
  const text = prompt("Masukkan teks:");
  if (!text) return;
  ctx.font = "40px Arial";
  ctx.fillStyle = "#00ff99";
  ctx.fillText(text, 50, 60);
}

function addSticker(emoji) {
  ctx.font = "60px Arial";
  ctx.fillText(emoji, 80, 100);
}

function addWatermark() {
  ctx.font = "20px Arial";
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.fillText(
    "Diks Photo Editor",
    canvas.width - 180,
    canvas.height - 20
  );
}

function download() {
  addWatermark();
  const a = document.createElement("a");
  a.download = "diks-photo-editor.png";
  a.href = canvas.toDataURL("image/png");
  a.click();
}