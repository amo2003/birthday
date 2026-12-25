import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Melody reference: IMSLP, "Happy Birthday to You (Hill, Mildred)",
// revised score dated 1922 or before; tune first appeared in 1893 as
// "Good Morning to All".
const rate = 44100;
const beat = 60 / 106;
const melody = [
  [67,.5],[67,.5],[69,1],[67,1],[72,1],[71,2],
  [67,.5],[67,.5],[69,1],[67,1],[74,1],[72,2],
  [67,.5],[67,.5],[79,1],[76,1],[72,1],[71,1],[69,2],
  [77,.5],[77,.5],[76,1],[72,1],[74,1],[72,2],
];
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
const melodySeconds = melody.reduce((sum, [, beats]) => sum + beats * beat, 0);
const length = Math.ceil((melodySeconds + 1) * rate);
const samples = new Float32Array(length);
function addNote(midi, start, seconds, volume) {
  const f = hz(midi), end = Math.min(length, Math.ceil((start + seconds) * rate));
  for (let i = Math.ceil(start * rate); i < end; i++) {
    const t = (i / rate) - start;
    const env = Math.min(1, t / .012) * Math.exp(-2.6 * t / seconds);
    samples[i] += volume * env * (Math.sin(2*Math.PI*f*t) + .34*Math.sin(4*Math.PI*f*t) + .14*Math.sin(6*Math.PI*f*t) + .06*Math.sin(8*Math.PI*f*t));
  }
}
let cursor = 0;
for (const [pitch, beats] of melody) {
  const seconds = beats * beat;
  addNote(pitch, cursor, seconds * .96, .82);
  cursor += seconds;
}
const chords = [[60,64,67],[60,64,67],[65,69,72],[60,64,67],[65,69,72],[60,64,67],[67,71,74],[60,64,67]];
chords.forEach((chord, bar) => chord.forEach(pitch => addNote(pitch, bar * 3 * beat, 3 * beat, .105)));
for (let i = Math.ceil(melodySeconds * rate); i < length; i++) {
  const back = i - Math.round(.18 * rate);
  if (back >= 0) samples[i] += samples[back] * .22;
}
let peak = 0;
for (const value of samples) peak = Math.max(peak, Math.abs(value));
peak ||= 1;
const dataSize = samples.length * 2;
const wav = Buffer.alloc(44 + dataSize);
wav.write('RIFF', 0); wav.writeUInt32LE(36 + dataSize, 4); wav.write('WAVE', 8);
wav.write('fmt ', 12); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22); wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28);
wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(dataSize, 40);
for (let i = 0; i < samples.length; i++) wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i] * .88 / peak)) * 32767), 44 + i * 2);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(root, 'public/song.wav');
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, wav);
console.log(`Wrote ${output} (${(length / rate).toFixed(1)}s)`);
