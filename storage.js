/*
 * Safe localStorage wrapper. Never throws (private mode / blocked storage just means "no saving").
 */
(function (g) {
  'use strict';
  const NTE = (g.NTE = g.NTE || {});

  function store() {
    try { return g.localStorage || null; } catch (e) { return null; }
  }

  NTE.Storage = {
    load: function (key) {
      try {
        const s = store();
        if (!s) return null;
        const raw = s.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch (e) { return null; }
    },
    save: function (key, value) {
      try {
        const s = store();
        if (!s) return false;
        s.setItem(key, JSON.stringify(value));
        return true;
      } catch (e) { return false; }
    },
    remove: function (key) {
      try { const s = store(); if (s) s.removeItem(key); } catch (e) { /* ignore */ }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
