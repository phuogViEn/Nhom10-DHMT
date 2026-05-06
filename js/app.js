// ===== STARBET CASINO - MAIN APP =====
let balance = 10000;

function updateBalance(amount) {
    balance += amount;
    if (balance < 0) balance = 0;
    const formatted = '$' + balance.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
    document.getElementById('navBalance').textContent = formatted;
    document.getElementById('gameBalance').textContent = formatted;
}

function getBalance() { return balance; }

function showHome() {
    document.getElementById('landingPage').style.display = '';
    document.getElementById('gameContainer').style.display = 'none';
    document.body.style.overflow = '';
    window.scrollTo(0, 0);
}

function openGame(gameId) {
    document.getElementById('landingPage').style.display = 'none';
    document.getElementById('gameContainer').style.display = 'flex';
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);
    
    const titles = {
        blackjack: '🃏 Blackjack',
        roulette: '🎡 Roulette', 
        baccarat: '🎴 Baccarat',
        craps: '🎲 Craps',
        slots: '🎰 Slot Machine',
        poker: '♠️ Video Poker'
    };
    document.getElementById('gameTitle').textContent = titles[gameId] || gameId;
    
    const area = document.getElementById('gameArea');
    area.innerHTML = '';
    
    switch(gameId) {
        case 'blackjack': initBlackjack(area); break;
        case 'roulette': initRoulette(area); break;
        case 'baccarat': initBaccarat(area); break;
        case 'craps': initCraps(area); break;
        case 'slots': initSlots(area); break;
        case 'poker': initPoker(area); break;
    }
    updateBalance(0);
}

// Card deck utilities
const SUITS = ['♠','♥','♦','♣'];
const SUIT_NAMES = {'\u2660':'spades','♥':'hearts','♦':'diamonds','♣':'clubs'};
const VALUES = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

function createDeck(numDecks = 1) {
    let deck = [];
    for (let d = 0; d < numDecks; d++) {
        for (let s of SUITS) {
            for (let v of VALUES) {
                deck.push({value: v, suit: s});
            }
        }
    }
    return shuffleDeck(deck);
}

function shuffleDeck(deck) {
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
}

function cardColor(suit) {
    return (suit === '♥' || suit === '♦') ? 'red' : 'black';
}

function renderCard(card, hidden = false) {
    if (hidden) return '<div class="playing-card card-back"></div>';
    const color = cardColor(card.suit);
    return `<div class="playing-card ${color}">
        <span class="card-value">${card.value}${card.suit}</span>
        <span class="card-suit-main">${card.suit}</span>
    </div>`;
}

function cardScore(value) {
    if (value === 'A') return 11;
    if (['K','Q','J'].includes(value)) return 10;
    return parseInt(value);
}

// Chip buttons HTML
function chipButtonsHTML() {
    return `<div class="chip-buttons">
        <button class="chip-btn chip-5" onclick="setBet(5)">$5</button>
        <button class="chip-btn chip-25" onclick="setBet(25)">$25</button>
        <button class="chip-btn chip-100" onclick="setBet(100)">$100</button>
        <button class="chip-btn chip-500" onclick="setBet(500)">$500</button>
        <button class="chip-btn chip-1k" onclick="setBet(1000)">1K</button>
    </div>`;
}

let currentBetInput = null;
function setBet(amount) {
    if (currentBetInput) {
        currentBetInput.value = amount;
        if (window.AudioFX) window.AudioFX.playBet();
    }
}

// Initialize balance display
document.addEventListener('DOMContentLoaded', () => {
    updateBalance(0);
});

// ===== UI LOGIC (Sidebar & Modals) =====
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar.classList.contains('active')) {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
        setTimeout(() => overlay.style.display = 'none', 300);
    } else {
        overlay.style.display = 'block';
        setTimeout(() => {
            sidebar.classList.add('active');
            overlay.classList.add('active');
        }, 10);
    }
    window.AudioFX.playClick();
}

function openGameFromSidebar(gameId) {
    toggleSidebar();
    openGame(gameId);
}

let currentAuthMode = 'login';
function openAuthModal(mode) {
    const modal = document.getElementById('authModal');
    modal.style.display = 'flex';
    currentAuthMode = mode;
    document.getElementById('modalTitle').textContent = window.Lang.get(mode);
    document.getElementById('authSubmitBtn').textContent = window.Lang.get(mode === 'login' ? 'submit_login' : 'submit_signup');
    document.getElementById('authError').style.display = 'none';
    document.getElementById('authUsername').value = '';
    document.getElementById('authPassword').value = '';
    window.AudioFX.playClick();
}

function closeAuthModal() {
    document.getElementById('authModal').style.display = 'none';
    window.AudioFX.playClick();
}

window.submitAuth = function() {
    const u = document.getElementById('authUsername').value;
    const p = document.getElementById('authPassword').value;
    const err = document.getElementById('authError');
    let res;
    if (currentAuthMode === 'login') {
        res = window.Auth.login(u, p);
    } else {
        res = window.Auth.signup(u, p);
    }
    
    if (res.success) {
        closeAuthModal();
    } else {
        err.textContent = res.msg;
        err.style.display = 'block';
    }
}

// Override openGame to add sound
const _originalOpenGame = openGame;
window.openGame = function(gameId) {
    if (window.AudioFX) {
        window.AudioFX.playEnterGame();
        if (!window.AudioFX.bgmPlaying) window.AudioFX.toggleBGM();
    }
    _originalOpenGame(gameId);
    document.querySelectorAll('.game-bet-area label').forEach(l => l.setAttribute('data-i18n', 'bet'));
    window.Lang.apply();
}

// ===== THEME LOGIC =====
window.changeTheme = function(theme) {
    document.body.className = '';
    if (theme === 'light') document.body.classList.add('light-theme');
    else if (theme === 'hc') document.body.classList.add('hc-theme');
    localStorage.setItem('starbet_theme', theme);
    if (window.AudioFX) window.AudioFX.playClick();
}

document.addEventListener('DOMContentLoaded', () => {
    // Restore saved theme
    const savedTheme = localStorage.getItem('starbet_theme');
    if (savedTheme) {
        const sel = document.getElementById('themeSelect');
        if (sel) sel.value = savedTheme;
        changeTheme(savedTheme);
    }
    // Sync volume slider
    const volSlider = document.getElementById('volumeSlider');
    if (volSlider && window.AudioFX) {
        volSlider.value = window.AudioFX.masterVolume;
    }
});
