const SOUND_STORAGE_KEY = "transitads_notification_sound";
const CHIME_COOLDOWN_MS = 350;

let sharedAudioCtx = null;
let lastPlayedAt = 0;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

export function getStoredNotificationSoundEnabled() {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(SOUND_STORAGE_KEY);
    return raw !== "false";
  } catch {
    return true;
  }
}

export function setStoredNotificationSoundEnabled(enabled) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "true" : "false");
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function scheduleTone(ctx, startTime, freq, duration, peakGain) {
  const osc = ctx.createOscillator();
  const harmonicOsc = ctx.createOscillator();
  const gainNode = ctx.createGain();
  const harmonicGain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, startTime);

  // Gentle octave overtone at very low amplitude for warmth
  harmonicOsc.type = "sine";
  harmonicOsc.frequency.setValueAtTime(freq * 2, startTime);

  gainNode.gain.setValueAtTime(0.0001, startTime);
  gainNode.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.018);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  harmonicGain.gain.setValueAtTime(0.0001, startTime);
  harmonicGain.gain.exponentialRampToValueAtTime(peakGain * 0.18, startTime + 0.016);
  harmonicGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.7);

  osc.connect(gainNode);
  harmonicOsc.connect(harmonicGain);
  harmonicGain.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(startTime);
  harmonicOsc.start(startTime);
  osc.stop(startTime + duration + 0.02);
  harmonicOsc.stop(startTime + duration + 0.02);
}

/**
 * Play a soft, non-intrusive ascending two-tone notification chime.
 * Automatically throttles back-to-back triggers and respects the persisted toggle.
 */
export function playNotificationSound(options = {}) {
  const { force = false, bypassCooldown = false } = options;

  if (!force && !getStoredNotificationSoundEnabled()) {
    return false;
  }

  const nowMs = Date.now();
  if (!bypassCooldown && nowMs - lastPlayedAt < CHIME_COOLDOWN_MS) {
    return false;
  }

  try {
    const ctx = getAudioContext();
    if (!ctx) return false;

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime + 0.01;
    // Soft C6 -> G6 interval chime with gentle envelope
    scheduleTone(ctx, now, 587.33, 0.24, 0.065);
    scheduleTone(ctx, now + 0.095, 880, 0.36, 0.075);

    lastPlayedAt = nowMs;
    return true;
  } catch {
    return false;
  }
}
