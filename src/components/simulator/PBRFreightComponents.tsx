/**
 * PBR Components for Freight / Monşarj Elevator
 * Heavy-duty motor, reinforced gear, load cell
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useElevatorStore } from '@/store/elevatorStore';
import { PBRPart, PBR_Contactor, PBR_CircuitBreaker, PBR_VVVFDrive, PBR_SpeedGovernor, PBR_CableBundle, PBR_RescueDevice } from './PBRComponents';

// ─── Heavy Duty Gear Reducer ───
export const PBR_HeavyGearReducer = ({ position }: { position: [number, number, number] }) => {
  return (
    <PBRPart componentId="traction-machine" position={position} label="Ağır Hizmet Redüktör">
      {/* Massive housing */}
      <mesh>
        <boxGeometry args={[0.9, 0.55, 0.7]} />
        <meshStandardMaterial color="#3a3a3a" metalness={0.75} roughness={0.35} />
      </mesh>
      {/* Reinforcement ribs */}
      {[-0.3, 0, 0.3].map((x, i) => (
        <mesh key={i} position={[x, 0, 0.352]}>
          <boxGeometry args={[0.04, 0.5, 0.005]} />
          <meshStandardMaterial color="#444" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
      {/* Heavy mounting feet */}
      {[[-0.35, -0.29, -0.25], [-0.35, -0.29, 0.25], [0.35, -0.29, -0.25], [0.35, -0.29, 0.25]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <boxGeometry args={[0.12, 0.03, 0.08]} />
          <meshStandardMaterial color="#2a2a2a" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {/* Oil sight glass */}
      <mesh position={[0, -0.1, 0.355]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.01, 12]} />
        <meshStandardMaterial color="#fbbf24" transparent opacity={0.6} metalness={0.3} roughness={0.1} />
      </mesh>
      {/* Output shaft */}
      <mesh position={[0, 0, 0.38]}>
        <cylinderGeometry args={[0.06, 0.06, 0.1, 12]} />
        <meshStandardMaterial color="#d4d4d4" metalness={0.95} roughness={0.05} />
      </mesh>
    </PBRPart>
  );
};

// ─── Heavy Duty Motor ───
export const PBR_HeavyMotor = ({ position }: { position: [number, number, number] }) => {
  const fanRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const { isMoving, sheaveRotation } = useElevatorStore.getState().animationState;
    if (fanRef.current && isMoving) {
      fanRef.current.rotation.x = THREE.MathUtils.degToRad(sheaveRotation * 2.5);
    }
  });

  return (
    <PBRPart componentId="motor" position={position} label="Ağır Hizmet Motor (30kW)">
      {/* Large motor body */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.35, 0.35, 0.7, 24]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.65} roughness={0.35} />
      </mesh>
      {/* Cooling fins */}
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i / 24) * Math.PI * 2;
        return (
          <mesh key={i} position={[0, Math.cos(angle) * 0.33, Math.sin(angle) * 0.33]} rotation={[angle, 0, 0]}>
            <boxGeometry args={[0.65, 0.012, 0.05]} />
            <meshStandardMaterial color="#1a3050" metalness={0.6} roughness={0.4} />
          </mesh>
        );
      })}
      {/* Fan shroud */}
      <group ref={fanRef} position={[-0.4, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.33, 0.37, 0.15, 8]} />
          <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>
      {/* Terminal box (larger) */}
      <mesh position={[0, 0.38, 0]}>
        <boxGeometry args={[0.25, 0.1, 0.15]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* Thermal sensor */}
      <mesh position={[0.25, 0.2, 0.2]}>
        <cylinderGeometry args={[0.008, 0.008, 0.04, 6]} />
        <meshStandardMaterial color="#b87333" metalness={0.8} roughness={0.3} />
      </mesh>
    </PBRPart>
  );
};

// ─── Load Cell / Weighing Platform ───
export const PBR_LoadCell = ({ position }: { position: [number, number, number] }) => {
  return (
    <PBRPart componentId="buffers" position={position} label="Yük Hücresi Platformu">
      {/* Platform plate */}
      <mesh>
        <boxGeometry args={[1.8, 0.06, 1.8]} />
        <meshStandardMaterial color="#6b5500" metalness={0.6} roughness={0.5} />
      </mesh>
      {/* Anti-slip pattern (diamond plate) */}
      <mesh position={[0, 0.032, 0]}>
        <boxGeometry args={[1.78, 0.002, 1.78]} />
        <meshStandardMaterial color="#7a6200" metalness={0.5} roughness={0.7} />
      </mesh>
      {/* Load cells at corners */}
      {[[-0.7, -0.05, -0.7], [-0.7, -0.05, 0.7], [0.7, -0.05, -0.7], [0.7, -0.05, 0.7]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <cylinderGeometry args={[0.04, 0.04, 0.04, 8]} />
          <meshStandardMaterial color="#8a8a8a" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}
      {/* Cable from load cell */}
      <mesh position={[-0.7, -0.08, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 0.3, 6]} />
        <meshStandardMaterial color="#222" metalness={0.05} roughness={0.75} />
      </mesh>
    </PBRPart>
  );
};

// ─── Light Curtain Sensors ───
export const PBR_LightCurtain = ({ position, side }: { position: [number, number, number]; side: 'left' | 'right' }) => {
  return (
    <PBRPart componentId="photocell" position={position} label={`Işık Perdesi ${side === 'left' ? '(Tx)' : '(Rx)'}`}>
      {/* Sensor bar */}
      <mesh>
        <boxGeometry args={[0.03, 2, 0.03]} />
        <meshStandardMaterial color="#eab308" metalness={0.5} roughness={0.3} />
      </mesh>
      {/* LED indicators */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[0.016, -0.8 + i * 0.25, 0]}>
          <sphereGeometry args={[0.004, 6, 6]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={0.3}
          />
        </mesh>
      ))}
      {/* Mounting bracket */}
      <mesh position={[0, 1.02, 0]}>
        <boxGeometry args={[0.05, 0.04, 0.05]} />
        <meshStandardMaterial color="#555" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, -1.02, 0]}>
        <boxGeometry args={[0.05, 0.04, 0.05]} />
        <meshStandardMaterial color="#555" metalness={0.6} roughness={0.4} />
      </mesh>
    </PBRPart>
  );
};

// ─── Heavy Duty Guide Rails ───
export const PBR_HeavyGuideRail = ({ position }: { position: [number, number, number] }) => {
  return (
    <group position={position}>
      {/* T-profile rail */}
      <mesh>
        <boxGeometry args={[0.1, 10, 0.1]} />
        <meshStandardMaterial color="#6b7280" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* Rail web */}
      <mesh position={[0.06, 0, 0]}>
        <boxGeometry args={[0.02, 10, 0.06]} />
        <meshStandardMaterial color="#6b7280" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* Brackets every 2.5m */}
      {[-4, -1.5, 1, 3.5].map((y, i) => (
        <mesh key={i} position={[0.08, y, 0]}>
          <boxGeometry args={[0.06, 0.08, 0.12]} />
          <meshStandardMaterial color="#555" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
};

// ─── Freight Assembly (Full PBR) ───
export const FreightPBRAssembly = () => {
  const { animationState } = useElevatorStore();

  return (
    <>
      {/* Machine room floor */}
      <mesh position={[0, 9.5, 0]}>
        <boxGeometry args={[6, 0.15, 6]} />
        <meshStandardMaterial color="#374151" metalness={0.5} roughness={0.5} />
      </mesh>

      {/* PBR Components */}
      <PBR_HeavyGearReducer position={[-0.5, 10.2, 0]} />
      <PBR_HeavyMotor position={[-1.6, 10.3, 0]} />
      <PBR_VVVFDrive position={[2.0, 10.5, 0.5]} />
      <PBR_CircuitBreaker position={[2.0, 11.0, 0.5]} />
      <PBR_Contactor position={[2.3, 10.2, 0.5]} componentId="main-contactor" label="Ana Kontaktör KM1" isPulled={animationState.contactorPulled} />
      <PBR_Contactor position={[2.3, 10.0, 0.5]} componentId="brake-contactor" label="Fren Kontaktörü KM2" isPulled={animationState.brakeOpen} />
      <PBR_SpeedGovernor position={[-2.5, 10.5, 0]} />
      <PBR_RescueDevice position={[2.0, 9.8, 0.5]} />
      <PBR_LoadCell position={[0, -4.6, 0]} />

      {/* Light curtain sensors */}
      <PBR_LightCurtain position={[-1.0, 0, -1.25]} side="left" />
      <PBR_LightCurtain position={[1.0, 0, -1.25]} side="right" />

      {/* Heavy guide rails */}
      <PBR_HeavyGuideRail position={[-1.8, 3, 0]} />
      <PBR_HeavyGuideRail position={[2.0, 3, 0]} />

      {/* Cable bundles */}
      <PBR_CableBundle
        points={[[2.0, 10.4, 0.5], [0.5, 10.3, 0.3], [-0.5, 10.2, 0]]}
        colors={['#cc2222', '#222', '#888', '#2563eb']}
        thickness={0.018}
      />
    </>
  );
};
