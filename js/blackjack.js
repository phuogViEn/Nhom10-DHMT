// ===== BLACKJACK =====
function initBlackjack(area) {
    let deck, playerHand, dealerHand, bet, gameOver;

    area.innerHTML = `
    <div class="game-table">
        <div class="game-info-bar">
            <span style="font-size:14px;color:#a0d0a0;">Classic Blackjack</span>
            <span style="font-size:13px;color:#6b8a6b;">Dealer stands on 17</span>
        </div>
        <div class="game-bet-area">
            <label>Bet:</label>
            <input type="number" id="bjBet" value="100" min="5" max="10000">
            ${chipButtonsHTML()}
        </div>
        <div id="bjDealerArea">
            <div class="hand-label">DEALER</div>
            <div class="card-display" id="bjDealerCards"></div>
            <div class="hand-score" id="bjDealerScore"></div>
        </div>
        <div class="game-message" id="bjMessage"></div>
        <div id="bjPlayerArea">
            <div class="hand-label">YOUR HAND</div>
            <div class="card-display" id="bjPlayerCards"></div>
            <div class="hand-score" id="bjPlayerScore"></div>
        </div>
        <div class="action-buttons" id="bjActions">
            <button class="action-btn btn-primary-game" onclick="bjDeal()">DEAL</button>
        </div>
    </div>`;
    
    currentBetInput = document.getElementById('bjBet');
    
    window.bjDeal = function() {
        bet = parseInt(document.getElementById('bjBet').value) || 100;
        if (bet > getBalance()) { setMsg('Not enough balance!', 'msg-lose'); return; }
        if (bet < 5) { setMsg('Minimum bet is $5', 'msg-lose'); return; }
        
        updateBalance(-bet);
        deck = createDeck(6);
        playerHand = [deck.pop(), deck.pop()];
        dealerHand = [deck.pop(), deck.pop()];
        gameOver = false;
        if (window.AudioFX) { window.AudioFX.playDeal(); setTimeout(()=>window.AudioFX.playDeal(),150); setTimeout(()=>window.AudioFX.playDeal(),300); setTimeout(()=>window.AudioFX.playDeal(),450); }
        
        renderHands(true);
        
        if (bjScore(playerHand) === 21) {
            gameOver = true;
            renderHands(false);
            const payout = Math.floor(bet * 2.5);
            updateBalance(payout);
            setMsg(`BLACKJACK! You win $${payout}!`, 'msg-win');
            showDealBtn();
            return;
        }
        
        document.getElementById('bjActions').innerHTML = `
            <button class="action-btn btn-success" onclick="bjHit()">HIT</button>
            <button class="action-btn btn-primary-game" onclick="bjStand()">STAND</button>
            <button class="action-btn btn-secondary" onclick="bjDouble()">DOUBLE</button>
        `;
    };
    
    window.bjHit = function() {
        playerHand.push(deck.pop());
        if (window.AudioFX) window.AudioFX.playDeal();
        renderHands(true);
        if (bjScore(playerHand) > 21) {
            gameOver = true;
            renderHands(false);
            setMsg('BUST! You GAY 🏳️‍🌈', 'msg-lose');
            showDealBtn();
        }
    };
    
    window.bjStand = function() {
        gameOver = true;
        while (bjScore(dealerHand) < 17) dealerHand.push(deck.pop());
        renderHands(false);
        
        const ps = bjScore(playerHand), ds = bjScore(dealerHand);
        if (ds > 21) { updateBalance(bet * 2); setMsg(`Dealer busts! You win $${bet * 2}!`, 'msg-win'); }
        else if (ps > ds) { updateBalance(bet * 2); setMsg(`You win $${bet * 2}!`, 'msg-win'); }
        else if (ps < ds) { setMsg('Dealer wins.', 'msg-lose'); }
        else { updateBalance(bet); setMsg('Push! Bet returned.', 'msg-push'); }
        showDealBtn();
    };
    
    window.bjDouble = function() {
        if (bet > getBalance()) { setMsg('Not enough to double!', 'msg-lose'); return; }
        updateBalance(-bet);
        bet *= 2;
        playerHand.push(deck.pop());
        renderHands(true);
        if (bjScore(playerHand) > 21) {
            gameOver = true;
            renderHands(false);
            setMsg('BUST! You GAY 🏳️‍🌈', 'msg-lose');
            showDealBtn();
        } else {
            bjStand();
        }
    };
    
    function bjScore(hand) {
        let score = 0, aces = 0;
        for (let c of hand) {
            score += cardScore(c.value);
            if (c.value === 'A') aces++;
        }
        while (score > 21 && aces > 0) { score -= 10; aces--; }
        return score;
    }
    
    function renderHands(hideDealer) {
        const dc = document.getElementById('bjDealerCards');
        const pc = document.getElementById('bjPlayerCards');
        dc.innerHTML = dealerHand.map((c, i) => (hideDealer && i === 1) ? renderCard(c, true) : renderCard(c)).join('');
        pc.innerHTML = playerHand.map(c => renderCard(c)).join('');
        document.getElementById('bjPlayerScore').textContent = bjScore(playerHand);
        document.getElementById('bjDealerScore').textContent = hideDealer ? '?' : bjScore(dealerHand);
    }
    
    function setMsg(text, cls) { 
        const el = document.getElementById('bjMessage'); 
        el.textContent = text; 
        el.className = 'game-message ' + (cls||''); 
        if (window.AudioFX) {
            if (cls === 'msg-win') window.AudioFX.playWin();
            else if (cls === 'msg-lose') window.AudioFX.playLose();
        }
    }
    function showDealBtn() { document.getElementById('bjActions').innerHTML = '<button class="action-btn btn-primary-game" onclick="bjDeal()">NEW HAND</button>'; }
}
