// ===== BACCARAT =====
function initBaccarat(area) {
    let deck, playerHand, bankerHand, bet, betType;

    area.innerHTML = `
    <div class="game-table">
        <div class="game-info-bar">
            <span style="font-size:14px;color:#a0d0a0;">Baccarat</span>
            <span style="font-size:13px;color:#6b8a6b;">Punto Banco</span>
        </div>
        <div class="game-bet-area">
            <label>Bet:</label>
            <input type="number" id="bacBet" value="100" min="5" max="10000">
            ${chipButtonsHTML()}
        </div>
        <div style="display:flex;gap:12px;justify-content:center;margin-bottom:20px;" id="bacBetType">
            <button class="action-btn btn-success bac-bet-btn" data-type="player" onclick="bacSelectBet('player',this)" style="flex:1;max-width:200px;">
                PLAYER<br><small>Pays 1:1</small>
            </button>
            <button class="action-btn btn-secondary bac-bet-btn" data-type="tie" onclick="bacSelectBet('tie',this)" style="flex:1;max-width:200px;">
                TIE<br><small>Pays 8:1</small>
            </button>
            <button class="action-btn btn-danger bac-bet-btn" data-type="banker" onclick="bacSelectBet('banker',this)" style="flex:1;max-width:200px;">
                BANKER<br><small>Pays 0.95:1</small>
            </button>
        </div>
        <div style="display:flex;justify-content:space-around;gap:20px;">
            <div style="flex:1;text-align:center;">
                <div class="hand-label">PLAYER</div>
                <div class="card-display" id="bacPlayerCards"></div>
                <div class="hand-score" id="bacPlayerScore" style="color:#2ecc71;"></div>
            </div>
            <div style="flex:1;text-align:center;">
                <div class="hand-label">BANKER</div>
                <div class="card-display" id="bacBankerCards"></div>
                <div class="hand-score" id="bacBankerScore" style="color:#e74c3c;"></div>
            </div>
        </div>
        <div class="game-message" id="bacMessage">Select Player, Tie, or Banker then DEAL</div>
        <div class="action-buttons">
            <button class="action-btn btn-primary-game" onclick="bacDeal()" id="bacDealBtn">DEAL</button>
        </div>
    </div>`;

    currentBetInput = document.getElementById('bacBet');
    betType = null;

    window.bacSelectBet = function(type, el) {
        betType = type;
        document.querySelectorAll('.bac-bet-btn').forEach(b => b.style.outline = 'none');
        el.style.outline = '3px solid #f7b731';
    };

    window.bacDeal = function() {
        if (!betType) { setMsg('Select Player, Tie, or Banker first!', 'msg-lose'); return; }
        bet = parseInt(document.getElementById('bacBet').value) || 100;
        if (bet > getBalance()) { setMsg('Not enough balance!', 'msg-lose'); return; }

        updateBalance(-bet);
        deck = createDeck(8);
        playerHand = [deck.pop(), deck.pop()];
        bankerHand = [deck.pop(), deck.pop()];

        let ps = bacScore(playerHand), bs = bacScore(bankerHand);

        // Third card rules
        if (ps <= 5 && ps < 8 && bs < 8) {
            const third = deck.pop();
            playerHand.push(third);
            ps = bacScore(playerHand);
            const tv = bacCardVal(third);
            if (bs <= 2) bankerHand.push(deck.pop());
            else if (bs === 3 && tv !== 8) bankerHand.push(deck.pop());
            else if (bs === 4 && [2,3,4,5,6,7].includes(tv)) bankerHand.push(deck.pop());
            else if (bs === 5 && [4,5,6,7].includes(tv)) bankerHand.push(deck.pop());
            else if (bs === 6 && [6,7].includes(tv)) bankerHand.push(deck.pop());
        } else if (bs <= 5 && ps >= 6 && ps < 8 && bs < 8) {
            bankerHand.push(deck.pop());
        }

        ps = bacScore(playerHand); bs = bacScore(bankerHand);
        renderBac();

        let winner, msg;
        if (ps > bs) { winner = 'player'; msg = `Player wins! (${ps} vs ${bs})`; }
        else if (bs > ps) { winner = 'banker'; msg = `Banker wins! (${bs} vs ${ps})`; }
        else { winner = 'tie'; msg = `Tie! (${ps} vs ${bs})`; }

        if (betType === winner) {
            let payout;
            if (winner === 'player') payout = bet * 2;
            else if (winner === 'banker') payout = Math.floor(bet * 1.95);
            else payout = bet * 9;
            updateBalance(payout);
            setMsg(`🎉 ${msg} You win $${payout}!`, 'msg-win');
        } else {
            setMsg(`${msg} You GAY 🏳️‍🌈`, 'msg-lose');
        }
    };

    function bacCardVal(card) {
        if (['10','J','Q','K'].includes(card.value)) return 0;
        if (card.value === 'A') return 1;
        return parseInt(card.value);
    }

    function bacScore(hand) {
        return hand.reduce((s, c) => s + bacCardVal(c), 0) % 10;
    }

    function renderBac() {
        document.getElementById('bacPlayerCards').innerHTML = playerHand.map(c => renderCard(c)).join('');
        document.getElementById('bacBankerCards').innerHTML = bankerHand.map(c => renderCard(c)).join('');
        document.getElementById('bacPlayerScore').textContent = bacScore(playerHand);
        document.getElementById('bacBankerScore').textContent = bacScore(bankerHand);
    }

    function setMsg(t, c) { 
        const el = document.getElementById('bacMessage'); 
        el.textContent = t; 
        el.className = 'game-message ' + (c||''); 
        if (window.AudioFX) {
            if (c === 'msg-win') window.AudioFX.playWin();
            else if (c === 'msg-lose') window.AudioFX.playLose();
        }
    }
}
