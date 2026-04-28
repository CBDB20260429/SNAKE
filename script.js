const canvas = document.getElementById("game");
const context = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const messageElement = document.getElementById("message");
const toggleButton = document.getElementById("toggleButton");
const restartButton = document.getElementById("restartButton");

const tileSize = 21;
const gridSize = canvas.width / tileSize;
const baseSpeed = 165;
const minSpeed = 80;
const speedStep = 9;

let snake;
let direction;
let pendingDirection;
let food;
let score;
let timerId = null;
let running = false;
let gameOver = false;

function createInitialSnake() {
  const center = Math.floor(gridSize / 2);
  return [
    { x: center, y: center },
    { x: center - 1, y: center },
    { x: center - 2, y: center }
  ];
}

function resetGame() {
  snake = createInitialSnake();
  direction = { x: 1, y: 0 };
  pendingDirection = direction;
  score = 0;
  running = false;
  gameOver = false;
  clearScheduledTick();
  food = spawnFood();
  updateScore();
  setMessage("Press Start game, then use the arrow keys to play.");
  toggleButton.textContent = "Start game";
  draw();
}

function clearScheduledTick() {
  if (timerId !== null) {
    window.clearTimeout(timerId);
    timerId = null;
  }
}

function currentSpeed() {
  return Math.max(minSpeed, baseSpeed - score * speedStep);
}

function scheduleNextTick() {
  clearScheduledTick();
  timerId = window.setTimeout(gameLoop, currentSpeed());
}

function setMessage(text) {
  messageElement.textContent = text;
}

function updateScore() {
  scoreElement.textContent = String(score);
}

function startGame() {
  if (running) {
    return;
  }

  if (gameOver) {
    resetGame();
  }

  running = true;
  toggleButton.textContent = "Playing";
  setMessage("Collect the food and avoid walls or your own tail.");
  scheduleNextTick();
}

function pauseGame() {
  running = false;
  clearScheduledTick();
  toggleButton.textContent = "Resume game";
  setMessage("Game paused. Press Resume game to continue.");
}

function endGame() {
  running = false;
  gameOver = true;
  clearScheduledTick();
  toggleButton.textContent = "Play again";
  setMessage(`Game over. Final score: ${score}. Press Play again or Restart.`);
  draw();
}

function spawnFood() {
  const availableTiles = [];

  for (let x = 0; x < gridSize; x += 1) {
    for (let y = 0; y < gridSize; y += 1) {
      const occupied = snake?.some((segment) => segment.x === x && segment.y === y);
      if (!occupied) {
        availableTiles.push({ x, y });
      }
    }
  }

  const randomIndex = Math.floor(Math.random() * availableTiles.length);
  return availableTiles[randomIndex];
}

function updateDirection(nextDirection) {
  const reversingX = nextDirection.x !== 0 && nextDirection.x === -direction.x;
  const reversingY = nextDirection.y !== 0 && nextDirection.y === -direction.y;

  if (reversingX || reversingY) {
    return;
  }

  pendingDirection = nextDirection;
}

function gameLoop() {
  direction = pendingDirection;

  const nextHead = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  const hitsWall =
    nextHead.x < 0 ||
    nextHead.x >= gridSize ||
    nextHead.y < 0 ||
    nextHead.y >= gridSize;

  const hitsSelf = snake.some((segment) => segment.x === nextHead.x && segment.y === nextHead.y);

  if (hitsWall || hitsSelf) {
    endGame();
    return;
  }

  snake.unshift(nextHead);

  const ateFood = nextHead.x === food.x && nextHead.y === food.y;

  if (ateFood) {
    score += 1;
    updateScore();
    food = spawnFood();
    setMessage(`Nice. Score ${score}. Speeding up a little.`);
  } else {
    snake.pop();
  }

  draw();

  if (running) {
    scheduleNextTick();
  }
}

function drawGrid() {
  context.strokeStyle = "#233042";
  context.lineWidth = 1;

  for (let line = 0; line <= gridSize; line += 1) {
    const position = line * tileSize;

    context.beginPath();
    context.moveTo(position, 0);
    context.lineTo(position, canvas.height);
    context.stroke();

    context.beginPath();
    context.moveTo(0, position);
    context.lineTo(canvas.width, position);
    context.stroke();
  }
}

function drawTile(x, y, color, inset = 2) {
  context.fillStyle = color;
  context.fillRect(
    x * tileSize + inset,
    y * tileSize + inset,
    tileSize - inset * 2,
    tileSize - inset * 2
  );
}

function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#0f172a";
  context.fillRect(0, 0, canvas.width, canvas.height);

  drawGrid();
  drawTile(food.x, food.y, "#fb7185", 4);

  snake.forEach((segment, index) => {
    const color = index === 0 ? "#0ea5e9" : "#38bdf8";
    drawTile(segment.x, segment.y, color);
  });
}

document.addEventListener("keydown", (event) => {
  const keyDirections = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 }
  };

  const nextDirection = keyDirections[event.key];
  if (!nextDirection) {
    return;
  }

  event.preventDefault();

  if (!running && !gameOver) {
    startGame();
  }

  updateDirection(nextDirection);
});

toggleButton.addEventListener("click", () => {
  if (gameOver) {
    startGame();
    return;
  }

  if (running) {
    pauseGame();
    return;
  }

  startGame();
});

restartButton.addEventListener("click", resetGame);

resetGame();
