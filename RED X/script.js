// === ДАННЫЕ ПОЛЬЗОВАТЕЛЯ ===
let currentUser = null;
let users = JSON.parse(localStorage.getItem("users")) || {};

// === СЦЕНЫ ===
function showScene(name) {
  document.querySelectorAll(".scene").forEach(s => s.classList.add("hidden"));
  document.getElementById("scene-" + name).classList.remove("hidden");
}

// === РЕГИСТРАЦИЯ / ВХОД ===
function register() {
  let username = document.getElementById("reg-username").value.trim();
  let password = document.getElementById("reg-password").value.trim();

  if (!username || !password) {
    alert("Введите логин и пароль!");
    return;
  }

  if (!users[username]) {
    users[username] = { password: password, balance: 1000 }; // стартовый баланс
  } else if (users[username].password !== password) {
    alert("Неверный пароль!");
    return;
  }

  currentUser = username;
  localStorage.setItem("users", JSON.stringify(users));
  updateBalance();
  showScene("lobby");
}

// === БАЛАНС ===
function updateBalance() {
  document.getElementById("balance").innerText = users[currentUser].balance;
}

// === МОДАЛКА КОШЕЛЬКА ===
function openWallet() {
  let modal = document.getElementById("modal");
  modal.classList.remove("hidden");
  document.getElementById("modal-title").innerText = "Пополнить / вывести";
  let confirmBtn = document.getElementById("modal-confirm");
  confirmBtn.onclick = () => {
    let amount = parseInt(document.getElementById("modal-amount").value);
    if (isNaN(amount)) return;
    users[currentUser].balance += amount;
    localStorage.setItem("users", JSON.stringify(users));
    updateBalance();
    closeModal();
  };
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

// === 🎰 СЛОТЫ ===
let slotSymbols = ["🍒","🍋","⭐","🔔","🍉","7️⃣"];
let spinning = false;

function spinSlots() {
  if (spinning) return;
  spinning = true;

  let reels = [document.getElementById("reel1"), document.getElementById("reel2"), document.getElementById("reel3")];
  reels.forEach(r => r.classList.add("spinning"));

  let results = [];
  reels.forEach((reel, i) => {
    let delay = 1000 + i * 700; // разное замедление
    setTimeout(() => {
      reel.classList.remove("spinning");
      let symbol = slotSymbols[Math.floor(Math.random() * slotSymbols.length)];
      reel.innerText = symbol;
      results.push(symbol);

      if (results.length === 3) {
        checkSlots(results);
        spinning = false;
      }
    }, delay);
  });
}

function checkSlots(results) {
  if (results[0] === results[1] && results[1] === results[2]) {
    alert("🎉 Джекпот! +500");
    users[currentUser].balance += 500;
  } else if (results[0] === results[1] || results[1] === results[2] || results[0] === results[2]) {
    alert("🔥 Совпадение! +100");
    users[currentUser].balance += 100;
  } else {
    alert("🙃 Не повезло");
    users[currentUser].balance -= 50;
  }
  localStorage.setItem("users", JSON.stringify(users));
  updateBalance();
}

// === 🎡 РУЛЕТКА ===
let rouletteSpinning = false;

function spinRoulette() {
  if (rouletteSpinning) return;
  rouletteSpinning = true;

  let canvas = document.getElementById("rouletteCanvas");
  let ctx = canvas.getContext("2d");
  let sectors = 12;
  let colors = ["red", "black"];
  let angle = 0;
  let spinSpeed = Math.random() * 0.3 + 0.25;
  let decel = 0.995;

  function drawWheel() {
    ctx.clearRect(0,0,300,300);
    for (let i=0; i<sectors; i++) {
      ctx.beginPath();
      ctx.moveTo(150,150);
      ctx.arc(150,150,140,(i*(2*Math.PI/sectors))+angle,((i+1)*(2*Math.PI/sectors))+angle);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? "#e63946" : "#1d3557";
      ctx.fill();
    }
    ctx.fillStyle = "yellow";
    ctx.beginPath();
    ctx.moveTo(150,0);
    ctx.lineTo(140,20);
    ctx.lineTo(160,20);
    ctx.closePath();
    ctx.fill();
  }

  function animate() {
    if (spinSpeed > 0.002) {
      angle += spinSpeed;
      spinSpeed *= decel;
      drawWheel();
      requestAnimationFrame(animate);
    } else {
      let sector = Math.floor((sectors - (angle % (2*Math.PI)) / (2*Math.PI) * sectors) % sectors);
      let resultColor = sector % 2 === 0 ? "Красное" : "Чёрное";
      document.getElementById("rouletteResult").innerText = "Выпало: " + resultColor;
      rouletteSpinning = false;
    }
  }

  animate();
}

// === 💣 САПЁР ===
let mines = [];
function startMines() {
  let grid = document.getElementById("mines-grid");
  grid.innerHTML = "";
  mines = [];
  for (let i=0;i<25;i++) {
    let cell = document.createElement("div");
    cell.dataset.index = i;
    cell.onclick = () => clickMine(i, cell);
    grid.appendChild(cell);
    mines.push(Math.random() < 0.2 ? "💣" : "💎"); // 20% бомбы
  }
}

function clickMine(i, cell) {
  if (cell.innerText) return;
  cell.innerText = mines[i];
  if (mines[i] === "💣") {
    alert("💥 Бомба! -200");
    users[currentUser].balance -= 200;
    updateBalance();
    localStorage.setItem("users", JSON.stringify(users));
    startMines();
  } else {
    users[currentUser].balance += 50;
    updateBalance();
    localStorage.setItem("users", JSON.stringify(users));
  }
}

// === СТАРТ ===
window.onload = () => {
  if (currentUser) {
    updateBalance();
    showScene("lobby");
  } else {
    showScene("register");
  }
  startMines();
};
