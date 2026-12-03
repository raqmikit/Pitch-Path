import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ParticleEvent3D, WeatherPreset } from './types';

export interface WeatherLightingRig {
  keyLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  rimLight: THREE.DirectionalLight;
  applyWeather: (weather: WeatherPreset, pitchMaterial: THREE.MeshStandardMaterial) => void;
  update: (dt: number, cameraPos: THREE.Vector3) => void;
  spawnParticles: (ev: ParticleEvent3D) => void;
  setEffectsEnabled: (enabled: boolean) => void;
  dispose: () => void;
}

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  color: THREE.Color;
}

const VFX_POOL_SIZE = 140;
const PRECIP_COUNT = 900;
const _vfxDummy = new THREE.Object3D();

export function createWeatherAndEffectsRig(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): WeatherLightingRig {
  // 1. Studio Environment Reflection via RoomEnvironment + PMREMGenerator (always enabled)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  // 2. Balanced 3-point stadium lighting rig (1 shadow-casting key light + Hemisphere fill + Rim)
  const hemiLight = new THREE.HemisphereLight(0x9bd0ff, 0x1d4026, 0.85);
  hemiLight.position.set(0, 60, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.85);
  keyLight.position.set(42, 68, 36);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.width = isSoftwareGl ? 512 : 1024;
  keyLight.shadow.mapSize.height = isSoftwareGl ? 512 : 1024;
  keyLight.shadow.camera.near = 10;
  keyLight.shadow.camera.far = 180;
  keyLight.shadow.camera.left = -64;
  keyLight.shadow.camera.right = 64;
  keyLight.shadow.camera.top = 48;
  keyLight.shadow.camera.bottom = -48;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xa5d8ff, 0.55);
  rimLight.position.set(-48, 42, -38);
  scene.add(rimLight);

  // 3. Precipitation Points (Rain / Snow)
  const precipGeo = new THREE.BufferGeometry();
  const precipPositions = new Float32Array(PRECIP_COUNT * 3);
  for (let i = 0; i < PRECIP_COUNT; i++) {
    precipPositions[i * 3] = (Math.random() - 0.5) * 120;
    precipPositions[i * 3 + 1] = Math.random() * 34;
    precipPositions[i * 3 + 2] = (Math.random() - 0.5) * 84;
  }
  precipGeo.setAttribute('position', new THREE.BufferAttribute(precipPositions, 3));
  const precipMat = new THREE.PointsMaterial({
    color: 0xcbe8ff,
    size: 0.28,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const precipPoints = new THREE.Points(precipGeo, precipMat);
  precipPoints.visible = false;
  precipPoints.frustumCulled = false;
  scene.add(precipPoints);

  // 4. Zero-GC Pooled VFX InstancedMesh (turf tufts, sparks, goal confetti)
  const vfxGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
  const vfxMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const vfxMesh = new THREE.InstancedMesh(vfxGeo, vfxMat, VFX_POOL_SIZE);
  vfxMesh.frustumCulled = false;
  scene.add(vfxMesh);

  const pool: PooledParticle[] = [];
  for (let i = 0; i < VFX_POOL_SIZE; i++) {
    pool.push({
      active: false,
      x: 0,
      y: -50,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 1,
      size: 1,
      color: new THREE.Color(0xffffff),
    });
    _vfxDummy.position.set(0, -50, 0);
    _vfxDummy.scale.set(0.001, 0.001, 0.001);
    _vfxDummy.updateMatrix();
    vfxMesh.setMatrixAt(i, _vfxDummy.matrix);
    vfxMesh.setColorAt(i, pool[i].color);
  }
  vfxMesh.instanceMatrix.needsUpdate = true;
  if (vfxMesh.instanceColor) vfxMesh.instanceColor.needsUpdate = true;

  let poolCursor = 0;
  let currentWeather: WeatherPreset = 'daylight';
  let effectsEnabled = true;

  const applyWeather = (weather: WeatherPreset, pitchMaterial: THREE.MeshStandardMaterial) => {
    currentWeather = weather;

    if (weather === 'daylight') {
      scene.background = new THREE.Color(0x6ba7d6);
      scene.fog = new THREE.FogExp2(0x6ba7d6, 0.0028);
      keyLight.color.setHex(0xfff5e0);
      keyLight.intensity = 1.95;
      keyLight.position.set(42, 68, 36);
      hemiLight.color.setHex(0x9bd4ff);
      hemiLight.groundColor.setHex(0x1f472a);
      hemiLight.intensity = 0.85;
      rimLight.color.setHex(0xbadfff);
      rimLight.intensity = 0.55;
      pitchMaterial.roughness = 0.86;
      precipPoints.visible = false;
    } else if (weather === 'sunset') {
      scene.background = new THREE.Color(0x3a2d4c);
      scene.fog = new THREE.FogExp2(0x4b354b, 0.0038);
      keyLight.color.setHex(0xffb56b);
      keyLight.intensity = 1.9;
      keyLight.position.set(-55, 28, 42);
      hemiLight.color.setHex(0xfda47c);
      hemiLight.groundColor.setHex(0x1b291d);
      hemiLight.intensity = 0.72;
      rimLight.color.setHex(0x93c5fd);
      rimLight.intensity = 0.65;
      pitchMaterial.roughness = 0.82;
      precipPoints.visible = false;
    } else if (weather === 'night') {
      scene.background = new THREE.Color(0x0b1526);
      scene.fog = new THREE.FogExp2(0x0b1526, 0.0036);
      keyLight.color.setHex(0xedf4ff);
      keyLight.intensity = 1.75;
      keyLight.position.set(28, 72, 24);
      hemiLight.color.setHex(0x6488b8);
      hemiLight.groundColor.setHex(0x122618);
      hemiLight.intensity = 0.78;
      rimLight.color.setHex(0xcbe2ff);
      rimLight.intensity = 0.75;
      pitchMaterial.roughness = 0.76;
      precipPoints.visible = false;
    } else if (weather === 'rain') {
      scene.background = new THREE.Color(0x283847);
      scene.fog = new THREE.FogExp2(0x283847, 0.0052);
      keyLight.color.setHex(0xdbeafe);
      keyLight.intensity = 1.45;
      keyLight.position.set(30, 62, 26);
      hemiLight.color.setHex(0x7c97b0);
      hemiLight.groundColor.setHex(0x132c1d);
      hemiLight.intensity = 0.85;
      rimLight.color.setHex(0x93c5fd);
      rimLight.intensity = 0.55;
      // Wet grass reflects floodlights!
      pitchMaterial.roughness = 0.38;
      precipMat.color.setHex(0xc4e3ff);
      precipMat.size = 0.26;
      precipMat.opacity = 0.62;
      precipPoints.visible = effectsEnabled;
    } else if (weather === 'snow') {
      scene.background = new THREE.Color(0x889fb3);
      scene.fog = new THREE.FogExp2(0x889fb3, 0.0056);
      keyLight.color.setHex(0xf1f5f9);
      keyLight.intensity = 1.5;
      keyLight.position.set(36, 56, 32);
      hemiLight.color.setHex(0xdbeafe);
      hemiLight.groundColor.setHex(0x4a6354);
      hemiLight.intensity = 0.95;
      rimLight.color.setHex(0xffffff);
      rimLight.intensity = 0.5;
      pitchMaterial.roughness = 0.92;
      precipMat.color.setHex(0xffffff);
      precipMat.size = 0.42;
      precipMat.opacity = 0.85;
      precipPoints.visible = effectsEnabled;
    } else {
      // Fog
      scene.background = new THREE.Color(0x7a8d96);
      scene.fog = new THREE.FogExp2(0x7a8d96, 0.0095);
      keyLight.color.setHex(0xe2e8f0);
      keyLight.intensity = 1.3;
      keyLight.position.set(30, 52, 20);
      hemiLight.color.setHex(0x94a3b8);
      hemiLight.groundColor.setHex(0x1d3625);
      hemiLight.intensity = 0.9;
      rimLight.intensity = 0.35;
      pitchMaterial.roughness = 0.72;
      precipPoints.visible = false;
    }
  };

  const spawnParticles = (ev: ParticleEvent3D) => {
    if (!effectsEnabled) return;
    const baseColor = new THREE.Color(ev.color);
    const altColor = new THREE.Color(0xfacc15);

    for (let i = 0; i < ev.count; i++) {
      const p = pool[poolCursor];
      poolCursor = (poolCursor + 1) % VFX_POOL_SIZE;
      const angle = Math.random() * Math.PI * 2;
      const spd = ev.kind === 'confetti' ? 2 + Math.random() * 6 : 1.5 + Math.random() * 4.5;
      p.active = true;
      p.x = ev.x + (Math.random() - 0.5) * 0.4;
      p.y = ev.y + Math.random() * 0.25;
      p.z = ev.z + (Math.random() - 0.5) * 0.4;
      p.vx = Math.cos(angle) * spd;
      p.vy = ev.kind === 'confetti' ? 3.5 + Math.random() * 5.5 : 1.4 + Math.random() * 3.0;
      p.vz = Math.sin(angle) * spd;
      p.maxLife = ev.kind === 'confetti' ? 1.4 + Math.random() * 0.8 : 0.35 + Math.random() * 0.25;
      p.life = p.maxLife;
      p.size = ev.kind === 'confetti' ? 1.4 : 0.8 + Math.random() * 0.6;
      p.color.copy(ev.kind === 'confetti' && i % 2 === 0 ? altColor : baseColor);
      vfxMesh.setColorAt(poolCursor, p.color);
    }
    if (vfxMesh.instanceColor) vfxMesh.instanceColor.needsUpdate = true;
  };

  const update = (dt: number, cameraPos: THREE.Vector3) => {
    // Animate rain or snow falling around the pitch
    if (precipPoints.visible) {
      const attr = precipGeo.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const fallSpeed = currentWeather === 'rain' ? 24 : 4.2;
      const driftX = currentWeather === 'rain' ? 3.5 : 1.4;
      for (let i = 0; i < PRECIP_COUNT; i++) {
        let px = arr[i * 3] + driftX * dt;
        let py = arr[i * 3 + 1] - fallSpeed * dt;
        const pz = arr[i * 3 + 2];
        if (py < 0) {
          py = 30 + Math.random() * 6;
          px = cameraPos.x * 0.4 + (Math.random() - 0.5) * 110;
        }
        arr[i * 3] = px;
        arr[i * 3 + 1] = py;
        arr[i * 3 + 2] = pz;
      }
      attr.needsUpdate = true;
    }

    // Update pooled VFX particles
    let anyActive = false;
    for (let i = 0; i < VFX_POOL_SIZE; i++) {
      const p = pool[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        _vfxDummy.position.set(0, -50, 0);
        _vfxDummy.scale.set(0.001, 0.001, 0.001);
        _vfxDummy.updateMatrix();
        vfxMesh.setMatrixAt(i, _vfxDummy.matrix);
        anyActive = true;
        continue;
      }
      p.vy -= 9.5 * dt;
      p.x += p.vx * dt;
      p.y = Math.max(0.05, p.y + p.vy * dt);
      p.z += p.vz * dt;
      const s = p.size * (p.life / p.maxLife);
      _vfxDummy.position.set(p.x, p.y, p.z);
      _vfxDummy.scale.set(s, s, s);
      _vfxDummy.rotation.set(p.life * 6, p.life * 4, 0);
      _vfxDummy.updateMatrix();
      vfxMesh.setMatrixAt(i, _vfxDummy.matrix);
      anyActive = true;
    }
    if (anyActive) {
      vfxMesh.instanceMatrix.needsUpdate = true;
    }
  };

  const setEffectsEnabled = (enabled: boolean) => {
    effectsEnabled = enabled;
    precipPoints.visible =
      enabled && (currentWeather === 'rain' || currentWeather === 'snow');
  };

  const dispose = () => {
    envTex.dispose();
    precipGeo.dispose();
    precipMat.dispose();
    vfxGeo.dispose();
    vfxMat.dispose();
  };

  return {
    keyLight,
    hemiLight,
    rimLight,
    applyWeather,
    update,
    spawnParticles,
    setEffectsEnabled,
    dispose,
  };
}
