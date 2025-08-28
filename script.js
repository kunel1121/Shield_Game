const gameArea = document.getElementById("gameArea");
const player = document.getElementById("player");
const shield = document.getElementById("shield");
const scoreText = document.getElementById("score");
const startBtn = document.getElementById("startBtn");
const showLeaderboardBtn = document.getElementById("showLeaderboardBtn");
const leaderboardPopup = document.getElementById("leaderboardPopup");
const closeLeaderboardBtn = document.getElementById("closeLeaderboardBtn");
const scoreboardDiv = document.getElementById("scoreboardList");

let score = 0;
let gameInterval;
let shieldDirection = "up";
let arrowSpeed = 2;
let spawnRate = 1500;
let speedIncreaseInterval;
let spawnRateInterval;

// 플레이어 중앙 위치
function centerPlayer() {
  const x = (gameArea.clientWidth - player.offsetWidth) / 2;
  const y = (gameArea.clientHeight - player.offsetHeight) / 2;
  player.style.left = x + "px";
  player.style.top = y + "px";
}

centerPlayer();

// 방패 이동
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp") setShield("up");
  if (e.key === "ArrowDown") setShield("down");
  if (e.key === "ArrowLeft") setShield("left");
  if (e.key === "ArrowRight") setShield("right");
});

function setShield(direction) {
  shield.style.display = "block";
  shieldDirection = direction;

  const offsetX = parseInt(player.style.left);
  const offsetY = parseInt(player.style.top);

  if (direction === "up") {
    shield.style.width = "60px";
    shield.style.height = "10px";
    shield.style.left = offsetX - 10 + "px";
    shield.style.top = offsetY - 15 + "px";
  }
  if (direction === "down") {
    shield.style.width = "60px";
    shield.style.height = "10px";
    shield.style.left = offsetX - 10 + "px";
    shield.style.top = offsetY + 35 + "px";
  }
  if (direction === "left") {
    shield.style.width = "10px";
    shield.style.height = "60px";
    shield.style.left = offsetX - 15 + "px";
    shield.style.top = offsetY - 10 + "px";
  }
  if (direction === "right") {
    shield.style.width = "10px";
    shield.style.height = "60px";
    shield.style.left = offsetX + 35 + "px";
    shield.style.top = offsetY - 10 + "px";
  }
}

// 화살 생성
function spawnArrow() {
  const arrow = document.createElement("div");
  arrow.classList.add("arrow");

  let side = Math.floor(Math.random() * 4); // 0:위,1:아래,2:왼쪽,3:오른쪽
  let x, y, dx, dy;

  if (side === 0) { x = 190; y = -20; dx = 0; dy = arrowSpeed; }
  else if (side === 1) { x = 190; y = 620; dx = 0; dy = -arrowSpeed; }
  else if (side === 2) { x = -20; y = 290; dx = arrowSpeed; dy = 0; }
  else { x = 420; y = 290; dx = -arrowSpeed; dy = 0; }

  arrow.style.left = x + "px";
  arrow.style.top = y + "px";
  gameArea.appendChild(arrow);

  const move = setInterval(() => {
    x += dx;
    y += dy;
    arrow.style.left = x + "px";
    arrow.style.top = y + "px";

    const arrowRect = arrow.getBoundingClientRect();
    const playerRect = player.getBoundingClientRect();
    const shieldRect = shield.getBoundingClientRect();

    if (isColliding(arrowRect, shieldRect)) {
      score++;
      scoreText.innerText = "점수: " + score;
      arrow.remove();
      clearInterval(move);
    } else if (isColliding(arrowRect, playerRect)) {
      alert("게임 오버! 최종 점수: " + score);
      saveScorePrompt();
      resetGame();
      arrow.remove();
      clearInterval(move);
    }
  }, 16);
}

function isColliding(rect1, rect2) {
  return !(
    rect1.top > rect2.bottom ||
    rect1.bottom < rect2.top ||
    rect1.left > rect2.right ||
    rect1.right < rect2.left
  );
}

function startGame() {
  score = 0;
  arrowSpeed = 2;
  spawnRate = 1500;
  scoreText.innerText = "점수: 0";
  centerPlayer();
  shield.style.display = "none";

  gameInterval = setInterval(spawnArrow, spawnRate);

  speedIncreaseInterval = setInterval(() => {
    arrowSpeed += 0.3;
    if (arrowSpeed > 10) arrowSpeed = 10;
  }, 5000);

  spawnRateInterval = setInterval(() => {
    spawnRate -= 200;
    if (spawnRate < 400) spawnRate = 400;
    clearInterval(gameInterval);
    gameInterval = setInterval(spawnArrow, spawnRate);
  }, 7000);
}

function resetGame() {
  clearInterval(gameInterval);
  clearInterval(speedIncreaseInterval);
  clearInterval(spawnRateInterval);
  const arrows = document.querySelectorAll(".arrow");
  arrows.forEach(a => a.remove());
  shield.style.display = "none";
  centerPlayer();
}

// ---------------- Firebase Firestore ----------------
import { getFirestore, collection, addDoc, onSnapshot, serverTimestamp } 
  from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";
import { getApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";

const app = getApp();
const db = getFirestore(app);

async function saveScore(name, score) {
  try {
    await addDoc(collection(db, "scores"), {
      name: name,
      score: score,
      timestamp: serverTimestamp(),
    });
  } catch (e) {
    console.error("Error adding document: ", e);
  }
}

function saveScorePrompt() {
  const name = prompt("게임 끝! 이름을 입력하세요:", "익명");
  if (name) saveScore(name, score);
}

// 실시간 점수판 업데이트
onSnapshot(collection(db, "scores"), (snapshot) => {
  scoreboardDiv.innerHTML = "";
  const scores = [];
  snapshot.forEach((doc) => { scores.push(doc.data()); });
  scores.sort((a,b)=>b.score - a.score);
  scores.forEach((data) => {
    const p = document.createElement("p");
    p.textContent = `${data.name} - ${data.score}점`;
    scoreboardDiv.appendChild(p);
  });
});

// 버튼 이벤트
startBtn.addEventListener("click", startGame);
showLeaderboardBtn.addEventListener("click", () => {
  leaderboardPopup.classList.remove("hidden");
});
closeLeaderboardBtn.addEventListener("click", () => {
  leaderboardPopup.classList.add("hidden");
});
