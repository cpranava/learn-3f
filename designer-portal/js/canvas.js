// canvas.js — Fabric setup + actions

let canvas;
let guide;
let pencilActive = false;

// ——— init ———
export function initCanvas() {
  canvas = new fabric.Canvas('c', {
    backgroundColor: 'transparent',
    preserveObjectStacking: true
  });

  // Safe-area guide (non-interactive)
  guide = new fabric.Rect({
    left: 50, top: 50, width: 900, height: 600,
    fill: 'rgba(0,0,0,0)', stroke: '#94a3b8', strokeDashArray: [6,6],
    selectable: false, evented: false, excludeFromExport: true
  });
  canvas.add(guide);

  // Pencil brush defaults
  canvas.freeDrawingBrush.width = 3;
  // Use the current picker value at startup
  const picker = document.getElementById('colorSelector');
  canvas.freeDrawingBrush.color = (picker && picker.value) ? picker.value : '#000000';
  canvas.isDrawingMode = false;

  // Selection color sync
  canvas.on('selection:created', updateColorInputFromSelection);
  canvas.on('selection:updated', updateColorInputFromSelection);

  // Global delete key
  document.addEventListener('keydown', (e) => {
    if (isTypingTarget(document.activeElement)) return;
    if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      deleteSelected();
    }
  });

  // Arrow keys nudge; Shift = 10px
  window.addEventListener('keydown', (e) => {
    const o = activeObj(); if (!o) return;
    const step = e.shiftKey ? 10 : 1;
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) e.preventDefault();
    if (e.key === 'ArrowLeft')  o.left  -= step;
    if (e.key === 'ArrowRight') o.left  += step;
    if (e.key === 'ArrowUp')    o.top   -= step;
    if (e.key === 'ArrowDown')  o.top   += step;
    canvas.requestRenderAll();
  });

  return canvas;
}

// ——— helpers ———
export const getCanvas = () => canvas;
const activeObj = () => canvas.getActiveObject();

const isTypingTarget = (el) => {
  if (!el) return false;
  const tag = el.tagName ? el.tagName.toLowerCase() : '';
  return tag === 'input' || tag === 'textarea' || el.isContentEditable;
};

export function addAndFocus(obj) {
  canvas.add(obj);
  canvas.setActiveObject(obj);
  canvas.requestRenderAll();
}

export function deleteSelected() {
  const active = canvas.getActiveObject();
  if (!active) return;

  if (active.type === 'activeSelection') {
    active.getObjects().forEach(obj => canvas.remove(obj));
  } else {
    canvas.remove(active);
  }
  canvas.discardActiveObject();
  canvas.requestRenderAll();
}

// ——— drawing tools ———
export function addText() {
  addAndFocus(new fabric.Textbox('Hello Shirt', {
    left: 120, top: 120, fontSize: 48, fill: '#111', fontFamily: 'Inter',
    borderColor:'#3b82f6', cornerColor:'#3b82f6'
  }));
}

export function addRect() {
  addAndFocus(new fabric.Rect({ left: 140, top: 240, width: 220, height: 140, fill: '#FF5A5F' }));
}

export function addCircle() {
  addAndFocus(new fabric.Circle({ left: 420, top: 230, radius: 70, fill: '#111827' }));
}

export function addImageFromFile(file) {
  if (!file) return;
  const url = URL.createObjectURL(file);
  fabric.Image.fromURL(url, (img) => {
    img.set({ left: 300, top: 150, scaleX: 0.5, scaleY: 0.5 });
    addAndFocus(img);
    URL.revokeObjectURL(url);
  }, { crossOrigin: 'anonymous' });
}

export function bringForward() {
  const o = activeObj(); if (!o) return;
  canvas.bringForward(o); canvas.requestRenderAll();
}

export function sendBackward() {
  const o = activeObj(); if (!o) return;
  canvas.sendBackwards(o); canvas.requestRenderAll();
}

export function lockSelected() {
  const o = activeObj(); if (!o) return;
  o.lockMovementX = o.lockMovementY = o.lockScalingX = o.lockScalingY = o.lockRotation = true;
  o.hasControls = false; o.selectable = false;
  canvas.discardActiveObject();
  canvas.requestRenderAll();
}

export function unlockAll() {
  canvas.getObjects().forEach(o => {
    if (o !== guide) {
      o.lockMovementX = o.lockMovementY = o.lockScalingX = o.lockScalingY = o.lockRotation = false;
      o.hasControls = true; o.selectable = true;
    }
  });
  canvas.requestRenderAll();
}

// ——— fill color (selected object) ———
// ——— unified color for pencil + selected object ———
export function setActiveFillColor(hex) {
  // 1) Always update the pencil brush
  if (!canvas.freeDrawingBrush) {
    canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
  }
  canvas.freeDrawingBrush.color = hex;

  // 2) Update selected object's fill if applicable
  const o = canvas.getActiveObject();
  if (o && 'set' in o && 'fill' in o) {
    o.set('fill', hex);
  }
  canvas.requestRenderAll();
}


function updateColorInputFromSelection() {
  const o = activeObj();
  const color = (o && o.fill) ? o.fill : canvas.freeDrawingBrush.color || '#111111';
  const input = document.getElementById('colorSelector');
  if (input) input.value = color;
}

// ——— pencil/free-draw ———
export function togglePencilMode() {
  pencilActive = !pencilActive;
  canvas.isDrawingMode = pencilActive;
  const picker = document.getElementById('colorSelector');
  if (picker && picker.value) canvas.freeDrawingBrush.color = picker.value;
  return pencilActive;
}

export function setBrushThickness(px) {
  canvas.freeDrawingBrush.width = Number(px) || 1;
}
