import React, { Component, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { DJControllerModel, type HeroPreviewMode } from './DJControllerModel';
import { WebGLFallback } from './WebGLFallback';

let cachedWebGLSupport: boolean | null = null;

export function detectWebGLSupport(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    cachedWebGLSupport = Boolean(gl);
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return cachedWebGLSupport;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}

class SceneErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface CameraRigProps {
  scrollProgressRef: React.MutableRefObject<number>;
  compact: boolean;
  previewMode: HeroPreviewMode;
}

const CameraRig: React.FC<CameraRigProps> = ({ scrollProgressRef, compact, previewMode }) => {
  const { camera, size } = useThree();
  const targetLook = useRef(new THREE.Vector3(0, 0, 0));
  const desiredPos = useRef(new THREE.Vector3());
  const desiredLook = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;
    const narrowBoost = size.width < 520 ? 3.1 : size.width < 768 ? 1.5 : 0;

    if (compact) {
      if (previewMode === 'stems') {
        desiredPos.current.set(0.35, 3.9, 9.6 + narrowBoost);
        desiredLook.current.set(0, 0.72, 0);
      } else if (previewMode === 'highway') {
        desiredPos.current.set(0, 4.2, 8.6 + narrowBoost);
        desiredLook.current.set(0, 0.35, -0.15);
      } else {
        desiredPos.current.set(0, 3.85 + narrowBoost * 0.25, 7.25 + narrowBoost);
        desiredLook.current.set(0, -0.1, 0);
      }
      camera.position.lerp(desiredPos.current, dt * 4.5);
      targetLook.current.lerp(desiredLook.current, dt * 4.5);
      camera.lookAt(targetLook.current);
      return;
    }

    const stemsFactor = THREE.MathUtils.smoothstep(p, 0.54, 0.68);
    desiredPos.current.set(
      Math.sin(p * Math.PI * 1.1) * 1.9,
      THREE.MathUtils.lerp(4.1, 3.7, p) + Math.sin(p * Math.PI) * 0.45,
      THREE.MathUtils.lerp(7.7, 9.6, stemsFactor) + narrowBoost,
    );
    desiredLook.current.set(0, THREE.MathUtils.lerp(-0.1, 0.85, stemsFactor), 0);
    camera.position.lerp(desiredPos.current, dt * 4.2);
    targetLook.current.lerp(desiredLook.current, dt * 4.2);
    camera.lookAt(targetLook.current);
  });

  return null;
};

interface ControllerSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  activeChapter?: number;
  forceSchematic?: boolean;
  compact?: boolean;
  previewMode?: HeroPreviewMode;
  className?: string;
}

export const ControllerScene: React.FC<ControllerSceneProps> = ({
  scrollProgressRef,
  activeChapter = 0,
  forceSchematic = false,
  compact = false,
  previewMode = 'hardware',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [webglAvailable, setWebglAvailable] = useState<boolean>(() => detectWebGLSupport());
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', listener);
    return () => mq.removeEventListener?.('change', listener);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: '120px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
    pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
  };

  const handlePointerLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  const useFallback = forceSchematic || !webglAvailable || reducedMotion || contextLost;
  const fallbackChapter = compact
    ? previewMode === 'stems'
      ? 2
      : previewMode === 'highway'
        ? 1
        : 0
    : activeChapter;

  const fallbackReason = forceSchematic
    ? '2D Hardware Blueprint'
    : reducedMotion
      ? 'Reduced Motion Mode'
      : !webglAvailable || contextLost
        ? '2D Hardware Blueprint'
        : undefined;

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative h-full w-full ${className}`}
    >
      {useFallback ? (
        <WebGLFallback activeChapter={fallbackChapter} compact={compact} reason={fallbackReason} />
      ) : (
        <SceneErrorBoundary
          fallback={
            <WebGLFallback activeChapter={fallbackChapter} compact={compact} reason="2D Hardware Blueprint" />
          }
        >
          <Canvas
            frameloop={inView ? 'always' : 'demand'}
            dpr={[1, 1.5]}
            camera={{ position: [0, 3.85, 7.25], fov: 35, near: 0.1, far: 60 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.24,
            }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              const onLost = (ev: Event) => {
                ev.preventDefault();
                setContextLost(true);
              };
              canvas.addEventListener('webglcontextlost', onLost, { once: true });
            }}
          >
            {/* Studio softbox IBL reflections so anodized aluminum & brushed platters gleam realistically */}
            <Environment resolution={128} frames={1}>
              <Lightformer
                form="rect"
                intensity={3.0}
                color="#e8f3ff"
                position={[0, 7, 2]}
                rotation={[Math.PI / 2.2, 0, 0]}
                scale={[12, 3.5, 1]}
              />
              <Lightformer
                form="rect"
                intensity={2.6}
                color="#22d3ee"
                position={[-8, 3, 2]}
                rotation={[0, Math.PI / 2.4, 0]}
                scale={[6, 2.5, 1]}
              />
              <Lightformer
                form="rect"
                intensity={2.5}
                color="#f59e0b"
                position={[8, 3, 2]}
                rotation={[0, -Math.PI / 2.4, 0]}
                scale={[6, 2.5, 1]}
              />
              <Lightformer
                form="ring"
                intensity={1.6}
                color="#ffffff"
                position={[0, 2.5, 7]}
                scale={[6, 6, 1]}
              />
            </Environment>

            {/* Studio key, rim, and deck-color bounce lighting */}
            <ambientLight intensity={0.48} />
            <directionalLight position={[4, 9, 6]} intensity={2.0} color="#f1f7ff" />
            <directionalLight position={[-6, 5, -5]} intensity={1.25} color="#94b8d8" />
            <pointLight position={[-4.5, 2.6, 2.5]} intensity={4.4} distance={15} color="#22D3EE" />
            <pointLight position={[4.5, 2.6, 2.5]} intensity={4.2} distance={15} color="#F59E0B" />

            <CameraRig scrollProgressRef={scrollProgressRef} compact={compact} previewMode={previewMode} />
            <DJControllerModel
              scrollProgressRef={scrollProgressRef}
              pointerRef={pointerRef}
              compact={compact}
              previewMode={previewMode}
            />
            <ContactShadows
              frames={1}
              resolution={256}
              position={[0, -1.05, 0]}
              opacity={0.5}
              scale={14}
              blur={2.2}
              far={3.5}
              color="#000000"
            />
          </Canvas>
        </SceneErrorBoundary>
      )}
    </div>
  );
};
