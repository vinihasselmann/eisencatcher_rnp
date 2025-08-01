const game = document.getElementById('game');
const player = document.getElementById('player');
const score = document.getElementById('score');
const livesContainer = document.getElementById('lives');
const startScreen = document.getElementById('start-screen');
const startBtn = document.getElementById('start-btn');
const gameOverScreen = document.getElementById('game-over');
const finalScore = document.getElementById('final-score');
const retryBtn = document.getElementById('retry');
const collectSound = document.getElementById('collect-sound');
const loseLifeSound = document.getElementById('lose-life-sound');
const backgroundLayer = document.getElementById('background-layer');

let points = 0;
let lives = 5;
let isGameRunning = false;
let dropInterval;
let isSlowMotion = false;

function updateScore() {
  score.textContent = `PONTUAÇÃO: ${points}`;
}

function updateLives() {
  livesContainer.innerHTML = '';
  for (let i = 0; i < lives; i++) {
    const heart = document.createElement('div');
    heart.classList.add('heart');
    livesContainer.appendChild(heart);
  }
}

function createBeer() {
  const beer = document.createElement('div');
  beer.classList.add('beer');

  const isSpecial = Math.random() < 0.07;
  const isSuperSpecial = Math.random() < 0.015 && points >= 50;

  if (isSpecial) beer.classList.add('special');
  if (isSuperSpecial) beer.classList.add('super');

  const minMargin = 12;
  const maxLeft = game.offsetWidth - 28 - minMargin * 2;
  const randomLeft = minMargin + Math.random() * maxLeft;
  beer.style.left = randomLeft + 'px';
  beer.style.top = '0px';
  game.appendChild(beer);

  function fall() {
    if (!isGameRunning) return;

    const top = parseFloat(beer.style.top);
    const beerBottom = top + 38;

    const playerRect = player.getBoundingClientRect();
    const beerRect = beer.getBoundingClientRect();

    const adjustedPlayerRect = {
      top: playerRect.top,
      bottom: playerRect.bottom,
      left: playerRect.left + 6,
      right: playerRect.right - 6,
    };

    const verticalCollision = beerRect.bottom >= (playerRect.top + playerRect.height / 2);
    const horizontalCollision =
      beerRect.left < adjustedPlayerRect.right &&
      beerRect.right > adjustedPlayerRect.left;

    if (verticalCollision) {
      if (horizontalCollision) {
        if (beer.classList.contains('special')) {
          activateSlowMotion();
        } else if (beer.classList.contains('super')) {
          clearAllBeers();
        }

        points++;
        updateScore();
        collectSound.currentTime = 0;
        collectSound.play();
        player.classList.add('catch');
        setTimeout(() => player.classList.remove('catch'), 200);
      } else {
        lives--;
        updateLives();
        loseLifeSound.currentTime = 0;
        loseLifeSound.play();

        if (lives <= 0) {
          gameOver();
          return;
        }
      }
      beer.remove();
    } else {
      const speed = isSlowMotion ? 1 : 2 + points * 0.05;
      beer.style.top = top + speed + 'px';
      requestAnimationFrame(fall);
    }
  }

  fall();
}

function clearAllBeers() {
  const beers = document.querySelectorAll('.beer');
  beers.forEach((b) => b.remove());
}

function activateSlowMotion() {
  if (isSlowMotion) return;
  isSlowMotion = true;
  backgroundLayer.style.backgroundImage = "url('assets/backgrounds/bg-congelado.png')";

  setTimeout(() => {
    isSlowMotion = false;
    backgroundLayer.style.backgroundImage = "url('assets/backgrounds/bg-palco.png')";
  }, 4000);
}

function gameLoop() {
  if (!isGameRunning) return;

  createBeer();
  let delay = isSlowMotion ? 1200 : Math.max(500, 1500 - points * 10);
  dropInterval = setTimeout(gameLoop, delay);
}

function startGame() {
  isGameRunning = true;
  points = 0;
  lives = 5;
  updateScore();
  updateLives();
  startScreen.style.display = 'none';
  gameOverScreen.style.display = 'none';
  backgroundLayer.style.backgroundImage = "url('assets/backgrounds/bg-palco.png')";

  document.querySelectorAll('.beer').forEach((b) => b.remove());

  gameLoop();
}

function gameOver() {
  isGameRunning = false;
  finalScore.textContent = `PONTUAÇÃO FINAL: ${points}`;
  gameOverScreen.style.display = 'flex';
  clearTimeout(dropInterval);
}

function handleMove(e) {
  let clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const gameRect = game.getBoundingClientRect();
  let x = clientX - gameRect.left - player.offsetWidth / 2;

  x = Math.max(0, Math.min(x, game.offsetWidth - player.offsetWidth));
  player.style.left = `${x}px`;
}

startBtn.addEventListener('click', startGame);
retryBtn.addEventListener('click', startGame);
game.addEventListener('mousemove', handleMove);
game.addEventListener('touchmove', handleMove);
