import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { STEM_LAYERS } from '../../data/siteData';

interface ExplodedStemsLayerProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

const BAR_COUNT = 28;

export const ExplodedStemsLayer: React.FC<ExplodedStemsLayerProps> = ({ scrollProgressRef }) => {
  const layerRefs = useRef<Array<THREE.Group | null>>([]);
  const barRefs = useRef<Array<Array<THREE.Mesh | null>>>([[], [], [], []]);
  const matRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);

  const borderEdges = useMemo(() => {
    const box = new THREE.BoxGeometry(7.2, 0.025, 2.35);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return edges;
  }, []);

  useEffect(() => {
    return () => {
      borderEdges.dispose();
    };
  }, [borderEdges]);

  const barOffsets = useMemo(() => {
    return STEM_LAYERS.map((layer, li) =>
      Array.from({ length: BAR_COUNT }, (_, bi) => {
        const phase = li * 1.43 + bi * 0.52;
        const amp = 0.25 + 0.75 * Math.abs(Math.sin(phase) * Math.cos(phase * 0.37));
        return { x: -3.2 + (bi / (BAR_COUNT - 1)) * 6.4, amp, phase, color: layer.color };
      }),
    );
  }, []);

  useFrame(({ clock }) => {
    const p = scrollProgressRef.current;
    // Explosion peaks cleanly during chapter 3 (0.52 .. 0.84)
    const riseIn = THREE.MathUtils.smoothstep(p, 0.48, 0.66);
    const settleOut = 1 - THREE.MathUtils.smoothstep(p, 0.8, 0.96) * 0.68;
    const explode = riseIn * settleOut;
    const t = clock.getElapsedTime();

    STEM_LAYERS.forEach((layer, li) => {
      const grp = layerRefs.current[li];
      if (grp) {
        grp.position.y = THREE.MathUtils.lerp(0.14, layer.elevation, explode);
        grp.visible = explode > 0.015;
        grp.rotation.z = Math.sin(t * 0.45 + li * 0.8) * 0.012 * explode;
      }
      const plateMat = matRefs.current[li];
      if (plateMat) {
        plateMat.opacity = explode * 0.22;
      }

      const meshes = barRefs.current[li];
      const data = barOffsets[li];
      for (let bi = 0; bi < data.length; bi += 1) {
        const m = meshes[bi];
        if (!m) continue;
        const pulse = 0.55 + 0.45 * Math.sin(t * (2.6 + li * 0.35) + data[bi].phase);
        const h = (0.08 + data[bi].amp * 0.32 * pulse) * explode;
        m.scale.y = Math.max(0.01, h * 4);
      }
    });
  });

  return (
    <group>
      {STEM_LAYERS.map((layer, li) => (
        <group
          key={layer.id}
          ref={(el) => {
            layerRefs.current[li] = el;
          }}
          position={[0, 0.14, 0]}
          visible={false}
        >
          {/* Translucent acoustic plane */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[7.2, 2.35]} />
            <meshBasicMaterial
              ref={(el) => {
                matRefs.current[li] = el;
              }}
              color={layer.color}
              transparent
              opacity={0.18}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* Machined hairline border frame */}
          <lineSegments geometry={borderEdges}>
            <lineBasicMaterial color={layer.color} transparent opacity={0.78} />
          </lineSegments>

          {/* Center waveform axis bars */}
          {barOffsets[li].map((bar, bi) => (
            <mesh
              key={`${layer.id}-${bi}`}
              ref={(el) => {
                if (!barRefs.current[li]) barRefs.current[li] = [];
                barRefs.current[li][bi] = el;
              }}
              position={[bar.x, 0.04, 0]}
            >
              <boxGeometry args={[0.09, 0.25, 0.32]} />
              <meshStandardMaterial
                color={layer.color}
                emissive={layer.color}
                emissiveIntensity={1.25}
                roughness={0.25}
                metalness={0.2}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};
