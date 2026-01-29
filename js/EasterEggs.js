/**
 * Easter Eggs for Claw'd
 * Hidden surprises and achievements
 */

class EasterEggs {
  constructor(clawd, stats) {
    this.clawd = clawd;
    this.stats = stats;
    this.konamiIndex = 0;
    this.konamiSequence = [
      'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
      'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
      'KeyB', 'KeyA'
    ];
    this.rainbowMode = false;
    this.clickCount = 0;
    this.clickTimer = null;

    this.init();
  }

  init() {
    // Konami code listener
    document.addEventListener('keydown', this.handleKeyDown.bind(this));

    // Click tracking
    this.clawd.element.addEventListener('click', this.handleClick.bind(this));

    // Time-based surprises
    this.checkTimeBased();
    setInterval(() => this.checkTimeBased(), 60000);
  }

  /**
   * Handle keydown for Konami code
   */
  handleKeyDown(event) {
    if (event.code === this.konamiSequence[this.konamiIndex]) {
      this.konamiIndex++;

      // Visual feedback
      this.clawd.hop();

      if (this.konamiIndex === this.konamiSequence.length) {
        this.activateRainbowMode();
        this.konamiIndex = 0;
      }
    } else {
      this.konamiIndex = 0;
    }
  }

  /**
   * Handle clicks
   */
  handleClick() {
    // Triple click detection
    this.clickCount++;
    clearTimeout(this.clickTimer);

    if (this.clickCount === 3) {
      this.tripleClickSecret();
      this.clickCount = 0;
    } else {
      this.clickTimer = setTimeout(() => {
        this.clickCount = 0;
      }, 400);
    }

    // Poke counter - use stats for persistence
    const pokeCount = this.stats.recordClick();
    this.checkPokeAchievements(pokeCount);
  }

  /**
   * Activate rainbow mode
   */
  activateRainbowMode() {
    if (this.rainbowMode) return;

    this.rainbowMode = true;
    document.body.classList.add('rainbow-mode');

    this.clawd.setMood('excited');
    this.clawd.showSpeech('RAINBOW MODE!', 3000);
    this.showConfetti(40);

    // Turn off after 10 seconds
    setTimeout(() => {
      this.deactivateRainbowMode();
    }, 10000);
  }

  /**
   * Deactivate rainbow mode
   */
  deactivateRainbowMode() {
    this.rainbowMode = false;
    document.body.classList.remove('rainbow-mode');
    this.clawd.setMood('normal');
  }

  /**
   * Triple click secret - spin and hearts
   */
  tripleClickSecret() {
    this.clawd.spin();
    this.clawd.setMood('happy');
    this.showHearts(6);
    this.clawd.showSpeech('weee!', 1500);

    setTimeout(() => {
      this.clawd.setMood('normal');
    }, 1500);
  }

  /**
   * Check poke achievements
   */
  checkPokeAchievements(pokeCount) {
    const messages = {
      1: { msg: 'hi!', duration: 2000 },
      5: { msg: 'that tickles!', duration: 2000 },
      10: { msg: 'okay okay!', duration: 2000 },
      20: { msg: 'so many clicks!', duration: 2500 },
      50: { msg: 'Persistent!', duration: 3000, confetti: true },
      100: { msg: 'dedication!', duration: 3000, confetti: true },
      200: { msg: '...you okay?', duration: 3000 },
      500: { msg: 'LEGENDARY!', duration: 4000, confetti: true },
      1000: { msg: 'UNSTOPPABLE!', duration: 4000, confetti: true }
    };

    const action = messages[pokeCount];
    if (action) {
      this.clawd.showSpeech(action.msg, action.duration);

      if (action.confetti) {
        this.showConfetti(20);
        this.showHearts(5);
      }

      // Dizzy at 20
      if (pokeCount === 20) {
        this.clawd.element.classList.add('dizzy');
        setTimeout(() => {
          this.clawd.element.classList.remove('dizzy');
        }, 1500);
      }
    }
  }

  /**
   * Check time-based surprises
   */
  checkTimeBased() {
    const hour = new Date().getHours();

    // Night mode (10pm - 6am)
    if (hour >= 22 || hour < 6) {
      if (!document.body.classList.contains('night-mode')) {
        document.body.classList.add('night-mode');
      }
    } else {
      document.body.classList.remove('night-mode');
    }
  }

  /**
   * Show floating hearts
   */
  showHearts(count) {
    const container = document.getElementById('particles');
    const rect = this.clawd.element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top;

    const hearts = ['♥', '♡', '❤'];

    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const heart = document.createElement('div');
        heart.className = 'heart-particle';
        heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        heart.style.left = `${centerX + (Math.random() - 0.5) * 80}px`;
        heart.style.top = `${centerY}px`;
        heart.style.color = ['#D97757', '#ff6b6b', '#E8956F'][Math.floor(Math.random() * 3)];
        container.appendChild(heart);

        setTimeout(() => heart.remove(), 1200);
      }, i * 100);
    }
  }

  /**
   * Show confetti
   */
  showConfetti(count) {
    const container = document.getElementById('particles');
    const colors = ['#D97757', '#F2CC8F', '#81B29A', '#E8956F', '#ff6b6b', '#4ecdc4'];

    for (let i = 0; i < count; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'confetti';
      confetti.style.left = `${Math.random() * window.innerWidth}px`;
      confetti.style.top = '-10px';
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.animationDuration = `${2 + Math.random() * 1.5}s`;
      confetti.style.animationDelay = `${Math.random() * 0.3}s`;
      container.appendChild(confetti);

      setTimeout(() => confetti.remove(), 4000);
    }
  }
}

// Export
window.EasterEggs = EasterEggs;
