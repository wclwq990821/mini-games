function buildUI() {
  document.title = '\u5C0F\u6E38\u620F\u4E50\u56ED';
  document.getElementById('app').innerHTML = `
    <div class="app">
      <header class="header">
        <h1>\uD83C\uDFAE \u5C0F\u6E38\u620F\u4E50\u56ED</h1>
        <p class="subtitle">\u9009\u4E00\u4E2A\u6E38\u620F\uFF0C\u5F00\u59CB\u73A9\u5427\uFF01</p>
      </header>
      <section id="menu" class="menu">
        <div class="game-card" data-game="snake">
          <div class="card-icon">\uD83D\uDC0D</div>
          <h2>\u8D2A\u5403\u86C7</h2>
          <p>\u65B9\u5411\u952E\u63A7\u5236\uFF0C\u5403\u98DF\u7269\u53D8\u957F</p>
        </div>
        <div class="game-card" data-game="breakout">
          <div class="card-icon">\uD83E\uDDF1</div>
          <h2>\u6253\u7816\u5757</h2>
          <p>\u79FB\u52A8\u6321\u677F\uFF0C\u51FB\u7834\u6240\u6709\u7816\u5757</p>
        </div>
        <div class="game-card" data-game="memory">
          <div class="card-icon">\uD83C\uDCCF</div>
          <h2>\u8BB0\u5FC6\u7FFB\u724C</h2>
          <p>\u627E\u51FA\u6240\u6709\u76F8\u540C\u7684\u914D\u5BF9</p>
        </div>
        <div class="game-card" data-game="click">
          <div class="card-icon">\u26A1</div>
          <h2>\u53CD\u5E94\u529B\u6D4B\u8BD5</h2>
          <p>30 \u79D2\u5185\u5C3D\u53EF\u80FD\u591A\u70B9\u51FB\u76EE\u6807</p>
        </div>
      </section>
      <section id="game-area" class="game-area hidden">
        <div class="game-toolbar">
          <button id="btn-back" class="btn btn-secondary">\u2190 \u8FD4\u56DE</button>
          <h2 id="game-title"></h2>
          <div class="score-board">
            <span id="score-label">\u5F97\u5206</span>
            <span id="score-value">0</span>
          </div>
        </div>
        <div id="game-container" class="game-container"></div>
        <div id="game-message" class="game-message hidden"></div>
        <button id="btn-restart" class="btn btn-primary hidden">\u518D\u6765\u4E00\u5C40</button>
      </section>
    </div>`;
}

buildUI();

const menu = document.getElementById('menu');
const gameArea = document.getElementById('game-area');
const gameContainer = document.getElementById('game-container');
const gameTitle = document.getElementById('game-title');
const scoreValue = document.getElementById('score-value');
const scoreLabel = document.getElementById('score-label');
const gameMessage = document.getElementById('game-message');
const btnBack = document.getElementById('btn-back');
const btnRestart = document.getElementById('btn-restart');

const GAMES = {
  snake: { title: '🐍 贪吃蛇', label: '长度' },
  breakout: { title: '🧱 打砖块', label: '得分' },
  memory: { title: '🃏 记忆翻牌', label: '步数' },
  click: { title: '⚡ 反应力测试', label: '得分' },
};

let currentGame = null;
let cleanupFn = null;

function showMenu() {
  if (cleanupFn) { cleanupFn(); cleanupFn = null; }
  currentGame = null;
  gameArea.classList.add('hidden');
  menu.classList.remove('hidden');
  gameContainer.innerHTML = '';
  gameMessage.classList.add('hidden');
  btnRestart.classList.add('hidden');
}

function startGame(name) {
  if (cleanupFn) { cleanupFn(); cleanupFn = null; }
  currentGame = name;
  menu.classList.add('hidden');
  gameArea.classList.remove('hidden');
  gameTitle.textContent = GAMES[name].title;
  scoreLabel.textContent = GAMES[name].label;
  scoreValue.textContent = '0';
  gameMessage.classList.add('hidden');
  btnRestart.classList.add('hidden');
  gameContainer.innerHTML = '';

  const starters = { snake: startSnake, breakout: startBreakout, memory: startMemory, click: startClick };
  starters[name]();
}

function setScore(v) { scoreValue.textContent = v; }
function showMsg(text) { gameMessage.textContent = text; gameMessage.classList.remove('hidden'); }
function showRestart() { btnRestart.classList.remove('hidden'); }

document.querySelectorAll('.game-card').forEach(card => {
  card.addEventListener('click', () => startGame(card.dataset.game));
});
btnBack.addEventListener('click', showMenu);
btnRestart.addEventListener('click', () => currentGame && startGame(currentGame));

/* ========== 贪吃蛇 ========== */
function startSnake() {
  const size = 20;
  const cols = 20, rows = 20;
  const canvas = document.createElement('canvas');
  canvas.width = cols * size;
  canvas.height = rows * size;
  gameContainer.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let snake = [{ x: 10, y: 10 }];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = spawnFood();
  let alive = true;
  let tick = null;

  function spawnFood() {
    let f;
    do {
      f = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
    } while (snake.some(s => s.x === f.x && s.y === f.y));
    return f;
  }

  function onKey(e) {
    const map = { ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0] };
    const d = map[e.key];
    if (!d) return;
    e.preventDefault();
    const [dx, dy] = d;
    if (dx === -dir.x && dy === -dir.y) return;
    nextDir = { x: dx, y: dy };
  }

  function update() {
    dir = nextDir;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows ||
        snake.some(s => s.x === head.x && s.y === head.y)) {
      alive = false;
      clearInterval(tick);
      showMsg('游戏结束！');
      showRestart();
      return;
    }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      food = spawnFood();
      setScore(snake.length);
    } else {
      snake.pop();
    }
  }

  function draw() {
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ff7675';
    ctx.fillRect(food.x * size + 2, food.y * size + 2, size - 4, size - 4);
    snake.forEach((s, i) => {
      ctx.fillStyle = i === 0 ? '#00cec9' : '#6c5ce7';
      ctx.fillRect(s.x * size + 1, s.y * size + 1, size - 2, size - 2);
    });
  }

  function loop() { update(); draw(); }

  window.addEventListener('keydown', onKey);
  tick = setInterval(loop, 120);
  draw();

  cleanupFn = () => {
    clearInterval(tick);
    window.removeEventListener('keydown', onKey);
  };
}

/* ========== 打砖块 ========== */
function startBreakout() {
  const W = 480, H = 400;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  gameContainer.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const paddle = { w: 80, h: 12, x: W / 2 - 40, y: H - 30, speed: 7 };
  const ball = { x: W / 2, y: H - 50, r: 8, dx: 3, dy: -3 };
  const brickRows = 5, brickCols = 8;
  const brickW = (W - 20) / brickCols - 4;
  const brickH = 22;
  const colors = ['#ff7675','#fdcb6e','#00cec9','#6c5ce7','#a29bfe'];
  let bricks = [];
  let score = 0;
  let running = true;
  let animId = null;
  let keys = {};

  for (let r = 0; r < brickRows; r++) {
    for (let c = 0; c < brickCols; c++) {
      bricks.push({ x: 10 + c * (brickW + 4), y: 40 + r * (brickH + 4), w: brickW, h: brickH, alive: true, color: colors[r] });
    }
  }

  function onKey(e) { keys[e.key] = e.key === 'ArrowLeft' || e.key === 'ArrowRight'; if (keys[e.key]) e.preventDefault(); }
  function onKeyUp(e) { keys[e.key] = false; }
  function onMove(e) {
    const rect = canvas.getBoundingClientRect();
    paddle.x = Math.max(0, Math.min(W - paddle.w, e.clientX - rect.left - paddle.w / 2));
  }

  function update() {
    if (keys['ArrowLeft']) paddle.x = Math.max(0, paddle.x - paddle.speed);
    if (keys['ArrowRight']) paddle.x = Math.min(W - paddle.w, paddle.x + paddle.speed);

    ball.x += ball.dx;
    ball.y += ball.dy;

    if (ball.x - ball.r < 0 || ball.x + ball.r > W) ball.dx *= -1;
    if (ball.y - ball.r < 0) ball.dy *= -1;

    if (ball.y + ball.r > H) {
      running = false;
      cancelAnimationFrame(animId);
      showMsg('球掉了！游戏结束');
      showRestart();
      return;
    }

    if (ball.y + ball.r >= paddle.y && ball.y - ball.r <= paddle.y + paddle.h &&
        ball.x >= paddle.x && ball.x <= paddle.x + paddle.w) {
      ball.dy = -Math.abs(ball.dy);
      const hit = (ball.x - paddle.x) / paddle.w - 0.5;
      ball.dx = hit * 8;
    }

    bricks.forEach(b => {
      if (!b.alive) return;
      if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w &&
          ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
        b.alive = false;
        ball.dy *= -1;
        score += 10;
        setScore(score);
      }
    });

    if (bricks.every(b => !b.alive)) {
      running = false;
      cancelAnimationFrame(animId);
      showMsg('🎉 恭喜通关！');
      showRestart();
    }
  }

  function draw() {
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, W, H);
    bricks.forEach(b => {
      if (!b.alive) return;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    });
    ctx.fillStyle = '#00cec9';
    ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
    ctx.fillStyle = '#fdcb6e';
    ctx.fill();
  }

  function loop() {
    if (running) { update(); draw(); animId = requestAnimationFrame(loop); }
  }

  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMove);
  loop();

  cleanupFn = () => {
    cancelAnimationFrame(animId);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKeyUp);
    canvas.removeEventListener('mousemove', onMove);
  };
}

/* ========== 记忆翻牌 ========== */
function startMemory() {
  const emojis = ['🍎','🍊','🍋','🍇','🍓','🍑','🥝','🍒'];
  const pairs = [...emojis, ...emojis].sort(() => Math.random() - 0.5);
  let flipped = [];
  let matched = 0;
  let moves = 0;
  let locked = false;

  const grid = document.createElement('div');
  grid.className = 'memory-grid';
  gameContainer.appendChild(grid);

  pairs.forEach((emoji, i) => {
    const card = document.createElement('div');
    card.className = 'memory-card';
    card.dataset.emoji = emoji;
    card.dataset.index = i;
    card.innerHTML = '<span class="back">?</span>';
    card.addEventListener('click', () => onFlip(card));
    grid.appendChild(card);
  });

  function onFlip(card) {
    if (locked || card.classList.contains('flipped') || card.classList.contains('matched')) return;
    card.classList.add('flipped');
    card.innerHTML = card.dataset.emoji;
    flipped.push(card);

    if (flipped.length === 2) {
      moves++;
      setScore(moves);
      locked = true;
      const [a, b] = flipped;
      if (a.dataset.emoji === b.dataset.emoji) {
        a.classList.add('matched');
        b.classList.add('matched');
        matched += 2;
        flipped = [];
        locked = false;
        if (matched === pairs.length) {
          showMsg(`🎉 全部配对成功！用了 ${moves} 步`);
          showRestart();
        }
      } else {
        setTimeout(() => {
          a.classList.remove('flipped');
          b.classList.remove('flipped');
          a.innerHTML = '<span class="back">?</span>';
          b.innerHTML = '<span class="back">?</span>';
          flipped = [];
          locked = false;
        }, 700);
      }
    }
  }

  cleanupFn = () => {};
}

/* ========== 反应力测试 ========== */
function startClick() {
  const arena = document.createElement('div');
  arena.className = 'click-arena';
  gameContainer.appendChild(arena);

  let score = 0;
  let timeLeft = 30;
  let playing = false;
  let timer = null;
  let target = null;

  const startScreen = document.createElement('div');
  startScreen.className = 'click-start';
  startScreen.innerHTML = '<p>30 秒内点击出现的圆点</p><button class="btn btn-primary">开始游戏</button>';
  arena.appendChild(startScreen);

  startScreen.querySelector('button').addEventListener('click', begin);

  function begin() {
    arena.innerHTML = '';
    playing = true;
    score = 0;
    timeLeft = 30;
    setScore(score);
    spawnTarget();
    timer = setInterval(() => {
      timeLeft--;
      scoreLabel.textContent = '剩余';
      setScore(timeLeft);
      if (timeLeft <= 0) endGame();
    }, 1000);
  }

  function spawnTarget() {
    if (!playing) return;
    if (target) target.remove();
    target = document.createElement('div');
    target.className = 'click-target';
    const maxX = arena.clientWidth - 56;
    const maxY = arena.clientHeight - 56;
    target.style.left = Math.random() * maxX + 'px';
    target.style.top = Math.random() * maxY + 'px';
    target.addEventListener('click', () => {
      score++;
      setScore(score);
      scoreLabel.textContent = '得分';
      spawnTarget();
    });
    arena.appendChild(target);
  }

  function endGame() {
    playing = false;
    clearInterval(timer);
    if (target) target.remove();
    scoreLabel.textContent = '得分';
    setScore(score);
    showMsg(`时间到！你点了 ${score} 次`);
    showRestart();
  }

  cleanupFn = () => {
    clearInterval(timer);
    playing = false;
  };
}
