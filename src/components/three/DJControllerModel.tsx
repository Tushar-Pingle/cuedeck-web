import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ExplodedStemsLayer } from './ExplodedStemsLayer';

interface DJControllerModelProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  compact?: boolean;
}

const PAD_OFFSETS: Array<[number, number]> = [
  [-0.78, 0.72],
  [-0.26, 0.72],
  [0.26, 0.72],
  [0.78, 0.72],
  [-0.78, 1.18],
  [-0.26, 1.18],
  [0.26, 1.18],
  [0.78, 1.18],
];

const HIGHWAY_NOTES = [
  { lane: -1.1, offset: 0.0, color: '#22D3EE' },
  { lane: -0.55, offset: 0.24, color: '#38BDF8' },
  { lane: 0.0, offset: 0.45, color: '#10B981' },
  { lane: 0.55, offset: 0.67, color: '#F59E0B' },
  { lane: 1.1, offset: 0.86, color: '#F43F5E' },
  { lane: -1.1, offset: 0.55, color: '#22D3EE' },
  { lane: 0.55, offset: 0.16, color: '#F59E0B' },
  { lane: 0.0, offset: 0.92, color: '#10B981' },
];

export const DJControllerModel: React.FC<DJControllerModelProps> = ({
  scrollProgressRef,
  pointerRef,
  compact = false,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const leftJogRef = useRef<THREE.Group>(null);
  const rightJogRef = useRef<THREE.Group>(null);
  const crossfaderRef = useRef<THREE.Mesh>(null);
  const leftPadMats = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const rightPadMats = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const leftVuRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const rightVuRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const highwayRef = useRef<THREE.Group>(null);
  const noteRefs = useRef<Array<THREE.Mesh | null>>([]);

  const knobPositions = useMemo(
    () => [
      // Left channel EQ + filter
      [-0.44, -0.95],
      [-0.44, -0.58],
      [-0.44, -0.21],
      [-0.44, 0.16],
      // Right channel EQ + filter
      [0.44, -0.95],
      [0.44, -0.58],
      [0.44, -0.21],
      [0.44, 0.16],
    ],
    [],
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const p = scrollProgressRef.current;
    const dt = Math.min(delta, 0.05);

    if (rootRef.current) {
      // Smoothly tilt and orbit chassis across scroll chapters + subtle pointer parallax
      const targetRotX = compact
        ? 0.28 + pointerRef.current.y * 0.09
        : THREE.MathUtils.lerp(0.22, 0.42, Math.sin(p * Math.PI)) + pointerRef.current.y * 0.06;
      const targetRotY = compact
        ? -0.24 + Math.sin(t * 0.35) * 0.08 + pointerRef.current.x * 0.14
        : -0.32 + p * 0.64 + pointerRef.current.x * 0.09;
      const targetY = compact ? -0.1 + Math.sin(t * 0.9) * 0.06 : -0.35 - THREE.MathUtils.smoothstep(p, 0.5, 0.72) * 0.38;

      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, dt * 5);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, dt * 5);
      rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, targetY, dt * 5);
    }

    if (leftJogRef.current) leftJogRef.current.rotation.y -= dt * 1.15;
    if (rightJogRef.current) rightJogRef.current.rotation.y -= dt * 1.08;

    if (crossfaderRef.current) {
      crossfaderRef.current.position.x = Math.sin(t * 0.75) * 0.34;
    }

    // Pad chase animation (intensifies in Chapter 2 Cue Highway)
    const highwayActive = compact ? 0 : THREE.MathUtils.smoothstep(p, 0.22, 0.36) * (1 - THREE.MathUtils.smoothstep(p, 0.55, 0.68));
    const step = Math.floor(t * 4.2) % 8;

    for (let i = 0; i < 8; i += 1) {
      const lm = leftPadMats.current[i];
      if (lm) {
        const hit = i === step || (highwayActive > 0.3 && (i + 2) % 8 === step);
        lm.emissiveIntensity = hit ? 2.2 : 0.35 + highwayActive * 0.25;
      }
      const rm = rightPadMats.current[i];
      if (rm) {
        const hit = (7 - i) === step;
        rm.emissiveIntensity = hit ? 2.1 : 0.32 + highwayActive * 0.25;
      }
    }

    // VU ladder pulse
    const lv = (Math.sin(t * 7.2) * 0.5 + 0.5) * 6;
    const rv = (Math.sin(t * 7.2 + 1.3) * 0.5 + 0.5) * 6;
    for (let i = 0; i < 6; i += 1) {
      const lMat = leftVuRefs.current[i];
      if (lMat) lMat.emissiveIntensity = i < lv ? 1.85 : 0.12;
      const rMat = rightVuRefs.current[i];
      if (rMat) rMat.emissiveIntensity = i < rv ? 1.85 : 0.12;
    }

    // Floating angled Cue Highway ribbon during Chapter 2
    if (highwayRef.current) {
      highwayRef.current.visible = highwayActive > 0.02;
      highwayRef.current.scale.setScalar(0.85 + highwayActive * 0.15);
      HIGHWAY_NOTES.forEach((n, idx) => {
        const mesh = noteRefs.current[idx];
        if (!mesh) return;
        const cycle = (t * 0.55 + n.offset) % 1;
        mesh.position.z = THREE.MathUtils.lerp(-2.2, 1.35, cycle);
        mesh.scale.y = 0.7 + highwayActive * 0.3;
      });
    }
  });

  const scale = compact ? 0.88 : 0.96;

  return (
    <group ref={rootRef} scale={scale}>
      {/* Main brushed anodized aluminum chassis */}
      <mesh position={[0, -0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.1, 0.36, 3.65]} />
        <meshStandardMaterial color="#141923" metalness={0.72} roughness={0.34} />
      </mesh>

      {/* Recessed top deck plate */}
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[7.86, 0.04, 3.4]} />
        <meshStandardMaterial color="#0b0f16" metalness={0.5} roughness={0.42} />
      </mesh>

      {/* Front machined bevel lip */}
      <mesh position={[0, -0.02, 1.78]}>
        <boxGeometry args={[8.0, 0.12, 0.08]} />
        <meshStandardMaterial color="#232c3b" metalness={0.8} roughness={0.28} />
      </mesh>

      {/* === LEFT DECK (CYAN) === */}
      <group position={[-2.55, 0.04, -0.2]}>
        {/* Outer illuminated ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.01, 1.09, 64]} />
          <meshStandardMaterial
            color="#22D3EE"
            emissive="#22D3EE"
            emissiveIntensity={1.65}
            toneMapped={false}
          />
        </mesh>
        {/* Spinning platter assembly */}
        <group ref={leftJogRef}>
          <mesh position={[0, 0.09, 0]} castShadow>
            <cylinderGeometry args={[0.98, 1.02, 0.18, 56]} />
            <meshStandardMaterial color="#1e2634" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.185, 0]}>
            <cylinderGeometry args={[0.74, 0.74, 0.02, 48]} />
            <meshStandardMaterial color="#0a0e14" metalness={0.4} roughness={0.35} />
          </mesh>
          {/* Beat position marker */}
          <mesh position={[0, 0.2, -0.45]}>
            <boxGeometry args={[0.07, 0.02, 0.42]} />
            <meshStandardMaterial
              color="#22D3EE"
              emissive="#22D3EE"
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </mesh>
          {/* Center display dot */}
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.015, 24]} />
            <meshStandardMaterial
              color="#22D3EE"
              emissive="#22D3EE"
              emissiveIntensity={0.8}
            />
          </mesh>
        </group>

        {/* Left tempo slider */}
        <mesh position={[-1.16, 0.02, 0]}>
          <boxGeometry args={[0.14, 0.02, 1.45]} />
          <meshStandardMaterial color="#070a0f" roughness={0.7} />
        </mesh>
        <mesh position={[-1.16, 0.08, -0.15]}>
          <boxGeometry args={[0.24, 0.09, 0.14]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.25} />
        </mesh>

        {/* Left 8 performance pads */}
        {PAD_OFFSETS.map(([px, pz], i) => (
          <mesh key={`lp-${i}`} position={[px, 0.045, pz + 0.28]}>
            <boxGeometry args={[0.42, 0.07, 0.34]} />
            <meshStandardMaterial
              ref={(el) => {
                leftPadMats.current[i] = el;
              }}
              color="#0e1e26"
              emissive={i < 4 ? '#22D3EE' : '#38BDF8'}
              emissiveIntensity={0.5}
              roughness={0.35}
            />
          </mesh>
        ))}

        {/* Play / Cue tactile buttons */}
        <mesh position={[-1.08, 0.05, 1.15]}>
          <cylinderGeometry args={[0.14, 0.14, 0.06, 24]} />
          <meshStandardMaterial color="#0c1d18" emissive="#10B981" emissiveIntensity={1.2} />
        </mesh>
      </group>

      {/* === RIGHT DECK (AMBER) === */}
      <group position={[2.55, 0.04, -0.2]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.01, 1.09, 64]} />
          <meshStandardMaterial
            color="#F59E0B"
            emissive="#F59E0B"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
        <group ref={rightJogRef}>
          <mesh position={[0, 0.09, 0]} castShadow>
            <cylinderGeometry args={[0.98, 1.02, 0.18, 56]} />
            <meshStandardMaterial color="#1e2634" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.185, 0]}>
            <cylinderGeometry args={[0.74, 0.74, 0.02, 48]} />
            <meshStandardMaterial color="#0a0e14" metalness={0.4} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.2, -0.45]}>
            <boxGeometry args={[0.07, 0.02, 0.42]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={2.1}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.015, 24]} />
            <meshStandardMaterial
              color="#F59E0B"
              emissive="#F59E0B"
              emissiveIntensity={0.75}
            />
          </mesh>
        </group>

        {/* Right tempo slider */}
        <mesh position={[1.16, 0.02, 0]}>
          <boxGeometry args={[0.14, 0.02, 1.45]} />
          <meshStandardMaterial color="#070a0f" roughness={0.7} />
        </mesh>
        <mesh position={[1.16, 0.08, 0.2]}>
          <boxGeometry args={[0.24, 0.09, 0.14]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.25} />
        </mesh>

        {/* Right 8 performance pads */}
        {PAD_OFFSETS.map(([px, pz], i) => (
          <mesh key={`rp-${i}`} position={[px, 0.045, pz + 0.28]}>
            <boxGeometry args={[0.42, 0.07, 0.34]} />
            <meshStandardMaterial
              ref={(el) => {
                rightPadMats.current[i] = el;
              }}
              color="#21180b"
              emissive={i < 4 ? '#F59E0B' : '#F43F5E'}
              emissiveIntensity={0.48}
              roughness={0.35}
            />
          </mesh>
        ))}

        {/* Play / Cue tactile button */}
        <mesh position={[1.08, 0.05, 1.15]}>
          <cylinderGeometry args={[0.14, 0.14, 0.06, 24]} />
          <meshStandardMaterial color="#0c1d18" emissive="#10B981" emissiveIntensity={1.2} />
        </mesh>
      </group>

      {/* === CENTER MIXER === */}
      <group position={[0, 0.04, 0]}>
        {/* Recessed mixer hairline plate */}
        <mesh position={[0, -0.005, 0]}>
          <boxGeometry args={[1.65, 0.015, 3.0]} />
          <meshStandardMaterial color="#10151e" metalness={0.55} roughness={0.38} />
        </mesh>

        {/* EQ & Filter Knobs */}
        {knobPositions.map(([kx, kz], i) => (
          <group key={`knob-${i}`} position={[kx, 0.08, kz]}>
            <mesh>
              <cylinderGeometry args={[0.11, 0.13, 0.16, 20]} />
              <meshStandardMaterial color="#1f2836" metalness={0.65} roughness={0.32} />
            </mesh>
            <mesh position={[0, 0.085, -0.04]}>
              <boxGeometry args={[0.025, 0.015, 0.09]} />
              <meshStandardMaterial
                color={i % 4 === 3 ? (kx < 0 ? '#22D3EE' : '#F59E0B') : '#e2e8f0'}
                emissive={i % 4 === 3 ? (kx < 0 ? '#22D3EE' : '#F59E0B') : '#94a3b8'}
                emissiveIntensity={i % 4 === 3 ? 1.1 : 0.25}
              />
            </mesh>
          </group>
        ))}

        {/* Twin VU LED Ladders */}
        {Array.from({ length: 6 }, (_, i) => {
          const zPos = 0.08 - i * 0.17;
          const ledColor = i >= 5 ? '#F43F5E' : i >= 4 ? '#F59E0B' : '#10B981';
          return (
            <React.Fragment key={`vu-${i}`}>
              <mesh position={[-0.1, 0.025, zPos]}>
                <boxGeometry args={[0.085, 0.025, 0.09]} />
                <meshStandardMaterial
                  ref={(el) => {
                    leftVuRefs.current[i] = el;
                  }}
                  color={ledColor}
                  emissive={ledColor}
                  emissiveIntensity={0.4}
                />
              </mesh>
              <mesh position={[0.1, 0.025, zPos]}>
                <boxGeometry args={[0.085, 0.025, 0.09]} />
                <meshStandardMaterial
                  ref={(el) => {
                    rightVuRefs.current[i] = el;
                  }}
                  color={ledColor}
                  emissive={ledColor}
                  emissiveIntensity={0.4}
                />
              </mesh>
            </React.Fragment>
          );
        })}

        {/* Dual FX Paddles */}
        <mesh position={[-0.44, 0.05, 0.56]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[0.16, 0.04, 0.34]} />
          <meshStandardMaterial color="#2c3749" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0.44, 0.05, 0.56]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[0.16, 0.04, 0.34]} />
          <meshStandardMaterial color="#2c3749" metalness={0.85} roughness={0.22} />
        </mesh>

        {/* Channel volume faders */}
        <mesh position={[-0.44, 0.015, 0.96]}>
          <boxGeometry args={[0.06, 0.015, 0.65]} />
          <meshStandardMaterial color="#05070a" />
        </mesh>
        <mesh position={[-0.44, 0.07, 0.85]}>
          <boxGeometry args={[0.24, 0.09, 0.14]} />
          <meshStandardMaterial color="#22D3EE" emissive="#22D3EE" emissiveIntensity={0.45} />
        </mesh>
        <mesh position={[0.44, 0.015, 0.96]}>
          <boxGeometry args={[0.06, 0.015, 0.65]} />
          <meshStandardMaterial color="#05070a" />
        </mesh>
        <mesh position={[0.44, 0.07, 1.02]}>
          <boxGeometry args={[0.24, 0.09, 0.14]} />
          <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.45} />
        </mesh>

        {/* Crossfader */}
        <mesh position={[0, 0.015, 1.44]}>
          <boxGeometry args={[1.08, 0.015, 0.07]} />
          <meshStandardMaterial color="#05070a" />
        </mesh>
        <mesh ref={crossfaderRef} position={[0, 0.075, 1.44]}>
          <boxGeometry args={[0.16, 0.1, 0.28]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.2} />
        </mesh>
      </group>

      {/* === FLOATING CUE HIGHWAY (Chapter 2) === */}
      {!compact && (
        <group ref={highwayRef} position={[0, 1.05, -0.35]} rotation={[0.42, 0, 0]} visible={false}>
          <mesh>
            <planeGeometry args={[3.1, 3.8]} />
            <meshBasicMaterial
              color="#0b1520"
              transparent
              opacity={0.42}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          {/* Strike line */}
          <mesh position={[0, 0.02, 1.35]}>
            <boxGeometry args={[3.0, 0.02, 0.07]} />
            <meshBasicMaterial color="#22D3EE" />
          </mesh>
          {HIGHWAY_NOTES.map((note, idx) => (
            <mesh
              key={`hw-note-${idx}`}
              ref={(el) => {
                noteRefs.current[idx] = el;
              }}
              position={[note.lane, 0.06, -1.5 + idx * 0.3]}
            >
              <boxGeometry args={[0.42, 0.06, 0.18]} />
              <meshStandardMaterial
                color={note.color}
                emissive={note.color}
                emissiveIntensity={2.0}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* === EXPLODED 4-STEM LAYERS (Chapter 3) === */}
      {!compact && <ExplodedStemsLayer scrollProgressRef={scrollProgressRef} />}
    </group>
  );
};
