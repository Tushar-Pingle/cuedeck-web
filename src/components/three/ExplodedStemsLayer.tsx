import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { STEM_LAYERS } from '../../data/siteData';

interface ExplodedStemsLayerProps {
  scrollProgressRef: React.MutableRefObject<number>;
  forcedExplode?: number;
}

const BAR_COUNT = 44;

export const ExplodedStemsLayer: React.FC<ExplodedStemsLayerProps> = ({
  scrollProgressRef,
  forcedExplode,
}) => {
  const layerRefs = useRef<Array<THREE.Group | null>>([]);
  const barRefs = useRef<Array<Array<THREE.Mesh | null>>>([[], [], [], []]);
  const plateMatRefs = useRef<Array<THREE.MeshPhysicalMaterial | null>>([]);
  const guideMatRef = useRef<THREE.LineBasicMaterial | null>(null);
  const currentExplodeRef = useRef(0);

  const borderEdges = useMemo(() => {
    const box = new THREE.BoxGeometry(7.0, 0.014, 1.85);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return edges;
  }, []);

  const verticalGuides = useMemo(() => {
    const positions = new Float32Array([
      -3.48, 0.08, -0.9, -3.48, 2.95, -0.9,
      3.48, 0.08, -0.9, 3.48, 2.95, -0.9,
      -3.48, 0.08, 0.9, -3.48, 2.95, 0.9,
      3.48, 0.08, 0.9, 3.48, 2.95, 0.9,
    ]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      borderEdges.dispose();
      verticalGuides.dispose();
    };
  }, [borderEdges, verticalGuides]);

  const barOffsets = useMemo(() => {
    return STEM_LAYERS.map((layer, li) =>
      Array.from({ length: BAR_COUNT }, (_, bi) => {
        const u = bi / (BAR_COUNT - 1);
        // Sculpted envelope so edges taper elegantly like a real studio spectrogram
        const envelope = Math.sin(u * Math.PI);
        const phase = li * 1.67 + bi * 0.41;
        const harmonic =
          0.32 +
          0.45 * Math.abs(Math.sin(phase)) +
          0.23 * Math.abs(Math.cos(phase * 1.9 + li));
        return {
          x: -3.15 + u * 6.3,
          amp: envelope * harmonic,
          phase,
          color: layer.color,
        };
      }),
    );
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;

    let targetExplode = 0;
    if (typeof forcedExplode === 'number') {
      targetExplode = forcedExplode;
    } else {
      const riseIn = THREE.MathUtils.smoothstep(p, 0.54, 0.65);
      const settleOut = 1 - THREE.MathUtils.smoothstep(p, 0.82, 0.96) * 0.65;
      targetExplode = riseIn * settleOut;
    }

    currentExplodeRef.current = THREE.MathUtils.lerp(currentExplodeRef.current, targetExplode, dt * 6);
    const explode = currentExplodeRef.current;
    const t = clock.getElapsedTime();

    if (guideMatRef.current) {
      guideMatRef.current.opacity = explode * 0.24;
    }

    STEM_LAYERS.forEach((layer, li) => {
      const grp = layerRefs.current[li];
      if (grp) {
        grp.position.y = THREE.MathUtils.lerp(0.28, layer.elevation, explode);
        grp.visible = explode > 0.02;
        grp.rotation.z = Math.sin(t * 0.45 + li * 0.9) * 0.008 * explode;
      }

      const plateMat = plateMatRefs.current[li];
      if (plateMat) {
        plateMat.opacity = explode * 0.14;
      }

      const meshes = barRefs.current[li];
      const data = barOffsets[li];
      for (let bi = 0; bi < data.length; bi += 1) {
        const m = meshes[bi];
        if (!m) continue;
        const wave = 0.52 + 0.48 * Math.sin(t * (2.8 + li * 0.42) + data[bi].phase);
        const h = (0.04 + data[bi].amp * 0.34 * wave) * explode;
        m.scale.y = Math.max(0.02, h * 3.8);
      }
    });
  });

  return (
    <group>
      {/* Subtle holographic vertical alignment laser pillars */}
      <lineSegments geometry={verticalGuides}>
        <lineBasicMaterial ref={guideMatRef} color="#94a3b8" transparent opacity={0} />
      </lineSegments>

      {STEM_LAYERS.map((layer, li) => (
        <group
          key={layer.id}
          ref={(el) => {
            layerRefs.current[li] = el;
          }}
          position={[0, 0.28, 0]}
          visible={false}
        >
          {/* Smoked acrylic studio audio plane */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[7.0, 1.85]} />
            <meshPhysicalMaterial
              ref={(el) => {
                plateMatRefs.current[li] = el;
              }}
              color={layer.color}
              transparent
              opacity={0.12}
              roughness={0.22}
              metalness={0.1}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* Razor-thin architectural edge outline */}
          <lineSegments geometry={borderEdges}>
            <lineBasicMaterial color={layer.color} transparent opacity={0.68} />
          </lineSegments>

          {/* Center baseline rail */}
          <mesh position={[0, 0.012, 0]}>
            <boxGeometry args={[6.4, 0.008, 0.02]} />
            <meshBasicMaterial color={layer.color} transparent opacity={0.55} />
          </mesh>

          {/* High-resolution sculpted audio waveform ribbons */}
          {barOffsets[li].map((bar, bi) => (
            <mesh
              key={`${layer.id}-${bi}`}
              ref={(el) => {
                if (!barRefs.current[li]) barRefs.current[li] = [];
                barRefs.current[li][bi] = el;
              }}
              position={[bar.x, 0.018, 0]}
            >
              <boxGeometry args={[0.055, 0.22, 0.14]} />
              <meshStandardMaterial
                color={layer.color}
                emissive={layer.color}
                emissiveIntensity={1.65}
                roughness={0.2}
                metalness={0.25}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};
