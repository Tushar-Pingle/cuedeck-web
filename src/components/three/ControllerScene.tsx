import React, { Component, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { DJControllerModel } from './DJControllerModel';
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
}

const CameraRig: React.FC<CameraRigProps> = ({ scrollProgressRef, compact }) => {
  const { camera } = useThree();
  const targetLook = useRef(new THREE.Vector3(0, 0, 0));
  const desiredPos = useRef(new THREE.Vector3());
  const desiredLook = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;

    if (compact) {
      desiredPos.current.set(0, 4.15, 7.6);
      desiredLook.current.set(0, -0.05, 0);
      camera.position.lerp(desiredPos.current, dt * 4);
      targetLook.current.lerp(desiredLook.current, dt * 4);
      camera.lookAt(targetLook.current);
      return;
    }

    desiredPos.current.set(
      Math.sin(p * Math.PI * 1.1) * 2.1,
      THREE.MathUtils.lerp(4.4, 3.65, p) + Math.sin(p * Math.PI) * 0.55,
      THREE.MathUtils.lerp(7.9, 8.9, p),
    );
    desiredLook.current.set(
      0,
      THREE.MathUtils.lerp(-0.1, 0.55, THREE.MathUtils.smoothstep(p, 0.45, 0.72)),
      0,
    );
    camera.position.lerp(desiredPos.current, dt * 4);
    targetLook.current.lerp(desiredLook.current, dt * 4);
    camera.lookAt(targetLook.current);
  });

  return null;
};

interface ControllerSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  activeChapter?: number;
  forceSchematic?: boolean;
  compact?: boolean;
  className?: string;
}

export const ControllerScene: React.FC<ControllerSceneProps> = ({
  scrollProgressRef,
  activeChapter = 0,
  forceSchematic = false,
  compact = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [webglAvailable, setWebglAvailable] = useState<boolean>(() => detectWebGLSupport());
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', listener);
    return () => mq.removeEventListener?.('change', listener);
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
  const fallbackReason = forceSchematic
    ? '2D Hardware Diagram'
    : reducedMotion
      ? 'Reduced Motion Mode'
      : !webglAvailable || contextLost
        ? '2D Hardware Diagram'
        : undefined;

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative h-full w-full ${className}`}
    >
      {useFallback ? (
        <WebGLFallback activeChapter={activeChapter} compact={compact} reason={fallbackReason} />
      ) : (
        <SceneErrorBoundary
          fallback={<WebGLFallback activeChapter={activeChapter} compact={compact} reason="2D Hardware Diagram" />}
        >
          <Canvas
            dpr={[1, 1.75]}
            camera={{ position: [0, 4.3, 8.0], fov: 36, near: 0.1, far: 60 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              const onLost = (ev: Event) => {
                ev.preventDefault();
                setContextLost(true);
              };
              canvas.addEventListener('webglcontextlost', onLost, { once: true });
            }}
          >
            <ambientLight intensity={0.48} />
            <directionalLight position={[5, 8, 6]} intensity={1.4} color="#e2f2ff" />
            <pointLight position={[-4.5, 2.8, 2.2]} intensity={3.2} distance={14} color="#22D3EE" />
            <pointLight position={[4.5, 2.8, 2.2]} intensity={3.0} distance={14} color="#F59E0B" />
            <pointLight position={[0, -2.5, 4.5]} intensity={1.1} distance={12} color="#94a3b8" />
            <CameraRig scrollProgressRef={scrollProgressRef} compact={compact} />
            <DJControllerModel
              scrollProgressRef={scrollProgressRef}
              pointerRef={pointerRef}
              compact={compact}
            />
          </Canvas>
        </SceneErrorBoundary>
      )}
    </div>
  );
};
