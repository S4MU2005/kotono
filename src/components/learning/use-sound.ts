"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Sons curtos gerados no navegador (Web Audio API), sem arquivos de áudio.
 * - stamp: batida seca de carimbo (acerto)
 * - miss: dois tons suaves descendo (erro, nunca punitivo)
 * - complete: três notas leves (aula concluída)
 * A preferência fica no aparelho (localStorage "kotono-sound").
 */
export type SoundName = "stamp" | "miss" | "complete";

const KEY = "kotono-sound";
const listeners = new Set<() => void>();
let ctx: AudioContext | null = null;

function enabled() {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(KEY) !== "off";
}

export function setSoundEnabled(on: boolean) {
  if (on) localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, "off");
  listeners.forEach((l) => l());
}

function audio() {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(a: AudioContext, freq: number, start: number, duration: number, volume: number, type: OscillatorType = "sine") {
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(a.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

function play(name: SoundName) {
  const a = audio();
  const t = a.currentTime;
  if (name === "stamp") {
    // Batida: ruído curto filtrado + um grave rápido.
    const buffer = a.createBuffer(1, a.sampleRate * 0.08, a.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    const noise = a.createBufferSource();
    noise.buffer = buffer;
    const filter = a.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    const gain = a.createGain();
    gain.gain.value = 0.5;
    noise.connect(filter).connect(gain).connect(a.destination);
    noise.start(t);
    tone(a, 140, t, 0.12, 0.35);
    tone(a, 880, t + 0.06, 0.18, 0.06, "triangle");
  } else if (name === "miss") {
    tone(a, 392, t, 0.16, 0.08);
    tone(a, 330, t + 0.12, 0.22, 0.07);
  } else {
    tone(a, 523, t, 0.25, 0.08, "triangle");
    tone(a, 659, t + 0.12, 0.25, 0.08, "triangle");
    tone(a, 784, t + 0.24, 0.4, 0.09, "triangle");
  }
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useSound() {
  const on = useSyncExternalStore(subscribe, enabled, () => false);
  const playSound = useCallback((name: SoundName) => {
    if (!enabled()) return;
    try {
      play(name);
    } catch {
      // Sem Web Audio: segue em silêncio.
    }
  }, []);
  return { enabled: on, play: playSound, setEnabled: setSoundEnabled };
}
