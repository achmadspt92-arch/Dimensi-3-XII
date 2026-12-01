import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CameraPreset,
  GeometryAnalysis,
  LabeledPoint,
  SimulationConfig,
  Vec3Tuple,
} from '../types/geometry';
import { buildSolidTopology } from './geometryMath';
import { createProceduralTextures } from './proceduralMaterials';

interface SpatialViewportProps {
  config: SimulationConfig;
  analysis: GeometryAnalysis;
  selectedVertexId: string | null;
  onSelectVertex: (point: LabeledPoint | null) => void;
}

// Pre-allocated scratch math helpers (zero GC inside animation/render loops)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _proj = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function makeCylinderBetween(
  a: Vec3Tuple,
  b: Vec3Tuple,
  radius: number,
  material: THREE.Material
): THREE.Mesh | null {
  _vA.set(a.x, a.y, a.z);
  _vB.set(b.x, b.y, b.z);
  _dir.subVectors(_vB, _vA);
  const length = _dir.length();
  if (length < 1e-4) return null;

  _vMid.addVectors(_vA, _vB).multiplyScalar(0.5);
  _dir.normalize();
  _quat.setFromUnitVectors(_up, _dir);

  const geo = new THREE.CylinderGeometry(radius, radius, length, 14, 1);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.copy(_vMid);
  mesh.quaternion.copy(_quat);
  return mesh;
}

function disposeGroupChildren(group: THREE.Group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((node) => {
      const m = node as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material.dispose();
        }
      }
    });
  }
}

export const SpatialViewport: React.FC<SpatialViewportProps> = ({
  config,
  analysis,
  selectedVertexId,
  onSelectVertex,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelContainerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Refs synced without tearing down WebGL context
  const configRef = useRef(config);
  const analysisRef = useRef(analysis);
  const selectedVertexRef = useRef(selectedVertexId);
  const onSelectVertexRef = useRef(onSelectVertex);

  configRef.current = config;
  analysisRef.current = analysis;
  selectedVertexRef.current = selectedVertexId;
  onSelectVertexRef.current = onSelectVertex;

  // Imperative bridge into Three.js scene
  const engineRef = useRef<{
    rebuildScene: () => void;
    applyCameraPreset: (preset: CameraPreset) => void;
    requestRender: () => void;
  } | null>(null);

  // Initialize Three.js renderer & scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1120);
    scene.fog = new THREE.FogExp2(0x0b1120, 0.015);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 160);
    camera.position.set(10.5, 8.2, 11.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    // Studio Environment Reflection (mandatory on all devices)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Studio Lighting + Warm/Cool Contrast
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(9, 14, 10);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 40;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.95);
    rimLight.position.set(-9, 7, -10);
    scene.add(rimLight);

    // Procedural textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso);

    // =========================================================================
    // COMPOSITE LABORATORY PLINTH (Multi-part grounded stage at y <= 0)
    // =========================================================================
    const plinthGroup = new THREE.Group();
    scene.add(plinthGroup);

    // Part 1: Main slate base pedestal
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x131c31,
      roughness: 0.78,
      metalness: 0.14,
    });
    const baseCylinder = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.6, 0.36, 48), baseMat);
    baseCylinder.position.y = -0.2;
    baseCylinder.receiveShadow = true;
    plinthGroup.add(baseCylinder);

    // Part 2: Machined beveled aluminum collar (LatheGeometry)
    const lathePts = [
      new THREE.Vector2(8.15, -0.02),
      new THREE.Vector2(8.42, -0.02),
      new THREE.Vector2(8.48, -0.08),
      new THREE.Vector2(8.48, -0.22),
      new THREE.Vector2(8.22, -0.22),
    ];
    const collarGeo = new THREE.LatheGeometry(lathePts, 64);
    const collarMat = new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      roughness: 0.24,
      metalness: 0.88,
      roughnessMap: textures.metalRoughnessTexture,
      anisotropy: 0.7,
    });
    const collarMesh = new THREE.Mesh(collarGeo, collarMat);
    plinthGroup.add(collarMesh);

    // Part 3: Calibrated drafting grid top surface (polygonOffset avoids Z-fighting)
    const gridDiscMat = new THREE.MeshStandardMaterial({
      map: textures.gridTexture,
      roughness: 0.65,
      metalness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const gridDisc = new THREE.Mesh(new THREE.CircleGeometry(8.14, 64), gridDiscMat);
    gridDisc.rotation.x = -Math.PI / 2;
    gridDisc.position.y = -0.015;
    gridDisc.receiveShadow = true;
    plinthGroup.add(gridDisc);

    // Part 4: Soft radial contact shadow plane right beneath solid at y = -0.004
    const contactMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const contactPlane = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), contactMat);
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = -0.004;
    plinthGroup.add(contactPlane);

    // Part 5: 4 Cardinal brass orientation studs around plinth rim
    const studGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.08, 16);
    const studMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.28,
      metalness: 0.9,
    });
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      const stud = new THREE.Mesh(studGeo, studMat);
      stud.position.set(Math.cos(ang) * 8.32, 0.01, Math.sin(ang) * 8.32);
      plinthGroup.add(stud);
    }

    // Dynamic groups for solid & geometric analysis overlays
    const solidGroup = new THREE.Group();
    const analysisGroup = new THREE.Group();
    scene.add(solidGroup);
    scene.add(analysisGroup);

    // OrbitControls
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4;
    controls.maxDistance = 32;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 2.5, 0);

    // Smooth camera transition state
    const targetCamPos = new THREE.Vector3().copy(camera.position);
    const targetLookAt = new THREE.Vector3().copy(controls.target);
    let camTransitionActive = false;

    controls.addEventListener('start', () => {
      camTransitionActive = false;
    });

    // Click raycasting on layer 1 (vertex nodes)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let clickableMeshes: THREE.Mesh[] = [];

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved > 6) return; // Dragging orbit, not clicking
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const pt = hits[0].object.userData.pointData as LabeledPoint | undefined;
        if (pt) {
          onSelectVertexRef.current(pt);
          return;
        }
      }
      onSelectVertexRef.current(null);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    // Update projected HTML vertex labels directly in DOM (zero React re-renders!)
    const updateDomLabels = () => {
      const labelRoot = labelContainerRef.current;
      if (!labelRoot) return;
      const showLabels = configRef.current.showLabels;
      labelRoot.style.display = showLabels ? 'block' : 'none';
      if (!showLabels) return;

      const w = container.clientWidth;
      const h = container.clientHeight;
      const points = analysisRef.current.points;

      // Sync DOM node count cleanly
      while (labelRoot.children.length > points.length) {
        labelRoot.removeChild(labelRoot.lastChild!);
      }
      while (labelRoot.children.length < points.length) {
        const el = document.createElement('div');
        el.className =
          'absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded text-xs font-mono font-semibold pointer-events-none select-none border transition-colors';
        labelRoot.appendChild(el);
      }

      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        const el = labelRoot.children[i] as HTMLDivElement;
        _proj.set(pt.position.x, pt.position.y + 0.16, pt.position.z).project(camera);

        if (_proj.z > 1) {
          el.style.opacity = '0';
          continue;
        }
        el.style.opacity = '1';
        const sx = ((_proj.x + 1) / 2) * w;
        const sy = ((-_proj.y + 1) / 2) * h;
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;

        const isSel = selectedVertexRef.current === pt.id;
        el.textContent = pt.label;
        if (isSel) {
          el.style.backgroundColor = '#f59e0b';
          el.style.color = '#0f172a';
          el.style.borderColor = '#fef3c7';
        } else if (pt.role === 'movable') {
          el.style.backgroundColor = '#0284c7';
          el.style.color = '#ffffff';
          el.style.borderColor = '#7dd3fc';
        } else if (pt.role === 'foot') {
          el.style.backgroundColor = '#059669';
          el.style.color = '#ffffff';
          el.style.borderColor = '#6ee7b7';
        } else {
          el.style.backgroundColor = 'rgba(15, 23, 42, 0.86)';
          el.style.color = '#e2e8f0';
          el.style.borderColor = 'rgba(148, 163, 184, 0.4)';
        }
      }
    };

    // On-demand render scheduler with Software WebGL afterDraw pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        let needsMoreFrames = false;
        if (camTransitionActive) {
          const alpha = 1 - Math.exp(-8 * dt);
          camera.position.lerp(targetCamPos, alpha);
          controls.target.lerp(targetLookAt, alpha);
          if (
            camera.position.distanceTo(targetCamPos) < 0.02 &&
            controls.target.distanceTo(targetLookAt) < 0.02
          ) {
            camera.position.copy(targetCamPos);
            controls.target.copy(targetLookAt);
            camTransitionActive = false;
          } else {
            needsMoreFrames = true;
          }
        }

        const controlsChanged = controls.update();
        if (controlsChanged && controls.enableDamping) {
          needsMoreFrames = true;
        }

        renderer.render(scene, camera);
        updateDomLabels();

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMoreFrames) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('change', requestRender);

    // Rebuild 3D solid & overlays whenever config/analysis changes
    const rebuildScene = () => {
      const cfg = configRef.current;
      const ana = analysisRef.current;
      const topo = buildSolidTopology(cfg.solid, cfg.dimensions);

      gridDisc.visible = cfg.showGrid;
      disposeGroupChildren(solidGroup);
      disposeGroupChildren(analysisGroup);
      clickableMeshes = [];

      // 1. Structural anodized titanium edge struts
      const strutMat = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        roughness: 0.24,
        metalness: 0.86,
        roughnessMap: textures.metalRoughnessTexture,
      });

      for (const [k1, k2] of topo.edges) {
        const mesh = makeCylinderBetween(topo.vertices[k1], topo.vertices[k2], 0.042, strutMat);
        if (mesh) {
          mesh.castShadow = !isSoftwareGl;
          solidGroup.add(mesh);
        }
      }

      // 2. Multi-part vertex assemblies (brass collar + matte/ceramic vertex cap)
      const brassCollarMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.22,
        metalness: 0.9,
      });

      for (const pt of ana.points) {
        const isSelected = selectedVertexRef.current === pt.id;
        const nodeGroup = new THREE.Group();
        nodeGroup.position.set(pt.position.x, pt.position.y, pt.position.z);

        const radius =
          pt.role === 'movable'
            ? 0.16
            : pt.role === 'foot'
              ? 0.14
              : pt.role === 'aux'
                ? 0.11
                : 0.135;

        const colorHex = isSelected
          ? 0xf59e0b
          : pt.role === 'movable'
            ? 0x38bdf8
            : pt.role === 'foot'
              ? 0x10b981
              : pt.role === 'aux'
                ? 0x94a3b8
                : 0xf8fafc;

        const capMat = new THREE.MeshStandardMaterial({
          color: colorHex,
          roughness: 0.55,
          metalness: 0.15,
          emissive: isSelected || pt.role === 'movable' ? colorHex : 0x000000,
          emissiveIntensity: isSelected ? 0.5 : 0.25,
        });

        const sphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 20), capMat);
        sphere.layers.enable(1);
        sphere.userData.pointData = pt;
        sphere.castShadow = !isSoftwareGl;
        nodeGroup.add(sphere);
        clickableMeshes.push(sphere);

        if (pt.role === 'vertex') {
          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(radius * 1.18, 0.024, 10, 24),
            brassCollarMat
          );
          ring.rotation.x = Math.PI / 2;
          nodeGroup.add(ring);
        }

        solidGroup.add(nodeGroup);
      }

      // 3. Translucent solid glass faces
      if (cfg.faceOpacity > 0.01) {
        const faceMat = new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          roughness: 0.12,
          metalness: 0.0,
          clearcoat: 1.0,
          transparent: true,
          opacity: isSoftwareGl ? Math.min(cfg.faceOpacity, 0.3) : cfg.faceOpacity,
          transmission: isSoftwareGl ? 0 : 0.25,
          depthWrite: false,
          side: THREE.DoubleSide,
        });

        for (const faceKeys of topo.faces) {
          const pts = faceKeys.map((k) => topo.vertices[k]);
          const posArr: number[] = [];
          for (let i = 1; i < pts.length - 1; i++) {
            posArr.push(
              pts[0].x, pts[0].y, pts[0].z,
              pts[i].x, pts[i].y, pts[i].z,
              pts[i + 1].x, pts[i + 1].y, pts[i + 1].z
            );
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
          geo.computeVertexNormals();
          const mesh = new THREE.Mesh(geo, faceMat);
          mesh.renderOrder = 2;
          solidGroup.add(mesh);
        }
      }

      // 4. Measurement segments (glowing tubes or dashed projection lines)
      for (const seg of ana.segments) {
        if (seg.dashed) {
          const lineGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(seg.from.x, seg.from.y, seg.from.z),
            new THREE.Vector3(seg.to.x, seg.to.y, seg.to.z),
          ]);
          const lineMat = new THREE.LineDashedMaterial({
            color: seg.color,
            dashSize: 0.22,
            gapSize: 0.14,
          });
          const line = new THREE.Line(lineGeo, lineMat);
          line.computeLineDistances();
          analysisGroup.add(line);
        } else {
          const mat = new THREE.MeshStandardMaterial({
            color: seg.color,
            emissive: seg.color,
            emissiveIntensity: 0.35,
            roughness: 0.3,
            metalness: 0.2,
          });
          const rod = makeCylinderBetween(seg.from, seg.to, seg.radius ?? 0.04, mat);
          if (rod) analysisGroup.add(rod);
        }
      }

      // 5. Auxiliary triangles & quads
      if (cfg.showAuxPlane) {
        for (const tri of ana.triangles) {
          const [p0, p1, p2] = tri.vertices;
          const geo = new THREE.BufferGeometry();
          geo.setAttribute(
            'position',
            new THREE.Float32BufferAttribute(
              [p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z],
              3
            )
          );
          geo.computeVertexNormals();
          const mat = new THREE.MeshStandardMaterial({
            color: tri.color,
            emissive: tri.color,
            emissiveIntensity: 0.18,
            transparent: true,
            opacity: tri.opacity ?? 0.24,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.renderOrder = 3;
          analysisGroup.add(mesh);
        }

        for (const q of ana.quads) {
          const [p0, p1, p2, p3] = q.vertices;
          const geo = new THREE.BufferGeometry();
          geo.setAttribute(
            'position',
            new THREE.Float32BufferAttribute(
              [
                p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, p2.x, p2.y, p2.z,
                p0.x, p0.y, p0.z, p2.x, p2.y, p2.z, p3.x, p3.y, p3.z,
              ],
              3
            )
          );
          geo.computeVertexNormals();
          const mat = new THREE.MeshStandardMaterial({
            color: q.color,
            transparent: true,
            opacity: q.opacity ?? 0.2,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          const mesh = new THREE.Mesh(geo, mat);
          mesh.renderOrder = 1;
          analysisGroup.add(mesh);
        }
      }

      // 6. Right-Angle 3D Square Markers
      const raMat = new THREE.LineBasicMaterial({ color: 0xfbbf24 });
      for (const ra of ana.rightAngles) {
        const s = ra.size ?? 0.35;
        const d1 = new THREE.Vector3(ra.dirA.x, ra.dirA.y, ra.dirA.z).normalize().multiplyScalar(s);
        const d2 = new THREE.Vector3(ra.dirB.x, ra.dirB.y, ra.dirB.z).normalize().multiplyScalar(s);
        const vtx = new THREE.Vector3(ra.vertex.x, ra.vertex.y, ra.vertex.z);

        const p1 = vtx.clone().add(d1);
        const p2 = vtx.clone().add(d1).add(d2);
        const p3 = vtx.clone().add(d2);

        const geo = new THREE.BufferGeometry().setFromPoints([p1, p2, p3]);
        analysisGroup.add(new THREE.Line(geo, raMat));
      }

      // 7. Angle Sector Wedges (3D fans)
      for (const arc of ana.angleArcs) {
        const vtx = new THREE.Vector3(arc.vertex.x, arc.vertex.y, arc.vertex.z);
        const u = new THREE.Vector3(arc.dirA.x, arc.dirA.y, arc.dirA.z).normalize();
        const w = new THREE.Vector3(arc.dirB.x, arc.dirB.y, arc.dirB.z).normalize();
        const totalAngle = Math.acos(THREE.MathUtils.clamp(u.dot(w), -1, 1));
        if (totalAngle < 0.02) continue;

        const axis = new THREE.Vector3().crossVectors(u, w);
        if (axis.lengthSq() < 1e-6) continue;
        axis.normalize();

        const segments = 24;
        const fanPts: number[] = [];
        const rimPts: THREE.Vector3[] = [];
        const qStep = new THREE.Quaternion();

        for (let i = 0; i <= segments; i++) {
          const ang = (totalAngle * i) / segments;
          qStep.setFromAxisAngle(axis, ang);
          const dir = u.clone().applyQuaternion(qStep).multiplyScalar(arc.radius);
          const pt = vtx.clone().add(dir);
          rimPts.push(pt);
          if (i > 0) {
            const prev = rimPts[i - 1];
            fanPts.push(vtx.x, vtx.y, vtx.z, prev.x, prev.y, prev.z, pt.x, pt.y, pt.z);
          }
        }

        const fanGeo = new THREE.BufferGeometry();
        fanGeo.setAttribute('position', new THREE.Float32BufferAttribute(fanPts, 3));
        fanGeo.computeVertexNormals();
        const fanMat = new THREE.MeshBasicMaterial({
          color: arc.color,
          transparent: true,
          opacity: 0.38,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const fanMesh = new THREE.Mesh(fanGeo, fanMat);
        fanMesh.renderOrder = 4;
        analysisGroup.add(fanMesh);

        const rimGeo = new THREE.BufferGeometry().setFromPoints(rimPts);
        const rimMat = new THREE.LineBasicMaterial({ color: arc.color });
        analysisGroup.add(new THREE.Line(rimGeo, rimMat));
      }

      requestRender();
    };

    const applyCameraPreset = (preset: CameraPreset) => {
      const cfg = configRef.current;
      const topo = buildSolidTopology(cfg.solid, cfg.dimensions);
      const centerY = topo.height * 0.48;
      const dist = Math.max(8, topo.boundingRadius * 2.55);

      if (preset === 'isometric') {
        targetCamPos.set(dist * 0.72, centerY + dist * 0.48, dist * 0.78);
        targetLookAt.set(0, centerY, 0);
      } else if (preset === 'front') {
        targetCamPos.set(0, centerY + 0.6, dist * 1.05);
        targetLookAt.set(0, centerY, 0);
      } else if (preset === 'side') {
        targetCamPos.set(dist * 1.05, centerY + 0.6, 0);
        targetLookAt.set(0, centerY, 0);
      } else if (preset === 'top') {
        targetCamPos.set(0.01, centerY + dist * 1.15, 0.01);
        targetLookAt.set(0, centerY, 0);
      } else if (preset === 'focus') {
        const f = analysisRef.current.focusTarget;
        targetLookAt.set(f.x, f.y, f.z);
        targetCamPos.set(f.x + dist * 0.55, f.y + dist * 0.38, f.z + dist * 0.62);
      }

      camTransitionActive = true;
      requestRender();
    };

    engineRef.current = { rebuildScene, applyCameraPreset, requestRender };

    // Initial build & shader pre-warm
    rebuildScene();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Resize observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    // WebGL context loss/restore guards
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      rebuildScene();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      disposeGroupChildren(solidGroup);
      disposeGroupChildren(analysisGroup);
      disposeGroupChildren(plinthGroup);
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
      engineRef.current = null;
    };
  }, []);

  // Sync scene whenever config, analysis, or selected vertex changes
  useEffect(() => {
    engineRef.current?.rebuildScene();
  }, [config, analysis, selectedVertexId]);

  // Smoothly transition camera preset when changed
  useEffect(() => {
    engineRef.current?.applyCameraPreset(config.cameraPreset);
  }, [config.cameraPreset]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0b1120]">
      {/* Isolated WebGL canvas container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Semantic DOM projected vertex labels */}
      <div
        ref={labelContainerRef}
        className="pointer-events-none absolute inset-0 overflow-hidden z-10"
        aria-hidden="true"
      />

      {contextLost && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/90 text-slate-200 p-6 text-center">
          <div className="max-w-md space-y-2">
            <h3 className="text-lg font-semibold">Konteks Grafis 3D Terhenti</h3>
            <p className="text-sm text-slate-400">
              WebGL sedang memulihkan rendering ruang 3D. Silakan tunggu sejenak atau muat ulang halaman.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
