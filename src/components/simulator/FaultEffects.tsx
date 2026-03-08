/**
 * Visual Fault Effects - Sparks, Smoke, Fire, Oil Leak particles
 * Activated when a fault scenario is active in the store
 */
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useElevatorStore } from '@/store/elevatorStore';

// ─── Spark Particles (Short Circuit) ───
export const SparkEffect = ({ position, intensity = 1 }: { position: [number, number, number]; intensity?: number }) => {
  const groupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const count = 60;

  const { positions, velocities, lifetimes } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const life = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = 0;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = 0;
      vel[i * 3] = (Math.random() - 0.5) * 0.15 * intensity;
      vel[i * 3 + 1] = Math.random() * 0.2 * intensity;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.15 * intensity;
      life[i] = Math.random();
    }
    return { positions: pos, velocities: vel, lifetimes: life };
  }, [count, intensity]);

  useFrame((_, delta) => {
    if (!particlesRef.current) return;
    const posAttr = particlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < count; i++) {
      lifetimes[i] -= delta * 3;
      if (lifetimes[i] <= 0) {
        lifetimes[i] = 1;
        arr[i * 3] = 0;
        arr[i * 3 + 1] = 0;
        arr[i * 3 + 2] = 0;
        velocities[i * 3] = (Math.random() - 0.5) * 0.15 * intensity;
        velocities[i * 3 + 1] = Math.random() * 0.2 * intensity;
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.15 * intensity;
      }
      arr[i * 3] += velocities[i * 3] * delta * 4;
      arr[i * 3 + 1] += velocities[i * 3 + 1] * delta * 4 - delta * 0.3; // gravity
      arr[i * 3 + 2] += velocities[i * 3 + 2] * delta * 4;
    }
    posAttr.needsUpdate = true;
  });

  return (
    <group ref={groupRef} position={position}>
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.025} color="#ffaa00" emissive="#ff6600" transparent opacity={0.9} sizeAttenuation />
      </points>
      {/* Glow light */}
      <pointLight color="#ff8800" intensity={2 * intensity} distance={1.5} decay={2}>
        <mesh>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshBasicMaterial color="#ffcc00" transparent opacity={0.8} />
        </mesh>
      </pointLight>
    </group>
  );
};

// ─── Smoke Particles (Burned Motor/Cable) ───
export const SmokeEffect = ({ position, color = '#555', density = 1 }: {
  position: [number, number, number]; color?: string; density?: number;
}) => {
  const particlesRef = useRef<THREE.Points>(null);
  const count = Math.floor(40 * density);

  const { positions, velocities, lifetimes, sizes } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const life = new Float32Array(count);
    const sz = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.1;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
      vel[i * 3] = (Math.random() - 0.5) * 0.02;
      vel[i * 3 + 1] = 0.03 + Math.random() * 0.04;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
      life[i] = Math.random();
      sz[i] = 0.03 + Math.random() * 0.04;
    }
    return { positions: pos, velocities: vel, lifetimes: life, sizes: sz };
  }, [count]);

  useFrame((_, delta) => {
    if (!particlesRef.current) return;
    const posAttr = particlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < count; i++) {
      lifetimes[i] -= delta * 0.5;
      if (lifetimes[i] <= 0) {
        lifetimes[i] = 1;
        arr[i * 3] = (Math.random() - 0.5) * 0.1;
        arr[i * 3 + 1] = 0;
        arr[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
      }
      arr[i * 3] += velocities[i * 3] * delta;
      arr[i * 3 + 1] += velocities[i * 3 + 1] * delta;
      arr[i * 3 + 2] += velocities[i * 3 + 2] * delta;
    }
    posAttr.needsUpdate = true;
  });

  return (
    <group position={position}>
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.06} color={color} transparent opacity={0.35} sizeAttenuation depthWrite={false} />
      </points>
    </group>
  );
};

// ─── Oil Leak Effect (Hydraulic/Gear) ───
export const OilLeakEffect = ({ position, rate = 1 }: { position: [number, number, number]; rate?: number }) => {
  const dropsRef = useRef<THREE.Group>(null);
  const dropData = useMemo(() => {
    return Array.from({ length: 8 }).map(() => ({
      x: (Math.random() - 0.5) * 0.06,
      z: (Math.random() - 0.5) * 0.06,
      speed: 0.3 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
    }));
  }, []);

  useFrame(({ clock }) => {
    if (!dropsRef.current) return;
    const t = clock.getElapsedTime() * rate;
    dropsRef.current.children.forEach((child, i) => {
      const d = dropData[i];
      const cycle = ((t + d.phase) % 2) / 2; // 0-1 cycle
      child.position.y = -cycle * 0.5;
      child.position.x = d.x;
      child.position.z = d.z;
      (child as THREE.Mesh).scale.setScalar(Math.max(0.3, 1 - cycle));
    });
  });

  return (
    <group position={position}>
      {/* Oil puddle on ground */}
      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.15, 16]} />
        <meshStandardMaterial color="#2d1a00" metalness={0.4} roughness={0.2} transparent opacity={0.7} />
      </mesh>
      {/* Dripping drops */}
      <group ref={dropsRef}>
        {dropData.map((_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.008, 6, 6]} />
            <meshStandardMaterial color="#5c3a0a" metalness={0.3} roughness={0.4} transparent opacity={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// ─── Fire/Burn Effect (Cable Fire) ───
export const FireEffect = ({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) => {
  const flameRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!flameRef.current) return;
    const t = clock.getElapsedTime();
    flameRef.current.children.forEach((child, i) => {
      const mesh = child as THREE.Mesh;
      const flickerY = Math.sin(t * 8 + i * 2) * 0.02 * scale;
      const flickerX = Math.sin(t * 6 + i * 3) * 0.01 * scale;
      mesh.position.y = 0.05 * scale + flickerY + i * 0.03 * scale;
      mesh.position.x = flickerX;
      const s = Math.max(0.5, 1 - i * 0.2) * scale;
      mesh.scale.set(s, s, s);
    });
  });

  return (
    <group position={position}>
      <group ref={flameRef}>
        {Array.from({ length: 5 }).map((_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.03, 6, 6]} />
            <meshBasicMaterial
              color={i < 2 ? '#ff4400' : i < 4 ? '#ff8800' : '#ffcc00'}
              transparent
              opacity={0.7 - i * 0.1}
            />
          </mesh>
        ))}
      </group>
      <pointLight color="#ff6600" intensity={3 * scale} distance={2} decay={2} />
      <SmokeEffect position={[0, 0.15 * scale, 0]} color="#333" density={0.5} />
    </group>
  );
};

// ─── Arc Flash Effect (Electrical Arc) ───
export const ArcFlashEffect = ({ position }: { position: [number, number, number] }) => {
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    if (!lightRef.current) return;
    const t = clock.getElapsedTime();
    // Random flickering
    lightRef.current.intensity = (Math.random() > 0.3 ? 4 : 0) * (Math.sin(t * 30) > 0 ? 1 : 0.3);
  });

  return (
    <group position={position}>
      <pointLight ref={lightRef} color="#88ccff" intensity={4} distance={3} decay={2} />
      <mesh>
        <sphereGeometry args={[0.015, 6, 6]} />
        <meshBasicMaterial color="#aaddff" transparent opacity={0.9} />
      </mesh>
    </group>
  );
};

// ─── Main Fault Effects Controller ───
// Maps fault IDs to visual effects at specific positions
const FAULT_EFFECT_MAP: Record<string, { type: string; position: [number, number, number]; props?: Record<string, unknown> }[]> = {
  // Electrical faults
  'fault-contactor-not-pulling': [
    { type: 'spark', position: [-1.2, 7.2, 0.5] },
  ],
  'fault-contactor-stuck': [
    { type: 'spark', position: [-1.2, 7.2, 0.5], props: { intensity: 2 } },
    { type: 'smoke', position: [-1.2, 7.4, 0.5] },
  ],
  'fault-fuse-blown': [
    { type: 'spark', position: [-1.5, 7.5, 0.5] },
    { type: 'arcflash', position: [-1.5, 7.5, 0.5] },
  ],
  'fault-phase-error': [
    { type: 'arcflash', position: [-1.5, 7.5, 0.5] },
    { type: 'spark', position: [-1.5, 6.8, 0.5] },
  ],
  'fault-surge-damage': [
    { type: 'arcflash', position: [-1.5, 6.8, 0.5] },
    { type: 'spark', position: [-1.5, 7.5, 0.5], props: { intensity: 2 } },
    { type: 'smoke', position: [-1.5, 7.2, 0.5] },
  ],
  'fault-transformer-burned': [
    { type: 'fire', position: [-1.5, 7.0, 0.5], props: { scale: 0.8 } },
    { type: 'smoke', position: [-1.5, 7.3, 0.5], props: { density: 1.5 } },
  ],
  'fault-control-board-dead': [
    { type: 'smoke', position: [-1.5, 7.0, 0.5], props: { color: '#444' } },
  ],
  // Motor faults
  'fault-motor-bearing': [
    { type: 'smoke', position: [0, 7.3, 0.6], props: { color: '#666' } },
    { type: 'spark', position: [0, 7.0, 0.6], props: { intensity: 0.5 } },
  ],
  'fault-motor-overheating': [
    { type: 'smoke', position: [0, 7.5, 0.6], props: { density: 2, color: '#555' } },
  ],
  'fault-door-motor-burned': [
    { type: 'fire', position: [0, 0, -1.25], props: { scale: 0.5 } },
    { type: 'smoke', position: [0, 0.3, -1.25] },
  ],
  // Mechanical
  'fault-brake-not-holding': [
    { type: 'spark', position: [0, 7.0, 0.6], props: { intensity: 0.3 } },
    { type: 'smoke', position: [0, 7.1, 0.6], props: { color: '#888', density: 0.5 } },
  ],
  // Drive
  'fault-vvvf-e-stop': [
    { type: 'arcflash', position: [-1.5, 6.8, 0.5] },
    { type: 'smoke', position: [-1.5, 7.0, 0.5] },
  ],
  'fault-vvvf-overcurrent': [
    { type: 'spark', position: [-1.5, 6.8, 0.5], props: { intensity: 1.5 } },
  ],
  // Hydraulic specific
  'fault-hydraulic-leak': [
    { type: 'oilleak', position: [-1.8, -3.5, 0] },
  ],
  'fault-oil-temperature': [
    { type: 'smoke', position: [-2.5, -3.8, 1], props: { color: '#665533' } },
    { type: 'oilleak', position: [-2.5, -4.2, 1], props: { rate: 2 } },
  ],
  // Grounding
  'fault-grounding-lost': [
    { type: 'arcflash', position: [0, -4.8, 0] },
    { type: 'spark', position: [0, -4.8, 0], props: { intensity: 0.5 } },
  ],
  'fault-rcd-tripping': [
    { type: 'arcflash', position: [-1.5, 7.5, 0.5] },
  ],
  // Rope / mechanical wear
  'fault-rope-wear': [
    { type: 'spark', position: [0, 5, 0], props: { intensity: 0.3 } },
  ],
  'fault-sheave-groove-wear': [
    { type: 'spark', position: [0, 7.0, 0], props: { intensity: 0.4 } },
    { type: 'smoke', position: [0, 7.1, 0], props: { color: '#999', density: 0.3 } },
  ],
};

export const FaultEffectsController = () => {
  const activeFaultId = useElevatorStore(s => s.activeFaultId);

  if (!activeFaultId) return null;

  const effects = FAULT_EFFECT_MAP[activeFaultId];
  if (!effects) return null;

  return (
    <group>
      {effects.map((effect, i) => {
        switch (effect.type) {
          case 'spark':
            return <SparkEffect key={i} position={effect.position} {...(effect.props as { intensity?: number })} />;
          case 'smoke':
            return <SmokeEffect key={i} position={effect.position} {...(effect.props as { color?: string; density?: number })} />;
          case 'oilleak':
            return <OilLeakEffect key={i} position={effect.position} {...(effect.props as { rate?: number })} />;
          case 'fire':
            return <FireEffect key={i} position={effect.position} {...(effect.props as { scale?: number })} />;
          case 'arcflash':
            return <ArcFlashEffect key={i} position={effect.position} />;
          default:
            return null;
        }
      })}
    </group>
  );
};
