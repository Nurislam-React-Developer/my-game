// ------ НАСТРОЙКИ СЦЕНЫ ------
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const resetBtn = document.getElementById("resetBtn");

const GRAVITY = 0.7;
const FRICTION_AIR = 0.995;
const GROUND_Y = canvas.height - 80;
const CAMERA_SHAKE_FORCE = 8;

// Камера (простое дрожание при ударе)
let cameraOffset = { x: 0, y: 0 };
let cameraShakeTime = 0;

// Рогатка
const slingshot = {
  x: 180,
  y: GROUND_Y - 40,
  postHeight: 90,
};

// Игровые переменные
let score = 0;
let isDragging = false;
let gameOver = false;

// ------ ТРАЕКТОРИЯ ПТИЦЫ ------
class TrailPoint {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.life = 1;
  }

  update() {
    this.life -= 0.02;
  }

  draw() {
    if (this.life <= 0) return;
    ctx.save();
    ctx.globalAlpha = this.life;
    ctx.fillStyle = "#ffcc88";
    ctx.beginPath();
    ctx.arc(this.x, this.y, 5 * this.life, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

const trail = [];

// ------ ПТИЦА ------
class Bird {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = slingshot.x;
    this.y = slingshot.y;
    this.radius = 18;
    this.vx = 0;
    this.vy = 0;
    this.isLaunched = false;
  }

  launch(vx, vy) {
    this.vx = vx;
    this.vy = vy;
    this.isLaunched = true;
  }

  update() {
    if (this.isLaunched) {
      this.vy += GRAVITY;
      this.vx *= FRICTION_AIR;
      this.vy *= FRICTION_AIR;

      this.x += this.vx;
      this.y += this.vy;

      // след траектории
      trail.push(new TrailPoint(this.x, this.y));
      if (trail.length > 40) trail.shift();

      // столкновение с землей
      if (this.y + this.radius > GROUND_Y) {
        this.y = GROUND_Y - this.radius;
        this.vy *= -0.45;
        this.vx *= 0.7;
        shakeCamera();

        if (Math.abs(this.vx) < 0.6 && Math.abs(this.vy) < 0.6) {
          setTimeout(() => {
            if (!gameOver) bird.reset();
          }, 800);
        }
      }

      // стены
      if (this.x - this.radius < 0) {
        this.x = this.radius;
        this.vx *= -0.4;
        shakeCamera(0.5);
      }
      if (this.x + this.radius > canvas.width) {
        this.x = canvas.width - this.radius;
        this.vx *= -0.4;
        shakeCamera(0.5);
      }
    }
  }

  draw() {
    ctx.save();
    ctx.translate(this.x + cameraOffset.x, this.y + cameraOffset.y);

    // тело
    const grd = ctx.createRadialGradient(0, -5, 6, 0, 0, this.radius + 4);
    grd.addColorStop(0, "#ff7b6f");
    grd.addColorStop(0.5, "#e74c3c");
    grd.addColorStop(1, "#b93428");
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // живот
    ctx.fillStyle = "#ffe6d9";
    ctx.beginPath();
    ctx.arc(2, 5, this.radius * 0.7, 0, Math.PI * 2);
    ctx.fill();

    // глаза
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-6, -5, 5, 0, Math.PI * 2);
    ctx.arc(6, -5, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(-6, -5, 2.4, 0, Math.PI * 2);
    ctx.arc(6, -5, 2.4, 0, Math.PI * 2);
    ctx.fill();

    // брови
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-11, -11);
    ctx.lineTo(-1, -9);
    ctx.moveTo(11, -11);
    ctx.lineTo(1, -9);
    ctx.stroke();

    // клюв
    ctx.fillStyle = "#f4c542";
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(11, 2);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}

// ------ БЛОКИ / СВИНЬИ ------
class Block {
  constructor(x, y, w, h, type = "wood") {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.vx = 0;
    this.vy = 0;
    this.mass = w * h * 0.002;
    this.angle = 0;
    this.angularVelocity = 0;
    this.type = type;
    this.hp = type === "pig" ? 60 : 100;
    this.isDead = false;
  }

  getColor() {
    if (this.type === "wood") return "#c49a6c";
    if (this.type === "stone") return "#b0bec5";
    if (this.type === "glass") return "rgba(173, 216, 230, 0.85)";
    if (this.type === "pig") return "#7edc5b";
    return "#ffffff";
  }

  update() {
    if (this.isDead) return;

    this.vy += GRAVITY;
    this.vx *= FRICTION_AIR;
    this.vy *= FRICTION_AIR;

    this.x += this.vx;
    this.y += this.vy;
    this.angle += this.angularVelocity;
    this.angularVelocity *= 0.99;

    if (this.y + this.h / 2 > GROUND_Y) {
      this.y = GROUND_Y - this.h / 2;
      this.vy *= -0.25;
      this.vx *= 0.8;
      this.angularVelocity *= 0.7;
    }
  }

  hit(force) {
    this.hp -= force;
    shakeCamera(Math.min(force / 80, 1.5));
    if (this.hp <= 0) {
      this.isDead = true;
      if (this.type === "pig") {
        score += 500;
      } else {
        score += 100;
      }
      scoreElement.textContent = score;
    }
  }

  draw() {
    if (this.isDead) return;

    ctx.save();
    ctx.translate(this.x + cameraOffset.x, this.y + cameraOffset.y);
    ctx.rotate(this.angle);

    // тело блока
    ctx.fillStyle = this.getColor();
    ctx.strokeStyle = "#455a64";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.rect(-this.w / 2, -this.h / 2, this.w, this.h);
    ctx.fill();
    ctx.stroke();

    if (this.type === "pig") {
      // морда
      ctx.fillStyle = "#8eea66";
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(this.w, this.h) * 0.32, 0, Math.PI * 2);
      ctx.fill();

      // глаза
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-6, -4, 4, 0, Math.PI * 2);
      ctx.arc(6, -4, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.arc(-6, -4, 1.6, 0, Math.PI * 2);
      ctx.arc(6, -4, 1.6, 0, Math.PI * 2);
      ctx.fill();

      // пятачок
      ctx.fillStyle = "#6ac44b";
      ctx.beginPath();
      ctx.ellipse(0, 4, 7, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#2f4f2f";
      ctx.beginPath();
      ctx.arc(-3, 4, 1, 0, Math.PI * 2);
      ctx.arc(3, 4, 1, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

// ------ ИНИЦИАЛИЗАЦИЯ УРОВНЯ ------
let bird = new Bird();
let blocks = [];

function createLevel() {
  blocks = [];

  const baseY = GROUND_Y - 25;

  // нижние блоки
  blocks.push(new Block(640, baseY, 80, 30, "wood"));
  blocks.push(new Block(720, baseY, 80, 30, "wood"));
  blocks.push(new Block(800, baseY, 80, 30, "wood"));

  // вертикальные стойки
  blocks.push(new Block(640, baseY - 55, 25, 90, "stone"));
  blocks.push(new Block(800, baseY - 55, 25, 90, "stone"));

  // перекладина
  blocks.push(new Block(720, baseY - 110, 140, 25, "glass"));

  // верхняя свинья
  blocks.push(new Block(720, baseY - 150, 40, 40, "pig"));

  // свиньи внизу
  blocks.push(new Block(680, baseY - 25, 38, 38, "pig"));
  blocks.push(new Block(760, baseY - 25, 38, 38, "pig"));
}

createLevel();

// ------ КАМЕРА ------
function shakeCamera(force = 1) {
  cameraShakeTime = 8 * force;
}

function updateCamera() {
  if (cameraShakeTime > 0) {
    cameraShakeTime--;
    cameraOffset.x = (Math.random() - 0.5) * CAMERA_SHAKE_FORCE;
    cameraOffset.y = (Math.random() - 0.5) * CAMERA_SHAKE_FORCE;
  } else {
    cameraOffset.x *= 0.9;
    cameraOffset.y *= 0.9;
  }
}

// ------ СТОЛКНОВЕНИЯ ------
function resolveBirdBlockCollision(bird, block) {
  if (block.isDead) return;

  const closestX = Math.max(
    block.x - block.w / 2,
    Math.min(bird.x, block.x + block.w / 2)
  );
  const closestY = Math.max(
    block.y - block.h / 2,
    Math.min(bird.y, block.y + block.h / 2)
  );

  const dx = bird.x - closestX;
  const dy = bird.y - closestY;
  const distSq = dx * dx + dy * dy;
  const r = bird.radius;

  if (distSq < r * r) {
    const dist = Math.max(Math.sqrt(distSq), 0.01);
    const nx = dx / dist;
    const ny = dy / dist;

    // отталкивание птицы
    const overlap = r - dist + 1;
    bird.x += nx * overlap;
    bird.y += ny * overlap;

    const relativeSpeed = Math.abs(bird.vx) + Math.abs(bird.vy);
    const force = relativeSpeed * 8;

    bird.vx *= -0.4;
    bird.vy *= -0.4;

    block.vx += nx * relativeSpeed * (1 / block.mass);
    block.vy += ny * relativeSpeed * (1 / block.mass);
    block.angularVelocity += (Math.random() - 0.5) * 0.15;

    block.hit(force);
  }
}

// ------ РИСОВАНИЕ ФОНА ------
function drawBackground() {
  // дальние холмы
  ctx.save();
  ctx.translate(cameraOffset.x * 0.3, cameraOffset.y * 0.3);

  ctx.fillStyle = "#74b96a";
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y + 20);
  ctx.quadraticCurveTo(
    canvas.width * 0.25,
    GROUND_Y - 40,
    canvas.width * 0.5,
    GROUND_Y + 10
  );
  ctx.quadraticCurveTo(
    canvas.width * 0.75,
    GROUND_Y - 50,
    canvas.width,
    GROUND_Y + 15
  );
  ctx.lineTo(canvas.width, canvas.height);
  ctx.lineTo(0, canvas.height);
  ctx.closePath();
  ctx.fill();

  // задние деревья
  ctx.fillStyle = "#4f8b45";
  for (let i = 0; i < 7; i++) {
    const x = 80 + i * 130;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - 10);
    ctx.lineTo(x + 20, GROUND_Y - 80);
    ctx.lineTo(x - 20, GROUND_Y - 80);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();

  // земля
  ctx.save();
  ctx.translate(cameraOffset.x, cameraOffset.y);
  ctx.fillStyle = "#8b5a34";
  ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y);

  ctx.fillStyle = "#4c8b2a";
  ctx.fillRect(0, GROUND_Y - 10, canvas.width, 10);
  ctx.restore();
}

// ------ РОГАТКА ------
function drawSlingshot() {
  ctx.save();
  ctx.translate(cameraOffset.x, cameraOffset.y);

  // стойки
  ctx.strokeStyle = "#5b3a1a";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(slingshot.x - 22, GROUND_Y);
  ctx.lineTo(slingshot.x - 22, GROUND_Y - slingshot.postHeight);
  ctx.moveTo(slingshot.x + 22, GROUND_Y);
  ctx.lineTo(slingshot.x + 22, GROUND_Y - slingshot.postHeight + 8);
  ctx.stroke();

  // резинка (позади птицы)
  if (!bird.isLaunched && isDragging) {
    ctx.strokeStyle = "#3d2b1a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(slingshot.x - 22, GROUND_Y - slingshot.postHeight + 10);
    ctx.lineTo(bird.x + cameraOffset.x, bird.y + cameraOffset.y);
    ctx.stroke();
  }

  // передняя резинка
  if (!bird.isLaunched) {
    ctx.strokeStyle = "#2b1a0a";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(slingshot.x + 22, GROUND_Y - slingshot.postHeight + 8);
    ctx.lineTo(bird.x + cameraOffset.x, bird.y + cameraOffset.y);
    ctx.stroke();
  }

  ctx.restore();
}

// ------ ПРОВЕРКА ПОБЕДЫ ------
function checkWin() {
  const pigsAlive = blocks.some((b) => !b.isDead && b.type === "pig");
  if (!pigsAlive && !gameOver) {
    gameOver = true;
    setTimeout(() => {
      alert("Победа! Очки: " + score);
      resetGame();
    }, 600);
  }
}

// ------ ОСНОВНОЙ ЦИКЛ ------
function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  updateCamera();
  drawBackground();

  // след
  trail.forEach((t) => {
    t.update();
    t.draw();
  });

  drawSlingshot();

  bird.update();
  bird.draw();

  blocks.forEach((b) => {
    b.update();
    resolveBirdBlockCollision(bird, b);
    b.draw();
  });

  checkWin();

  requestAnimationFrame(gameLoop);
}

gameLoop();

// ------ ВВОД (МЫШЬ / ТАЧ) ------
function getMousePos(evt) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const clientX = evt.clientX ?? evt.touches[0].clientX;
  const clientY = evt.clientY ?? evt.touches[0].clientY;
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

function startDrag(evt) {
  const pos = getMousePos(evt);
  const dx = pos.x - bird.x;
  const dy = pos.y - bird.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < bird.radius * 1.6 && !bird.isLaunched) {
    isDragging = true;
  }
}

function moveDrag(evt) {
  if (!isDragging) return;
  const pos = getMousePos(evt);
  const maxDist = 110;
  let dx = pos.x - slingshot.x;
  let dy = pos.y - slingshot.y;
  const dist = Math.sqrt(dx * dx + dy * dy) || 1;

  if (dist > maxDist) {
    dx = (dx / dist) * maxDist;
    dy = (dy / dist) * maxDist;
  }

  bird.x = slingshot.x + dx;
  bird.y = slingshot.y + dy;

  evt.preventDefault();
}

function endDrag(evt) {
  if (!isDragging) return;
  isDragging = false;

  const power = 0.22;
  const vx = (slingshot.x - bird.x) * power;
  const vy = (slingshot.y - bird.y) * power;

  bird.launch(vx, vy);
  evt.preventDefault();
}

canvas.addEventListener("mousedown", startDrag);
canvas.addEventListener("mousemove", moveDrag);
canvas.addEventListener("mouseup", endDrag);
canvas.addEventListener("mouseleave", endDrag);

canvas.addEventListener("touchstart", startDrag, { passive: false });
canvas.addEventListener("touchmove", moveDrag, { passive: false });
canvas.addEventListener("touchend", endDrag, { passive: false });

// ------ СБРОС ------
function resetGame() {
  score = 0;
  scoreElement.textContent = score;
  trail.length = 0;
  cameraOffset.x = cameraOffset.y = 0;
  cameraShakeTime = 0;
  gameOver = false;
  bird.reset();
  createLevel();
}

resetBtn.addEventListener("click", resetGame);
