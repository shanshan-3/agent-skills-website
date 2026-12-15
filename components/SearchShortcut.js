'use client';

import { useEffect } from 'react';
import { SEARCH_INPUT_SELECTOR } from '../lib/search-input';

export default function SearchShortcut() {
  useEffect(() => {
    function onKey(e) {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const input = document.querySelector(SEARCH_INPUT_SELECTOR);
      if (!input) return;
      e.preventDefault();
      input.focus();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return null;
}
