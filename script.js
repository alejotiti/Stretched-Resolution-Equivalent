const resultGrid = document.getElementById("resultGrid");
const errorEl = document.getElementById("error");
const widthEl = document.getElementById("width");
const heightEl = document.getElementById("height");
const calcBtn = document.getElementById("calcBtn");
let customPercent = 60;

const tiers = [
  { key: "low", factor: 0.75 },
  { key: "mid", factor: 0.9 },
  { key: "current", factor: 1 },
  { key: "high", factor: 1.15 }
];

function formatPixels(n) {
  return Math.round(n).toLocaleString();
}

function computeEquivalent(width, height, pixelFactor) {
  const scale = Math.sqrt(pixelFactor);
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  return { w, h, pixels: w * h };
}

function updateCustomCardValues(width, height, cardEl) {
  const currentPixels = width * height;
  const customFactor = customPercent / 100;
  const customRes = computeEquivalent(width, height, customFactor);
  const customDiff = ((customRes.pixels / currentPixels - 1) * 100).toFixed(1);
  const customDiffText = `${customDiff > 0 ? "+" : ""}${customDiff}% pixels`;

  const customResEl = cardEl.querySelector(".custom-res");
  const customMetaEl = cardEl.querySelector(".custom-meta");
  if (customResEl) {
    customResEl.textContent = `${customRes.w} x ${customRes.h}`;
  }
  if (customMetaEl) {
    customMetaEl.textContent = `${formatPixels(customRes.pixels)} px (${customDiffText})`;
  }
}

function renderResults(width, height) {
  resultGrid.innerHTML = "";

  const customCard = document.createElement("article");
  customCard.className = "card tier-custom";
  customCard.innerHTML = `
    <div class="tag">custom</div>
    <div class="res custom-res"></div>
    <div class="meta custom-meta"></div>
    <div class="custom-controls">
      <label class="custom-label" for="customPercent">Pixel Scale: <strong id="customPercentValue">${customPercent}%</strong></label>
      <input id="customPercent" type="range" min="15" max="220" step="1" value="${customPercent}" />
    </div>
  `;
  resultGrid.appendChild(customCard);
  updateCustomCardValues(width, height, customCard);

  const currentPixels = width * height;
  for (const t of tiers) {
    const res = computeEquivalent(width, height, t.factor);
    const diff = ((res.pixels / currentPixels - 1) * 100).toFixed(1);
    const diffText = t.key === "current" ? "Baseline" : `${diff > 0 ? "+" : ""}${diff}% pixels`;
    const label = t.label || t.key;

    const card = document.createElement("article");
    card.className = `card tier-${t.key}`;
    card.innerHTML = `
      <div class="tag">${label}</div>
      <div class="res">${res.w} x ${res.h}</div>
      <div class="meta">${formatPixels(res.pixels)} px (${diffText})</div>
    `;
    resultGrid.appendChild(card);
  }

  const customRangeEl = document.getElementById("customPercent");
  const customPercentValueEl = document.getElementById("customPercentValue");
  if (customRangeEl && customPercentValueEl) {
    customRangeEl.addEventListener("input", () => {
      customPercent = Number(customRangeEl.value);
      customPercentValueEl.textContent = `${customPercent}%`;
      updateCustomCardValues(width, height, customCard);
    });
  }

  customCard.addEventListener("mouseenter", () => resultGrid.classList.add("custom-expanded"));
  customCard.addEventListener("mouseleave", () => resultGrid.classList.remove("custom-expanded"));
}

function calculate() {
  const width = Number(widthEl.value);
  const height = Number(heightEl.value);

  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    errorEl.textContent = "Please enter valid positive numbers for width and height.";
    resultGrid.innerHTML = "";
    return;
  }

  errorEl.textContent = "";
  renderResults(Math.round(width), Math.round(height));
}

calcBtn.addEventListener("click", calculate);
widthEl.addEventListener("keydown", (e) => e.key === "Enter" && calculate());
heightEl.addEventListener("keydown", (e) => e.key === "Enter" && calculate());

calculate();
