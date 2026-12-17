
// ============================================
// ZOBÉ CREATIVE STUDIO — MAIN JAVASCRIPT
// ============================================

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const canvas = $("#artCanvas");
const ctx = canvas?.getContext("2d");
const photoInput = $("#photoInput");
const empty = $("#emptyState");
const wrap = $("#canvasWrap");
const toast = $("#toast");

let image = null;
let baseData = null;
let activeStamp = null;
let ink = "#ffffff";
let brush = 5;
let drawing = false;
let last = null;
let spiralColor = "#b51f43";
let gapColor = "#f5dadd";
let selectedType = "Full look";

// ============================================
// NOTIFICATIONS
// ============================================

function say(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

// ============================================
// PHOTO UPLOAD
// ============================================

function openPicker() {
  photoInput?.click();
}

["#uploadTop", "#browseBtn", "#emptyBrowse"].forEach(id => {
  const el = $(id);
  if (el) el.onclick = openPicker;
});

$("#startBtn")?.addEventListener("click", () => {
  $("#studio")?.scrollIntoView({ behavior: "smooth" });
});

$("#dropZone")?.addEventListener("click", e => {
  if (e.target.id !== "browseBtn") openPicker();
});

$("#dropZone")?.addEventListener("dragover", e => {
  e.preventDefault();
});

$("#dropZone")?.addEventListener("drop", e => {
  e.preventDefault();
  if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
});

if (photoInput) {
  photoInput.onchange = e => {
    if (e.target.files[0]) loadFile(e.target.files[0]);
  };
}

function loadFile(file) {
  if (!file.type.startsWith("image/")) {
    return say("Please choose an image file.");
  }

  const reader = new FileReader();

  reader.onload = () => {
    const newImage = new Image();

    newImage.onload = () => {
      image = newImage;

      const scale = Math.min(
        900 / image.width,
        1100 / image.height,
        1
      );

      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

      baseData = ctx.getImageData(
        0, 0, canvas.width, canvas.height
      );

      canvas.style.display = "block";

      if (empty) empty.style.display = "none";

      say("Your photo is on the canvas 🍒");
    };

    newImage.onerror = () => say("Could not load this image.");

    newImage.src = reader.result;
  };

  reader.readAsDataURL(file);
}

// ============================================
// THEME NAVIGATION — FIXED
// ============================================

function activateTab(tab) {
  const panelName = tab.dataset.panel;

  if (!panelName) return;

  $$(".tab").forEach(item => {
    item.classList.toggle("active", item === tab);
  });

  $$(".tool-panel").forEach(panel => {
    panel.classList.toggle(
      "active",
      panel.id === "panel-" + panelName
    );
  });

  const target = $("#panel-" + panelName);

  if (target) {
    target.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  }
}

$$(".tab").forEach(tab => {
  tab.addEventListener("click", e => {
    e.preventDefault();
    activateTab(tab);
  });
});

// ============================================
// STYLE SELECTION
// ============================================

$$(".choice").forEach(button => {
  button.onclick = () => {
    $$(".choice").forEach(item => {
      item.classList.remove("selected");
    });

    button.classList.add("selected");
    selectedType = button.textContent.trim();
  };
});

$("#makeLook")?.addEventListener("click", () => {
  if (!image) return say("Upload your photo first.");

  const prompt =
    $("#stylePrompt")?.value.trim() ||
    "A " + ($("#aesthetic")?.value || "cherry") +
    " " + selectedType.toLowerCase();

  say("Styling brief ready: " + prompt);
});

// ============================================
// SPIRAL CONTROLS
// ============================================

// Add gap controls if they don't exist already.

if ($("#spiralApply") && !$("#spiralGapMode")) {
  const controls = document.createElement("div");

  controls.id = "spiralExtraControls";

  controls.innerHTML = `
    <div style="margin:15px 0">
      <label for="spiralGapMode">Spiral appearance</label>

      <select id="spiralGapMode"
        style="width:100%;padding:12px;border-radius:10px;margin-top:7px">

        <option value="transparent">
          Transparent gaps
        </option>

        <option value="solid">
          Solid colour gaps
        </option>

      </select>
    </div>

    <div id="gapColorWrap" style="display:none;margin:12px 0">

      <label for="gapColorPicker">Gap colour</label>

      <input id="gapColorPicker"
        type="color"
        value="#f5dadd"
        style="width:100%;height:42px;margin-top:7px">

    </div>
  `;

  $("#spiralApply").parentElement.insertBefore(
    controls,
    $("#spiralApply")
  );
}

$("#spiralRange")?.addEventListener("input", e => {
  if ($("#spiralOut")) {
    $("#spiralOut").value = e.target.value;
  }
});

$$("[data-color]").forEach(button => {
  button.onclick = () => {
    spiralColor = button.dataset.color;
  };
});

$("#spiralGapMode")?.addEventListener("change", e => {
  if ($("#gapColorWrap")) {
    $("#gapColorWrap").style.display =
      e.target.value === "solid" ? "block" : "none";
  }
});

$("#gapColorPicker")?.addEventListener("input", e => {
  gapColor = e.target.value;
});

// ============================================
// ACTUAL CONTINUOUS SPIRAL GENERATOR
// ============================================

function createSpiralPath(width, height, strength) {
  const cx = width / 2;
  const cy = height / 2;

  const maxRadius = Math.hypot(cx, cy);

  const spacing = 10 + (100 - strength) * 0.22;
  const b = spacing / (Math.PI * 2);

  const maxTheta = maxRadius / b;

  const path = new Path2D();

  for (let theta = 0; theta <= maxTheta; theta += 0.025) {
    const radius = b * theta;

    const x = cx + radius * Math.cos(theta);
    const y = cy + radius * Math.sin(theta);

    if (theta === 0) {
      path.moveTo(x, y);
    } else {
      path.lineTo(x, y);
    }
  }

  return { path, spacing };
}

// ============================================
// APPLY SPIRAL
// ============================================

$("#spiralApply")?.addEventListener("click", () => {
  if (!image) return say("Upload your photo first.");

  const strength = +($("#spiralRange")?.value || 50);
  const mode = $("#spiralGapMode")?.value || "transparent";

  const result = createSpiralPath(
    canvas.width,
    canvas.height,
    strength
  );

  if (mode === "transparent") {

    ctx.save();

    ctx.globalAlpha = 0.25 + strength * 0.0075;
    ctx.strokeStyle = spiralColor;
    ctx.lineWidth = 1.5 + strength * 0.055;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.stroke(result.path);

    ctx.restore();

  } else {

    const overlay = document.createElement("canvas");

    overlay.width = canvas.width;
    overlay.height = canvas.height;

    const octx = overlay.getContext("2d");

    // Fill the spaces with the chosen colour.

    octx.fillStyle = gapColor;
    octx.fillRect(0, 0, overlay.width, overlay.height);

    // Cut out the spiral path to reveal the photo.

    octx.globalCompositeOperation = "destination-out";

    octx.strokeStyle = "#000000";
    octx.lineWidth = Math.max(
      3,
      result.spacing * (0.48 + strength / 500)
    );

    octx.lineCap = "round";
    octx.lineJoin = "round";

    octx.stroke(result.path);

    octx.globalCompositeOperation = "source-over";

    // Place the overlay over the original photo.

    ctx.drawImage(overlay, 0, 0);
  }

  say("ZOBÉ spiral applied 🍒");
});

// ============================================
// DOODLE TOOLS
// ============================================

$("#brushRange")?.addEventListener("input", e => {
  brush = +e.target.value;

  if ($("#brushOut")) {
    $("#brushOut").value = brush;
  }
});

$$("[data-ink]").forEach(button => {
  button.onclick = () => {
    ink = button.dataset.ink;
  };
});

$$(".stamp-grid button").forEach(button => {
  button.onclick = () => {
    activeStamp = button.textContent.trim();
    say("Stamp selected — tap your photo to place it.");
  };
});

function point(e) {
  const rect = canvas.getBoundingClientRect();

  return {
    x: (e.clientX - rect.left) * canvas.width / rect.width,
    y: (e.clientY - rect.top) * canvas.height / rect.height
  };
}

canvas.style.touchAction = "none";

canvas.addEventListener("pointerdown", e => {
  if (!image) return;

  const p = point(e);

  if (activeStamp) {
    ctx.save();

    ctx.font = `${Math.max(28, brush * 8)}px serif`;
    ctx.textAlign = "center";
    ctx.fillStyle = ink;

    ctx.fillText(activeStamp, p.x, p.y);

    ctx.restore();

    activeStamp = null;
    return;
  }

  drawing = true;
  last = p;

  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointermove", e => {
  if (!drawing) return;

  const p = point(e);

  ctx.beginPath();
  ctx.moveTo(last.x, last.y);
  ctx.lineTo(p.x, p.y);

  ctx.strokeStyle = ink;
  ctx.lineWidth = brush;
  ctx.lineCap = "round";

  ctx.stroke();

  last = p;
});

canvas.addEventListener("pointerup", () => {
  drawing = false;
});

canvas.addEventListener("pointercancel", () => {
  drawing = false;
});

// ============================================
// ABSTRACT EFFECTS
// ============================================

$("#abstractApply")?.addEventListener("click", () => {
  if (!image) return say("Upload your photo first.");

  const effect = $("#abstractEffect")?.value || "none";

  if (effect === "none") {
    ctx.putImageData(baseData, 0, 0);
    return say("Original photo restored.");
  }

  const data = canvas.toDataURL();
  const img = new Image();

  img.onload = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.filter = effect;

    ctx.drawImage(
      img, 0, 0, canvas.width, canvas.height
    );

    ctx.restore();

    say("Abstract effect applied.");
  };

  img.src = data;
});

// ============================================
// PHOTO DIARY
// ============================================

$("#addNote")?.addEventListener("click", () => {
  if (!image) return say("Upload your photo first.");

  const note =
    $("#diaryText")?.value.trim() ||
    "little things lately ♡";

  const mood = $("#diaryMood")?.value || "Cherry pink";

  ctx.save();

  ctx.fillStyle =
    mood === "Cherry pink" ? "#f5dadd" :
    mood === "Midnight blue" ? "#252b4b" :
    "#fff4e7";

  ctx.fillRect(
    18,
    18,
    canvas.width - 36,
    Math.min(120, canvas.height * 0.16)
  );

  ctx.fillStyle =
    mood === "Midnight blue" ? "#ffffff" : "#8f2845";

  ctx.font =
    `italic ${Math.max(20, canvas.width * 0.035)}px Georgia`;

  ctx.fillText(
    note.slice(0, 80),
    35,
    Math.min(90, canvas.height * 0.11)
  );

  ctx.restore();

  say("Diary note added.");
});

// ============================================
// RESET
// ============================================

function restoreOriginal() {
  if (!baseData) return;

  ctx.putImageData(baseData, 0, 0);
}

$("#clearDoodles")?.addEventListener("click", () => {
  if (!image) return say("Upload your photo first.");

  restoreOriginal();
  say("Canvas restored to original photo.");
});

$("#resetBtn")?.addEventListener("click", () => {
  if (!image) return say("Upload your photo first.");

  restoreOriginal();
  say("Back to your original photo.");
});

// ============================================
// DOWNLOAD
// ============================================

$("#downloadBtn")?.addEventListener("click", () => {
  if (!image) return say("Upload a photo before downloading.");

  const a = document.createElement("a");

  a.download = "zobe-creative-edit.png";
  a.href = canvas.toDataURL("image/png");

  a.click();

  say("Your ZOBÉ edit is downloaded 🍒");
});

// ============================================
// READY
// ============================================

console.log("ZOBÉ Creative Studio loaded successfully 🍒");
      
