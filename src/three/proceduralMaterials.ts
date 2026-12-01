import * as THREE from 'three';

export interface ProceduralTextureSet {
  gridTexture: THREE.CanvasTexture;
  metalRoughnessTexture: THREE.CanvasTexture;
  contactShadowTexture: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Calibrated architectural drafting grid texture (SRGB)
  const gridCanvas = document.createElement('canvas');
  gridCanvas.width = 1024;
  gridCanvas.height = 1024;
  const gCtx = gridCanvas.getContext('2d')!;

  gCtx.fillStyle = '#0f172a';
  gCtx.fillRect(0, 0, 1024, 1024);

  // Subtle radial studio vignette on base
  const radGrad = gCtx.createRadialGradient(512, 512, 40, 512, 512, 512);
  radGrad.addColorStop(0, '#1e293b');
  radGrad.addColorStop(0.7, '#0f172a');
  radGrad.addColorStop(1, '#090f1d');
  gCtx.fillStyle = radGrad;
  gCtx.fillRect(0, 0, 1024, 1024);

  // Minor grid lines (every 32px)
  gCtx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  gCtx.lineWidth = 1;
  for (let i = 0; i <= 1024; i += 32) {
    gCtx.beginPath();
    gCtx.moveTo(i, 0);
    gCtx.lineTo(i, 1024);
    gCtx.stroke();

    gCtx.beginPath();
    gCtx.moveTo(0, i);
    gCtx.lineTo(1024, i);
    gCtx.stroke();
  }

  // Major grid lines (every 128px)
  gCtx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  gCtx.lineWidth = 1.5;
  for (let i = 0; i <= 1024; i += 128) {
    gCtx.beginPath();
    gCtx.moveTo(i, 0);
    gCtx.lineTo(i, 1024);
    gCtx.stroke();

    gCtx.beginPath();
    gCtx.moveTo(0, i);
    gCtx.lineTo(1024, i);
    gCtx.stroke();
  }

  // Concentric calibration rings
  gCtx.strokeStyle = 'rgba(245, 158, 11, 0.22)';
  gCtx.lineWidth = 1.5;
  for (const r of [180, 340, 480]) {
    gCtx.beginPath();
    gCtx.arc(512, 512, r, 0, Math.PI * 2);
    gCtx.stroke();
  }

  // Degree tick marks around outer circle
  gCtx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const inner = deg % 30 === 0 ? 458 : deg % 15 === 0 ? 468 : 474;
    const outer = 482;
    gCtx.lineWidth = deg % 30 === 0 ? 2 : 1;
    gCtx.beginPath();
    gCtx.moveTo(512 + Math.cos(rad) * inner, 512 + Math.sin(rad) * inner);
    gCtx.lineTo(512 + Math.cos(rad) * outer, 512 + Math.sin(rad) * outer);
    gCtx.stroke();
  }

  const gridTexture = new THREE.CanvasTexture(gridCanvas);
  gridTexture.colorSpace = THREE.SRGBColorSpace;
  gridTexture.anisotropy = maxAnisotropy;

  // 2. Brushed metal linear roughness map (NoColorSpace)
  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = 256;
  metalCanvas.height = 256;
  const mCtx = metalCanvas.getContext('2d')!;
  mCtx.fillStyle = '#555555';
  mCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const v = 60 + Math.floor(Math.sin(y * 0.7) * 20 + (y % 3) * 14);
    mCtx.fillStyle = `rgb(${v},${v},${v})`;
    mCtx.fillRect(0, y, 256, 1);
  }
  const metalRoughnessTexture = new THREE.CanvasTexture(metalCanvas);
  metalRoughnessTexture.wrapS = THREE.RepeatWrapping;
  metalRoughnessTexture.wrapT = THREE.RepeatWrapping;
  metalRoughnessTexture.anisotropy = maxAnisotropy;

  // 3. Soft radial contact shadow texture
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
  sGrad.addColorStop(0, 'rgba(2, 6, 23, 0.75)');
  sGrad.addColorStop(0.55, 'rgba(2, 6, 23, 0.32)');
  sGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 256, 256);
  const contactShadowTexture = new THREE.CanvasTexture(shadowCanvas);
  contactShadowTexture.colorSpace = THREE.SRGBColorSpace;

  return {
    gridTexture,
    metalRoughnessTexture,
    contactShadowTexture,
    dispose: () => {
      gridTexture.dispose();
      metalRoughnessTexture.dispose();
      contactShadowTexture.dispose();
    },
  };
}
