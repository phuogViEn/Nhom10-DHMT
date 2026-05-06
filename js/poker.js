// ===== VIDEO POKER (Jacks or Better) =====
function initPoker(area) {
    let deck, hand, bet, phase; // phase: 'bet', 'draw'
    const HAND_RANKS = [
        {name:'Royal Flush',payout:250},
        {name:'Straight Flush',payout:50},
        {name:'Four of a Kind',payout:25},
        {name:'Full House',payout:9},
        {name:'Flush',payout:6},
        {name:'Straight',payout:4},
        {name:'Three of a Kind',payout:3},
        {name:'Two Pair',payout:2},
        {name:'Jacks or Better',payout:1}
    ];

    area.innerHTML = `
    <div class="poker-table">
        <div class="poker-paytable" id="pokerPaytable">
            ${HAND_RANKS.map(h=>`<span class="hand-name">${h.name}</span><span class="hand-payout">${h.payout}x</span>`).join('')}
        </div>
        <div class="game-bet-area" style="justify-content:center;">
            <label>Bet:</label>
            <input type="number" id="pokerBet" value="10" min="5" max="5000">
            ${chipButtonsHTML()}
        </div>
        <div class="poker-hand" id="pokerHand"></div>
        <div class="game-message" id="pokerMessage">Press DEAL to start</div>
        <div class="action-buttons" id="pokerActions">
            <button class="action-btn btn-primary-game" onclick="pokerDeal()">DEAL</button>
        </div>
    </div>`;

    currentBetInput = document.getElementById('pokerBet');
    phase = 'bet';
    let held = [false,false,false,false,false];

    window.pokerDeal = function() {
        bet = parseInt(document.getElementById('pokerBet').value) || 10;
        if (bet > getBalance()) { setMsg('Not enough balance!','msg-lose'); return; }
        updateBalance(-bet);
        deck = createDeck(1);
        hand = [deck.pop(),deck.pop(),deck.pop(),deck.pop(),deck.pop()];
        held = [false,false,false,false,false];
        phase = 'draw';
        renderPokerHand();
        setMsg('Click cards to HOLD, then DRAW','');
        document.getElementById('pokerActions').innerHTML = `
            <button class="action-btn btn-primary-game" onclick="pokerDraw()">DRAW</button>
            <button class="action-btn btn-secondary" onclick="pokerHoldAll()">HOLD ALL</button>
        `;
    };

    window.pokerToggleHold = function(i) {
        if (phase !== 'draw') return;
        held[i] = !held[i];
        renderPokerHand();
    };

    window.pokerHoldAll = function() {
        held = [true,true,true,true,true];
        renderPokerHand();
    };

    window.pokerDraw = function() {
        for (let i = 0; i < 5; i++) {
            if (!held[i]) hand[i] = deck.pop();
        }
        phase = 'result';
        held = [false,false,false,false,false];
        renderPokerHand();

        const result = evaluatePokerHand(hand);
        if (result) {
            const win = bet * result.payout;
            updateBalance(win + bet);
            setMsg(`🎉 ${result.name}! Win $${win + bet}!`,'msg-win');
        } else {
            setMsg('No winning hand. Try again!','msg-lose');
        }
        document.getElementById('pokerActions').innerHTML = `<button class="action-btn btn-primary-game" onclick="pokerDeal()">NEW HAND</button>`;
    };

    function renderPokerHand() {
        const container = document.getElementById('pokerHand');
        container.innerHTML = hand.map((c,i) => `
            <div class="poker-card-wrapper ${held[i]?'held':''}" onclick="pokerToggleHold(${i})">
                <span class="held-label">HELD</span>
                ${renderCard(c)}
            </div>
        `).join('');
    }

    function evaluatePokerHand(h) {
        const vals = h.map(c => {
            if (c.value==='A') return 14;
            if (c.value==='K') return 13;
            if (c.value==='Q') return 12;
            if (c.value==='J') return 11;
            return parseInt(c.value);
        }).sort((a,b) => a-b);

        const suits = h.map(c => c.suit);
        const isFlush = suits.every(s => s === suits[0]);
        const isStraight = vals.every((v,i) => i===0 || v === vals[i-1]+1) ||
                           (vals.join(',') === '2,3,4,5,14'); // Ace-low
        const counts = {};
        vals.forEach(v => counts[v] = (counts[v]||0)+1);
        const cv = Object.values(counts).sort((a,b) => b-a);

        if (isFlush && isStraight && vals[0]===10) return HAND_RANKS[0]; // Royal Flush
        if (isFlush && isStraight) return HAND_RANKS[1]; // Straight Flush
        if (cv[0]===4) return HAND_RANKS[2]; // Four of a Kind
        if (cv[0]===3 && cv[1]===2) return HAND_RANKS[3]; // Full House
        if (isFlush) return HAND_RANKS[4]; // Flush
        if (isStraight) return HAND_RANKS[5]; // Straight
        if (cv[0]===3) return HAND_RANKS[6]; // Three of a Kind
        if (cv[0]===2 && cv[1]===2) return HAND_RANKS[7]; // Two Pair
        if (cv[0]===2) {
            const pairVal = parseInt(Object.entries(counts).find(([k,v]) => v===2)[0]);
            if (pairVal >= 11) return HAND_RANKS[8]; // Jacks or Better
        }
        return null;
    }

    function setMsg(t,c) { 
        const el=document.getElementById('pokerMessage'); 
        el.textContent=t; 
        el.className='game-message '+(c||''); 
        if (window.AudioFX) {
            if (c === 'msg-win') window.AudioFX.playWin();
            else if (c === 'msg-lose') window.AudioFX.playLose();
        }
    }
}
