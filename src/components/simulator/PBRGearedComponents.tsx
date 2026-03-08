/**
 * PBR Components for Machine Room Geared Elevator
 * Worm gear reducer, asynchronous motor, machine room layout
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useElevatorStore } from '@/store/elevatorStore';
import { PBRPart, PBR_Contactor, PBR_CircuitBreaker, PBR_VVVFDrive, PBR_SpeedGovernor, PBR_CableBundle, PBR_RescueDevice } from './PBRComponents';

// ─── Worm Gear Reducer ───
export const PBR_WormGearReducer = ({ position }: { position: [number, number, number] }) => {
  const shaftRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const { isMoving, sheaveRotation } = useElevatorStore.getState().animationState;
    if (shaftRef.current && isMoving) {
      shaftRef.current.rotation.z = THREE.MathUtils.degToRad(sheaveRotation * 0.5);
    }
  });

  return (
    <PBRPart componentId="traction-machine" position={position} label="Solucan Dişli Redüktör">
      {/* Main housing */}
      <mesh>
        <boxGeometry args={[0.7, 0.45, 0.55]} />
        <meshStandardMaterial color="#4a4a4a" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* Top cover with bolts */}
      <mesh position={[0, 0.24, 0]}>
        <boxGeometry args={[0.72, 0.03, 0.57]} />
        <meshStandardMaterial color="#555" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* Oil fill cap */}
      <mesh position={[0.2, 0.27, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.03, 8]} />
        <meshStandardMaterial color="#c5a34f" metalness={0.75} roughness={0.25} />
      </mesh>
      {/* Oil sight glass */}
      <mesh position={[0, -0.1, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.02, 16]} />
        <meshStandardMaterial color="#fbbf24" transparent opacity={0.6} metalness={0.3} roughness={0.1} />
      </mesh>
      {/* Oil drain plug */}
      <mesh position={[-0.2, -0.23, 0.15]}>
        <cylinderGeometry args={[0.012, 0.012, 0.02, 6]} />
        <meshStandardMaterial color="#c5a34f" metalness={0.75} roughness={0.25} />
      </mesh>
      {/* Output shaft */}
      <mesh ref={shaftRef} position={[0, 0, 0.3]}>
        <cylinderGeometry args={[0.05, 0.05, 0.12, 12]} />
        <meshStandardMaterial color="#d4d4d4" metalness={0.95} roughness={0.05} />
      </mesh>
      {/* Input shaft coupling side */}
      <mesh position={[0.38, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 0.08, 12]} />
        <meshStandardMaterial color="#d4d4d4" metalness={0.95} roughness={0.05} />
      </mesh>
      {/* Mounting feet */}
      {[[-0.3, -0.24, -0.2], [-0.3, -0.24, 0.2], [0.3, -0.24, -0.2], [0.3, -0.24, 0.2]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <boxGeometry args={[0.08, 0.02, 0.06]} />
          <meshStandardMaterial color="#3a3a3a" metalness={0.7} roughness={0.55} />
        </mesh>
      ))}
      {/* Nameplate */}
      <mesh position={[0, 0.05, 0.281]}>
        <planeGeometry args={[0.15, 0.06]} />
        <meshStandardMaterial color="#e0e0e0" metalness={0.3} roughness={0.5} />
      </mesh>
    </PBRPart>
  );
};

// ─── Asynchronous Motor (larger, with fan) ───
export const PBR_AsyncMotor = ({ position }: { position: [number, number, number] }) => {
  const fanRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const { isMoving, sheaveRotation } = useElevatorStore.getState().animationState;
    if (fanRef.current && isMoving) {
      fanRef.current.rotation.x = THREE.MathUtils.degToRad(sheaveRotation * 3);
    }
  });

  return (
    <PBRPart componentId="motor" position={position} label="Asenkron Motor">
      {/* Motor body */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.3, 0.3, 0.6, 24]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.65} roughness={0.35} />
      </mesh>
      {/* Cooling ribs */}
      {Array.from({ length: 20 }).map((_, i) => {
        const angle = (i / 20) * Math.PI * 2;
        return (
          <mesh key={i} position={[0, Math.cos(angle) * 0.28, Math.sin(angle) * 0.28]} rotation={[angle, 0, 0]}>
            <boxGeometry args={[0.55, 0.01, 0.04]} />
            <meshStandardMaterial color="#1a3050" metalness={0.6} roughness={0.4} />
          </mesh>
        );
      })}
      {/* Fan shroud */}
      <group ref={fanRef} position={[-0.35, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.28, 0.32, 0.12, 8]} />
          <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
        </mesh>
        {/* Fan guard grille */}
        <mesh position={[-0.07, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.3, 0.3, 0.01, 16]} />
          <meshStandardMaterial color="#555" metalness={0.5} roughness={0.5} wireframe />
        </mesh>
      </group>
      {/* Shaft coupling end */}
      <mesh position={[0.33, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 0.06, 12]} />
        <meshStandardMaterial color="#d4d4d4" metalness={0.95} roughness={0.05} />
      </mesh>
      {/* Terminal box */}
      <mesh position={[0, 0.32, 0]}>
        <boxGeometry args={[0.2, 0.08, 0.12]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* Nameplate */}
      <mesh position={[0.15, 0, 0.301]} rotation={[0, 0, 0]}>
        <planeGeometry args={[0.12, 0.05]} />
        <meshStandardMaterial color="#e0e0e0" metalness={0.3} roughness={0.5} />
      </mesh>
    </PBRPart>
  );
};

// ─── Star-Delta Starter Panel ───
export const PBR_StarDeltaStarter = ({ position }: { position: [number, number, number] }) => {
  return (
    <PBRPart componentId="control-board" position={position} label="Yıldız-Üçgen Pano">
      {/* Panel enclosure */}
      <mesh>
        <boxGeometry args={[0.5, 0.7, 0.2]} />
        <meshStandardMaterial color="#3a3a3a" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* Door */}
      <mesh position={[0, 0, 0.102]}>
        <boxGeometry args={[0.48, 0.68, 0.005]} />
        <meshStandardMaterial color="#444" metalness={0.65} roughness={0.4} />
      </mesh>
      {/* Lock handle */}
      <mesh position={[0.2, 0, 0.108]}>
        <boxGeometry args={[0.03, 0.06, 0.01]} />
        <meshStandardMaterial color="#888" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Status LEDs */}
      {[
        { color: '#22c55e', y: 0.25, label: 'RUN' },
        { color: '#eab308', y: 0.2, label: 'STAR' },
        { color: '#3b82f6', y: 0.15, label: 'DELTA' },
        { color: '#ef4444', y: 0.1, label: 'FAULT' },
      ].map((led, i) => (
        <mesh key={i} position={[-0.15, led.y, 0.108]}>
          <sphereGeometry args={[0.008, 8, 8]} />
          <meshStandardMaterial color={led.color} emissive={led.color} emissiveIntensity={i === 0 ? 0.5 : 0.15} />
        </mesh>
      ))}
      {/* Timer relay */}
      <mesh position={[0, -0.15, 0.108]}>
        <boxGeometry args={[0.06, 0.05, 0.008]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.1} roughness={0.7} />
      </mesh>
    </PBRPart>
  );
};

// ─── Geared Assembly (Full PBR) ───
export const GearedPBRAssembly = () => {
  const { animationState } = useElevatorStore();

  return (
    <>
      {/* Machine room floor */}
      <mesh position={[0, 9.5, 0]}>
        <boxGeometry args={[5, 0.15, 5]} />
        <meshStandardMaterial color="#374151" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* Machine room walls */}
      <mesh position={[0, 11, 2.5]}>
        <boxGeometry args={[5, 3, 0.1]} />
        <meshStandardMaterial color="#1f2937" transparent opacity={0.12} metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[2.5, 11, 0]}>
        <boxGeometry args={[0.1, 3, 5]} />
        <meshStandardMaterial color="#1f2937" transparent opacity={0.1} metalness={0.6} roughness={0.4} />
      </mesh>

      {/* PBR Components */}
      <PBR_WormGearReducer position={[-0.5, 10.2, 0]} />
      <PBR_AsyncMotor position={[-1.5, 10.3, 0]} />
      <PBR_StarDeltaStarter position={[1.5, 10.5, 0.5]} />
      <PBR_VVVFDrive position={[1.5, 10.5, -0.5]} />
      <PBR_CircuitBreaker position={[2.0, 10.8, 0.5]} />
      <PBR_Contactor position={[1.8, 10.2, 0.5]} componentId="main-contactor" label="Ana Kontaktör KM1" isPulled={animationState.contactorPulled} />
      <PBR_Contactor position={[1.8, 10.0, 0.5]} componentId="brake-contactor" label="Fren Kontaktörü KM2" isPulled={animationState.brakeOpen} />
      <PBR_SpeedGovernor position={[-2.0, 10.5, 0]} />
      <PBR_RescueDevice position={[1.5, 9.8, 0.5]} />

      {/* Cable bundles */}
      <PBR_CableBundle
        points={[[1.5, 10.4, 0.5], [0.5, 10.3, 0.3], [-0.5, 10.2, 0]]}
        colors={['#cc2222', '#222', '#888']}
        thickness={0.015}
      />
      <PBR_CableBundle
        points={[[-0.5, 10.1, 0], [-1.0, 10.2, 0], [-1.5, 10.3, 0]]}
        colors={['#dc2626', '#222', '#2563eb']}
        thickness={0.012}
      />
    </>
  );
};
