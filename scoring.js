/*
 * SCORING — pure functions. Change the rules in config.js (POINTS_CORRECT, POINTS_INCORRECT, HINT_PENALTY).
 * Player stats shape: { id, name, score, correct, incorrect, hints }
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});
  const CFG = NTE.CONFIG;

  /** Points earned for one turn. */
  function pointsFor(outcome, hintUsed) {
    let pts = outcome === 'correct' ? CFG.POINTS_CORRECT : CFG.POINTS_INCORRECT;
    if (outcome === 'correct' && hintUsed && CFG.HINT_PENALTY) pts = Math.max(0, pts - CFG.HINT_PENALTY);
    return pts;
  }

  /** Record a turn on a player. Returns points awarded. */
  function apply(player, outcome, hintUsed) {
    const pts = pointsFor(outcome, hintUsed);
    player.score += pts;
    if (outcome === 'correct') player.correct += 1; else player.incorrect += 1;
    return pts;
  }

  /** Undo a previously applied turn ({ outcome, points }). */
  function revert(player, record) {
    player.score -= record.points;
    if (record.outcome === 'correct') player.correct -= 1; else player.incorrect -= 1;
  }

  /** Accuracy 0–100 (rounded), 0 when no turns were taken. */
  function accuracy(player) {
    const total = player.correct + player.incorrect;
    return total ? Math.round((player.correct / total) * 100) : 0;
  }

  /**
   * Leaderboard: sorted by score (desc), ties keep entry order and share a rank (1, 1, 3 ...).
   * Returns [{ player, rank, accuracy }].
   */
  function ranking(players) {
    const sorted = players
      .map(function (p, i) { return { player: p, order: i }; })
      .sort(function (a, b) { return b.player.score - a.player.score || a.order - b.order; });
    let rank = 0;
    return sorted.map(function (entry, i) {
      if (i === 0 || entry.player.score !== sorted[i - 1].player.score) rank = i + 1;
      return { player: entry.player, rank: rank, accuracy: accuracy(entry.player) };
    });
  }

  /** All players sharing the top score (more than one = tie). */
  function winners(players) {
    const board = ranking(players);
    return board.filter(function (e) { return e.rank === 1; }).map(function (e) { return e.player; });
  }

  NTE.Scoring = { pointsFor: pointsFor, apply: apply, revert: revert, accuracy: accuracy, ranking: ranking, winners: winners };
})(typeof window !== 'undefined' ? window : globalThis);
