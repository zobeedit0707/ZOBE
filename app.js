
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const canvas = $("#artCanvas");
const ctx = canvas.getContext("2d");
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

function say(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

function openPicker() {
  photoInput.click();
}

$("#uploadTop").onclick =
$("#browseBtn").onclick =
$("#emptyBrowse").onclick = openPicker;

$("#startBtn").onclick = () => {
  $("#studio").scrollIntoView({ behavior: "smooth" });
};

$("#dropZone").addEventListener("click", e => {
  if (e.target.id !== "browseBtn") openPicker();
});

$("#dropZone").addEventListener("dragover", e => {
  e.preventDefault();
  $("#dropZone").style.background = "#f6e5e6";
});

$("#dropZone").addEventListener("drop", e => {
  e.preventDefault();
  if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
});

photoInput.onchange = e => {
  if (e.target.files[0]) loadFile(e.target.files[0]);
};

function loadFile(file) {
  if (!file.type.startsWith("image/")) {
    return say("Please choose an image file.");
  }

  const reader = new FileReader();

  reader.onload = () => {
    image = new Image();

    image.onload = () => {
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
      empty.style.display = "none";

      say("Your photo is on the canvas 🍒");
    };

    image.src = reader.result;
  };

  reader.readAsDataURL(file);
}

// TABS

$$(".tab").forEach(b => {
  b.onclick = () => {
    $$(".tab").forEach(x =>
      x.classList.toggle("active", x === b)
    );

    $$(".tool-panel").forEach(p =>
      p.classList.toggle(
        "active",
        p.id === "panel-" + b.dataset.panel
      )
    );
  };
});

// STYLE SELECTION

$$(".choice").forEach(b => {
  b.onclick = () => {
    $$(".choice").forEach(x =>
      x.classList.remove("selected")
    );

    b.classList.add("selected");
    selectedType = b.textContent.trim();
  };
});

$("#makeLook").onclick = () => {
  if (!image) return say("Upload your photo first.");

  const prompt =
    $("#stylePrompt").value.trim() ||
    "A " + $("#aesthetic").value + " " +
    selectedType.toLowerCase();

  say(
    "Your styling brief is ready. Connect a virtual try-on AI engine to render: " +
    prompt
  );
};

// ======================================
// ZOBÉ SIGNATURE SPIRAL STUDIO
// ======================================

// Add the gap controls automatically if
// they are not already present in your HTML.

if (!$("#spiralGapMode")) {
  const controls = document.createElement("div");

  controls.id = "spiralExtraControls";

  controls.innerHTML = `
    <div style="margin:15px 0">
      <label for="spiralGapMode">
        Spiral appearance
      </label>

      <select id="spiralGapMode"
        style="width:100%;padding:12px;border-radius:10px;margin-top:7px">
        <option value="transparent">
          Transparent gaps — photo stays visible
        </option>
        <option value="solid">
          Solid colour gaps — photo appears through spiral
        </option>
      </select>
    </div>

    <div id="gapColorWrap" style="display:none;margin:12px 0">
      <label for="gapColorPicker">
        Gap colour
      </label>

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

$("#spiralRange").oninput = e => {
  $("#spiralOut").value = e.target.value;
};

$$("[data-color]").forEach(b => {
  b.onclick = () => {
    spiralColor = b.dataset.color;
  };
});

$("#spiralGapMode").onchange = e => {
  $("#gapColorWrap").style.display =
    e.target.value === "solid" ? "block" : "none";
};

$("#gapColorPicker").oninput = e => {
  gapColor = e.target.value;
};

// Generate an actual continuous Archimedean spiral.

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

  return {
    path,
    spacing,
    maxRadius
  };
}

// APPLY SPIRAL

$("#spiralApply").onclick = () => {
  if (!image) return say("Upload your photo first.");

  const strength = +$("#spiralRange").value;
  const mode = $("#spiralGapMode").value;

  const result = createSpiralPath(
    canvas.width,
    canvas.height,
    strength
  );

  const spiralWidth = 1.5 + strength * 0.055;

  if (mode === "transparent") {

    // Original image remains visible.
    // A continuous coloured spiral is drawn over it.

    ctx.save();

    ctx.globalAlpha = 0.25 + strength * 0.0075;
    ctx.strokeStyle = spiralColor;
    ctx.lineWidth = spiralWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.stroke(result.path);
    ctx.restore();

  } else {

    // Solid-colour gaps:
    // The photo is revealed through the spiral.
    // The spaces between the spiral turns are solid colour.

    const overlay = document.createElement("canvas");

    overlay.width = canvas.width;
    overlay.height = canvas.height;

    const octx = overlay.getContext("2d");

    octx.fillStyle = gapColor;
    octx.fillRect(0, 0, overlay.width, overlay.height);

    octx.globalCompositeOperation = "destination-out";
    octx.lineWidth = Math.max(
      3,
      result.spacing * (0.48 + strength / 500)
    );

    octx.lineCap = "round";
    octx.lineJoin = "round";
    octx.strokeStyle = "#000000";

    octx.stroke(result.path);

    octx.globalCompositeOperation = "source-over";

    ctx.drawImage(overlay, 0, 0);
  }

  say("ZOBÉ spiral effect applied 🍒");
};

// ======================================
// DOODLE STUDIO
// ======================================

$("#brushRange").oninput = e => {
  brush = +e.target.value;
  $("#brushOut").value = brush;
};

$$("[data-ink]").forEach(b => {
  b.onclick = () => ink = b.dataset.ink;
});

$$(".stamp-grid button").forEach(b => {
  b.onclick = () => {
    activeStamp = b.textContent;
    say("Stamp selected — tap your photo to place it.");
  };
});

function point(e) {
  const r = canvas.getBoundingClientRect();

  return {
    x: (e.clientX - r.left) * canvas.width / r.width,
    y: (e.clientY - r.top) * canvas.height / r.height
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

canvas.addEventListener("pointerup", () => drawing = false);
canvas.addEventListener("pointercancel", () => drawing = false);

// ======================================
// ABSTRACT FILTER
// ======================================

$("#abstractApply").onclick = () => {
  if (!image) return say("Upload your photo first.");

  const effect = $("#abstractEffect").value;

  if (effect === "none") {
    ctx.putImageData(baseData, 0, 0);
    return;
  }

  const data = canvas.toDataURL();
  const img = new Image();

  img.onload = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.filter = effect;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    say("Effect applied.");
  };

  img.src = data;
};

// ======================================
// PHOTO DIARY
// ======================================

$("#addNote").onclick = () => {
  if (!image) return say("Upload your photo first.");

  const note =
    $("#diaryText").value.trim() ||
    "little things lately ♡";

  const mood = $("#diaryMood").value;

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
};

// ======================================
// RESET AND CLEAR
// ======================================

function restoreOriginal() {
  if (!baseData) return;

  ctx.putImageData(baseData, 0, 0);
}

$("#clearDoodles").onclick = () => {
  if (!image) return;

  restoreOriginal();
  say("Canvas restored to your original photo.");
};

$("#resetBtn").onclick = () => {
  if (!image) return;

  restoreOriginal();
  say("Back to your original photo.");
};

// ======================================
// DOWNLOAD
// ======================================

$("#downloadBtn").onclick = () => {
  if (!image) {
    return say("Upload a photo before downloading.");
  }

  const a = document.createElement("a");

  a.download = "zobe-creative-edit.png";
  a.href = canvas.toDataURL("image/png");

  a.click();

