let img;

function preload() {
  // Replace with your own image path or local asset
  img = loadImage("photo.jpg");
}

function setup() {
  createCanvas(600, 600);
  img.resize(width, height);
  noFill();
  background(255);
}

function draw() {
  background(255);
  translate(width / 2, height / 2);

  const maxRadius = min(width, height) * 0.48;
  const turns = 45;          // Similar to "Rings" density
  const stepAngle = 0.04;
  const maxAngle = TWO_PI * turns;

  let prevX = null;
  let prevY = null;

  for (let angle = 0; angle < maxAngle; angle += stepAngle) {
    const progress = angle / maxAngle;
    const r = progress * maxRadius;
    const x = r * cos(angle);
    const y = r * sin(angle);

    const sx = constrain(floor(x + width / 2), 0, img.width - 1);
    const sy = constrain(floor(y + height / 2), 0, img.height - 1);
    const c = img.get(sx, sy);

    // Brightness roughly 0..100 in p5.js; darker areas = thicker strokes
    const bright = brightness(c);
    const weight = map(bright, 0, 100, 4.5, 0.2, true);

    if (prevX !== null) {
      stroke(0);
      strokeWeight(weight);
      line(prevX, prevY, x, y);
    }

    prevX = x;
    prevY = y;
  }

  noLoop();
}
