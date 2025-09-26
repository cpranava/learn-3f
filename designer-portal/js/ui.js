// ui.js — bind DOM controls to canvas actions
import {
  initCanvas, addText, addRect, addCircle, addImageFromFile,
  bringForward, sendBackward, lockSelected, unlockAll,
  setActiveFillColor, togglePencilMode, setBrushThickness
} from './canvas.js';

export function initUI() {
  initCanvas();

  // Buttons
  document.getElementById('addText').addEventListener('click', addText);
  document.getElementById('addRect').addEventListener('click', addRect);
  document.getElementById('addCircle').addEventListener('click', addCircle);

  // Image upload
  const imgInput = document.getElementById('imgFile');
  imgInput.addEventListener('change', (e) => {
    addImageFromFile(e.target.files[0]);
    e.target.value = '';
  });

  // Z-order + lock
  document.getElementById('bringFwd').addEventListener('click', bringForward);
  document.getElementById('sendBack').addEventListener('click', sendBackward);
  document.getElementById('lock')    .addEventListener('click', lockSelected);
  document.getElementById('unlock')  .addEventListener('click', unlockAll);

  const colorSel = document.getElementById('colorSelector');
  const onColor = (e) => setActiveFillColor(e.target.value);
  colorSel.addEventListener('input', onColor);
  colorSel.addEventListener('change', onColor);

  // Pencil mode toggle
  const pencilBtn = document.getElementById('pencilBtn');
  pencilBtn.addEventListener('click', () => {
    const on = togglePencilMode();
    pencilBtn.classList.toggle('active', on);
  });

  // Pencil thickness + live label
  const thickness = document.getElementById('thickness');
  const thicknessValue = document.getElementById('thicknessValue');
  thickness.addEventListener('input', (e) => {
    thicknessValue.textContent = e.target.value;
    setBrushThickness(e.target.value);
  });
}
