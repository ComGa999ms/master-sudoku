(() => {
    'use strict';

    const STORAGE_KEY = 'master-sudoku-sound';
    let enabled = true;
    let context = null;

    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'off') enabled = false;
    } catch (error) {
        /* Storage may be unavailable */
    }

    function ensureContext() {
        if (!enabled) return null;
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return null;
        if (!context) context = new AudioContextClass();
        if (context.state === 'suspended') {
            context.resume().catch(() => {});
        }
        return context;
    }

    function tone(frequency, start, duration, type = 'sine', volume = 0.025) {
        const ctx = ensureContext();
        if (!ctx) return;
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start(start);
        oscillator.stop(start + duration + 0.03);
    }

    function play(name) {
        if (!enabled) return;
        const ctx = ensureContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        switch (name) {
            case 'click':
                tone(520, now, 0.06, 'sine', 0.016);
                break;
            case 'select':
                tone(620, now, 0.08, 'triangle', 0.02);
                tone(820, now + 0.055, 0.11, 'triangle', 0.016);
                break;
            case 'correct':
                tone(660, now, 0.12, 'sine', 0.03);
                tone(880, now + 0.085, 0.18, 'sine', 0.026);
                break;
            case 'wrong':
                tone(220, now, 0.14, 'sawtooth', 0.018);
                tone(180, now + 0.11, 0.18, 'sawtooth', 0.015);
                break;
            case 'hint':
                tone(760, now, 0.08, 'sine', 0.018);
                tone(980, now + 0.065, 0.12, 'sine', 0.015);
                break;
            case 'pause':
                tone(440, now, 0.1, 'sine', 0.016);
                break;
            case 'win':
                [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
                    tone(freq, now + index * 0.11, 0.3, 'triangle', 0.03);
                });
                break;
            case 'error':
                [330, 262, 196].forEach((freq, index) => {
                    tone(freq, now + index * 0.13, 0.24, 'sawtooth', 0.02);
                });
                break;
            default:
                break;
        }
    }

    function setEnabled(value) {
        enabled = Boolean(value);
        try {
            localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
        } catch (error) {
            /* ignore */
        }
    }

    function toggle() {
        setEnabled(!enabled);
        if (enabled) play('click');
        return enabled;
    }

    function isEnabled() {
        return enabled;
    }

    window.SudokuSound = { play, toggle, setEnabled, isEnabled };
})();
