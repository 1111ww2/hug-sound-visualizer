let currentMode = 'home';
let noiseScale = 0.02;
let cloudLayer;
let amp, mic, song;
let sliderValue = 0.5;

// U Initial setup
let hearts = [], isDrawing = false, lastX, lastY, smoothX, smoothY;

// G Initial setup
let circles = [], frameGap = 4, frameCounter = 0, allowStart = false;

// music Download from freesound website
function preload() {
  song = loadSound('mucis.mp3');
}

function setup() {
  createCanvas(400, 600).parent(document.body);
  cloudLayer = createGraphics(width, height);
  drawNoiseBackground(cloudLayer);
   //It can detect how "loud" the currently playing music is, that is, how loud the volume is.
  amp = new p5.Amplitude();
  //The microphone of your computer or mobile phone collects sounds in real time (such as your voice and ambient sound).
  mic = new p5.AudioIn();

  // G Special settings
  circles.push({ x: width / 2, y: height / 2, r: 100, alpha: 10, shrinking: false });

  setInterval(() => {
    if (currentMode === 'G') {
      for (let c of circles) {
        if (random() < 0.4) c.shrinking = true;
      }
    }
  }, 20000);
}

function drawNoiseBackground(pg) {
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      let n = noise(x * noiseScale, y * noiseScale);
      pg.noStroke();
      pg.fill(255, 200 - n * 200, 235 - n * 200, 30);
      pg.rect(x, y, 2, 2);
    }
  }
}

function draw() {
  background(255, 245, 235);
  image(cloudLayer, 0, 0);

  if (currentMode === 'home') drawHome();
  else if (currentMode === 'H') drawH();
  else if (currentMode === 'U') drawU();
  else if (currentMode === 'G') drawG();
}

// home
function drawHome() {
  let centerY = height / 2 - 60;
  let letterSize = 100;
  let gapY = 130;
  textAlign(CENTER, CENTER);
  textFont('sans-serif');

  textSize(letterSize);
  fill(200, 100, 120); text('H', width / 2, centerY - gapY);
  textSize(14); fill(255,182,193);
  text('Press H: Follow sound with mouse', width / 2, centerY - gapY + 50);

  textSize(letterSize);
  fill(240, 170, 160); text('U', width / 2, centerY);
  textSize(14); fill(255,182,193);
  text('Press U: Paint with sound', width / 2, centerY + 50);

  textSize(letterSize);
  fill(255, 120, 130); text('G', width / 2, centerY + gapY);
  textSize(14); fill(255,182,193);
  text('Press G: Create your own soundscape', width / 2, centerY + gapY + 50);

  textSize(10);
  fill(200,100,120);
  text('HUG – Make sound visible:', width / 2, height - 115);
  text('A sound-visual experience designed for everyone, starting with Deaf users.', width / 2, height - 95);
  text('Transform sound into touchable visuals – let everyone hear themselves.', width / 2, height - 75);
}

// H 
function drawH() {
  let vol = amp.getLevel();
  let r = map(vol, 0, 0.3, 100, 300);
  let j = map(vol, 0, 0.3, -150, 150);

  noStroke(); fill(200, 100, 120);
  ellipse(width / 2, height / 2, r);
  fill(255);
  ellipse(width / 2, height / 2 + j, 40);

  drawSpeakerIcon(60, 506);
  drawEye(120, 150); drawEye(280, 150);
  drawCustomSlider(100, 510, 200, 20);
  song.setVolume(sliderValue);
}

function drawEye(x, y) {
  noStroke(); fill(255);
  ellipse(x, y, 60, 60);
  let dx = constrain(mouseX - x, -15, 15);
  let dy = constrain(mouseY - y, -15, 15);
  fill(0); ellipse(x + dx * 0.2, y + dy * 0.2, 30);
}

// U 
function drawU() {
  let vol = amp.getLevel();
  let r = map(vol, 0, 0.3, 100, 300);
  let j = map(vol, 0, 0.3, -150, 150);

  noStroke(); fill(240, 170, 160);
  ellipse(width / 2, height / 2, r);
  fill(255); ellipse(width / 2, height / 2 + j, 40);

  drawSpeakerIcon(60, 506);
  drawCustomSlider(100, 510, 200, 20);
  song.setVolume(sliderValue);

  for (let h of hearts) {
    push(); translate(h.x, h.y); rotate(h.angle); scale(h.size / 100);
    drawHeart(0, 0, h.alpha); pop();
    h.y += h.speed;
    h.x += sin(frameCount * 0.02 + h.drift) * 0.5;
    h.angle += h.rotateSpeed;
    if (h.y > height + 50) {
      h.y = random(-200, -50); h.x = random(width);
      h.alpha = random(80, 200); h.size = random(20, 50);
    }
  }

  if (isDrawing && smoothX !== undefined && smoothY !== undefined) {
    smoothX = lerp(smoothX, mouseX, 0.1);
    smoothY = lerp(smoothY, mouseY, 0.1);
    cloudLayer.stroke(224, 156, 171); cloudLayer.strokeWeight(3);
    cloudLayer.line(lastX, lastY, smoothX, smoothY);
    lastX = smoothX; lastY = smoothY;
  }
}

function drawHeart(x, y, alpha) {
  fill(240, 170, 160, alpha); noStroke();
  beginShape();
  vertex(x, y);
  bezierVertex(x - 25, y - 25, x - 50, y + 10, x, y + 40);
  bezierVertex(x + 50, y + 10, x + 25, y - 25, x, y);
  endShape(CLOSE);
}

// G
function drawG() {
  let vol = mic.getLevel();
  frameCounter++;

  if (frameCounter % frameGap === 0 && vol > 0.001) {
    let r = map(vol, 0, 0.02, 30, 250);
    let a = map(vol, 0, 0.02, 2, 12);
    circles.push({ x: width / 2, y: height / 2, r, alpha: a, shrinking: false });
  }

  noStroke();
  for (let i = circles.length - 1; i >= 0; i--) {
    let c = circles[i];
    fill(255, 120, 130, c.alpha);
    ellipse(c.x, c.y, c.r);
    if (c.shrinking) {
      c.r *= 0.9; c.alpha *= 0.8;
      if (c.r < 5 || c.alpha < 1) circles.splice(i, 1);
    }
  }

  // white ball vibration
  let threshold = 0.009;
  let smoothVol = vol > threshold ? map(vol, 0, 0.02, -100, 100) : 0;
  fill(255);
  ellipse(width / 2, 100 + smoothVol, 40);
  ellipse(width / 2, 500 - smoothVol, 40);
}

// Universal
function drawSpeakerIcon(x, y) {
  push(); translate(x, y); scale(0.8); fill(255); noStroke();
  beginShape();
  [[0,10],[10,10],[16,4],[16,36],[10,30],[0,30]].forEach(p => vertex(p[0], p[1]));
  endShape(CLOSE); noFill(); stroke(255); strokeWeight(2);
  [10,16,22].forEach(d => arc(d + 8, 20, d, d, -PI/3, PI/3)); pop();
}

function drawCustomSlider(x, y, w, h) {
  fill(200, 100, 120); rect(x, y, w, h, 10);
  let knobX = x + sliderValue * w;
  fill(255); ellipse(knobX, y + h / 2, h * 2);
  if (mouseIsPressed && mouseX >= x && mouseX <= x + w && mouseY >= y && mouseY <= y + h * 2) {
    sliderValue = constrain((mouseX - x) / w, 0, 1);
  }
}

// keypressed
function keyPressed() {
  if (key === 'H' || key === 'h') {
    currentMode = 'H';
    cloudLayer.clear(); drawNoiseBackground(cloudLayer);
    song.play(); song.setVolume(sliderValue);
  }

  if (key === 'U' || key === 'u') {
    currentMode = 'U';
    cloudLayer.clear(); drawNoiseBackground(cloudLayer);
    song.play(); song.setVolume(sliderValue);
    hearts = [];
    for (let i = 0; i < 40; i++) {
      hearts.push({
        x: random(width), y: random(-height, 0), size: random(20, 50),
        speed: random(1.5, 4), alpha: random(80, 200),
        angle: random(TWO_PI), rotateSpeed: random(-0.05, 0.05), drift: random(-1, 1)
      });
    }
  }

  if (key === 'G' || key === 'g') {
    currentMode = 'G';
    cloudLayer.clear(); drawNoiseBackground(cloudLayer);
    allowStart = true;
    mic.start();
  }
}

function mousePressed() {
  if (currentMode === 'U') {
    isDrawing = !isDrawing;
    if (isDrawing) {
      lastX = mouseX; lastY = mouseY;
      smoothX = mouseX; smoothY = mouseY;
    }
  }
  if (key === '1') {
  currentMode = 'home';
  cloudLayer.clear(); 
  drawNoiseBackground(cloudLayer);
  isDrawing = false;
  hearts = [];
  circles = [{ x: width / 2, y: height / 2, r: 100, alpha: 10, shrinking: false }];
}
}

function windowResized() {
  resizeCanvasToWindow();
}

function resizeCanvasToWindow() {
  let isEditor = window.location.hostname.includes('editor.p5js.org');
  if (isEditor) return;
  let s = min(windowWidth / width, windowHeight / height);
  let canvas = document.querySelector('canvas');
  canvas.style.width = width * s + 'px';
  canvas.style.height = height * s + 'px';
  canvas.style.position = 'absolute';
  canvas.style.left = (windowWidth - width * s) / 2 + 'px';
  canvas.style.top = (windowHeight - height * s) / 2 + 'px';
}