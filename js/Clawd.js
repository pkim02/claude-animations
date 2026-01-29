/**
 * Claw'd Character - The Official Claude Code Mascot
 * Handles interactions, expressions, dragging, and physics
 */

class Clawd {
  constructor(elementId) {
    this.element = document.getElementById(elementId);
    this.container = this.element.parentElement;
    this.body = this.element.querySelector('.clawd-body');
    this.eyeLeft = this.element.querySelector('.eye-left');
    this.eyeRight = this.element.querySelector('.eye-right');
    this.speechBubble = document.getElementById('speech');
    this.speechText = this.speechBubble.querySelector('.speech-text');
    this.zzzContainer = document.getElementById('zzz');

    this.currentMood = 'normal';
    this.speechTimeout = null;
    this.isSleeping = false;

    // Mouse tracking
    this.mouseX = window.innerWidth / 2;
    this.mouseY = window.innerHeight / 2;

    // Dragging state
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.posX = 0;
    this.posY = 0;

    // Physics
    this.velocityY = 0;
    this.gravity = 0.8;
    this.bounce = 0.6;
    this.friction = 0.99;
    this.isPhysicsActive = false;
    this.groundY = 0;

    // Cute messages
    this.grabMessages = [
      "wheee!",
      "I'm flying!",
      "woooo!",
      "up up up!",
      "to the sky!",
      "adventure!",
      "higher!",
      "zoom!"
    ];

    this.dropMessages = [
      "oof!",
      "boing!",
      "whoa!",
      "landed!",
      "safe!",
      "made it!"
    ];

    // Encouraging messages by context
    this.encouragingMessages = {
      greetings: [
        "hello!", "hi there!", "hey!", "greetings!", "yo!"
      ],
      idle: [
        "thinking...", "hmm...", "*yawn*", "nice day!", "la la la~"
      ],
      encouragement: [
        "you got this!", "keep going!", "doing great!", "awesome!",
        "believe in yourself!", "you're amazing!", "nice work!",
        "stay curious!", "keep creating!", "you're on fire!"
      ],
      timeOfDay: {
        morning: ["good morning!", "rise and shine!", "early bird!"],
        afternoon: ["good afternoon!", "hope it's going well!"],
        evening: ["good evening!", "winding down?"],
        night: ["still here?", "burning midnight oil?", "night owl!"]
      },
      returning: [
        "welcome back!", "you're back!", "missed you!", "hello again!"
      ]
    };

    this.init();
  }

  init() {
    // Event listeners
    window.addEventListener('mousemove', this.handleMouseMove.bind(this));
    window.addEventListener('mouseup', this.handleMouseUp.bind(this));
    window.addEventListener('resize', this.handleResize.bind(this));

    this.element.addEventListener('mousedown', this.handleMouseDown.bind(this));
    this.element.addEventListener('click', this.handleClick.bind(this));
    this.element.addEventListener('mouseenter', this.handleMouseEnter.bind(this));
    this.element.addEventListener('mouseleave', this.handleMouseLeave.bind(this));

    // Prevent default drag behavior
    this.element.addEventListener('dragstart', (e) => e.preventDefault());

    this.updateBoundingRect();
    this.calculateGroundY();

    // Entrance animation
    this.element.classList.add('entering');
    setTimeout(() => {
      this.element.classList.remove('entering');
    }, 600);
  }

  updateBoundingRect() {
    this.boundingRect = this.element.getBoundingClientRect();
  }

  handleResize() {
    this.updateBoundingRect();
    this.calculateGroundY();
  }

  calculateGroundY() {
    // Ground is where Claw'd naturally sits (center of screen)
    this.groundY = 0;
  }

  /**
   * Get random message from array
   */
  getRandomMessage(messages) {
    return messages[Math.floor(Math.random() * messages.length)];
  }

  /**
   * Get contextual encouraging message
   */
  getEncouragingMessage(context = 'random') {
    const hour = new Date().getHours();
    let pool = [];

    switch(context) {
      case 'greeting':
        pool = this.encouragingMessages.greetings;
        break;
      case 'idle':
        pool = this.encouragingMessages.idle;
        break;
      case 'encouragement':
        pool = this.encouragingMessages.encouragement;
        break;
      case 'timeOfDay':
        if (hour >= 5 && hour < 12) pool = this.encouragingMessages.timeOfDay.morning;
        else if (hour >= 12 && hour < 17) pool = this.encouragingMessages.timeOfDay.afternoon;
        else if (hour >= 17 && hour < 21) pool = this.encouragingMessages.timeOfDay.evening;
        else pool = this.encouragingMessages.timeOfDay.night;
        break;
      case 'returning':
        pool = this.encouragingMessages.returning;
        break;
      default:
        // Random from all pools
        const allMessages = [
          ...this.encouragingMessages.greetings,
          ...this.encouragingMessages.idle,
          ...this.encouragingMessages.encouragement
        ];
        pool = allMessages;
    }

    return pool[Math.floor(Math.random() * pool.length)];
  }

  /**
   * Handle mouse down - start dragging
   */
  handleMouseDown(event) {
    // Stop any physics
    this.isPhysicsActive = false;
    this.velocityY = 0;

    this.isDragging = true;
    this.dragStartX = event.clientX - this.posX;
    this.dragStartY = event.clientY - this.posY;

    this.element.classList.add('dragging');
    this.setMood('surprised');

    // Say something cute!
    this.showSpeech(this.getRandomMessage(this.grabMessages), 1500);

    // Prevent text selection while dragging
    event.preventDefault();
  }

  /**
   * Handle mouse up - stop dragging and apply gravity
   */
  handleMouseUp(event) {
    if (this.isDragging) {
      this.isDragging = false;
      this.element.classList.remove('dragging');

      // Start physics simulation
      this.isPhysicsActive = true;
      this.velocityY = 0;
      this.runPhysics();
    }
  }

  /**
   * Run physics simulation (gravity + bounce)
   */
  runPhysics() {
    if (!this.isPhysicsActive) return;

    // Apply gravity
    this.velocityY += this.gravity;

    // Update position
    this.posY += this.velocityY;

    // Check for ground collision (ground is at posY = 0)
    if (this.posY >= this.groundY) {
      this.posY = this.groundY;

      // Bounce!
      if (Math.abs(this.velocityY) > 2) {
        this.velocityY = -this.velocityY * this.bounce;

        // Show landing message on first big bounce
        if (Math.abs(this.velocityY) > 5) {
          this.setMood('surprised');
          this.showSpeech(this.getRandomMessage(this.dropMessages), 1000);
          this.element.classList.add('landed');
          setTimeout(() => this.element.classList.remove('landed'), 200);
        }
      } else {
        // Stopped bouncing
        this.velocityY = 0;
        this.isPhysicsActive = false;
        this.setMood('happy');

        setTimeout(() => {
          this.setMood('normal');
        }, 500);

        this.updateBoundingRect();
        return;
      }
    }

    // Apply position
    this.container.style.transform = `translate(${this.posX}px, ${this.posY}px)`;

    // Continue physics loop
    requestAnimationFrame(() => this.runPhysics());
  }

  /**
   * Handle mouse movement - eyes follow cursor or drag
   */
  handleMouseMove(event) {
    this.mouseX = event.clientX;
    this.mouseY = event.clientY;

    // Handle dragging
    if (this.isDragging) {
      this.posX = event.clientX - this.dragStartX;
      this.posY = event.clientY - this.dragStartY;

      this.container.style.transform = `translate(${this.posX}px, ${this.posY}px)`;
      return;
    }

    if (this.isSleeping) return;

    this.updateEyePosition();
    this.checkProximity();
  }

  /**
   * Update eye positions to follow mouse
   */
  updateEyePosition() {
    const rect = this.element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const deltaX = this.mouseX - centerX;
    const deltaY = this.mouseY - centerY;

    // Calculate offset (limited range)
    const maxOffset = 4;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const normalizedX = distance > 0 ? (deltaX / distance) * Math.min(distance / 50, 1) * maxOffset : 0;
    const normalizedY = distance > 0 ? (deltaY / distance) * Math.min(distance / 50, 1) * maxOffset : 0;

    // Apply to both eyes
    this.eyeLeft.style.transform = `translate(${normalizedX}px, ${normalizedY}px)`;
    this.eyeRight.style.transform = `translate(${normalizedX}px, ${normalizedY}px)`;
  }

  /**
   * Check proximity and update mood
   */
  checkProximity() {
    if (this.isDragging || this.isPhysicsActive) return;

    const rect = this.element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const distance = Math.hypot(this.mouseX - centerX, this.mouseY - centerY);

    if (distance < 80) {
      this.setMood('excited');
    } else if (distance < 150) {
      this.setMood('attentive');
    } else {
      this.setMood('normal');
    }
  }

  /**
   * Set mood/expression via CSS class
   */
  setMood(mood) {
    if (this.currentMood === mood) return;

    // Remove all mood classes
    const moods = ['excited', 'attentive', 'happy', 'surprised', 'sleepy'];
    moods.forEach(m => this.element.classList.remove(m));

    if (mood !== 'normal') {
      this.element.classList.add(mood);
    }

    this.currentMood = mood;
  }

  /**
   * Handle click
   */
  handleClick(event) {
    // Don't trigger click if we just finished dragging
    if (this.isDragging) return;

    // Squash animation
    this.element.classList.remove('clicked');
    void this.element.offsetWidth;
    this.element.classList.add('clicked');

    // Brief surprised expression
    const prevMood = this.currentMood;
    this.setMood('surprised');

    setTimeout(() => {
      this.element.classList.remove('clicked');
      this.setMood(prevMood);
    }, 250);

    // Create particles
    this.createClickParticles(event.clientX, event.clientY);
  }

  /**
   * Handle mouse enter
   */
  handleMouseEnter() {
    if (this.isSleeping || this.isDragging) return;
    this.setMood('happy');
  }

  /**
   * Handle mouse leave
   */
  handleMouseLeave() {
    if (this.isSleeping || this.isDragging) return;
    this.setMood('normal');
    // Reset eye positions
    this.eyeLeft.style.transform = '';
    this.eyeRight.style.transform = '';
  }

  /**
   * Create pixel particles on click
   */
  createClickParticles(x, y) {
    const container = document.getElementById('particles');
    const colors = ['#D97757', '#E8956F', '#C4654A', '#F0A080'];

    for (let i = 0; i < 8; i++) {
      const particle = document.createElement('div');
      particle.className = 'pixel-particle';

      const angle = (Math.PI * 2 * i) / 8;
      const velocity = 35 + Math.random() * 20;
      const tx = Math.cos(angle) * velocity;
      const ty = Math.sin(angle) * velocity;

      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      particle.style.setProperty('--tx', `${tx}px`);
      particle.style.setProperty('--ty', `${ty}px`);
      particle.style.animation = 'pixelBurst 0.4s ease-out forwards';

      container.appendChild(particle);
      setTimeout(() => particle.remove(), 400);
    }
  }

  /**
   * Show speech bubble
   */
  showSpeech(text, duration = 3000) {
    clearTimeout(this.speechTimeout);

    this.speechText.textContent = text;
    this.speechBubble.classList.add('visible');

    if (duration > 0) {
      this.speechTimeout = setTimeout(() => {
        this.hideSpeech();
      }, duration);
    }
  }

  /**
   * Hide speech bubble
   */
  hideSpeech() {
    this.speechBubble.classList.remove('visible');
  }

  /**
   * Play jump animation
   */
  jump() {
    this.element.classList.add('jumping');
    setTimeout(() => {
      this.element.classList.remove('jumping');
    }, 500);
  }

  /**
   * Play hop animation
   */
  hop() {
    this.element.classList.add('hopping');
    setTimeout(() => {
      this.element.classList.remove('hopping');
    }, 300);
  }

  /**
   * Play wiggle animation
   */
  wiggle() {
    this.element.classList.add('wiggling');
    setTimeout(() => {
      this.element.classList.remove('wiggling');
    }, 600);
  }

  /**
   * Play spin animation
   */
  spin() {
    this.element.classList.add('spinning');
    setTimeout(() => {
      this.element.classList.remove('spinning');
    }, 500);
  }

  /**
   * Start sleeping
   */
  startSleeping() {
    this.isSleeping = true;
    this.setMood('sleepy');
    this.element.classList.add('bobbing');
    this.showZzz();
    this.showSpeech('zzz...', 0);
  }

  /**
   * Wake up
   */
  wakeUp() {
    if (!this.isSleeping) return;

    this.isSleeping = false;
    this.element.classList.remove('bobbing');
    this.setMood('surprised');
    this.hideZzz();
    this.hideSpeech();

    this.showSpeech('oh! hi!', 2000);
    setTimeout(() => {
      this.setMood('normal');
    }, 500);
  }

  /**
   * Show floating ZZZs
   */
  showZzz() {
    this.zzzContainer.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const zzz = document.createElement('div');
      zzz.className = 'zzz';
      zzz.textContent = 'Z';
      this.zzzContainer.appendChild(zzz);
    }
  }

  /**
   * Hide ZZZs
   */
  hideZzz() {
    this.zzzContainer.innerHTML = '';
  }

  /**
   * Look in a random direction (for idle)
   */
  lookRandom() {
    const offsetX = (Math.random() - 0.5) * 8;
    const offsetY = (Math.random() - 0.5) * 6;

    this.eyeLeft.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
    this.eyeRight.style.transform = `translate(${offsetX}px, ${offsetY}px)`;

    setTimeout(() => {
      this.eyeLeft.style.transform = '';
      this.eyeRight.style.transform = '';
    }, 1000);
  }
}

// Export
window.Clawd = Clawd;
