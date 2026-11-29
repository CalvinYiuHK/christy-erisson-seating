'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Guest,
  formatSeatLocation,
  getSeatNeighbors
} from '@/lib/seatingData';
import EagleMiniMap from '@/components/EagleMiniMap';

interface EagleWebGLHallProps {
  guests: Guest[];
  selectedGuest: Guest | null;
  onSelectGuest: (guest: Guest) => void;
  variant: 'architectural' | 'candlelit';
}

type CameraPreset = 'eagle' | 'iso' | 'seat';

interface ChairEntry {
  guest: Guest;
  pos: THREE.Vector3;
  seatMat: THREE.MeshStandardMaterial;
  backMat: THREE.MeshStandardMaterial;
}

const TABLE_X: Record<string, number> = {
  'Table 1': -6.2,
  'Table 2': 0,
  'Table 3': 6.2
};

function computeSeatPosition(guest: Guest): { pos: THREE.Vector3; rotY: number } {
  if (guest.table === 'Head Table') {
    const x = -3.75 + (guest.seat - 1) * 1.5;
    return { pos: new THREE.Vector3(x, 0.25, -12.7), rotY: 0 };
  }
  const baseX = TABLE_X[guest.table] ?? 0;
  const clampedSeat = Math.min(Math.max(guest.seat, 1), 12);
  const z = -6.7 + (clampedSeat - 1) * 1.32;
  if (guest.side === 'Right') {
    return { pos: new THREE.Vector3(baseX + 1.42, 0, z), rotY: -Math.PI / 2 };
  }
  return { pos: new THREE.Vector3(baseX - 1.42, 0, z), rotY: Math.PI / 2 };
}

function makeWoodFloorTexture(dark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = dark ? '#1C0D0C' : '#351D17';
    ctx.fillRect(0, 0, 512, 512);
    const plankW = 64;
    for (let x = 0; x < 512; x += plankW) {
      ctx.fillStyle =
        (x / plankW) % 2 === 0
          ? dark
            ? 'rgba(255,220,200,0.025)'
            : 'rgba(255,235,215,0.04)'
          : 'rgba(0,0,0,0.08)';
      ctx.fillRect(x, 0, plankW - 2, 512);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(x + plankW - 2, 0, 2, 512);
      for (let y = 0; y < 512; y += 128) {
        if ((x + y) % 256 === 0) {
          ctx.fillRect(x, y, plankW, 1.5);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 6);
  return tex;
}

export default function EagleWebGLHall({
  guests,
  selectedGuest,
  onSelectGuest,
  variant
}: EagleWebGLHallProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [preset, setPreset] = useState<CameraPreset>(
    selectedGuest ? 'seat' : 'eagle'
  );

  // Refs synced inside Three animation loop without rebuilding scene
  const onSelectRef = useRef(onSelectGuest);
  onSelectRef.current = onSelectGuest;
  const guestsRef = useRef(guests);
  guestsRef.current = guests;

  const sceneRefs = useRef<{
    camera?: THREE.PerspectiveCamera;
    controls?: OrbitControls;
    chairs: Map<string, ChairEntry>;
    beaconGroup?: THREE.Group;
    beaconRing?: THREE.Mesh;
    beaconDiamond?: THREE.Mesh;
    animTargetCam?: THREE.Vector3 | null;
    animTargetLook?: THREE.Vector3 | null;
  }>({
    chairs: new Map(),
    animTargetCam: null,
    animTargetLook: null
  });

  const flyToPreset = (targetPreset: CameraPreset, guest: Guest | null) => {
    const refs = sceneRefs.current;
    if (!refs.camera || !refs.controls) return;

    if (targetPreset === 'eagle') {
      refs.animTargetCam = new THREE.Vector3(0, 26.5, 4.2);
      refs.animTargetLook = new THREE.Vector3(0, 0.2, 0.6);
    } else if (targetPreset === 'iso') {
      refs.animTargetCam = new THREE.Vector3(14.5, 16, 18.5);
      refs.animTargetLook = new THREE.Vector3(0, 0.4, 0.8);
    } else if (targetPreset === 'seat' && guest) {
      const entry = refs.chairs.get(guest.id);
      const p = entry ? entry.pos : computeSeatPosition(guest).pos;
      if (variant === 'candlelit') {
        const aisleShift = guest.side === 'Right' ? 3.2 : guest.side === 'Left' ? -3.2 : 0;
        refs.animTargetCam = new THREE.Vector3(
          p.x + aisleShift * 0.75,
          4.2,
          p.z + 5.8
        );
      } else {
        const sideOffset = guest.side === 'Right' ? 3.8 : guest.side === 'Left' ? -3.8 : 0;
        refs.animTargetCam = new THREE.Vector3(
          p.x + sideOffset,
          7.4,
          p.z + 6.8
        );
      }
      refs.animTargetLook = new THREE.Vector3(p.x, p.y + 0.8, p.z);
    } else {
      refs.animTargetCam = new THREE.Vector3(0, 26.5, 4.2);
      refs.animTargetLook = new THREE.Vector3(0, 0.2, 0.6);
    }
  };

  // Build Three.js Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let controls: OrbitControls | null = null;
    let frameId = 0;
    let resizeObserver: ResizeObserver | null = null;

    const isCandle = variant === 'candlelit';
    const bgHex = isCandle ? 0x1a0304 : 0x320506;

    try {
      const width = container.clientWidth || 640;
      const height = container.clientHeight || 480;

      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.FogExp2(bgHex, isCandle ? 0.022 : 0.014);

      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 26.5, 4.2);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.07;
      controls.maxPolarAngle = Math.PI / 2.08;
      controls.minDistance = 4;
      controls.maxDistance = 38;
      controls.target.set(0, 0.2, 0.6);

      controls.addEventListener('start', () => {
        sceneRefs.current.animTargetCam = null;
        sceneRefs.current.animTargetLook = null;
      });

      // Lighting
      const ambient = new THREE.AmbientLight(isCandle ? 0xffe4c4 : 0xfff3e6, isCandle ? 0.72 : 1.15);
      scene.add(ambient);

      const hemi = new THREE.HemisphereLight(0xffe9cf, 0x320909, isCandle ? 0.55 : 0.9);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfff1dc, isCandle ? 0.85 : 1.4);
      keyLight.position.set(9, 22, 12);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 55;
      keyLight.shadow.camera.left = -16;
      keyLight.shadow.camera.right = 16;
      keyLight.shadow.camera.top = 18;
      keyLight.shadow.camera.bottom = -18;
      scene.add(keyLight);

      // Timber Floor
      const floorTex = makeWoodFloorTexture(isCandle);
      const floorMat = new THREE.MeshStandardMaterial({
        map: floorTex,
        roughness: 0.78,
        metalness: 0.06
      });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(32, 36), floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);

      // Venue Walls / Barn Timber Ribs
      const timberMat = new THREE.MeshStandardMaterial({
        color: isCandle ? 0x26120e : 0x47261b,
        roughness: 0.82
      });
      const wallBorderMat = new THREE.MeshStandardMaterial({
        color: 0x2a0607,
        roughness: 0.9
      });
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(26, 6.2, 0.4), wallBorderMat);
      backWall.position.set(0, 3.1, -15.5);
      scene.add(backWall);

      [-12, -6, 0, 6, 12].forEach((zPos) => {
        const leftCol = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.8, 0.42), timberMat);
        leftCol.position.set(-11.4, 3.4, zPos);
        scene.add(leftCol);

        const rightCol = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.8, 0.42), timberMat);
        rightCol.position.set(11.4, 3.4, zPos);
        scene.add(rightCol);
      });

      // Dance Floor & Courtyard Strip at South end
      const danceMat = new THREE.MeshStandardMaterial({
        color: isCandle ? 0x2f1813 : 0x523125,
        roughness: 0.55
      });
      const danceFloor = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.06, 4.2), danceMat);
      danceFloor.position.set(0, 0.03, 12.6);
      danceFloor.receiveShadow = true;
      scene.add(danceFloor);

      // Shared materials
      const linenMat = new THREE.MeshStandardMaterial({
        color: isCandle ? 0xd9d1c2 : 0xece7dc,
        roughness: 0.85
      });
      const runnerMat = new THREE.MeshStandardMaterial({
        color: 0x526748,
        roughness: 0.88
      });
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xc9a35d,
        roughness: 0.32,
        metalness: 0.65
      });
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xffcf77 });

      // Head Table (North)
      const headRiser = new THREE.Mesh(
        new THREE.BoxGeometry(11.4, 0.25, 2.8),
        new THREE.MeshStandardMaterial({ color: 0x4b080a, roughness: 0.8 })
      );
      headRiser.position.set(0, 0.125, -12.1);
      headRiser.receiveShadow = true;
      scene.add(headRiser);

      const headTop = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.85, 1.35), linenMat);
      headTop.position.set(0, 0.68, -11.5);
      headTop.castShadow = true;
      headTop.receiveShadow = true;
      scene.add(headTop);

      const headRunner = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.06, 0.44), runnerMat);
      headRunner.position.set(0, 1.13, -11.5);
      scene.add(headRunner);

      const flameMeshes: THREE.Mesh[] = [];

      // 3 Long Banquet Tables
      Object.entries(TABLE_X).forEach(([, tx]) => {
        const tableMesh = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.82, 16.4), linenMat);
        tableMesh.position.set(tx, 0.41, 0.55);
        tableMesh.castShadow = true;
        tableMesh.receiveShadow = true;
        scene.add(tableMesh);

        const runner = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 15.6), runnerMat);
        runner.position.set(tx, 0.84, 0.55);
        scene.add(runner);

        // Candleholders & flickering amber flames along center runner
        for (let i = -6.2; i <= 7.2; i += 1.65) {
          const holder = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.1, 0.18, 10),
            brassMat
          );
          holder.position.set(tx, 0.94, i);
          scene.add(holder);

          const flame = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), flameMat);
          flame.position.set(tx, 1.09, i);
          scene.add(flame);
          flameMeshes.push(flame);
        }
      });

      // Warm aisle point lights for candlelit mood
      if (isCandle) {
        [-3.1, 3.1].forEach((lx) => {
          const pLight = new THREE.PointLight(0xffb45a, 8, 16, 1.5);
          pLight.position.set(lx, 3.2, 0.5);
          scene.add(pLight);
        });
      }

      // Floating fairy/candle bokeh particles
      const particleCount = isCandle ? 240 : 120;
      const pGeo = new THREE.BufferGeometry();
      const pPos = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i += 1) {
        pPos[i * 3] = (Math.random() - 0.5) * 22;
        pPos[i * 3 + 1] = isCandle ? 1.5 + Math.random() * 5.8 : 5.4 + Math.random() * 2.2;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 26;
      }
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const pMat = new THREE.PointsMaterial({
        color: 0xffd794,
        size: isCandle ? 0.19 : 0.13,
        transparent: true,
        opacity: isCandle ? 0.82 : 0.65
      });
      const particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);

      // Build all 78 interactive chairs
      const chairsMap = new Map<string, ChairEntry>();
      const hitMeshes: THREE.Mesh[] = [];
      const chairGeoSeat = new THREE.BoxGeometry(0.56, 0.1, 0.56);
      const chairGeoBack = new THREE.BoxGeometry(0.54, 0.58, 0.08);
      const chairGeoHit = new THREE.BoxGeometry(0.86, 1.15, 0.86);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });

      guestsRef.current.forEach((guest) => {
        const { pos, rotY } = computeSeatPosition(guest);
        const chairGroup = new THREE.Group();
        chairGroup.position.copy(pos);
        chairGroup.rotation.y = rotY;

        const seatMat = new THREE.MeshStandardMaterial({
          color: 0x7b2528,
          roughness: 0.55
        });
        const backMat = new THREE.MeshStandardMaterial({
          color: 0x62181b,
          roughness: 0.55
        });

        const seatMesh = new THREE.Mesh(chairGeoSeat, seatMat);
        seatMesh.position.y = 0.46;
        seatMesh.castShadow = true;
        chairGroup.add(seatMesh);

        const backMesh = new THREE.Mesh(chairGeoBack, backMat);
        backMesh.position.set(0, 0.78, -0.24);
        backMesh.castShadow = true;
        chairGroup.add(backMesh);

        const hitMesh = new THREE.Mesh(chairGeoHit, hitMat);
        hitMesh.position.y = 0.58;
        hitMesh.userData = { guestId: guest.id };
        chairGroup.add(hitMesh);
        hitMeshes.push(hitMesh);

        scene.add(chairGroup);
        chairsMap.set(guest.id, {
          guest,
          pos,
          seatMat,
          backMat
        });
      });

      // Beacon for active seat
      const beaconGroup = new THREE.Group();
      beaconGroup.visible = false;

      const ringGeo = new THREE.RingGeometry(0.42, 0.58, 28);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf4cf7c,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9
      });
      const beaconRing = new THREE.Mesh(ringGeo, ringMat);
      beaconRing.rotation.x = -Math.PI / 2;
      beaconRing.position.y = 0.06;
      beaconGroup.add(beaconRing);

      const pillarGeo = new THREE.CylinderGeometry(0.05, 0.24, 3.6, 16, 1, true);
      const pillarMat = new THREE.MeshBasicMaterial({
        color: 0xf8df9d,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide
      });
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.y = 1.8;
      beaconGroup.add(pillar);

      const diamondGeo = new THREE.OctahedronGeometry(0.24, 0);
      const diamondMat = new THREE.MeshStandardMaterial({
        color: 0xf7d57f,
        emissive: 0xd99b26,
        emissiveIntensity: 0.65,
        metalness: 0.4,
        roughness: 0.2
      });
      const beaconDiamond = new THREE.Mesh(diamondGeo, diamondMat);
      beaconDiamond.position.y = 2.05;
      beaconGroup.add(beaconDiamond);

      scene.add(beaconGroup);

      sceneRefs.current = {
        camera,
        controls,
        chairs: chairsMap,
        beaconGroup,
        beaconRing,
        beaconDiamond,
        animTargetCam: null,
        animTargetLook: null
      };

      // Raycaster click handler
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let pointerDownPos = { x: 0, y: 0 };

      const onPointerDown = (e: PointerEvent) => {
        pointerDownPos = { x: e.clientX, y: e.clientY };
      };

      const onPointerUp = (e: PointerEvent) => {
        const dx = e.clientX - pointerDownPos.x;
        const dy = e.clientY - pointerDownPos.y;
        if (Math.hypot(dx, dy) > 6 || !renderer) return;

        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0) {
          const hitId = hits[0].object.userData.guestId as string;
          const found = guestsRef.current.find((g) => g.id === hitId);
          if (found) {
            onSelectRef.current(found);
          }
        }
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      resizeObserver = new ResizeObserver(() => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 640;
        const h = container.clientHeight || 480;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
      resizeObserver.observe(container);

      const clock = new THREE.Clock();
      const animate = () => {
        frameId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();

        // Smooth camera fly-to
        const refs = sceneRefs.current;
        if (refs.animTargetCam && refs.animTargetLook) {
          camera.position.lerp(refs.animTargetCam, 0.08);
          controls!.target.lerp(refs.animTargetLook, 0.08);
          if (
            camera.position.distanceTo(refs.animTargetCam) < 0.08 &&
            controls!.target.distanceTo(refs.animTargetLook) < 0.08
          ) {
            refs.animTargetCam = null;
            refs.animTargetLook = null;
          }
        }

        // Subtle candle flame flicker
        flameMeshes.forEach((f, idx) => {
          const s = 0.88 + Math.sin(t * 5.2 + idx * 1.3) * 0.16;
          f.scale.set(s, s * 1.25, s);
        });

        // Beacon animation
        if (beaconGroup.visible) {
          beaconDiamond.rotation.y = t * 1.4;
          beaconDiamond.position.y = 2.0 + Math.sin(t * 2.5) * 0.15;
          const ringScale = 1 + ((t * 0.9) % 1) * 0.55;
          beaconRing.scale.set(ringScale, ringScale, 1);
          (beaconRing.material as THREE.MeshBasicMaterial).opacity =
            1 - ((t * 0.9) % 1) * 0.85;
        }

        particles.rotation.y = t * 0.025;
        controls!.update();
        renderer!.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(frameId);
        resizeObserver?.disconnect();
        if (renderer?.domElement) {
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          renderer.domElement.removeEventListener('pointerup', onPointerUp);
        }
        controls?.dispose();
        floorTex.dispose();
        renderer?.dispose();
      };
    } catch (_err) {
      setWebglError(true);
    }
  }, [variant]);

  // Highlight active seat & neighbors whenever selectedGuest or guests changes
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs.chairs.size || !refs.beaconGroup) return;

    const neighbors = selectedGuest ? getSeatNeighbors(selectedGuest, guests) : null;
    const neighborIds = new Set(
      [
        neighbors?.leftNeighbor?.id,
        neighbors?.rightNeighbor?.id,
        neighbors?.acrossNeighbor?.id
      ].filter((id): id is string => Boolean(id))
    );

    refs.chairs.forEach((entry, id) => {
      const isSelected = selectedGuest?.id === id;
      const isNeighbor = neighborIds.has(id);

      if (isSelected) {
        entry.seatMat.color.setHex(0xf7d57f);
        entry.seatMat.emissive.setHex(0x8a5d14);
        entry.backMat.color.setHex(0xfff5db);
        entry.backMat.emissive.setHex(0x6e4710);
      } else if (isNeighbor) {
        entry.seatMat.color.setHex(0xdcb48c);
        entry.seatMat.emissive.setHex(0x3a1c0a);
        entry.backMat.color.setHex(0xc99c74);
        entry.backMat.emissive.setHex(0x281006);
      } else {
        entry.seatMat.color.setHex(0x7b2528);
        entry.seatMat.emissive.setHex(0x000000);
        entry.backMat.color.setHex(0x62181b);
        entry.backMat.emissive.setHex(0x000000);
      }
    });

    if (selectedGuest) {
      const entry = refs.chairs.get(selectedGuest.id);
      const pos = entry ? entry.pos : computeSeatPosition(selectedGuest).pos;
      refs.beaconGroup.position.set(pos.x, pos.y, pos.z);
      refs.beaconGroup.visible = true;
      setPreset('seat');
      flyToPreset('seat', selectedGuest);
    } else {
      refs.beaconGroup.visible = false;
      setPreset('eagle');
      flyToPreset('eagle', null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedGuest?.id, guests]);

  if (webglError) {
    return (
      <div className="webgl-fallback">
        <p className="webgl-fallback-note">
          WebGL 3D unavailable in this browser context — showing interactive Eagle-Eye Hall view.
        </p>
        <EagleMiniMap
          guests={guests}
          selectedGuest={selectedGuest}
          onSelectGuest={onSelectGuest}
          variant="oxblood"
        />
      </div>
    );
  }

  const neighbors = selectedGuest ? getSeatNeighbors(selectedGuest, guests) : null;
  const crossSection =
    selectedGuest && selectedGuest.table !== 'Head Table'
      ? [-1, 0, 1].map((offset) => {
          const sNum = selectedGuest.seat + offset;
          if (sNum < 1 || sNum > 12) return null;
          const sameSide = guests.find(
            (g) =>
              g.table === selectedGuest.table &&
              g.side === selectedGuest.side &&
              g.seat === sNum
          );
          const oppSide = selectedGuest.side === 'Left' ? 'Right' : 'Left';
          const opp = guests.find(
            (g) =>
              g.table === selectedGuest.table && g.side === oppSide && g.seat === sNum
          );
          return { seatNum: sNum, sameSide, opp, isYou: offset === 0 };
        })
      : [];

  return (
    <div className={`webgl-stage-wrap ${variant === 'candlelit' ? 'is-candlelit' : ''}`}>
      {/* Camera Preset Toolbar */}
      <div className="webgl-toolbar">
        <div className="webgl-camera-pills" role="group" aria-label="3D Camera Angles">
          <button
            type="button"
            className={`cam-pill ${preset === 'eagle' ? 'active' : ''}`}
            onClick={() => {
              setPreset('eagle');
              flyToPreset('eagle', selectedGuest);
            }}
          >
            Eagle Top-Down
          </button>
          <button
            type="button"
            className={`cam-pill ${preset === 'iso' ? 'active' : ''}`}
            onClick={() => {
              setPreset('iso');
              flyToPreset('iso', selectedGuest);
            }}
          >
            3D Isometric
          </button>
          <button
            type="button"
            className={`cam-pill ${preset === 'seat' ? 'active' : ''}`}
            disabled={!selectedGuest}
            onClick={() => {
              setPreset('seat');
              flyToPreset('seat', selectedGuest);
            }}
          >
            {variant === 'candlelit' ? 'Aisle Swoop' : 'Zoom to Seat'}
          </button>
        </div>
        <span className="webgl-hint">Drag to orbit · Scroll to zoom · Click any of 78 chairs</span>
      </div>

      {/* Three.js Canvas Mount */}
      <div ref={mountRef} className="webgl-canvas-mount" />

      {/* Selected Guest HUD & Neighbors */}
      {selectedGuest ? (
        <div className="webgl-hud-card">
          <div className="webgl-hud-main">
            <div>
              <p className="webgl-hud-kicker">Assigned Seat · {selectedGuest.tableName}</p>
              <h3 className="webgl-hud-name">{selectedGuest.name}</h3>
            </div>
            <div className="webgl-hud-badge">{formatSeatLocation(selectedGuest)}</div>
          </div>

          {neighbors && (
            <div className="neighbors-strip">
              {neighbors.leftNeighbor && (
                <button
                  type="button"
                  className="neighbor-chip"
                  onClick={() => onSelectGuest(neighbors.leftNeighbor!)}
                >
                  <span className="neighbor-dir">To your left:</span>{' '}
                  <strong>{neighbors.leftNeighbor.name}</strong>
                </button>
              )}
              {neighbors.rightNeighbor && (
                <button
                  type="button"
                  className="neighbor-chip"
                  onClick={() => onSelectGuest(neighbors.rightNeighbor!)}
                >
                  <span className="neighbor-dir">To your right:</span>{' '}
                  <strong>{neighbors.rightNeighbor.name}</strong>
                </button>
              )}
              {neighbors.acrossNeighbor && (
                <button
                  type="button"
                  className="neighbor-chip is-across"
                  onClick={() => onSelectGuest(neighbors.acrossNeighbor!)}
                >
                  <span className="neighbor-dir">Across from you:</span>{' '}
                  <strong>{neighbors.acrossNeighbor.name}</strong>
                </button>
              )}
            </div>
          )}

          {/* Banquet Cross-Section for Candlelit Cinema Design */}
          {variant === 'candlelit' && crossSection.length > 0 && (
            <div className="cross-section-box">
              <p className="cross-section-label">
                Banquet Cross-Section · {selectedGuest.table} ({selectedGuest.tableName})
              </p>
              <div className="cross-section-grid">
                {crossSection.map(
                  (col) =>
                    col && (
                      <div key={col.seatNum} className="cross-col">
                        <div
                          className={`cross-seat ${col.isYou ? 'is-you' : ''}`}
                          onClick={() => col.sameSide && onSelectGuest(col.sameSide)}
                        >
                          <span className="cross-num">
                            {selectedGuest.side} #{col.seatNum}
                          </span>
                          <span className="cross-name">
                            {col.sameSide ? col.sameSide.name : 'Open'}
                          </span>
                        </div>
                        <div className="cross-runner">🕯️</div>
                        <div
                          className="cross-seat is-opp"
                          onClick={() => col.opp && onSelectGuest(col.opp)}
                        >
                          <span className="cross-num">
                            {selectedGuest.side === 'Left' ? 'Right' : 'Left'} #{col.seatNum}
                          </span>
                          <span className="cross-name">
                            {col.opp ? col.opp.name : 'Open'}
                          </span>
                        </div>
                      </div>
                    )
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="webgl-empty-hud">
          Search a guest name above or click any chair along the 3 long tables (12 seats/side) to
          fly straight to that seat.
        </div>
      )}
    </div>
  );
}
