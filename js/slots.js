// ===== SLOT MACHINE =====
function initSlots(area) {
    const SYMBOLS = ['🍒','🍋','🍊','🍇','⭐','💎','7️⃣','🔔'];
    const PAYOUTS = {'7️⃣':50,'💎':25,'⭐':15,'🔔':10,'🍇':8,'🍊':5,'🍋':3,'🍒':2};
    let spinning = false;

    area.innerHTML = `
    <div class="slot-machine">
        <div class="slot-header">⭐ MEGA JACKPOT SLOTS ⭐</div>
        <div class="game-bet-area" style="justify-content:center;">
            <label style="color:#d0a0d0;">Bet:</label>
            <input type="number" id="slotBet" value="10" min="1" max="5000" style="background:#1a0a14;border-color:#4a1535;">
            ${chipButtonsHTML()}
        </div>
        <div style="position:relative;">
            <div class="reels-container" id="slotReels">
                <div class="reel" id="reel0"><div class="reel-strip"><div class="reel-symbol">🍒</div></div></div>
                <div class="reel" id="reel1"><div class="reel-strip"><div class="reel-symbol">⭐</div></div></div>
                <div class="reel" id="reel2"><div class="reel-strip"><div class="reel-symbol">🍋</div></div></div>
                <div class="reel" id="reel3"><div class="reel-strip"><div class="reel-symbol">💎</div></div></div>
                <div class="reel" id="reel4"><div class="reel-strip"><div class="reel-symbol">🍊</div></div></div>
            </div>
        </div>
        <div class="game-message" id="slotMessage">Press SPIN to play!</div>
        <div class="slot-controls">
            <button class="spin-btn" onclick="slotSpin()" id="slotSpinBtn">SPIN</button>
        </div>
        <div class="slot-paytable">
            <div style="text-align:center;font-weight:700;margin-bottom:8px;color:#f7b731;">PAYTABLE (3+ match)</div>
            ${Object.entries(PAYOUTS).map(([s,p])=>`<div class="paytable-row"><span>${s} ${s} ${s}</span><span style="color:#f7b731;">${p}x</span></div>`).join('')}
            <div class="paytable-row"><span>Any 2 match</span><span style="color:#a0a0c0;">0.5x</span></div>
        </div>
    </div>`;

    currentBetInput = document.getElementById('slotBet');

    window.slotSpin = function() {
        if (spinning) return;
        const bet = parseInt(document.getElementById('slotBet').value) || 10;
        if (bet > getBalance()) { setMsg('Not enough balance!', 'msg-lose'); return; }

        updateBalance(-bet);
        spinning = true;
        setMsg('Spinning...', '');
        if (window.AudioFX) window.AudioFX.playSpin();

        const results = [];
        for (let i = 0; i < 5; i++) {
            results.push(SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);
        }

        // Animate each reel
        for (let i = 0; i < 5; i++) {
            const reel = document.getElementById(`reel${i}`);
            const strip = reel.querySelector('.reel-strip');
            let html = '';
            for (let j = 0; j < 15; j++) {
                html += `<div class="reel-symbol">${SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]}</div>`;
            }
            html += `<div class="reel-symbol">${results[i]}</div>`;
            strip.innerHTML = html;
            strip.style.transition = 'none';
            strip.style.transform = 'translateY(0)';
            setTimeout(() => {
                strip.style.transition = `transform ${1.5 + i * 0.3}s cubic-bezier(0.25,0.1,0.25,1)`;
                strip.style.transform = `translateY(-${15 * 100}px)`;
            }, 50);
        }

        setTimeout(() => {
            spinning = false;
            // Count matches
            const counts = {};
            results.forEach(s => counts[s] = (counts[s] || 0) + 1);
            const maxCount = Math.max(...Object.values(counts));
            const maxSymbol = Object.entries(counts).find(([k, v]) => v === maxCount)[0];

            let winAmount = 0;
            if (maxCount >= 3) {
                const multiplier = PAYOUTS[maxSymbol] || 2;
                if (maxCount === 5) winAmount = bet * multiplier * 5;
                else if (maxCount === 4) winAmount = bet * multiplier * 2;
                else winAmount = bet * multiplier;
            } else if (maxCount === 2) {
                winAmount = Math.floor(bet * 0.5);
            }

            if (winAmount > 0) {
                updateBalance(winAmount);
                if (maxCount >= 4) {
                    setMsg(`🎉 JACKPOT! ${maxCount}x ${maxSymbol}! Win $${winAmount}!`, 'msg-win');
                    if (window.AudioFX) window.AudioFX.playWin();
                } else {
                    setMsg(`${maxCount}x ${maxSymbol}! Win $${winAmount}!`, 'msg-win');
                    if (window.AudioFX) window.AudioFX.playWin();
                }
            } else {
                setMsg('No match. Try again!', 'msg-lose');
                if (window.AudioFX) window.AudioFX.playLose();
            }
        }, 1500 + 4 * 300 + 500);
    };

    function setMsg(t, c) { const el = document.getElementById('slotMessage'); el.textContent = t; el.className = 'game-message ' + (c||''); }
}
