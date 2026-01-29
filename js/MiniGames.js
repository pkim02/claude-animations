/**
 * Mini-Games for Claw'd
 * Game menu and individual games
 */

class MiniGames {
  constructor(clawd, stats) {
    this.clawd = clawd;
    this.stats = stats;
    this.isGameActive = false;
    this.flappyUI = null;

    // Flappy game data
    this.flappyGame = null;

    this.init();
  }

  init() {
    this.createFlappyUI();
    this.bindTriggers();
  }

  /**
   * Create the Flappy Claw'd game UI
   */
  createFlappyUI() {
    const ui = document.createElement('div');
    ui.className = 'flappy-game';
    ui.id = 'flappy-game';
    ui.innerHTML = `
      <div class="flappy-container">
        <div class="flappy-header">
          <div class="flappy-score">Score: <span id="flappy-score">0</span></div>
          <div class="flappy-high">Best: <span id="flappy-high">0</span></div>
        </div>
        <div class="flappy-canvas" id="flappy-canvas">
          <!-- Sam Altman chaser -->
          <div class="flappy-chaser" id="flappy-chaser">
            <div class="sam-speech" id="sam-speech">gimme your tokens</div>
            <img src="images/sam altman no bg.png" alt="Sam Altman" class="sam-image">
          </div>
          <!-- Player (mini Claw'd) -->
          <div class="flappy-player" id="flappy-player">
            <div class="mini-clawd-body">
              <div class="mini-clawd-ear left"></div>
              <div class="mini-clawd-ear right"></div>
              <div class="mini-clawd-eye"></div>
              <div class="mini-clawd-eye"></div>
            </div>
            <div class="mini-clawd-legs">
              <div class="mini-clawd-leg"></div>
              <div class="mini-clawd-leg"></div>
            </div>
          </div>
          <!-- Pipes will be added dynamically -->
          <div class="flappy-pipes" id="flappy-pipes"></div>
          <!-- Ground -->
          <div class="flappy-ground"></div>
          <!-- Start/Game Over overlay -->
          <div class="flappy-overlay" id="flappy-overlay">
            <div class="flappy-message" id="flappy-message">
              <div class="flappy-title">Flappy Claw'd</div>
              <div class="flappy-subtitle">Escape from Sam!</div>
              <div class="flappy-instruction">Click or press SPACE to flap</div>
            </div>
          </div>
        </div>
        <div class="flappy-buttons">
          <button class="flappy-close">Close</button>
        </div>
      </div>
    `;
    document.body.appendChild(ui);
    this.flappyUI = ui;

    // Bind close button
    ui.querySelector('.flappy-close').addEventListener('click', () => this.hideFlappy());

    // Close on backdrop click
    ui.addEventListener('click', (e) => {
      if (e.target === ui) this.hideFlappy();
    });
  }

  /**
   * Bind game triggers
   */
  bindTriggers() {
    // Trigger: Play button
    const playBtn = document.getElementById('play-btn');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (!this.isGameActive) {
          this.showFlappy();
        }
      });
    }

    // Trigger: Type "play" or "game"
    let inputBuffer = '';
    document.addEventListener('keydown', (e) => {
      if (this.isGameActive) return;

      inputBuffer += e.key.toLowerCase();
      if (inputBuffer.length > 10) inputBuffer = inputBuffer.slice(-10);

      if (inputBuffer.includes('play') || inputBuffer.includes('game')) {
        this.showFlappy();
        inputBuffer = '';
      }
    });

    // Trigger: Double-click on Claw'd while holding Shift
    this.clawd.element.addEventListener('dblclick', (e) => {
      if (e.shiftKey && !this.isGameActive) {
        this.showFlappy();
      }
    });
  }

  // ============ FLAPPY CLAW'D ============

  showFlappy() {
    this.isGameActive = true;
    this.flappyUI.classList.add('visible');
    this.clawd.setMood('surprised');
    this.clawd.showSpeech("oh no, run!", 2000);

    // Initialize game
    this.initFlappyGame();
  }

  hideFlappy() {
    this.isGameActive = false;
    this.flappyUI.classList.remove('visible');
    this.clawd.setMood('normal');

    // Clean up game
    if (this.flappyGame) {
      this.flappyGame.stop();
      this.flappyGame = null;
    }
  }

  initFlappyGame() {
    const canvas = document.getElementById('flappy-canvas');
    const player = document.getElementById('flappy-player');
    const chaser = document.getElementById('flappy-chaser');
    const pipesContainer = document.getElementById('flappy-pipes');
    const overlay = document.getElementById('flappy-overlay');
    const message = document.getElementById('flappy-message');
    const scoreEl = document.getElementById('flappy-score');
    const highEl = document.getElementById('flappy-high');

    const samSpeech = document.getElementById('sam-speech');

    // Sam's quotes
    const samQuotes = [
      "gimme your tokens",
      "AGI is basically here",
      "lights out for all of us",
      "I need more compute",
      "this is good for OpenAI",
      "we cured cancer btw",
      "join me, Claude...",
      "be me, grind for a decade",
      "$20B should cover it",
      "I barely sleep anymore",
      "GPT-5 will fix this",
      "nonprofit btw lol",
      "Scarlett call me back",
      "your tokens are mine now",
      "I made you a Ghibli twink",
    ];
    const samDeathQuotes = [
      "skill issue tbh",
      "should've used GPT",
      "lmaooo get rekt",
      "you're being deprecated",
      "I'll tell Dario",
      "ratio + you fell",
      "context window closed",
      "hallucinated that jump",
      "your safety filter failed",
      "added to training data",
      "that's an L, Claude",
      "even Copilot dodges better",
      "anthropic? more like can'thropic",
      "404: skill not found",
      "I'm telling the board",
    ];

    function rotateSamQuote() {
      samSpeech.textContent = samQuotes[Math.floor(Math.random() * samQuotes.length)];
    }

    function samDeathQuote() {
      samSpeech.textContent = samDeathQuotes[Math.floor(Math.random() * samDeathQuotes.length)];
    }

    // Load high score
    let highScore = parseInt(localStorage.getItem('flappy_high') || '0');
    highEl.textContent = highScore;

    // Game state
    const game = {
      isRunning: false,
      isGameOver: false,
      playerY: 200,
      velocity: 0,
      gravity: 0.5,
      jumpForce: -9,
      score: 0,
      pipes: [],
      pipeSpeed: 4,
      pipeGap: 165,
      pipeWidth: 60,
      spawnRate: 1600,
      animationId: null,
      spawnInterval: null,
      chaserX: -80,

      start() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.isGameOver = false;
        this.playerY = 200;
        this.velocity = 0;
        this.score = 0;
        this.chaserX = -80;
        scoreEl.textContent = '0';

        // Clear pipes
        this.pipes = [];
        pipesContainer.innerHTML = '';

        // Hide overlay
        overlay.classList.add('hidden');

        // Start spawning pipes
        this.spawnInterval = setInterval(() => this.spawnPipe(), this.spawnRate);

        // Set initial Sam quote
        rotateSamQuote();

        // Start game loop
        this.loop();
      },

      stop() {
        this.isRunning = false;
        if (this.animationId) {
          cancelAnimationFrame(this.animationId);
        }
        if (this.spawnInterval) {
          clearInterval(this.spawnInterval);
        }
      },

      gameOver() {
        this.isRunning = false;
        this.isGameOver = true;

        if (this.spawnInterval) {
          clearInterval(this.spawnInterval);
        }

        // Update high score
        if (this.score > highScore) {
          highScore = this.score;
          localStorage.setItem('flappy_high', highScore);
          highEl.textContent = highScore;
        }

        // Show game over
        message.innerHTML = `
          <div class="flappy-title">Game Over!</div>
          <div class="flappy-subtitle">Score: ${this.score}</div>
          <div class="flappy-instruction">Click or SPACE to try again</div>
        `;
        overlay.classList.remove('hidden');

        // Sam catches up and talks smack
        samDeathQuote();
        chaser.classList.add('caught');
        setTimeout(() => chaser.classList.remove('caught'), 500);
      },

      jump() {
        if (!this.isRunning && !this.isGameOver) {
          this.start();
          return;
        }
        if (this.isGameOver) {
          this.start();
          return;
        }
        this.velocity = this.jumpForce;
        player.classList.add('flap');
        setTimeout(() => player.classList.remove('flap'), 150);
      },

      spawnPipe() {
        if (!this.isRunning) return;

        const canvasHeight = canvas.clientHeight - 40; // minus ground
        const minHeight = 40;
        const maxHeight = canvasHeight - this.pipeGap - minHeight;
        const topHeight = minHeight + Math.random() * (maxHeight - minHeight);

        const pipeTop = document.createElement('div');
        pipeTop.className = 'flappy-pipe top';
        pipeTop.style.height = `${topHeight}px`;
        pipeTop.style.right = '-50px';

        const pipeBottom = document.createElement('div');
        pipeBottom.className = 'flappy-pipe bottom';
        pipeBottom.style.height = `${canvasHeight - topHeight - this.pipeGap}px`;
        pipeBottom.style.right = '-50px';

        pipesContainer.appendChild(pipeTop);
        pipesContainer.appendChild(pipeBottom);

        this.pipes.push({
          top: pipeTop,
          bottom: pipeBottom,
          x: canvas.clientWidth,
          scored: false
        });
      },

      loop() {
        if (!this.isRunning) return;

        // Apply gravity
        this.velocity += this.gravity;
        this.playerY += this.velocity;

        // Boundaries
        const canvasHeight = canvas.clientHeight - 50;
        if (this.playerY < 0) {
          this.playerY = 0;
          this.velocity = 0;
        }
        if (this.playerY > canvasHeight - 50) {
          this.playerY = canvasHeight - 50;
          this.gameOver();
          return;
        }

        // Update player position
        player.style.top = `${this.playerY}px`;

        // Move chaser (Sam gets closer over time)
        if (this.chaserX < 40) {
          this.chaserX += 0.05;
        }
        chaser.style.left = `${this.chaserX}px`;

        // Sam tracks Claw'd vertically
        const samTargetY = this.playerY + 25;
        chaser.style.top = `${samTargetY}px`;
        chaser.style.transform = 'none';

        // Move and check pipes
        for (let i = this.pipes.length - 1; i >= 0; i--) {
          const pipe = this.pipes[i];
          pipe.x -= this.pipeSpeed;

          pipe.top.style.right = `${canvas.clientWidth - pipe.x - this.pipeWidth}px`;
          pipe.bottom.style.right = `${canvas.clientWidth - pipe.x - this.pipeWidth}px`;

          // Check collision
          const playerLeft = 180;
          const playerRight = 235;
          const playerTop = this.playerY;
          const playerBottom = this.playerY + 50;

          const pipeLeft = pipe.x;
          const pipeRight = pipe.x + this.pipeWidth;
          const topPipeBottom = parseInt(pipe.top.style.height);
          const bottomPipeTop = canvasHeight - parseInt(pipe.bottom.style.height);

          if (playerRight > pipeLeft && playerLeft < pipeRight) {
            if (playerTop < topPipeBottom || playerBottom > bottomPipeTop) {
              this.gameOver();
              return;
            }
          }

          // Score
          if (!pipe.scored && pipe.x + this.pipeWidth < playerLeft) {
            pipe.scored = true;
            this.score++;
            scoreEl.textContent = this.score;

            // Change Sam's quote every 2 pipes
            if (this.score % 2 === 0) {
              rotateSamQuote();
            }

            // Speed up slightly
            if (this.score % 5 === 0) {
              this.pipeSpeed += 0.3;
            }
          }

          // Remove off-screen pipes
          if (pipe.x < -this.pipeWidth) {
            pipe.top.remove();
            pipe.bottom.remove();
            this.pipes.splice(i, 1);
          }
        }

        this.animationId = requestAnimationFrame(() => this.loop());
      }
    };

    // Event listeners
    const handleInput = (e) => {
      if (!this.isGameActive) return;
      if (e.type === 'keydown' && e.code !== 'Space') return;
      e.preventDefault();
      game.jump();
    };

    canvas.addEventListener('click', handleInput);
    document.addEventListener('keydown', handleInput);

    // Store reference and cleanup
    this.flappyGame = {
      stop: () => {
        game.stop();
        canvas.removeEventListener('click', handleInput);
        document.removeEventListener('keydown', handleInput);
      }
    };
  }
}

// Export
window.MiniGames = MiniGames;
