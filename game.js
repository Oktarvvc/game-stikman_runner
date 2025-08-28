const cvs = document.getElementById('gameCanvas');
const ctx = cvs.getContext('2d');

// ---------- Konfig ----------
const GRAVITY = 0.6;
const JUMP = -12;
const SPEED = 4;
let score = 0;
let gameOver = false;

// ---------- Stickman ----------
class Stickman {
  constructor() {
    this.w = 20;
    this.h = 50;
    this.x = 80;
    this.y = cvs.height - this.h - 20;
    this.velY = 0;
    this.onGround = true;
  }
  jump() {
    if (this.onGround) {
      this.velY = JUMP;
      this.onGround = false;
    }
  }
  update() {
    this.velY += GRAVITY;
    this.y += this.velY;
    if (this.y + this.h >= cvs.height - 20) {
      this.y = cvs.height - this.h - 20;
      this.velY = 0;
      this.onGround = true;
    }
  }
  draw() {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    // kepala
    ctx.beginPath();
    ctx.arc(this.x, this.y + 10, 10, 0, Math.PI * 2);
    ctx.stroke();
    // badan
    ctx.beginPath();
    ctx.moveTo(this.x, this.y + 20);
    ctx.lineTo(this.x, this.y + 40);
    ctx.stroke();
    // tangan
    ctx.beginPath();
    ctx.moveTo(this.x - 10, this.y + 25);
    ctx.lineTo(this.x + 10, this.y + 25);
    ctx.stroke();
    // kaki
    ctx.beginPath();
    ctx.moveTo(this.x, this.y + 40);
    ctx.lineTo(this.x - 10, this.y + 50);
    ctx.moveTo(this.x, this.y + 40);
    ctx.lineTo(this.x + 10, this.y + 50);
    ctx.stroke();
  }
}

// ---------- Rintangan ----------
class Obstacle {
  constructor() {
    this.w = 30;
    this.h = 50;
    this.x = cvs.width;
    this.y = cvs.height - this.h - 20;
  }
  update() {
    this.x -= SPEED;
  }
  draw() {
    ctx.fillStyle = '#f55';
    ctx.fillRect(this.x, this.y, this.w, this.h);
  }
}

const player = new Stickman();
let obstacles = [];
let frame = 0;

// ---------- Input ----------
window.addEventListener('keydown', e => {
  if (e.code === 'Space') {
    e.preventDefault();
    player.jump();
  }
  if (e.code === 'KeyR' && gameOver) restart();
});

// ---------- Loop ----------
function update() {
  if (gameOver) return;
  player.update();
  frame++;

  // spawn rintangan
  if (frame % 100 === 0) {
    obstacles.push(new Obstacle());
  }

  // update & cek tabrakan
  obstacles.forEach((obs, idx) => {
    obs.update();
    if (
      player.x + player.w > obs.x &&
      player.x < obs.x + obs.w &&
      player.y + player.h > obs.y
    ) {
      gameOver = true;
    }
    if (obs.x + obs.w < 0) {
      obstacles.splice(idx, 1);
      score++;
    }
  });
}

function draw() {
  ctx.clearRect(0, 0, cvs.width, cvs.height);
  // tanah
  ctx.fillStyle = '#444';
  ctx.fillRect(0, cvs.height - 20, cvs.width, 20);
  player.draw();
  obstacles.forEach(o => o.draw());

  // score
  ctx.fillStyle = '#fff';
  ctx.font = '20px Consolas';
  ctx.fillText(`Score: ${score}`, 20, 30);

  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, cvs.width, cvs.height);
    ctx.fillStyle = '#fff';
    ctx.font = '40px Consolas';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', cvs.width / 2, cvs.height / 2);
    ctx.font = '20px Consolas';
    ctx.fillText('Tekan R untuk restart', cvs.width / 2, cvs.height / 2 + 35);
    ctx.textAlign = 'left';
  }
}

function restart() {
  score = 0;
  frame = 0;
  obstacles = [];
  player.y = cvs.height - player.h - 20;
  player.velY = 0;
  player.onGround = true;
  gameOver = false;
}

(function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
})();
