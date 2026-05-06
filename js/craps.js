// ===== CRAPS with 3D Dice (Three.js BoxGeometry) =====
function initCraps(area) {
    let bet, point, phase, lineType = 'pass';
    let die1, die2, scene, camera, renderer;
    let rolling = false, idleId = null, rollId = null, idleT = 0;

    // Rotation (XYZ Euler) to show each face value on +Y (top)
    // BoxGeometry face order: [+X=2, -X=5, +Y=1, -Y=6, +Z=3, -Z=4]
    const FR = {
        1: [0,           0,           0],
        2: [0,           0,  Math.PI/2],
        3: [-Math.PI/2,  0,           0],
        4: [Math.PI/2,   0,           0],
        5: [0,           0, -Math.PI/2],
        6: [Math.PI,     0,           0]
    };

    // ── HTML ──────────────────────────────────────────────────
    area.innerHTML = `<div class="game-table">
      <div class="game-info-bar">
        <span style="font-size:14px;color:#a0d0a0;">Craps</span>
        <span style="font-size:13px;color:#6b8a6b;" id="crapsPhase">Come Out Roll</span>
      </div>
      <div class="game-bet-area">
        <label>Bet:</label>
        <input type="number" id="crapsBet" value="100" min="5" max="10000">
        ${chipButtonsHTML()}
      </div>
      <div style="display:flex;gap:12px;justify-content:center;margin-bottom:16px;">
        <button class="action-btn btn-success craps-type" data-type="pass"
          onclick="crapsSelectLine('pass',this)"
          style="flex:1;max-width:220px;outline:3px solid #f7b731;">
          PASS LINE<br><small>Win on 7/11 come out</small>
        </button>
        <button class="action-btn btn-danger craps-type" data-type="dontpass"
          onclick="crapsSelectLine('dontpass',this)" style="flex:1;max-width:220px;">
          DON'T PASS<br><small>Win on 2/3 come out</small>
        </button>
      </div>
      <div id="crapsDiceWrap" style="position:relative;width:100%;height:260px;border-radius:18px;
        overflow:hidden;border:1px solid rgba(255,215,140,0.25);
        box-shadow:inset 0 1px 0 rgba(255,255,255,0.08),0 8px 32px rgba(0,0,0,0.4);">
        <canvas id="crapsCanvas" style="display:block;"></canvas>
        <div id="crapsResultRow" style="position:absolute;bottom:14px;left:50%;
          transform:translateX(-50%);display:flex;gap:16px;align-items:center;pointer-events:none;">
          <div id="dieBadge1" style="background:rgba(0,0,0,0.75);border:1px solid rgba(255,255,255,0.2);
            border-radius:12px;width:50px;height:50px;display:flex;align-items:center;justify-content:center;
            font-size:24px;font-weight:900;color:#fff;opacity:0;transition:all 0.4s;transform:translateY(8px);">–</div>
          <div id="dieBadgeSum" style="color:#f7b731;font-size:18px;font-weight:900;opacity:0;
            transition:opacity 0.4s;">= 0</div>
          <div id="dieBadge2" style="background:rgba(0,0,0,0.75);border:1px solid rgba(255,255,255,0.2);
            border-radius:12px;width:50px;height:50px;display:flex;align-items:center;justify-content:center;
            font-size:24px;font-weight:900;color:#fff;opacity:0;transition:all 0.4s;transform:translateY(8px);">–</div>
        </div>
      </div>
      <div style="text-align:center;margin:10px 0;">
        <span style="font-size:14px;color:#a0d0a0;" id="crapsPoint">Point: –</span>
      </div>
      <div class="game-message" id="crapsMessage">Place your bet and roll!</div>
      <div class="action-buttons">
        <button class="action-btn btn-primary-game" onclick="crapsRoll()" id="crapsRollBtn">🎲 ROLL DICE</button>
      </div>
    </div>`;

    currentBetInput = document.getElementById('crapsBet');
    phase = 'comeout'; point = 0;

    // Init Three.js after layout
    requestAnimationFrame(initThree);

    // ── Canvas texture for one face ───────────────────────────
    function makeFaceTex(num) {
        const cv = document.createElement('canvas');
        cv.width = cv.height = 256;
        const c = cv.getContext('2d');
        // Background
        c.fillStyle = '#f4efe4';
        c.beginPath(); c.roundRect ? c.roundRect(8,8,240,240,26) : c.rect(0,0,256,256); c.fill();
        c.strokeStyle = 'rgba(150,120,80,0.3)'; c.lineWidth = 4; c.stroke();
        // Dots
        const dc = num === 1 ? '#c0392b' : '#1c1a2e';
        const r = 22, p = 70, m = 128;
        const dots = {
            1:[[m,m]],
            2:[[p,p],[256-p,256-p]],
            3:[[p,p],[m,m],[256-p,256-p]],
            4:[[p,p],[256-p,p],[p,256-p],[256-p,256-p]],
            5:[[p,p],[256-p,p],[m,m],[p,256-p],[256-p,256-p]],
            6:[[p,74],[256-p,74],[p,m],[256-p,m],[p,256-74],[256-p,256-74]]
        };
        c.fillStyle = dc;
        (dots[num]||[]).forEach(([x,y]) => { c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill(); });
        return new THREE.CanvasTexture(cv);
    }

    function makeDie() {
        // Face material order: +X=2, -X=5, +Y=1, -Y=6, +Z=3, -Z=4
        const mats = [2,5,1,6,3,4].map(n => new THREE.MeshStandardMaterial({
            map: makeFaceTex(n), roughness: 0.3, metalness: 0.05
        }));
        const m = new THREE.Mesh(new THREE.BoxGeometry(2,2,2), mats);
        m.castShadow = true; m.receiveShadow = true;
        return m;
    }

    // ── Three.js init ─────────────────────────────────────────
    function initThree() {
        const wrap   = document.getElementById('crapsDiceWrap');
        const canvas = document.getElementById('crapsCanvas');
        if (!wrap || !canvas) return;

        const W = wrap.clientWidth  || 600;
        const H = wrap.clientHeight || 260;
        canvas.width = W; canvas.height = H;
        canvas.style.width = W+'px'; canvas.style.height = H+'px';

        renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        renderer.setSize(W, H);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type    = THREE.PCFSoftShadowMap;
        renderer.setClearColor(0x08100c, 1);

        scene  = new THREE.Scene();
        scene.fog = new THREE.Fog(0x08100c, 20, 40);

        camera = new THREE.PerspectiveCamera(45, W/H, 0.1, 100);
        camera.position.set(0, 5, 11);
        camera.lookAt(0, 0, 0);

        // Lights
        scene.add(new THREE.AmbientLight(0xfff0dd, 0.65));
        const sun = new THREE.DirectionalLight(0xffffff, 1.6);
        sun.position.set(5, 12, 7); sun.castShadow = true;
        sun.shadow.mapSize.set(1024,1024); scene.add(sun);
        const fill = new THREE.DirectionalLight(0x88aaff, 0.45);
        fill.position.set(-5, 3, -4); scene.add(fill);

        // Table plane
        const table = new THREE.Mesh(
            new THREE.PlaneGeometry(20, 20),
            new THREE.MeshStandardMaterial({ color: 0x0d2010, roughness: 0.9 })
        );
        table.rotation.x = -Math.PI/2;
        table.position.y = -1.2;
        table.receiveShadow = true;
        scene.add(table);

        // Create two dice
        die1 = makeDie(); die1.position.set(-2.5, 0, 0); die1.rotation.set(...FR[1]); scene.add(die1);
        die2 = makeDie(); die2.position.set( 2.5, 0, 0); die2.rotation.set(...FR[1]); scene.add(die2);

        startIdle();
    }

    // ── Idle float (only before first roll) ─────────────────────
    function startIdle() {
        stopAll(); idleT = 0;
        function loop() {
            idleT += 0.012;
            if (die1) { die1.position.y = Math.sin(idleT)     * 0.2; die1.rotation.y += 0.007; }
            if (die2) { die2.position.y = Math.sin(idleT+1.4) * 0.2; die2.rotation.y -= 0.007; }
            if (renderer) renderer.render(scene, camera);
            idleId = requestAnimationFrame(loop);
        }
        loop();
    }

    // ── Static render (keep dice visible without moving) ─────────
    function startStatic() {
        stopAll();
        function loop() {
            if (renderer) renderer.render(scene, camera);
            idleId = requestAnimationFrame(loop);
        }
        loop();
    }

    // Find nearest equivalent angle to target from current (avoids spinning wrong way)
    function nearAngle(cur, tgt) {
        let diff = (tgt - cur) % (2 * Math.PI);
        if (diff >  Math.PI) diff -= 2 * Math.PI;
        if (diff < -Math.PI) diff += 2 * Math.PI;
        return cur + diff;
    }

    function stopAll() {
        if (idleId) { cancelAnimationFrame(idleId); idleId = null; }
        if (rollId) { cancelAnimationFrame(rollId);  rollId = null; }
    }

    // ── Roll animation ────────────────────────────────────────
    function animateRoll(v1, v2, done) {
        stopAll();
        const FALL_Y = 11, LAND_Y = 0;
        const FALL_T = 900, SETTLE_T = 600, TOTAL_T = FALL_T + SETTLE_T;
        const vals = [v1, v2];
        const spins = [0,1].map(() => ({
            x: (Math.random()-0.5)*16 + (Math.random()>0.5?8:-8),
            y: (Math.random()-0.5)*12,
            z: (Math.random()-0.5)*16 + (Math.random()>0.5?8:-8)
        }));
        // Reset to top
        if (die1) { die1.position.set(-2.5, FALL_Y, 0); }
        if (die2) { die2.position.set( 2.5, FALL_Y, 0); }

        // Settle targets computed once when fall ends (uses current accumulated rotation)
        let settleTargets = null;

        function easeOutBounce(t) {
            if (t < 1/2.75)   return 7.5625*t*t;
            if (t < 2/2.75)   return 7.5625*(t-=1.5/2.75)*t + 0.75;
            if (t < 2.5/2.75) return 7.5625*(t-=2.25/2.75)*t + 0.9375;
            return 7.5625*(t-=2.625/2.75)*t + 0.984375;
        }
        function easeInOut(t) { return t<0.5 ? 2*t*t : -1+(4-2*t)*t; }

        const t0 = performance.now();
        const dice = [die1, die2];

        function frame(now) {
            const el = now - t0;

            if (el < FALL_T) {
                // Phase 1: fall + tumble
                const tf = easeOutBounce(Math.min(el/FALL_T, 1));
                const curY = FALL_Y + (LAND_Y - FALL_Y) * tf;
                dice.forEach((d, i) => {
                    if (!d) return;
                    d.position.y = curY;
                    d.rotation.x += spins[i].x * 0.016;
                    d.rotation.y += spins[i].y * 0.016;
                    d.rotation.z += spins[i].z * 0.016;
                });
            } else {
                // Phase 2: settle to correct face
                // Compute nearest-angle targets once at start of settle phase
                if (!settleTargets) {
                    settleTargets = dice.map((d, i) => {
                        if (!d) return [0, 0, 0];
                        const [tx, ty, tz] = FR[vals[i]];
                        return [
                            nearAngle(d.rotation.x, tx),
                            nearAngle(d.rotation.y, ty),
                            nearAngle(d.rotation.z, tz)
                        ];
                    });
                }
                const ts = easeInOut(Math.min((el - FALL_T) / SETTLE_T, 1));
                dice.forEach((d, i) => {
                    if (!d) return;
                    d.position.y = LAND_Y;
                    const [tx, ty, tz] = settleTargets[i];
                    // Smooth lerp towards settle target
                    d.rotation.x += (tx - d.rotation.x) * 0.15;
                    d.rotation.y += (ty - d.rotation.y) * 0.15;
                    d.rotation.z += (tz - d.rotation.z) * 0.15;
                });
            }

            if (renderer) renderer.render(scene, camera);

            if (el < TOTAL_T) {
                rollId = requestAnimationFrame(frame);
            } else {
                // Hard snap to exact face — dice stay perfectly still
                dice.forEach((d, i) => {
                    if (!d) return;
                    d.rotation.set(...FR[vals[i]]);
                    d.position.y = LAND_Y;
                });
                if (renderer) renderer.render(scene, camera);
                done();
                startStatic(); // keep dice frozen in place
            }
        }
        rollId = requestAnimationFrame(frame);
    }

    // ── Badges ───────────────────────────────────────────────
    function showBadges(d1, d2) {
        const b1 = document.getElementById('dieBadge1');
        const b2 = document.getElementById('dieBadge2');
        const bs = document.getElementById('dieBadgeSum');
        if (b1) { b1.textContent = d1; b1.style.opacity='1'; b1.style.transform='translateY(0)'; }
        if (b2) { b2.textContent = d2; b2.style.opacity='1'; b2.style.transform='translateY(0)'; }
        if (bs) { bs.textContent = `= ${d1+d2}`; bs.style.opacity='1'; }
    }
    function hideBadges() {
        ['dieBadge1','dieBadge2','dieBadgeSum'].forEach(id => {
            const el = document.getElementById(id);
            if (el) { el.style.opacity='0'; el.style.transform='translateY(8px)'; }
        });
    }

    // ── Game logic ────────────────────────────────────────────
    window.crapsSelectLine = function(type, el) {
        if (phase !== 'comeout') return;
        lineType = type;
        document.querySelectorAll('.craps-type').forEach(b => b.style.outline='none');
        el.style.outline = '3px solid #f7b731';
    };

    window.crapsRoll = function() {
        if (rolling) return;
        if (phase === 'comeout') {
            bet = parseInt(document.getElementById('crapsBet').value) || 100;
            if (bet > getBalance()) { setMsg('Not enough balance!','msg-lose'); return; }
            updateBalance(-bet);
        }
        rolling = true;
        document.getElementById('crapsRollBtn').disabled = true;
        hideBadges();

        const d1 = Math.floor(Math.random()*6)+1;
        const d2 = Math.floor(Math.random()*6)+1;
        const total = d1 + d2;
        if (window.AudioFX) window.AudioFX.playDiceRoll();

        const after = () => {
            showBadges(d1, d2);
            rolling = false;
            document.getElementById('crapsRollBtn').disabled = false;
            evalResult(d1, d2, total);
        };

        if (die1 && die2) animateRoll(d1, d2, after);
        else setTimeout(after, 600);
    };

    function evalResult(d1, d2, total) {
        if (phase === 'comeout') {
            if ((lineType==='pass' && [7,11].includes(total)) || (lineType==='dontpass' && [2,3].includes(total))) {
                updateBalance(bet*2); setMsg(`Rolled ${total}! You win $${bet*2}!`,'msg-win'); reset();
            } else if ((lineType==='pass' && [2,3,12].includes(total)) || (lineType==='dontpass' && [7,11].includes(total))) {
                setMsg(`Rolled ${total}. You GAY 🏳️‍🌈`,'msg-lose'); reset();
            } else if (lineType==='dontpass' && total===12) {
                updateBalance(bet); setMsg('Rolled 12 – Push! Bet returned.','msg-push'); reset();
            } else {
                point = total; phase = 'point';
                document.getElementById('crapsPhase').textContent = 'Point Phase';
                document.getElementById('crapsPoint').textContent = `Point: ${point}`;
                document.getElementById('crapsRollBtn').textContent = '🎲 ROLL AGAIN';
                setMsg(`Point is ${point}. Roll again!`,'');
            }
        } else {
            if (total === point) {
                if (lineType==='pass') { updateBalance(bet*2); setMsg(`Hit ${point}! You win $${bet*2}!`,'msg-win'); }
                else setMsg(`Hit ${point}. You GAY 🏳️‍🌈`,'msg-lose');
                reset();
            } else if (total === 7) {
                if (lineType==='dontpass') { updateBalance(bet*2); setMsg(`Seven out! You win $${bet*2}!`,'msg-win'); }
                else setMsg(`Seven out! You GAY 🏳️‍🌈`,'msg-lose');
                reset();
            } else {
                setMsg(`Rolled ${total}. Need ${point} to win. Roll again!`,'');
            }
        }
    }

    function reset() {
        phase='comeout'; point=0;
        document.getElementById('crapsPhase').textContent   = 'Come Out Roll';
        document.getElementById('crapsPoint').textContent   = 'Point: –';
        document.getElementById('crapsRollBtn').textContent = '🎲 ROLL DICE';
    }

    function setMsg(t,c) {
        const el = document.getElementById('crapsMessage');
        el.textContent = t; el.className = 'game-message '+(c||'');
        if (window.AudioFX) {
            if (c==='msg-win') window.AudioFX.playWin();
            else if (c==='msg-lose') window.AudioFX.playLose();
        }
    }
}
