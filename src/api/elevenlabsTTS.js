// ElevenLabs TTS API utility
// Usage: import { speakText } from './elevenlabsTTS';
// Call speakText(text) to play audio for the given text

const ELEVENLABS_API_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY; // Loaded from .env file
const VOICE_ID = 'EXAVITQu4vr4xnSDxMaL'; // Default voice, you can change this

let currentAudio = null;

// speakText now accepts optional callbacks: { onPlay, onPause, onEnd }
export async function speakText(text, { onPlay, onPause, onEnd } = {}) {
  // Read-aloud is optional: without a key, skip the request instead of failing
  if (!ELEVENLABS_API_KEY) {
    console.warn('Read-aloud is off: set VITE_ELEVENLABS_API_KEY to enable it.');
    return;
  }
  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': ELEVENLABS_API_KEY,
      },
      body: JSON.stringify({
        text,
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.5,
        },
      }),
    });
    if (!response.ok) throw new Error('TTS API error');
    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    currentAudio = new Audio(audioUrl);
    if (onPlay) currentAudio.addEventListener('play', onPlay);
    if (onPause) currentAudio.addEventListener('pause', onPause);
    if (onEnd) currentAudio.addEventListener('ended', onEnd);
    // play() rejects if the browser blocks audio; report it like other errors
    await currentAudio.play();
  } catch (err) {
    console.error('Error with ElevenLabs TTS:', err);
  }
}

export function pauseSpeech() {
  if (currentAudio && !currentAudio.paused) {
    currentAudio.pause();
  }
}

export function resumeSpeech() {
  if (currentAudio && currentAudio.paused) {
    currentAudio.play();
  }
}
