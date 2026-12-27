import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { ExplodedStemsLayer } from './ExplodedStemsLayer';

export type HeroPreviewMode = 'hardware' | 'highway' | 'stems';

interface DJControllerModelProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  compact?: boolean;
  previewMode?: HeroPreviewMode;
}

const PAD_OFFSETS: Array<[number, number]> = [
  [-0.82, 0.72],
  [-0.275, 0.72],
  [0.275, 0.72],
  [0.82, 0.72],
  [-0.82, 1.18],
  [-0.275, 1.18],
  [0.275, 1.18],
  [0.82, 1.18],
];

const HIGHWAY_NOTES = [
  { lane: -1.12, offset: 0.0, color: '#22D3EE' },
  { lane: -0.56, offset: 0.21, color: '#F43F5E' },
  { lane: 0.0, offset: 0.43, color: '#10B981' },
  { lane: 0.56, offset: 0.64, color: '#F59E0B' },
  { lane: 1.12, offset: 0.85, color: '#38BDF8' },
  { lane: -1.12, offset: 0.51, color: '#22D3EE' },
  { lane: 0.56, offset: 0.14, color: '#F59E0B' },
  { lane: 0.0, offset: 0.92, color: '#10B981' },
  { lane: -0.56, offset: 0.72, color: '#F43F5E' },
];

/** Generates procedural concentric brushed-aluminum lathe texture for platters */
function createPlatterTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const cx = size / 2;
  const cy = size / 2;

  // Anisotropic metallic radial sheen
  const baseGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, size / 2);
  baseGrad.addColorStop(0, '#161b24');
  baseGrad.addColorStop(0.28, '#202835');
  baseGrad.addColorStop(0.58, '#384356');
  baseGrad.addColorStop(0.84, '#242d3c');
  baseGrad.addColorStop(1, '#12161e');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle brushed directional conic wedges for authentic spun aluminum specular
  for (let i = 0; i < 64; i += 1) {
    const a0 = (i / 64) * Math.PI * 2;
    const a1 = ((i + 1) / 64) * Math.PI * 2;
    const shade = 0.03 + 0.07 * Math.abs(Math.sin(a0 * 2 + 0.6));
    ctx.fillStyle = `rgba(255,255,255,${shade.toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, size * 0.49, a0, a1);
    ctx.closePath();
    ctx.fill();
  }

  // Concentric micro vinyl / lathe grooves
  for (let r = 34; r < size * 0.47; r += 3.5) {
    ctx.strokeStyle = r % 14 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Outer machined radial strobe ticks
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 48; i += 1) {
    ctx.rotate((Math.PI * 2) / 48);
    ctx.fillStyle = i % 4 === 0 ? 'rgba(226,232,240,0.45)' : 'rgba(148,163,184,0.22)';
    ctx.fillRect(-1.5, -size * 0.48, 3, i % 4 === 0 ? 11 : 6);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Generates procedural anodized matte chassis silkscreen texture (strictly unbranded) */
function createFaceplateTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Brushed dark gunmetal base (lighter than pure black so contours stay readable!)
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#1e2430');
  grad.addColorStop(0.5, '#171c26');
  grad.addColorStop(1, '#131720');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine horizontal hairline brushed texture
  ctx.fillStyle = 'rgba(255,255,255,0.018)';
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }

  // Center mixer divider lines
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.392, 18);
  ctx.lineTo(w * 0.392, h - 18);
  ctx.moveTo(w * 0.608, 18);
  ctx.lineTo(w * 0.608, h - 18);
  ctx.stroke();

  // Subtle silkscreen markings (strictly generic studio markings, zero third-party logos)
  ctx.fillStyle = 'rgba(203, 213, 225, 0.42)';
  ctx.font = '600 11px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('DECK A', w * 0.17, 36);
  ctx.fillText('DECK B', w * 0.83, 36);
  ctx.fillText('MIXER · 48kHz', w * 0.5, 36);

  // Tempo pitch scale ticks left & right
  const drawPitchScale = (px: number) => {
    for (let i = 0; i <= 12; i += 1) {
      const y = 110 + i * 16;
      const isCenter = i === 6;
      ctx.fillStyle = isCenter ? 'rgba(34,211,238,0.65)' : 'rgba(148,163,184,0.34)';
      ctx.fillRect(px - (isCenter ? 14 : 9), y, isCenter ? 28 : 18, isCenter ? 2 : 1.2);
    }
  };
  drawPitchScale(w * 0.044);
  drawPitchScale(w * 0.956);

  // Channel fader scale ticks
  const drawFaderTicks = (fx: number) => {
    for (let i = 0; i <= 8; i += 1) {
      const y = 320 + i * 12;
      ctx.fillStyle = 'rgba(148,163,184,0.35)';
      ctx.fillRect(fx - 16, y, 8, 1.2);
      ctx.fillRect(fx + 8, y, 8, 1.2);
    }
  };
  drawFaderTicks(w * 0.445);
  drawFaderTicks(w * 0.555);

  // Crossfader center ticks
  for (let i = -4; i <= 4; i += 1) {
    const x = w * 0.5 + i * 16;
    ctx.fillStyle = i === 0 ? 'rgba(248,250,252,0.75)' : 'rgba(148,163,184,0.35)';
    ctx.fillRect(x - 0.75, 444, 1.5, i === 0 ? 12 : 7);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const DJControllerModel: React.FC<DJControllerModelProps> = ({
  scrollProgressRef,
  pointerRef,
  compact = false,
  previewMode = 'hardware',
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const leftJogRef = useRef<THREE.Group>(null);
  const rightJogRef = useRef<THREE.Group>(null);
  const crossfaderRef = useRef<THREE.Group>(null);
  const leftPadMats = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const rightPadMats = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const leftVuRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const rightVuRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const highwayRef = useRef<THREE.Group>(null);
  const noteRefs = useRef<Array<THREE.Mesh | null>>([]);
  const highwayStrengthRef = useRef(0);

  const platterTex = useMemo(() => createPlatterTexture(), []);
  const faceplateTex = useMemo(() => createFaceplateTexture(), []);

  useEffect(() => {
    return () => {
      platterTex?.dispose();
      faceplateTex?.dispose();
    };
  }, [platterTex, faceplateTex]);

  const knobPositions = useMemo(
    () => [
      // Left channel Trim + Hi + Mid + Low + Filter
      [-0.45, -1.04],
      [-0.45, -0.68],
      [-0.45, -0.32],
      [-0.45, 0.04],
      // Right channel
      [0.45, -1.04],
      [0.45, -0.68],
      [0.45, -0.32],
      [0.45, 0.04],
    ],
    [],
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const p = scrollProgressRef.current;
    const dt = Math.min(delta, 0.05);

    const heroHighway = compact && previewMode === 'highway' ? 1 : 0;
    const heroStems = compact && previewMode === 'stems' ? 1 : 0;

    if (rootRef.current) {
      const targetRotX = compact
        ? (heroStems ? 0.24 : heroHighway ? 0.34 : 0.32) + pointerRef.current.y * 0.08
        : THREE.MathUtils.lerp(0.24, 0.36, Math.sin(p * Math.PI)) + pointerRef.current.y * 0.05;
      const targetRotY = compact
        ? Math.sin(t * 0.32) * 0.09 + pointerRef.current.x * 0.16
        : -0.26 + p * 0.52 + pointerRef.current.x * 0.08;
      const targetY = compact
        ? (heroStems ? -0.92 : heroHighway ? -0.45 : -0.18) + Math.sin(t * 0.85) * 0.04
        : -0.35 - THREE.MathUtils.smoothstep(p, 0.5, 0.72) * 0.65;

      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, dt * 5);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, dt * 5);
      rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, targetY, dt * 5);
    }

    // Platter spin synced to 124 BPM feel (~33.3 RPM visual cadence)
    if (leftJogRef.current) leftJogRef.current.rotation.y -= dt * 1.25;
    if (rightJogRef.current) rightJogRef.current.rotation.y -= dt * 1.21;

    if (crossfaderRef.current) {
      crossfaderRef.current.position.x = Math.sin(t * 0.65) * 0.32;
    }

    const scrollHighway = compact
      ? heroHighway
      : THREE.MathUtils.smoothstep(p, 0.24, 0.34) * (1 - THREE.MathUtils.smoothstep(p, 0.46, 0.53));
    highwayStrengthRef.current = THREE.MathUtils.lerp(highwayStrengthRef.current, scrollHighway, dt * 6);
    const highwayActive = highwayStrengthRef.current;

    const beatStep = Math.floor(t * (124 / 30)) % 8;
    for (let i = 0; i < 8; i += 1) {
      const lm = leftPadMats.current[i];
      if (lm) {
        const hit = i === beatStep || (highwayActive > 0.25 && (i + 3) % 8 === beatStep);
        lm.emissiveIntensity = hit ? 2.4 : 0.42 + highwayActive * 0.28;
      }
      const rm = rightPadMats.current[i];
      if (rm) {
        const hit = (7 - i) === beatStep;
        rm.emissiveIntensity = hit ? 2.3 : 0.4 + highwayActive * 0.28;
      }
    }

    // Twin VU ladder pulse synced to 124 BPM kick
    const beatPulse = Math.pow(0.5 + 0.5 * Math.sin(t * ((124 / 60) * Math.PI * 2)), 2);
    const lv = 1.5 + beatPulse * 4.5 + Math.sin(t * 3.1) * 0.6;
    const rv = 1.5 + beatPulse * 4.2 + Math.cos(t * 2.7) * 0.6;
    for (let i = 0; i < 6; i += 1) {
      const lMat = leftVuRefs.current[i];
      if (lMat) lMat.emissiveIntensity = i < lv ? 2.1 : 0.14;
      const rMat = rightVuRefs.current[i];
      if (rMat) rMat.emissiveIntensity = i < rv ? 2.1 : 0.14;
    }

    // Floating holographic Cue Highway projection
    if (highwayRef.current) {
      highwayRef.current.visible = highwayActive > 0.02;
      highwayRef.current.scale.setScalar(0.84 + highwayActive * 0.16);
      HIGHWAY_NOTES.forEach((n, idx) => {
        const mesh = noteRefs.current[idx];
        if (!mesh) return;
        const cycle = (t * 0.58 + n.offset) % 1;
        mesh.position.z = THREE.MathUtils.lerp(-2.1, 1.38, cycle);
      });
    }
  });

  const scale = compact ? 0.94 : 0.98;
  const forcedExplode = compact ? (previewMode === 'stems' ? 1 : 0) : undefined;

  return (
    <group ref={rootRef} scale={scale}>
      {/* Main chamfered anodized aluminum body */}
      <RoundedBox args={[8.3, 0.42, 3.8]} radius={0.14} smoothness={4} position={[0, -0.21, 0]}>
        <meshStandardMaterial color="#252c38" metalness={0.78} roughness={0.32} />
      </RoundedBox>

      {/* Upper machined metallic rim trim */}
      <RoundedBox args={[8.18, 0.06, 3.68]} radius={0.04} smoothness={2} position={[0, 0.01, 0]}>
        <meshStandardMaterial color="#343e50" metalness={0.86} roughness={0.24} />
      </RoundedBox>

      {/* Silk-screened brushed gunmetal deck faceplate */}
      <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.98, 3.48]} />
        <meshStandardMaterial
          map={faceplateTex ?? undefined}
          color={faceplateTex ? '#ffffff' : '#181d27'}
          metalness={0.58}
          roughness={0.38}
        />
      </mesh>

      {/* Front brushed silver chamfer bar */}
      <mesh position={[0, -0.04, 1.88]}>
        <boxGeometry args={[7.9, 0.08, 0.07]} />
        <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.22} />
      </mesh>

      {/* === LEFT DECK (CYAN) === */}
      <group position={[-2.58, 0.05, -0.22]}>
        {/* Recessed platter bezel ring */}
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[1.12, 1.16, 0.05, 64]} />
          <meshStandardMaterial color="#10141c" metalness={0.7} roughness={0.35} />
        </mesh>

        {/* Illuminated cyan LED halo ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.055, 0]}>
          <ringGeometry args={[1.01, 1.09, 64]} />
          <meshStandardMaterial
            color="#22D3EE"
            emissive="#22D3EE"
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>

        {/* Spinning machined brushed-aluminum platter */}
        <group ref={leftJogRef}>
          {/* Knurled metallic outer grip skirt */}
          <mesh position={[0, 0.11, 0]}>
            <cylinderGeometry args={[0.98, 1.02, 0.18, 48]} />
            <meshStandardMaterial color="#3a4559" metalness={0.92} roughness={0.2} />
          </mesh>
          {/* Brushed lathe aluminum top disc */}
          <mesh position={[0, 0.205, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.94, 64]} />
            <meshStandardMaterial
              map={platterTex ?? undefined}
              color="#dbe4f0"
              metalness={0.86}
              roughness={0.24}
            />
          </mesh>
          {/* Center matte vinyl spindle cap */}
          <mesh position={[0, 0.212, 0]}>
            <cylinderGeometry args={[0.28, 0.3, 0.02, 32]} />
            <meshStandardMaterial color="#0b0e14" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* Rotating cyan beat position indicator */}
          <mesh position={[0, 0.22, -0.52]}>
            <boxGeometry args={[0.06, 0.015, 0.44]} />
            <meshStandardMaterial
              color="#22D3EE"
              emissive="#22D3EE"
              emissiveIntensity={2.5}
              toneMapped={false}
            />
          </mesh>
          {/* Center illuminated spindle ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.225, 0]}>
            <ringGeometry args={[0.14, 0.19, 32]} />
            <meshStandardMaterial
              color="#22D3EE"
              emissive="#22D3EE"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Left tempo pitch fader slot + machined brushed knob */}
        <mesh position={[-1.24, 0.015, 0]}>
          <boxGeometry args={[0.1, 0.02, 1.52]} />
          <meshStandardMaterial color="#05070b" roughness={0.85} />
        </mesh>
        <group position={[-1.24, 0.08, -0.18]}>
          <RoundedBox args={[0.26, 0.1, 0.16]} radius={0.02} smoothness={2}>
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
          </RoundedBox>
          <mesh position={[0, 0.052, 0]}>
            <boxGeometry args={[0.24, 0.01, 0.025]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>

        {/* 8 Tactile Backlit Performance Pads */}
        {PAD_OFFSETS.map(([px, pz], i) => (
          <RoundedBox
            key={`lp-${i}`}
            args={[0.44, 0.07, 0.35]}
            radius={0.025}
            smoothness={2}
            position={[px, 0.045, pz + 0.28]}
          >
            <meshStandardMaterial
              ref={(el) => {
                leftPadMats.current[i] = el;
              }}
              color="#14232c"
              emissive={i < 4 ? '#22D3EE' : '#38BDF8'}
              emissiveIntensity={0.55}
              roughness={0.28}
              metalness={0.2}
            />
          </RoundedBox>
        ))}

        {/* Tactile PLAY & CUE hardware transport buttons */}
        <group position={[-1.18, 0.045, 1.18]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.17, 0.06, 28]} />
            <meshStandardMaterial color="#1e2736" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]}>
            <ringGeometry args={[0.1, 0.14, 28]} />
            <meshStandardMaterial
              color="#10B981"
              emissive="#10B981"
              emissiveIntensity={2.0}
              toneMapped={false}
            />
          </mesh>
        </group>
        <group position={[-1.18, 0.045, 0.78]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.17, 0.06, 28]} />
            <meshStandardMaterial color="#1e2736" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]}>
            <ringGeometry args={[0.1, 0.14, 28]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>

      {/* === RIGHT DECK (AMBER) === */}
      <group position={[2.58, 0.05, -0.22]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[1.12, 1.16, 0.05, 64]} />
          <meshStandardMaterial color="#10141c" metalness={0.7} roughness={0.35} />
        </mesh>

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.055, 0]}>
          <ringGeometry args={[1.01, 1.09, 64]} />
          <meshStandardMaterial
            color="#F59E0B"
            emissive="#F59E0B"
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>

        <group ref={rightJogRef}>
          <mesh position={[0, 0.11, 0]}>
            <cylinderGeometry args={[0.98, 1.02, 0.18, 48]} />
            <meshStandardMaterial color="#3a4559" metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.205, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.94, 64]} />
            <meshStandardMaterial
              map={platterTex ?? undefined}
              color="#dbe4f0"
              metalness={0.86}
              roughness={0.24}
            />
          </mesh>
          <mesh position={[0, 0.212, 0]}>
            <cylinderGeometry args={[0.28, 0.3, 0.02, 32]} />
            <meshStandardMaterial color="#0b0e14" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.22, -0.52]}>
            <boxGeometry args={[0.06, 0.015, 0.44]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={2.5}
              toneMapped={false}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.225, 0]}>
            <ringGeometry args={[0.14, 0.19, 32]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Right tempo fader */}
        <mesh position={[1.24, 0.015, 0]}>
          <boxGeometry args={[0.1, 0.02, 1.52]} />
          <meshStandardMaterial color="#05070b" roughness={0.85} />
        </mesh>
        <group position={[1.24, 0.08, 0.18]}>
          <RoundedBox args={[0.26, 0.1, 0.16]} radius={0.02} smoothness={2}>
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
          </RoundedBox>
          <mesh position={[0, 0.052, 0]}>
            <boxGeometry args={[0.24, 0.01, 0.025]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>

        {/* Right 8 Performance Pads */}
        {PAD_OFFSETS.map(([px, pz], i) => (
          <RoundedBox
            key={`rp-${i}`}
            args={[0.44, 0.07, 0.35]}
            radius={0.025}
            smoothness={2}
            position={[px, 0.045, pz + 0.28]}
          >
            <meshStandardMaterial
              ref={(el) => {
                rightPadMats.current[i] = el;
              }}
              color="#261b0e"
              emissive={i < 4 ? '#F59E0B' : '#F43F5E'}
              emissiveIntensity={0.55}
              roughness={0.28}
              metalness={0.2}
            />
          </RoundedBox>
        ))}

        {/* Tactile PLAY & CUE buttons */}
        <group position={[1.18, 0.045, 1.18]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.17, 0.06, 28]} />
            <meshStandardMaterial color="#1e2736" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]}>
            <ringGeometry args={[0.1, 0.14, 28]} />
            <meshStandardMaterial
              color="#10B981"
              emissive="#10B981"
              emissiveIntensity={2.0}
              toneMapped={false}
            />
          </mesh>
        </group>
        <group position={[1.18, 0.045, 0.78]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.17, 0.06, 28]} />
            <meshStandardMaterial color="#1e2736" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]}>
            <ringGeometry args={[0.1, 0.14, 28]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>

      {/* === CENTER STUDIO MIXER === */}
      <group position={[0, 0.05, 0]}>
        {/* Recessed machined center mixer bed */}
        <mesh position={[0, -0.002, 0.06]}>
          <boxGeometry args={[1.64, 0.015, 3.12]} />
          <meshStandardMaterial color="#131822" metalness={0.65} roughness={0.34} />
        </mesh>

        {/* Rotary browse encoder top center */}
        <group position={[0, 0.075, -1.26]}>
          <mesh>
            <cylinderGeometry args={[0.13, 0.15, 0.12, 24]} />
            <meshStandardMaterial color="#64748b" metalness={0.92} roughness={0.2} />
          </mesh>
        </group>

        {/* Knurled Aluminum EQ & Filter Pots */}
        {knobPositions.map(([kx, kz], i) => {
          const isFilter = i % 4 === 3;
          const ringColor = kx < 0 ? '#22D3EE' : '#F59E0B';
          return (
            <group key={`knob-${i}`} position={[kx, 0.09, kz]}>
              {/* Base collar */}
              <mesh position={[0, -0.06, 0]}>
                <cylinderGeometry args={[0.15, 0.16, 0.04, 24]} />
                <meshStandardMaterial color="#273142" metalness={0.8} roughness={0.3} />
              </mesh>
              {/* Knurled barrel */}
              <mesh>
                <cylinderGeometry args={[0.115, 0.135, 0.17, 24]} />
                <meshStandardMaterial color="#3c475c" metalness={0.88} roughness={0.24} />
              </mesh>
              {/* Machined aluminum top cap */}
              <mesh position={[0, 0.088, 0]}>
                <cylinderGeometry args={[0.1, 0.11, 0.015, 24]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.94} roughness={0.18} />
              </mesh>
              {/* Position indicator notch */}
              <mesh position={[0, 0.098, -0.042]}>
                <boxGeometry args={[0.028, 0.014, 0.085]} />
                <meshStandardMaterial
                  color={isFilter ? ringColor : '#f8fafc'}
                  emissive={isFilter ? ringColor : '#cbd5e1'}
                  emissiveIntensity={isFilter ? 1.8 : 0.4}
                  toneMapped={false}
                />
              </mesh>
            </group>
          );
        })}

        {/* Twin 6-Segment Peak VU LED Ladders */}
        {Array.from({ length: 6 }, (_, i) => {
          const zPos = 0.04 - i * 0.165;
          const ledColor = i >= 5 ? '#F43F5E' : i >= 4 ? '#F59E0B' : '#10B981';
          return (
            <React.Fragment key={`vu-${i}`}>
              <mesh position={[-0.1, 0.025, zPos]}>
                <boxGeometry args={[0.09, 0.022, 0.085]} />
                <meshStandardMaterial
                  ref={(el) => {
                    leftVuRefs.current[i] = el;
                  }}
                  color={ledColor}
                  emissive={ledColor}
                  emissiveIntensity={0.5}
                  toneMapped={false}
                />
              </mesh>
              <mesh position={[0.1, 0.025, zPos]}>
                <boxGeometry args={[0.09, 0.022, 0.085]} />
                <meshStandardMaterial
                  ref={(el) => {
                    rightVuRefs.current[i] = el;
                  }}
                  color={ledColor}
                  emissive={ledColor}
                  emissiveIntensity={0.5}
                  toneMapped={false}
                />
              </mesh>
            </React.Fragment>
          );
        })}

        {/* Dual Brushed Metal Battle FX Paddles */}
        <RoundedBox args={[0.19, 0.045, 0.36]} radius={0.015} smoothness={2} position={[-0.45, 0.055, 0.48]} rotation={[0.16, 0, 0]}>
          <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.2} />
        </RoundedBox>
        <RoundedBox args={[0.19, 0.045, 0.36]} radius={0.015} smoothness={2} position={[0.45, 0.055, 0.48]} rotation={[0.16, 0, 0]}>
          <meshStandardMaterial color="#64748b" metalness={0.9} roughness={0.2} />
        </RoundedBox>

        {/* Channel Volume Faders */}
        <mesh position={[-0.45, 0.012, 0.96]}>
          <boxGeometry args={[0.055, 0.015, 0.68]} />
          <meshStandardMaterial color="#05070b" />
        </mesh>
        <group position={[-0.45, 0.075, 0.84]}>
          <RoundedBox args={[0.25, 0.095, 0.15]} radius={0.02} smoothness={2}>
            <meshStandardMaterial color="#273244" metalness={0.8} roughness={0.25} />
          </RoundedBox>
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[0.22, 0.012, 0.028]} />
            <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={1.8} toneMapped={false} />
          </mesh>
        </group>

        <mesh position={[0.45, 0.012, 0.96]}>
          <boxGeometry args={[0.055, 0.015, 0.68]} />
          <meshStandardMaterial color="#05070b" />
        </mesh>
        <group position={[0.45, 0.075, 1.0]}>
          <RoundedBox args={[0.25, 0.095, 0.15]} radius={0.02} smoothness={2}>
            <meshStandardMaterial color="#273244" metalness={0.8} roughness={0.25} />
          </RoundedBox>
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[0.22, 0.012, 0.028]} />
            <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={1.8} toneMapped={false} />
          </mesh>
        </group>

        {/* Precision Crossfader */}
        <mesh position={[0, 0.012, 1.46]}>
          <boxGeometry args={[1.12, 0.015, 0.065]} />
          <meshStandardMaterial color="#05070b" />
        </mesh>
        <group ref={crossfaderRef} position={[0, 0.08, 1.46]}>
          <RoundedBox args={[0.17, 0.105, 0.28]} radius={0.02} smoothness={2}>
            <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
          </RoundedBox>
          <mesh position={[0, 0.055, 0]}>
            <boxGeometry args={[0.024, 0.01, 0.24]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>
      </group>

      {/* === FLOATING HOLOGRAPHIC CUE HIGHWAY === */}
      <group ref={highwayRef} position={[0, 1.15, -0.35]} rotation={[0.46, 0, 0]} visible={false}>
        <mesh>
          <planeGeometry args={[3.2, 3.85]} />
          <meshBasicMaterial
            color="#07111a"
            transparent
            opacity={0.55}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {/* Subtle lane dividers */}
        {[-0.84, -0.28, 0.28, 0.84].map((lx) => (
          <mesh key={`lane-${lx}`} position={[lx, 0.01, 0]}>
            <boxGeometry args={[0.012, 0.006, 3.75]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.28} />
          </mesh>
        ))}
        {/* Strike Line */}
        <mesh position={[0, 0.025, 1.38]}>
          <boxGeometry args={[3.15, 0.02, 0.075]} />
          <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
        {HIGHWAY_NOTES.map((note, idx) => (
          <mesh
            key={`hw-note-${idx}`}
            ref={(el) => {
              noteRefs.current[idx] = el;
            }}
            position={[note.lane, 0.06, -1.5 + idx * 0.3]}
          >
            <boxGeometry args={[0.44, 0.065, 0.19]} />
            <meshStandardMaterial
              color={note.color}
              emissive={note.color}
              emissiveIntensity={2.3}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* === EXPLODED 4-STEM RIBBON LAYERS === */}
      <ExplodedStemsLayer scrollProgressRef={scrollProgressRef} forcedExplode={forcedExplode} />
    </group>
  );
};
