
// Moshpit settings

const INFO_URL = "https://www.researchcatalogue.net/view/5033759/5170867";

const LETTER_SIZE = 2.5;
const LETTER_SIZE_MOBILE = 1.9;
const MOBILE_BREAKPOINT = 768;

const LETTER_SPEED = 4;
const LETTER_GAP = 1.2;

const SPIN = 0.12;
const SPIN_DRAG = 0.9;
const MAX_SPIN = 0.12;

const STROBE_BPM = 154;
const STROBE_RATE = 8;

const OVERLAY_ALPHA = 1;


// Assets

const asset = path => new URL(path, document.baseURI).href;

const BG_PATH = asset("background/72ppi/bg.jpg");
const OVERLAY_PATH = asset("background/72ppi/overlay.jpg");

const MUSIC_OFF_PATH = asset("navigatie/svg/musicoff.svg");
const MUSIC_ON_PATH = asset("navigatie/svg/musicon.svg");

const INFO_PATH = asset("navigatie/svg/info.svg");
const STROBE_OFF_PATH = asset("navigatie/svg/strobeoff.svg");
const STROBE_ON_PATH = asset("navigatie/svg/strobeon.svg");

const MUSIC_URL = asset("sound/hondenfokker-beige.mp3");

const LETTER_FILES = [
  asset("images/svg/m.svg"),
  asset("images/svg/o.svg"),
  asset("images/svg/s.svg"),
  asset("images/svg/h.svg"),
  asset("images/svg/p.svg"),
  asset("images/svg/i.svg"),
  asset("images/svg/t.svg")
];

const LINKS = [
  "https://www.researchcatalogue.net/view/5033759/5183553",
  "https://www.researchcatalogue.net/view/5033759/5183555",
  "https://www.researchcatalogue.net/view/5033759/5183559",
  "https://www.researchcatalogue.net/view/5033759/5183560",
  "https://www.researchcatalogue.net/view/5033759/5183562",
  "https://www.researchcatalogue.net/view/5033759/5183563",
  "https://www.researchcatalogue.net/view/5033759/5183564"
];


// Variables

let letters = [];
let letterImgs = [];

let bg;
let music;

let infoIcon;
let musicIcon;
let strobeIcon;

let musicOn = true;
let strobeOn = false;

const baseWidth = 718;
const baseHeight = 824;


// Preload

function preload() {
  bg = loadImage(BG_PATH);

  LETTER_FILES.forEach(path => {
    let img = createImg(path, "");
    img.hide();
    letterImgs.push(img);
  });
}


// Setup

function setup() {
  pixelDensity(Math.min(window.devicePixelRatio || 1, 3));

  createCanvas(windowWidth, windowHeight);
  imageMode(CENTER);

  // Initialize native audio
music = new Audio(MUSIC_URL);
music.loop = true;
music.preload = "auto";
music.volume = 1;

addLetters();
addMenu();
addOverlay();

// Start music automatically
startMusic();
}


// Responsive scaling

function responsiveScale() {
  return min(width / baseWidth, height / baseHeight);
}

function currentLetterSize() {
  return width <= MOBILE_BREAKPOINT
    ? LETTER_SIZE_MOBILE
    : LETTER_SIZE;
}


// Letters

function addLetters() {
  for (let i = 0; i < letterImgs.length; i++) {
    let img = letterImgs[i];

    let x = random(width * 0.2, width * 0.8);
    let y = random(height * 0.2, height * 0.8);

    let angle = random(TWO_PI);
    let speed = random(1.5, 3);

    letters.push({
      img: img,
      link: LINKS[i],
      x: x,
      y: y,
      vx: cos(angle) * speed,
      vy: sin(angle) * speed,
      size: 120,
      radius: 55,
      rotation: random(TWO_PI),
      rotationSpeed: 0
    });
  }
}


// Menu

function addMenu() {
  let controls = createDiv();
  controls.id("moshpit-controls");

  infoIcon = createImg(INFO_PATH, "Information");
  infoIcon.id("info-icon");
  infoIcon.addClass("moshpit-ui-graphic");
  infoIcon.parent(controls);
  infoIcon.mousePressed(() => {
    window.top.location.href = INFO_URL;
  });

  strobeIcon = createImg(STROBE_OFF_PATH, "Toggle strobe");
  strobeIcon.id("strobe-icon");
  strobeIcon.addClass("moshpit-ui-graphic");
  strobeIcon.parent(controls);
  strobeIcon.mousePressed(toggleStrobe);
  
  musicIcon = createImg(MUSIC_ON_PATH, "Toggle music");
  musicIcon.id("music-icon");
  musicIcon.addClass("moshpit-ui-graphic");
  musicIcon.parent(controls);
  musicIcon.mousePressed(toggleMusic);
}


// Overlay

function addOverlay() {
  let overlay = createImg(OVERLAY_PATH, "Overlay");

  overlay.addClass("moshpit-overlay");
  overlay.style("opacity", OVERLAY_ALPHA);
}


// Image proportions

function letterSize(img, size) {
  let aspect = img.naturalWidth / img.naturalHeight;

  return aspect > 1
    ? [size, size / aspect]
    : [size * aspect, size];
}


// Draw

function draw() {
  let interval = 60000 / STROBE_BPM / (STROBE_RATE / 4);
  let flash = strobeOn && floor(millis() / interval) % 2 === 0;

  drawbackground(flash);

  let scale = responsiveScale();
  let letterScale = currentLetterSize();

  for (let l of letters) {
    let radius = l.radius * scale * letterScale;
    let size = l.size * scale * letterScale;

    l.x += l.vx * scale * LETTER_SPEED;
    l.y += l.vy * scale * LETTER_SPEED;

    l.rotation += l.rotationSpeed;
    l.rotationSpeed *= SPIN_DRAG;

    l.rotationSpeed = constrain(
      l.rotationSpeed,
      -MAX_SPIN,
      MAX_SPIN
    );

    if (l.x < radius || l.x > width - radius) {
      l.vx *= -1;
      l.x = constrain(l.x, radius, width - radius);
    }

    if (l.y < radius || l.y > height - radius) {
      l.vy *= -1;
      l.y = constrain(l.y, radius, height - radius);
    }

    let img = l.img.elt;

    if (img.complete && img.naturalWidth > 0) {
      let [w, h] = letterSize(img, size);

      push();
      translate(l.x, l.y);
      rotate(l.rotation);

      drawingContext.drawImage(
        img,
        -w / 2,
        -h / 2,
        w,
        h
      );

      pop();
    }
  }

  colLetters(scale, letterScale);
  colMenu();
}


// Background

function drawbackground(flash) {
  background(0);

  if (!bg) return;

  let scale = max(
    width / bg.width,
    height / bg.height
  );

  drawingContext.filter = flash ? "invert(1)" : "none";

  image(
    bg,
    width / 2,
    height / 2,
    bg.width * scale,
    bg.height * scale
  );

  drawingContext.filter = "none";
}


// Letter collisions

function colLetters(scale, letterScale) {
  for (let i = 0; i < letters.length; i++) {
    for (let j = i + 1; j < letters.length; j++) {
      let a = letters[i];
      let b = letters[j];

      let dx = b.x - a.x;
      let dy = b.y - a.y;
      let dist = sqrt(dx * dx + dy * dy);

      let minDist = (a.radius + b.radius) *
        scale * letterScale * LETTER_GAP;

      if (dist >= minDist || dist === 0) continue;

      let nx = dx / dist;
      let ny = dy / dist;

      let relVel =
        (b.vx - a.vx) * nx +
        (b.vy - a.vy) * ny;

      if (relVel < 0) {
        a.vx += relVel * nx;
        a.vy += relVel * ny;
        b.vx -= relVel * nx;
        b.vy -= relVel * ny;

        let spin = random() < 0.5 ? -1 : 1;

        a.rotationSpeed += spin * SPIN;
        b.rotationSpeed -= spin * SPIN;

        a.rotationSpeed = constrain(
          a.rotationSpeed,
          -MAX_SPIN,
          MAX_SPIN
        );

        b.rotationSpeed = constrain(
          b.rotationSpeed,
          -MAX_SPIN,
          MAX_SPIN
        );
      }

      let overlap = (minDist - dist) / 2;

      a.x -= nx * overlap;
      a.y -= ny * overlap;
      b.x += nx * overlap;
      b.y += ny * overlap;
    }
  }
}


// Menu collisions

function colMenu() {
  let items = [infoIcon, strobeIcon, musicIcon];
  let scale = responsiveScale();
  let letterScale = currentLetterSize();

  let canvasRect = canvas.getBoundingClientRect();

  for (let l of letters) {
    let radius = l.radius * scale * letterScale;

    for (let item of items) {
      if (!item) continue;

      let rect = item.elt.getBoundingClientRect();

      let left = rect.left - canvasRect.left;
      let right = rect.right - canvasRect.left;
      let top = rect.top - canvasRect.top;
      let bottom = rect.bottom - canvasRect.top;

      let closestX = constrain(l.x, left, right);
      let closestY = constrain(l.y, top, bottom);

      let dx = l.x - closestX;
      let dy = l.y - closestY;

      let dist = sqrt(dx * dx + dy * dy);

      if (dist >= radius || dist === 0) continue;

      let nx = dx / dist;
      let ny = dy / dist;

      let overlap = radius - dist;

      l.x += nx * overlap;
      l.y += ny * overlap;

      let dot = l.vx * nx + l.vy * ny;

      if (dot < 0) {
        l.vx -= 2 * dot * nx;
        l.vy -= 2 * dot * ny;

        l.rotationSpeed +=
          (random() < 0.5 ? -1 : 1) * SPIN;

        l.rotationSpeed = constrain(
          l.rotationSpeed,
          -MAX_SPIN,
          MAX_SPIN
        );
      }
    }
  }
}


// Music

async function startMusic() {
  if (!music || !musicOn) return;

  try {
    await music.play();

    musicOn = true;
    musicIcon.attribute("src", MUSIC_ON_PATH);

  } catch (error) {
    // Browser blocked autoplay.
    // Wait for the first user interaction.

    musicOn = true;
    musicIcon.attribute("src", MUSIC_ON_PATH);
  }
}

async function toggleMusic() {
  if (!music) return;

  if (musicOn) {
    music.pause();
    musicOn = false;

    musicIcon.attribute("src", MUSIC_OFF_PATH);

  } else {
    musicOn = true;

    await startMusic();
  }
}

// Retry autoplay after the first user interaction

document.addEventListener("pointerdown", () => {
  if (musicOn && music && music.paused) {
    startMusic();
  }
}, { once: true });



// Restore music after browser navigation

const MUSIC_TIME_KEY = "iframe_music_saved_time";

let musicRestorePending = false;

// Save music position
function saveMusicPosition() {
  try {
    if (music) {
      sessionStorage.setItem(
        MUSIC_TIME_KEY,
        String(music.currentTime || 0)
      );
    }
  } catch (error) {}
}


// Restore music after browser navigation

function restoreMusicAfterNavigation() {
  if (!musicOn || !MUSIC_URL || musicRestorePending) return;

  musicRestorePending = true;

  let savedTime = 0;

  try {
    savedTime = parseFloat(
      sessionStorage.getItem(MUSIC_TIME_KEY) || "0"
    ) || 0;
  } catch (error) {}

  if (music && music.currentTime > 0) {
    savedTime = music.currentTime;
  }

  if (music) {
    music.pause();
  }

  // Create a fresh audio element

  let restoredMusic = new Audio();

  restoredMusic.loop = true;
  restoredMusic.preload = "auto";
  restoredMusic.volume = 1;
  restoredMusic.playbackRate = 1;
  restoredMusic.defaultPlaybackRate = 1;

  restoredMusic.addEventListener("canplay", async function () {
    try {
      if (Number.isFinite(restoredMusic.duration)) {
        restoredMusic.currentTime = Math.min(
          savedTime,
          restoredMusic.duration
        );
      } else {
        restoredMusic.currentTime = savedTime;
      }

      await restoredMusic.play();

      music = restoredMusic;

    } catch (error) {
      console.warn("Music restoration blocked:", error);
    } finally {
      musicRestorePending = false;
    }
  }, { once: true });

  restoredMusic.addEventListener("error", function () {
    musicRestorePending = false;
  }, { once: true });

  restoredMusic.src = MUSIC_URL;
  restoredMusic.load();

  music = restoredMusic;
}


// Save playback position periodically

setInterval(saveMusicPosition, 1000);


// Save before navigation

window.addEventListener("pagehide", saveMusicPosition);

window.addEventListener("beforeunload", saveMusicPosition);


// Detect browser navigation

window.addEventListener("pageshow", event => {
  if (event.persisted) {
    restoreMusicAfterNavigation();
  }
});

window.addEventListener("popstate", () => {
  restoreMusicAfterNavigation();
});


// Resume music when returning to the iframe

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && musicOn && music && music.paused) {
    music.playbackRate = 1;

    music.play().catch(error => {
      console.warn("Music resume blocked:", error);
    });
  }
});



// Strobe

function toggleStrobe() {
  strobeOn = !strobeOn;

  strobeIcon.attribute(
    "src",
    strobeOn ? STROBE_ON_PATH : STROBE_OFF_PATH
  );
}


// Letter navigation

function mousePressed() {
  let scale = responsiveScale();
  let letterScale = currentLetterSize();

  for (let i = letters.length - 1; i >= 0; i--) {
    let l = letters[i];
    let img = l.img.elt;

    if (!img.complete || !img.naturalWidth) continue;

    let dx = mouseX - l.x;
    let dy = mouseY - l.y;

    let x = dx * cos(l.rotation) + dy * sin(l.rotation);
    let y = -dx * sin(l.rotation) + dy * cos(l.rotation);

    let size = l.size * scale * letterScale;
    let [w, h] = letterSize(img, size);

    if (abs(x) < w / 2 && abs(y) < h / 2) {
      window.top.location.href = l.link;
      return false;
    }
  }
}


// Resize

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  pixelDensity(Math.min(window.devicePixelRatio || 1, 3));
}
