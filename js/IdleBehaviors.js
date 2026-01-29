/**
 * Idle Behaviors for Claw'd
 * Triggers cute animations when user stops interacting
 */

class IdleBehaviors {
  constructor(clawd) {
    this.clawd = clawd;
    this.idleTimer = null;
    this.longIdleTimer = null;
    this.idleDelay = 5000; // 5 seconds until first idle behavior
    this.longIdleDelay = 30000; // 30 seconds until sleepy
    this.isIdle = false;

    // Weighted behaviors
    this.behaviors = [
      // Original behaviors
      { name: 'lookAround', weight: 3, action: this.lookAround.bind(this) },
      { name: 'hop', weight: 2, action: this.hop.bind(this) },
      { name: 'wiggle', weight: 2, action: this.wiggle.bind(this) },
      { name: 'blink', weight: 2, action: this.blink.bind(this) },
      // New behaviors
      { name: 'stretch', weight: 2, action: this.stretch.bind(this) },
      { name: 'nod', weight: 2, action: this.nod.bind(this) },
      { name: 'tilt', weight: 2, action: this.tilt.bind(this) },
      { name: 'squish', weight: 1, action: this.squish.bind(this) },
      { name: 'peek', weight: 1, action: this.peek.bind(this) },
      { name: 'think', weight: 2, action: this.think.bind(this) },
      { name: 'dance', weight: 1, action: this.dance.bind(this) }
    ];

    this.init();
  }

  init() {
    // Reset timer on interaction
    document.addEventListener('mousemove', () => this.resetIdleTimer());
    document.addEventListener('click', () => this.resetIdleTimer());
    document.addEventListener('keydown', () => this.resetIdleTimer());

    this.resetIdleTimer();
  }

  /**
   * Reset idle timer
   */
  resetIdleTimer() {
    // Wake up if sleeping
    if (this.clawd.isSleeping) {
      this.clawd.wakeUp();
    }

    this.isIdle = false;

    clearTimeout(this.idleTimer);
    clearTimeout(this.longIdleTimer);

    // Short idle - trigger behaviors
    this.idleTimer = setTimeout(() => {
      this.isIdle = true;
      this.triggerIdleBehavior();
    }, this.idleDelay);

    // Long idle - fall asleep
    this.longIdleTimer = setTimeout(() => {
      this.clawd.startSleeping();
    }, this.longIdleDelay);
  }

  /**
   * Trigger random idle behavior
   */
  triggerIdleBehavior() {
    if (this.clawd.isSleeping) return;

    // Weighted random selection
    const totalWeight = this.behaviors.reduce((sum, b) => sum + b.weight, 0);
    let random = Math.random() * totalWeight;

    for (const behavior of this.behaviors) {
      random -= behavior.weight;
      if (random <= 0) {
        behavior.action();
        break;
      }
    }

    // Schedule next behavior
    if (this.isIdle && !this.clawd.isSleeping) {
      this.idleTimer = setTimeout(() => {
        this.triggerIdleBehavior();
      }, 3000 + Math.random() * 4000);
    }
  }

  /**
   * Look around behavior
   */
  lookAround() {
    this.clawd.lookRandom();
  }

  /**
   * Little hop
   */
  hop() {
    this.clawd.hop();
  }

  /**
   * Wiggle side to side
   */
  wiggle() {
    this.clawd.wiggle();
  }

  /**
   * Blink - eyes squish briefly
   */
  blink() {
    this.clawd.setMood('happy');
    setTimeout(() => {
      this.clawd.setMood('normal');
    }, 300);
  }

  /**
   * Stretch animation - elongate then squish
   */
  stretch() {
    this.clawd.element.classList.add('stretching');
    setTimeout(() => {
      this.clawd.element.classList.remove('stretching');
    }, 800);
  }

  /**
   * Nod - like agreeing with something
   */
  nod() {
    this.clawd.element.classList.add('nodding');
    setTimeout(() => {
      this.clawd.element.classList.remove('nodding');
    }, 600);
  }

  /**
   * Tilt head curiously
   */
  tilt() {
    this.clawd.element.classList.add('tilting');
    this.clawd.setMood('attentive');
    setTimeout(() => {
      this.clawd.element.classList.remove('tilting');
      this.clawd.setMood('normal');
    }, 1000);
  }

  /**
   * Quick squish - like a heartbeat
   */
  squish() {
    this.clawd.element.classList.add('squishing');
    setTimeout(() => {
      this.clawd.element.classList.remove('squishing');
    }, 400);
  }

  /**
   * Peek - look to one side then back
   */
  peek() {
    const direction = Math.random() > 0.5 ? 'left' : 'right';
    this.clawd.element.classList.add(`peeking-${direction}`);
    setTimeout(() => {
      this.clawd.element.classList.remove(`peeking-${direction}`);
    }, 1200);
  }

  /**
   * Think - with thought bubble
   */
  think() {
    this.clawd.setMood('attentive');
    this.clawd.showSpeech('hmm...', 2000);
    this.clawd.lookRandom();
    setTimeout(() => {
      this.clawd.setMood('normal');
    }, 2000);
  }

  /**
   * Little dance
   */
  dance() {
    this.clawd.element.classList.add('dancing');
    this.clawd.setMood('happy');
    this.clawd.showSpeech('~♪', 1500);
    setTimeout(() => {
      this.clawd.element.classList.remove('dancing');
      this.clawd.setMood('normal');
    }, 1500);
  }

  /**
   * Cleanup
   */
  destroy() {
    clearTimeout(this.idleTimer);
    clearTimeout(this.longIdleTimer);
  }
}

// Export
window.IdleBehaviors = IdleBehaviors;
