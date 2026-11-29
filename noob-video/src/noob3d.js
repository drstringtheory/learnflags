// Echte 3D-Noob (three.js), gerenderd op een transparant canvas dat over de 2D-achtergrond gaat.
// Afmetingen in "Noob-eenheden": voeten op y=0, romp 200x200x100, armen/benen 100x200x100.
import * as THREE from '../assets/vendor/three.module.min.js';
import { RoundedBoxGeometry } from '../assets/vendor/RoundedBoxGeometry.js';
import { drawFace } from './faces.js';

const FACE_W = 576, FACE_H = 456, FACE_SCALE = 3.5; // textuur: ~165 x 130 eenheden

export function createNoob3D({ W, top, height, pixelRatio = 1.25, x, ground, scale, fireX, fireY, groundColor = 0x5c8a3c }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(W, height, false);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, W, -top, -(top + height), -4000, 4000);
  cam.position.z = 2000;

  // licht: lucht + zon + warme gloed van het kampvuur
  scene.add(new THREE.HemisphereLight(0xe3f2ff, groundColor, 1.25));
  const sun = new THREE.DirectionalLight(0xfff6e8, 2.0);
  sun.position.set(x - 500, -(ground - 900), 900);
  sun.target.position.set(x, -(ground - 300), 0);
  scene.add(sun, sun.target);
  const fire = new THREE.PointLight(0xff8a2a, 0, 0, 0);
  fire.position.set(fireX, -fireY, 250);
  scene.add(fire);

  const mat = (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.5, metalness: 0 });
  const YELLOW = new THREE.Color(0xf5cd30);
  const yellow = mat(0xf5cd30);
  const headMat = mat(0xf5cd30);
  const blue = mat(0x1565c8);
  const green = mat(0x9cc73f);

  const box = (w, h, d, r = 9) => new RoundedBoxGeometry(w, h, d, 4, r);

  const outer = new THREE.Group();   // positie, kantelen, squash (schermruimte)
  const pitch = new THREE.Group();   // iets van boven bekeken
  const yaw = new THREE.Group();     // draaiing richting camera / vuur
  outer.add(pitch);
  pitch.add(yaw);
  pitch.rotation.x = 0.13;
  scene.add(outer);

  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(box(98, 200, 100), green);
    leg.position.set(s * 50, 100, 0);
    yaw.add(leg);
  }
  const torso = new THREE.Mesh(box(200, 200, 100, 10), blue);
  torso.position.set(0, 300, 0);
  yaw.add(torso);

  const arms = {};
  const hands = {};
  for (const [name, s] of [['L', -1], ['R', 1]]) {
    const g = new THREE.Group();
    g.position.set(s * 150, 390, 0);
    const m = new THREE.Mesh(box(100, 200, 100), yellow);
    m.position.set(0, -88, 0);
    g.add(m);
    const hand = new THREE.Object3D();
    hand.position.set(0, -175, 0);
    g.add(hand);
    yaw.add(g);
    arms[name] = g;
    hands[name] = hand;
  }

  // hoofd: afgeronde cilinder (klassieke Noob-kop)
  const headG = new THREE.Group();
  headG.position.set(0, 400, 0);
  yaw.add(headG);
  const R = 74, HH = 140, RC = 30;
  const prof = [new THREE.Vector2(0, 0), new THREE.Vector2(R - RC, 0)];
  for (let k = 1; k <= 8; k++) {
    const a = -Math.PI / 2 + (k / 8) * (Math.PI / 2);
    prof.push(new THREE.Vector2(R - RC + Math.cos(a) * RC, RC + Math.sin(a) * RC));
  }
  for (let k = 1; k <= 8; k++) {
    const a = (k / 8) * (Math.PI / 2);
    prof.push(new THREE.Vector2(R - RC + Math.cos(a) * RC, HH - RC + Math.sin(a) * RC));
  }
  prof.push(new THREE.Vector2(0, HH));
  const head = new THREE.Mesh(new THREE.LatheGeometry(prof, 56), headMat);
  head.position.y = 3;
  headG.add(head);
  const headCenter = new THREE.Object3D();
  headCenter.position.y = 3 + HH / 2;
  headG.add(headCenter);

  // gezicht: textuur op een stukje cilinder net buiten het hoofd
  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = FACE_W;
  faceCanvas.height = FACE_H;
  const fctx = faceCanvas.getContext('2d');
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  faceTex.anisotropy = 4;
  const arcLen = FACE_W / FACE_SCALE;
  const theta = arcLen / (R + 0.8);
  const face = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.8, R + 0.8, FACE_H / FACE_SCALE, 48, 1, true, -theta / 2, theta),
    new THREE.MeshStandardMaterial({ map: faceTex, transparent: true, roughness: 0.45, depthWrite: false }),
  );
  face.position.y = 3 + HH / 2;
  headG.add(face);

  const v = new THREE.Vector3();
  const toWorld = (obj) => {
    obj.getWorldPosition(v);
    return { x: v.x, y: -v.y };
  };

  function update(n, t, opts = {}) {
    const sq = n.squash || 0;
    outer.position.set(x, -(ground - (n.jump || 0)), 0);
    outer.rotation.z = -(n.tilt || 0);
    outer.scale.set(scale * (1 + sq * 0.6), scale * (1 - sq), scale * (1 + sq * 0.6));
    yaw.rotation.y = n.yaw ?? 0.3;
    arms.R.rotation.z = -(n.armR || 0);
    arms.L.rotation.z = -(n.armL || 0);
    arms.R.rotation.x = n.armRfwd || 0;
    headG.rotation.set(n.headNod || 0, n.headTurn || 0, -(n.shake || 0));
    const hs = n.headSquash || 0;
    headG.scale.set(1 + hs, 1 - hs, 1 + hs);

    headMat.color.copy(YELLOW);
    if (n.tint > 0 && n.tintColor) headMat.color.lerp(new THREE.Color(n.tintColor), n.tint);

    const boost = opts.fireBoost ?? 1;
    fire.intensity = (1.1 + 0.25 * Math.sin(t * 9) * Math.sin(t * 5.3)) * boost * boost;

    fctx.setTransform(1, 0, 0, 1, 0, 0);
    fctx.clearRect(0, 0, FACE_W, FACE_H);
    fctx.setTransform(FACE_SCALE, 0, 0, FACE_SCALE, FACE_W / 2, FACE_H / 2);
    drawFace(fctx, n, t);
    faceTex.needsUpdate = true;
    outer.updateMatrixWorld(true);
  }

  function render() {
    renderer.render(scene, cam);
    return renderer.domElement;
  }

  return {
    update,
    render,
    hand: () => toWorld(hands.R),
    head: () => toWorld(headCenter),
    top,
    height,
  };
}
