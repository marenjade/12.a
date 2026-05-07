let pianoKeys = [];
let activeNotes = [];
let heldKeys = {};
let washColor;
let washAmount = 0;

const keyData = [
  { key: 'a', midi: 60, color: '#c9ded4', name: 'C' },
  { key: 's', midi: 62, color: '#d9cfec', name: 'D' },
  { key: 'd', midi: 64, color: '#f1d0c8', name: 'E' },
  { key: 'f', midi: 65, color: '#d7e6a8', name: 'F' },
  { key: 'g', midi: 67, color: '#c9d9f0', name: 'G' },
  { key: 'h', midi: 69, color: '#f0d8a8', name: 'A' },
  { key: 'j', midi: 71, color: '#e9c6d3', name: 'B' },
  { key: 'k', midi: 72, color: '#bfe3df', name: 'C' },
];

function setup() {
  const canvas = createCanvas(920, 520);
  canvas.parent('sketch');
  textAlign(CENTER, CENTER);
  textFont('Quicksand');
  washColor = color('#eef4fb');
  makePiano();
}

function draw() {
  const baseColor = color('#eef4fb');
  const currentWash = lerpColor(baseColor, washColor, washAmount);
  background(currentWash);
  washAmount = max(0, washAmount - 0.012);

  drawKeyboard();
  drawChordGuide();
  drawActiveNotes();
}

function makePiano() {
  pianoKeys = [];

  const startX = 140;
  const startY = 160;
  const keyWidth = 80;
  const keyHeight = 230;

  for (let i = 0; i < keyData.length; i++) {
    pianoKeys.push({
      ...keyData[i],
      x: startX + i * keyWidth,
      y: startY,
      w: keyWidth,
      h: keyHeight,
      freq: midiToFreq(keyData[i].midi),
      chord: makeMajorChord(keyData[i].midi),
      pressed: 0,
    });
  }
}

function makeMajorChord(rootMidi) {
return [midiToFreq(rootMidi), midiToFreq(rootMidi + 4), midiToFreq(rootMidi + 7)];
}

function drawKeyboard() {
for (let i = 0; i < pianoKeys.length; i++) {
drawPianoKey(pianoKeys[i]);
}
}

function drawPianoKey(keyInfo) {
const isHovered = mouseX > keyInfo.x && mouseX < keyInfo.x + keyInfo.w && mouseY > keyInfo.y && mouseY < keyInfo.y + keyInfo.h;
const isActive = keyInfo.pressed > 0 || (keyInfo.key && heldKeys[keyInfo.key]);

stroke('#17211f');
strokeWeight(1.5);

fill(isActive || isHovered ? lightenColor(keyInfo.color) : keyInfo.color);

rectMode(CORNER);
rect(keyInfo.x, keyInfo.y, keyInfo.w, keyInfo.h, 0, 0, 10, 10);

keyInfo.pressed = max(0, keyInfo.pressed - 4);
}

function drawChordGuide() {
noStroke();
fill('#17211f');
textSize(16);
text('Keyboard chords', width / 2, 438);

const chordKeys = pianoKeys.filter((keyInfo) => keyInfo.key);

for (let i = 0; i < chordKeys.length; i++) {
const keyInfo = chordKeys[i];
const x = keyInfo.x + keyInfo.w / 2;
const active = heldKeys[keyInfo.key];

fill(active ? lightenColor(keyInfo.color) : keyInfo.color);
circle(x, 492, 34);

fill('#17211f');
textSize(14);
text(keyInfo.key.toUpperCase(), x, 492);
}
}

function lightenColor(colorValue) {
const colorObject = color(colorValue);
return color(
min(red(colorObject) + 24, 255),
min(green(colorObject) + 24, 255),
min(blue(colorObject) + 24, 255),
);
}

function mousePressed() {
userStartAudio();
const keyInfo = keyAtMouse();

if (keyInfo) {
triggerKey(keyInfo);
}
}

function keyPressed() {
userStartAudio();

const pressedKey = pianoKeys.find((keyInfo) => keyInfo.key === key.toLowerCase());

if (pressedKey && !heldKeys[pressedKey.key]) {
heldKeys[pressedKey.key] = true;
triggerChord(pressedKey);
}

return false;
}

function keyReleased() {
heldKeys[key.toLowerCase()] = false;
}

function keyAtMouse() {
for (let i = 0; i < pianoKeys.length; i++) {
const keyInfo = pianoKeys[i];

if (mouseX > keyInfo.x && mouseX < keyInfo.x + keyInfo.w && mouseY > keyInfo.y && mouseY < keyInfo.y + keyInfo.h) {
return keyInfo;
}
}

return null;
}

function triggerKey(keyInfo) {
keyInfo.pressed = 100;
playNote(keyInfo.freq);
addVisual(keyInfo.x + keyInfo.w / 2, keyInfo.y - 40, keyInfo.color, 44);
}

function triggerChord(keyInfo) {
keyInfo.pressed = 100;
playChord(keyInfo.chord);
washColor = color(keyInfo.color);
washAmount = 0.42;
}

function playNote(freq) {
const osc = new p5.Oscillator('triangle');
const env = new p5.Envelope();

env.setADSR(0.02, 0.1, 0.18, 0.4);
env.setRange(0.22, 0);

osc.freq(freq);
osc.amp(0);
osc.start();
env.play(osc);

setTimeout(() => {
osc.stop();
}, 750);
}

function playChord(frequencies) {
for (let i = 0; i < frequencies.length; i++) {
const osc = new p5.Oscillator('sine');
const env = new p5.Envelope();

env.setADSR(0.04, 0.45, 0.22, 1.8);
env.setRange(0.1, 0);

osc.freq(frequencies[i]);
osc.amp(0);
osc.start();
env.play(osc);

setTimeout(() => {
osc.stop();
}, 2600);
}
}

function addVisual(x, y, colorValue, size) {
activeNotes.push({
x,
y,
color: colorValue,
size,
life: 100,
});
}

function drawActiveNotes() {
for (let i = activeNotes.length - 1; i >= 0; i--) {
const note = activeNotes[i];
noStroke();
const noteColor = color(note.color);
fill(red(noteColor), green(noteColor), blue(noteColor), note.life * 2.4);
circle(note.x, note.y, note.size);
note.size *= 0.985;
note.life -= 1.8;

if (note.life <= 0) {
activeNotes.splice(i, 1);
}
}
}