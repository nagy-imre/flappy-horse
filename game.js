const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const overlay = document.getElementById('overlay');
const playBtn = document.getElementById('playBtn');

let running = false;
let gravity = 0;
let jumpForce = 0;
let speed = 0;

const horseImg = new Image();
horseImg.src = 'horse.svg';

const horse = {
  x: 0,
  y: 0,
  vy: 0,
  size: 50
};

let pipes = [];
let score = 0;

function resize(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const scale = Math.min(canvas.width, canvas.height) / 600;
  gravity = 1400 * scale;
  jumpForce = 420 * scale;
  speed = 220 * scale;

  horse.x = canvas.width * 0.25;
  horse.size = 60 * scale;
}
window.addEventListener('resize', resize);
resize();

function reset(){
  pipes = [];
  score = 0;
  horse.y = canvas.height / 2;
  horse.vy = 0;
}

function spawnPipe(){
  const gap = canvas.height * 0.28;
  const top = Math.random() * (canvas.height - gap - 200) + 100;
  pipes.push({
    x: canvas.width + 80,
    top,
    gap,
    passed:false
  });
}

function update(dt){
  horse.vy += gravity * dt;
  horse.y += horse.vy * dt;

  if(horse.y + horse.size/2 > canvas.height) gameOver();
  if(horse.y - horse.size/2 < 0){ horse.y = horse.size/2; horse.vy = 0; }

  for(const p of pipes){
    p.x -= speed * dt;

    if(!p.passed && p.x < horse.x){
      p.passed = true;
      score++;
    }

    if(
      horse.x + horse.size/2 > p.x &&
      horse.x - horse.size/2 < p.x + 80 &&
      (horse.y - horse.size/2 < p.top ||
       horse.y + horse.size/2 > p.top + p.gap)
    ){
      gameOver();
    }
  }

  if(pipes.length === 0 || pipes[pipes.length-1].x < canvas.width - 300){
    spawnPipe();
  }

  pipes = pipes.filter(p => p.x > -100);
}

function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);

  ctx.fillStyle = '#6aa6ff';
  for(const p of pipes){
    ctx.fillRect(p.x, 0, 80, p.top);
    ctx.fillRect(p.x, p.top + p.gap, 80, canvas.height);
  }

  ctx.drawImage(
    horseImg,
    horse.x - horse.size/2,
    horse.y - horse.size/2,
    horse.size,
    horse.size
  );

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px system-ui';
  ctx.fillText(score, 20, 40);
}

let last = 0;
function loop(t){
  if(!running) return;
  const dt = Math.min(0.033, (t - last)/1000);
  last = t;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

function flap(){
  if(!running) return;
  horse.vy = -jumpForce;
}

function gameOver(){
  running = false;
  overlay.style.display = 'flex';
}

playBtn.onclick = () => {
  overlay.style.display = 'none';
  reset();
  running = true;
  last = performance.now();
  requestAnimationFrame(loop);
};

window.addEventListener('pointerdown', flap);
window.addEventListener('keydown', e => {
  if(e.code === 'Space') flap();
});
