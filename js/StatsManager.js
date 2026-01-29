/**
 * Stats Manager for Claw'd
 * Handles persistent stats via localStorage
 */

class StatsManager {
  constructor() {
    this.storageKey = 'clawd_stats';
    this.stats = this.loadStats();

    this.init();
  }

  /**
   * Get default stats structure
   */
  getDefaultStats() {
    return {
      // Visit tracking
      totalVisits: 0,
      firstVisit: null,
      lastVisit: null,

      // Click/interaction tracking
      totalClicks: 0,
      totalDrags: 0,

      // Streak tracking
      currentStreak: 0,
      longestStreak: 0,
      lastStreakDate: null,

      // Achievements unlocked
      achievements: [],

      // Time spent (in seconds)
      totalTimeSpent: 0
    };
  }

  /**
   * Load stats from localStorage
   */
  loadStats() {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      try {
        return { ...this.getDefaultStats(), ...JSON.parse(saved) };
      } catch (e) {
        console.warn('Failed to load stats, using defaults');
        return this.getDefaultStats();
      }
    }
    return this.getDefaultStats();
  }

  /**
   * Save stats to localStorage
   */
  saveStats() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.stats));
    } catch (e) {
      console.warn('Failed to save stats');
    }
  }

  /**
   * Initialize - record visit, update streaks
   */
  init() {
    const now = new Date();
    const today = now.toDateString();

    // First visit ever
    if (!this.stats.firstVisit) {
      this.stats.firstVisit = now.toISOString();
    }

    // Update streak
    if (this.stats.lastStreakDate) {
      const lastDate = new Date(this.stats.lastStreakDate);
      const daysDiff = Math.floor((now - lastDate) / (1000 * 60 * 60 * 24));

      if (daysDiff === 0) {
        // Same day, streak continues
      } else if (daysDiff === 1) {
        // Consecutive day
        this.stats.currentStreak++;
        this.stats.lastStreakDate = today;
      } else {
        // Streak broken
        this.stats.currentStreak = 1;
        this.stats.lastStreakDate = today;
      }
    } else {
      // First visit starts streak
      this.stats.currentStreak = 1;
      this.stats.lastStreakDate = today;
    }

    // Update longest streak
    if (this.stats.currentStreak > this.stats.longestStreak) {
      this.stats.longestStreak = this.stats.currentStreak;
    }

    // Record visit
    this.stats.totalVisits++;
    this.stats.lastVisit = now.toISOString();

    // Start time tracking
    this.startTimeTracking();

    this.saveStats();
  }

  /**
   * Track time spent on page
   */
  startTimeTracking() {
    // Update every 10 seconds
    setInterval(() => {
      this.stats.totalTimeSpent += 10;
      this.saveStats();
    }, 10000);

    // Also save on page unload
    window.addEventListener('beforeunload', () => {
      this.saveStats();
    });
  }

  /**
   * Record a click
   */
  recordClick() {
    this.stats.totalClicks++;
    this.saveStats();
    return this.stats.totalClicks;
  }

  /**
   * Record a drag
   */
  recordDrag() {
    this.stats.totalDrags++;
    this.saveStats();
    return this.stats.totalDrags;
  }

  /**
   * Unlock achievement
   */
  unlockAchievement(id) {
    if (!this.stats.achievements.includes(id)) {
      this.stats.achievements.push(id);
      this.saveStats();
      return true;
    }
    return false;
  }

  /**
   * Check if achievement is unlocked
   */
  hasAchievement(id) {
    return this.stats.achievements.includes(id);
  }

  /**
   * Get formatted stats for display
   */
  getDisplayStats() {
    return {
      visits: this.stats.totalVisits,
      clicks: this.stats.totalClicks,
      drags: this.stats.totalDrags,
      streak: this.stats.currentStreak,
      longestStreak: this.stats.longestStreak,
      timeSpent: this.formatTime(this.stats.totalTimeSpent)
    };
  }

  /**
   * Format seconds into human readable time
   */
  formatTime(seconds) {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
  }

  /**
   * Check if this is a returning visitor
   */
  isReturningVisitor() {
    return this.stats.totalVisits > 1;
  }

  /**
   * Get days since first visit
   */
  getDaysSinceFirstVisit() {
    if (!this.stats.firstVisit) return 0;
    const first = new Date(this.stats.firstVisit);
    const now = new Date();
    return Math.floor((now - first) / (1000 * 60 * 60 * 24));
  }
}

// Export
window.StatsManager = StatsManager;
