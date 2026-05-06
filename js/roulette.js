// ===== ROULETTE 2D FLAT DESIGN =====
function initRoulette(area) {
    const RED_NUMS = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
    const nums = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
    const angleStep = Math.PI * 2 / 37;

    let selectedBets = {}, spinning = false;
    let animationId = null;
    let wheelRot = 0, ballRot = 0, ballRad = 0;
    let showCenterNum = null;

    area.innerHTML = `
    <div class="game-table" style="max-width:1000px;">
        <div class="game-info-bar">
            <span style="font-size:14px;color:#a0d0a0;">European Roulette</span>
            <span style="font-size:13px;color:#6b8a6b;">Single Zero</span>
        </div>
        <div class="game-bet-area">
            <label>Bet per selection:</label>
            <input type="number" id="rlBet" value="25" min="5" max="5000">
            ${chipButtonsHTML()}
        </div>
        <div class="roulette-3d-container" style="background: radial-gradient(circle, #4b6a88 0%, #223446 100%); overflow: hidden;">
            <canvas id="rlCanvas" style="width:100%;height:100%;display:block;"></canvas>
        </div>
        <div style="text-align:center;margin-bottom:8px; display:none;">
            <span class="result-number" id="rlResultNum" style="font-size:36px;">?</span>
        </div>
        <div class="game-message" id="rlMessage">Click numbers to place bets, then SPIN!</div>
        <div class="roulette-board" id="rlBoard"></div>
        <div class="action-buttons" style="margin-top:16px;">
            <button class="action-btn btn-primary-game" onclick="rlSpin()" id="rlSpinBtn">🎡 SPIN</button>
            <button class="action-btn btn-secondary" onclick="rlClear()">CLEAR BETS</button>
        </div>
    </div>`;

    currentBetInput = document.getElementById('rlBet');
    buildBoard();
    
    const canvas = document.getElementById('rlCanvas');
    const ctx = canvas.getContext('2d');
    
    function resize() {
        const container = canvas.parentElement;
        canvas.width = container.clientWidth * 2;
        canvas.height = container.clientHeight * 2;
        draw();
    }
    window.addEventListener('resize', resize);

    function draw() {
        const w = canvas.width, h = canvas.height;
        const cx = w / 2, cy = h / 2;
        const R = Math.min(w, h) / 2 * 0.85;
        
        ctx.clearRect(0, 0, w, h);
        
        ctx.fillStyle = 'rgba(40, 60, 80, 0.4)';
        ctx.beginPath(); ctx.arc(cx, cy, R * 1.05, 0, Math.PI*2); ctx.fill();

        const ringOuter = R;
        const ringInner = R * 0.65;
        const pocketRadius = (ringOuter + ringInner) / 2;
        
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(wheelRot);
        
        for(let i=0; i<37; i++) {
            const num = nums[i];
            const start = i * angleStep - angleStep/2 - Math.PI/2;
            const end = start + angleStep;
            
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, ringOuter, start, end);
            
            if (num === 0) ctx.fillStyle = '#00b25e';
            else if (RED_NUMS.includes(num)) ctx.fillStyle = '#e62054';
            else ctx.fillStyle = '#232236';
            
            ctx.fill();
            
            ctx.save();
            ctx.rotate(i * angleStep - Math.PI/2);
            ctx.translate(ringOuter - (ringOuter - ringInner)/2, 0);
            ctx.rotate(Math.PI/2);
            ctx.fillStyle = '#fff';
            ctx.font = `bold ${R*0.12}px "Segoe UI", Arial`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(num, 0, 0);
            ctx.restore();
        }
        
        ctx.beginPath(); ctx.arc(0, 0, ringInner, 0, Math.PI*2);
        ctx.fillStyle = '#232236'; ctx.fill();
        
        ctx.beginPath(); ctx.arc(0, 0, ringInner, 0, Math.PI*2);
        ctx.strokeStyle = '#fbc531'; ctx.lineWidth = R * 0.015; ctx.stroke();
        
        ctx.restore();
        
        if (showCenterNum !== null) {
            ctx.fillStyle = '#fff';
            ctx.font = `bold ${R*0.5}px "Segoe UI", Arial`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(showCenterNum, cx, cy);
        } else {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(wheelRot * 1.2);
            ctx.strokeStyle = '#fbc531'; ctx.lineWidth = R*0.02;
            ctx.lineCap = 'round';
            for(let i=0; i<4; i++) {
                ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(R*0.25, 0); ctx.stroke();
                ctx.beginPath(); ctx.arc(R*0.25, 0, R*0.03, 0, Math.PI*2); ctx.fillStyle='#fbc531'; ctx.fill();
                ctx.rotate(Math.PI/2);
            }
            ctx.beginPath(); ctx.arc(0, 0, R*0.05, 0, Math.PI*2); ctx.fillStyle='#232236'; ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        if (ballRad > 0) {
            const bx = cx + Math.cos(ballRot) * ballRad;
            const by = cy + Math.sin(ballRot) * ballRad;
            ctx.beginPath(); ctx.arc(bx, by, R*0.045, 0, Math.PI*2);
            ctx.fillStyle = '#fff';
            ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 10; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 3;
            ctx.fill();
            ctx.shadowColor = 'transparent';
        }
    }

    setTimeout(resize, 100);

    function buildBoard() {
        const board = document.getElementById('rlBoard');
        let html = '<div class="roulette-cell cell-green" data-bet="0" onclick="rlSelect(this,\'0\')">0</div>';
        for (let i = 1; i <= 36; i++) {
            const cls = RED_NUMS.includes(i) ? 'cell-red' : 'cell-black';
            html += `<div class="roulette-cell ${cls}" data-bet="${i}" onclick="rlSelect(this,'${i}')">${i}</div>`;
        }
        html += `
            <div class="roulette-cell cell-bet" onclick="rlSelect(this,'1st12')">1st 12</div>
            <div class="roulette-cell cell-bet" onclick="rlSelect(this,'2nd12')">2nd 12</div>
            <div class="roulette-cell cell-bet" onclick="rlSelect(this,'3rd12')">3rd 12</div>
            <div class="roulette-cell cell-bet cell-bet-red" onclick="rlSelect(this,'red')">RED</div>
            <div class="roulette-cell cell-bet" onclick="rlSelect(this,'black')">BLACK</div>
            <div class="roulette-cell cell-bet" onclick="rlSelect(this,'odd')">ODD</div>
            <div class="roulette-cell cell-bet" onclick="rlSelect(this,'even')">EVEN</div>
            <div class="roulette-cell cell-bet" onclick="rlSelect(this,'1-18')">1-18</div>
            <div class="roulette-cell cell-bet" onclick="rlSelect(this,'19-36')">19-36</div>`;
        board.innerHTML = html;
    }

    window.rlSelect = function(el, betType) {
        if (spinning) return;
        if (selectedBets[betType]) { delete selectedBets[betType]; el.classList.remove('selected'); }
        else { selectedBets[betType] = true; el.classList.add('selected'); }
    };

    window.rlClear = function() {
        if (spinning) return;
        selectedBets = {};
        document.querySelectorAll('.roulette-cell.selected').forEach(c => c.classList.remove('selected'));
        document.getElementById('rlMessage').textContent = 'Click numbers to place bets, then SPIN!';
        document.getElementById('rlMessage').className = 'game-message';
        showCenterNum = null;
        ballRad = 0;
        draw();
    };

    window.rlSpin = function() {
        if (spinning) return;
        const betKeys = Object.keys(selectedBets);
        if (betKeys.length === 0) { setMsg('Place at least one bet!', 'msg-lose'); return; }
        const betAmt = parseInt(document.getElementById('rlBet').value) || 25;
        const totalBet = betAmt * betKeys.length;
        if (totalBet > getBalance()) { setMsg('Not enough balance!', 'msg-lose'); return; }

        updateBalance(-totalBet);
        spinning = true;
        showCenterNum = null;
        
        const result = Math.floor(Math.random() * 37);
        setMsg('Spinning...', '');
        if (window.AudioFX) window.AudioFX.playRouletteSpin();

        const targetIndex = nums.indexOf(result);
        const startWheelRot = wheelRot;
        const targetWheelRot = startWheelRot + Math.PI * 2 * 6;
        const targetPocketGlobal = targetWheelRot + (targetIndex * angleStep) - Math.PI/2;
        const startBallRot = startWheelRot - Math.PI;
        const targetBallRot = targetPocketGlobal - Math.PI * 2 * 10;
        
        const R = Math.min(canvas.width, canvas.height) / 2 * 0.85;
        const pocketRadius = (R + R*0.65)/2;

        const spinDuration = 5000;
        const startTime = Date.now();

        function spinAnimate() {
            const elapsed = Date.now() - startTime;
            let progress = elapsed / spinDuration;
            if (progress > 1) progress = 1;
            
            const eased = 1 - Math.pow(1 - progress, 3);
            
            wheelRot = startWheelRot + (targetWheelRot - startWheelRot) * eased;
            ballRot = startBallRot + (targetBallRot - startBallRot) * eased;
            
            if (progress < 0.1) {
                ballRad = R * 1.5 - (R * 1.5 - R) * (progress / 0.1);
            } else if (progress < 0.8) {
                const dropP = (progress - 0.1) / 0.7;
                ballRad = R - (R - pocketRadius) * dropP;
                ballRad += Math.sin(dropP * Math.PI * 10) * (R*0.02) * (1 - dropP);
            } else {
                ballRad = pocketRadius;
            }

            draw();

            if (progress < 1) {
                animationId = requestAnimationFrame(spinAnimate);
            } else {
                showCenterNum = result;
                draw();
                showResult(result, betKeys, betAmt, totalBet);
            }
        }
        spinAnimate();
    };

    function showResult(result, betKeys, betAmt, totalBet) {
        spinning = false;
        const isRed = RED_NUMS.includes(result);

        let totalWin = 0;
        for (let key of betKeys) {
            if (key === String(result)) totalWin += betAmt * 36;
            else if (key === 'red' && isRed && result !== 0) totalWin += betAmt * 2;
            else if (key === 'black' && !isRed && result !== 0) totalWin += betAmt * 2;
            else if (key === 'odd' && result % 2 === 1 && result !== 0) totalWin += betAmt * 2;
            else if (key === 'even' && result % 2 === 0 && result !== 0) totalWin += betAmt * 2;
            else if (key === '1-18' && result >= 1 && result <= 18) totalWin += betAmt * 2;
            else if (key === '19-36' && result >= 19 && result <= 36) totalWin += betAmt * 2;
            else if (key === '1st12' && result >= 1 && result <= 12) totalWin += betAmt * 3;
            else if (key === '2nd12' && result >= 13 && result <= 24) totalWin += betAmt * 3;
            else if (key === '3rd12' && result >= 25 && result <= 36) totalWin += betAmt * 3;
        }

        if (totalWin > 0) {
            updateBalance(totalWin);
            setMsg(`🎉 Number ${result}! You win $${totalWin}!`, 'msg-win');
        } else {
            setMsg(`Number ${result}. You GAY 🏳️‍🌈 -$${totalBet}`, 'msg-lose');
        }
    }

    function setMsg(t, c) { 
        const el = document.getElementById('rlMessage'); 
        el.textContent = t; 
        el.className = 'game-message ' + (c||''); 
        if (window.AudioFX) {
            if (c === 'msg-win') window.AudioFX.playWin();
            else if (c === 'msg-lose') window.AudioFX.playLose();
        }
    }

    const origShowHome = window.showHome;
    window.showHome = function() {
        if (animationId) cancelAnimationFrame(animationId);
        window.removeEventListener('resize', resize);
        origShowHome();
    };
}
