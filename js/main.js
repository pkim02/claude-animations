/**
 * Main entry point
 * Initialize Claw'd and all systems
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize stats first (foundation for other systems)
  const stats = new StatsManager();

  // Initialize Claw'd
  const clawd = new Clawd('clawd');

  // Initialize idle behaviors
  const idleBehaviors = new IdleBehaviors(clawd);

  // Initialize easter eggs with stats
  const easterEggs = new EasterEggs(clawd, stats);

  // Initialize mini-games with stats
  const miniGames = new MiniGames(clawd, stats);

  // Customized greeting based on stats
  setTimeout(() => {
    let greeting;

    if (stats.isReturningVisitor()) {
      // Returning visitor
      if (stats.stats.currentStreak > 1) {
        greeting = `${stats.stats.currentStreak} day streak!`;
      } else {
        greeting = clawd.getEncouragingMessage('returning');
      }
    } else {
      // First visit - time-based greeting
      greeting = clawd.getEncouragingMessage('timeOfDay');
    }

    clawd.showSpeech(greeting, 2500);
    clawd.jump();
    clawd.setMood('happy');

    setTimeout(() => {
      clawd.setMood('normal');
    }, 2000);
  }, 700);

  // Make globally accessible for debugging
  window.clawd = clawd;
  window.idleBehaviors = idleBehaviors;
  window.easterEggs = easterEggs;
  window.miniGames = miniGames;
  window.stats = stats;

  console.log("Claw'd is ready!");
  console.log('Try:');
  console.log('- Move your mouse around');
  console.log('- Click on Claw\'d');
  console.log('- Triple-click for a surprise');
  console.log('- Wait and watch idle behaviors');
  console.log('- Konami code: ↑↑↓↓←→←→BA');
  console.log('- Type "play" or "game" for Rock-Paper-Scissors');
  console.log('- Shift+double-click for mini-game');
});
