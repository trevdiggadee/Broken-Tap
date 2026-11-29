/*
 * TURN ORDER — pure helpers over the game state.
 * Players go in the order entered on the menu; every player gets exactly one turn per round.
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});

  function totalTurns(state) { return state.rounds * state.players.length; }

  function currentPlayer(state) {
    return state.players[Math.min(state.turnIndex, totalTurns(state) - 1) % state.players.length];
  }

  /** 1-based round number for the current turn. */
  function round(state) {
    const idx = Math.min(state.turnIndex, totalTurns(state) - 1);
    return Math.floor(idx / state.players.length) + 1;
  }

  function isLastTurn(state) { return state.turnIndex >= totalTurns(state) - 1; }

  /** Player whose turn comes next, or null when the current turn is the last one. */
  function nextPlayer(state) {
    if (isLastTurn(state)) return null;
    return state.players[(state.turnIndex + 1) % state.players.length];
  }

  NTE.Turns = {
    totalTurns: totalTurns,
    currentPlayer: currentPlayer,
    round: round,
    isLastTurn: isLastTurn,
    nextPlayer: nextPlayer
  };
})(typeof window !== 'undefined' ? window : globalThis);
