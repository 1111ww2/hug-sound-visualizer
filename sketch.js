let currentMode = 'home'; // current screen mode
let noiseScale = 0.02;
let cloudLayer; // background graphics
let amp, mic, song; // sound input/output
let sliderValue = 0.5; // volume control

// U mode variables
let hearts = [], isDrawing = false, lastX, lastY, smoothX, smoothY;

// G mode variables
let circles = [], frameGap = 4, frameCounter = 0, allowStart = false;

function preload() {
  // load the music file Download free mp3 music from url
  song = loadSound('music.mp3');
}

function setup() {
  // create full screen canvas
  createCanvas(windowWidth, windowHeight).parent(document.body);

  // create background graphics layer
  cloudLayer = createGraphics(width, height);
  drawNoiseBackground(cloudLayer); // draw soft background

  // create sound tools
  amp = new p5.Amplitude(); // get music volume
  mic = new p5.AudioIn();   // get mic input

  // play the music in loop
  song.loop();              // very important: play again and again
  song.setVolume(sliderValue); // set volume from slider

  // add first circle for G mode
  circles.push({
    x: width / 2,
    y: height / 2,
    r: 100,
    alpha: 10,
    shrinking: false
  });

  // every 20 seconds, maybe start shrinking some circles (only in G mode)
  setInterval(() => {
    if (currentMode === 'G') {
      for (let c of circles) {
        if (random() < 0.4) {
          c.shrinking = true; // start shrinking
        }
      }
    }
  }, 20000); // 20 seconds = 20000 milliseconds

// Create H U G buttons
btnH = createButton('H');
btnU = createButton('U');
btnG = createButton('G');

// Detect if it's a mobile or tablet device
let isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

// Set different sizes for mobile and desktop
let btnW = isMobile ? width / 4 : 50;
let btnHgt = isMobile ? 60 : 40;
let btnY = height - (isMobile ? 120 : 70);
let spacing = (width - 3 * btnW) / 4;

btnH.size(btnW, btnHgt);
btnU.size(btnW, btnHgt);
btnG.size(btnW, btnHgt);

btnH.position(spacing, btnY);
btnU.position(spacing * 2 + btnW, btnY);
btnG.position(spacing * 3 + btnW * 2, btnY);

btnH.mousePressed(() => switchTo('H'));
btnU.mousePressed(() => switchTo('U'));
btnG.mousePressed(() => switchTo('G'));
}
// draw soft noise background
function drawNoiseBackground(pg) {
  // draw soft noise dots on background
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      let n = noise(x * noiseScale, y * noiseScale);
      pg.noStroke(); // no border
      pg.fill(255, 200 - n * 200, 235 - n * 200, 30); // soft pink tone
      pg.rect(x, y, 2, 2); // small dot
    }
  }
}

function draw() {
  background(255, 245, 235); // base background color
  image(cloudLayer, 0, 0);   // show noise layer

  // draw different mode screens
  if (currentMode === 'home') drawHome();
  else if (currentMode === 'H') drawH();   // H mode
  else if (currentMode === 'U') drawU();   // U mode
  else if (currentMode === 'G') drawG();   // G mode
}

function drawHome() {
  // show welcome page
  let centerY = height / 2 - height * 0.1;
  let gapY = height * 0.2;
  textAlign(CENTER, CENTER);
  textFont('sans-serif');

  // H option
  textSize(height * 0.13);
  fill(200, 100, 120);
  text('H', width / 2, centerY - gapY); // big H
  textSize(height * 0.03);
  fill(255, 182, 193);
  text('Press H: Follow sound with mouse', width / 2, centerY - gapY + height * 0.07);

  // U option
  textSize(height * 0.13);
  fill(240, 170, 160);
  text('U', width / 2, centerY); // big U
  textSize(height * 0.03);
  fill(255, 182, 193);
  text('Press U: Paint with sound', width / 2, centerY + height * 0.07);

  // G option
  textSize(height * 0.13);
  fill(255, 120, 130);
  text('G', width / 2, centerY + gapY); // big G
  textSize(height * 0.03);
  fill(255, 182, 193);
  text('Press G: Create your own soundscape', width / 2, centerY + gapY + height * 0.07);
  // show about text on home screen
textSize(height * 0.018);
fill(200, 100, 120);
text('HUG – Make sound visible:', width / 2, height - height * 0.25);
text('A sound–visual experience for all, starting with Deaf users.', width / 2, height - height * 0.2);
text('Transform sound into touchable visuals – let everyone hear themselves.', width / 2, height - height * 0.16);
}

// H mode: big circle shows music volume
function drawH() {
  let vol = amp.getLevel(); // get current music volume
  let r = map(vol, 0, 0.3, width * 0.2, width * 0.5); // change circle size

  noStroke();
  fill(200, 100, 120);
  ellipse(width / 2, height / 2, r); // draw big circle in the center

  // show slider at bottom
  let sliderX = width * 0.3;
  let sliderY = height * 0.8;
  let sliderW = width * 0.4;
  let sliderH = height * 0.03;
  drawCustomSlider(sliderX, sliderY, sliderW, sliderH, 240, 170, 160);
  song.setVolume(sliderValue); // set music volume

  // draw two eyes (left and right)
  drawEye(width * 0.3, height * 0.25, 3);
  drawEye(width * 0.7, height * 0.25, 3);
}

// eye follows mouse
function drawEye(x, y, scaleFactor = 1) {
  noStroke();
  fill(255);
  ellipse(x, y, height * 0.08 * scaleFactor); // eye white

  let dx = constrain(mouseX - x, -80, 80);
  let dy = constrain(mouseY - y, -80, 80);
  fill(0);
  ellipse(x + dx * 0.5, y + dy * 0.5, height * 0.04 * scaleFactor); // black pupil
}

// U mode: draw big circle by music and draw line by finger
function drawU() {
  let vol = amp.getLevel();
  let r = map(vol, 0, 0.3, width * 0.2, width * 0.5);
  let j = map(vol, 0, 0.3, -height * 0.25, height * 0.25);

  // draw big pink circle and white dot
  noStroke(); fill(240, 170, 160);
  ellipse(width / 2, height / 2, r);
  fill(255); ellipse(width / 2, height / 2 + j, width * 0.05);

  // move hearts
  for (let h of hearts) {
    push(); translate(h.x, h.y); rotate(h.angle); scale(h.size / 100);
    drawHeart(0, 0, h.alpha); pop();
    h.y += h.speed;
    h.x += sin(frameCount * 0.02 + h.drift) * 0.5;
    h.angle += h.rotateSpeed;
    if (h.y > height + 50) {
      // reset heart position to top
      h.y = random(-200, -50); h.x = random(width);
      h.alpha = random(80, 200); h.size = random(20, 50);
    }
  }

  // draw line when user is drawing
  if (isDrawing && smoothX !== undefined && smoothY !== undefined) {
    smoothX = lerp(smoothX, mouseX, 0.1);
    smoothY = lerp(smoothY, mouseY, 0.1);
    cloudLayer.stroke(224, 156, 171);
    cloudLayer.strokeWeight(3);
    cloudLayer.line(lastX, lastY, smoothX, smoothY);
    lastX = smoothX; lastY = smoothY;
  }
}

// draw one heart shape
function drawHeart(x, y, alpha) {
  fill(240, 170, 160, alpha);
  noStroke();
  beginShape();
  vertex(x, y);
  bezierVertex(x - 25, y - 25, x - 50, y + 10, x, y + 40);
  bezierVertex(x + 50, y + 10, x + 25, y - 25, x, y);
  endShape(CLOSE);
}

// G mode: draw sound circles from mic input
function drawG() {
  let vol = mic.getLevel();
  frameCounter++;

  // every few frames, create a new circle if sound is strong
  if (frameCounter % frameGap === 0 && vol > 0.001) {
    let r = map(vol, 0, 0.02, width * 0.05, width * 0.4);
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
      if (c.r < 5 || c.alpha < 1) circles.splice(i, 1); // remove small circles
    }
  }

  // two small white balls bounce with sound
  let threshold = 0.009;
  let smoothVol = vol > threshold ? map(vol, 0, 0.02, -height * 0.2, height * 0.2) : 0;
  fill(255);
  ellipse(width / 2, height * 0.2 + smoothVol, width * 0.05);
  ellipse(width / 2, height * 0.8 - smoothVol, width * 0.05);
}

// draw speaker shape beside slider
function drawSpeakerIcon(x, y) {
  push(); translate(x, y); scale(width / 500);
  fill(255); noStroke();
  beginShape();
  [[0,10],[10,10],[16,4],[16,36],[10,30],[0,30]].forEach(p => vertex(p[0], p[1]));
  endShape(CLOSE);
  noFill(); stroke(255); strokeWeight(2);
  [10,16,22].forEach(d => arc(d + 8, 20, d, d, -PI/3, PI/3));
  pop();
}

// draw volume slider
function drawCustomSlider(x, y, w, h) {
  fill(200, 100, 120); // slider color
  rect(x, y, w, h, 10); // base bar
  let knobX = x + sliderValue * w;
  fill(255); // white knob
  ellipse(knobX, y + h / 2, h * 2);
  if (mouseIsPressed && mouseX >= x && mouseX <= x + w && mouseY >= y && mouseY <= y + h * 2) {
    sliderValue = constrain((mouseX - x) / w, 0, 1); // update volume
  }
}

// keyboard control: H / U / G / 1
function keyPressed() {
  if (key === 'H' || key === 'h') {
    currentMode = 'H';
    cloudLayer.clear(); drawNoiseBackground(cloudLayer);
    song.setVolume(sliderValue);
  }

  if (key === 'U' || key === 'u') {
    currentMode = 'U';
    cloudLayer.clear(); drawNoiseBackground(cloudLayer);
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
    mic.start(); // turn on mic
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
function switchTo(mode) {
  currentMode = mode;
  cloudLayer.clear();
  drawNoiseBackground(cloudLayer);

  if (mode === 'G') mic.start();

  if (mode === 'U') {
    hearts = [];
    for (let i = 0; i < 40; i++) {
      hearts.push({
        x: random(width), y: random(-height, 0), size: random(20, 50),
        speed: random(1.5, 4), alpha: random(80, 200),
        angle: random(TWO_PI), rotateSpeed: random(-0.05, 0.05), drift: random(-1, 1)
      });
    }
  }
}
// click to draw in U mode
function mousePressed() {
  // If in U mode and mouse is NOT near the buttons, then allow drawing
  if (currentMode === 'U') {
    let btnY = height - 70;
    let btnW = 50;
    let btnH = 40;
    let margin = 20; // add margin for finger touch

    // If mouse is inside button area (bottom 120px), don't draw
    if (mouseY > btnY - margin && mouseY < btnY + btnH + margin) {
      return; // stop here, do not draw
    }

    // Start drawing
    isDrawing = !isDrawing;
    if (isDrawing) {
      lastX = mouseX;
      lastY = mouseY;
      smoothX = mouseX;
      smoothY = mouseY;
    }
  }
}

// change canvas size when window size changes
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  cloudLayer = createGraphics(width, height);
  drawNoiseBackground(cloudLayer);
}