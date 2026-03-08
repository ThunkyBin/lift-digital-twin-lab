/**
 * PBR Components for Hydraulic Elevator
 * Hydraulic cylinder, pump unit, valve block, tank
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useElevatorStore } from '@/store/elevatorStore';
import { PBRPart, PBR_Contactor, PBR_CircuitBreaker, PBR_CableBundle } from './PBRComponents';

// ─── Hydraulic Cylinder ───
export const PBR_HydraulicCylinder = ({ position }: { position: [number, number, number] }) => {
  const pistonRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const cabinY = useElevatorStore.getState().animationState.cabinY;
    if (pistonRef.current) pistonRef.current.scale.y = 1 + cabinY * 0.12;
  });

  return (
    <PBRPart componentId="traction-machine" position={position} label="Hidrolik Silindir">
      {/* Outer cylinder body */}
      <mesh>
        <cylinderGeometry args={[0.15, 0.15, 6, 24]} />
        <meshStandardMaterial color="#5a5a5a" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* Cylinder cap top */}
      <mesh position={[0, 3.02, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.04, 24]} />
        <meshStandardMaterial color="#4a4a4a" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* Cylinder base */}
      <mesh position={[0, -3.02, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.06, 24]} />
        <meshStandardMaterial color="#4a4a4a" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* Piston rod (extends) */}
      <mesh ref={pistonRef} position={[0, 1, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 4, 16]} />
        <meshStandardMaterial color="#d4d4d4" metalness={0.95} roughness={0.05} />
      </mesh>
      {/* Piston head */}
      <mesh position={[0, 3.2, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.08, 16]} />
        <meshStandardMaterial color="#e0e0e0" metalness={0.9} roughness={0.08} />
      </mesh>
      {/* Hydraulic hose connection */}
      <mesh position={[0.16, -2.5, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.02, 0.025, 0.04, 8]} />
        <meshStandardMaterial color="#c5a34f" metalness={0.75} roughness={0.25} />
      </mesh>
      {/* Mounting bracket */}
      <mesh position={[0, -3.1, 0]}>
        <boxGeometry args={[0.4, 0.04, 0.4]} />
        <meshStandardMaterial color="#3a3a3a" metalness={0.7} roughness={0.4} />
      </mesh>
    </PBRPart>
  );
};

// ─── Hydraulic Power Unit (Tank + Pump + Motor) ───
export const PBR_HydraulicPowerUnit = ({ position }: { position: [number, number, number] }) => {
  const motorRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const { isMoving } = useElevatorStore.getState().animationState;
    if (motorRef.current && isMoving) {
      motorRef.current.rotation.x += 0.1;
    }
  });

  return (
    <PBRPart componentId="motor" position={position} label="Hidrolik Güç Ünitesi">
      {/* Oil tank */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.8, 0.6, 0.5]} />
        <meshStandardMaterial color="#1f2937" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Tank reinforcement ribs */}
      {[-0.15, 0, 0.15].map((y, i) => (
        <mesh key={i} position={[0, y, 0.252]}>
          <boxGeometry args={[0.78, 0.02, 0.005]} />
          <meshStandardMaterial color="#2a3444" metalness={0.65} roughness={0.35} />
        </mesh>
      ))}
      {/* Oil level sight glass */}
      <mesh position={[-0.402, 0, 0]}>
        <boxGeometry args={[0.01, 0.35, 0.06]} />
        <meshStandardMaterial color="#fbbf24" transparent opacity={0.55} metalness={0.3} roughness={0.1} />
      </mesh>
      {/* Oil fill cap */}
      <mesh position={[0.2, 0.32, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.03, 8]} />
        <meshStandardMaterial color="#c5a34f" metalness={0.75} roughness={0.25} />
      </mesh>
      {/* Pump motor */}
      <mesh ref={motorRef} position={[0.55, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.2, 0.35, 16]} />
        <meshStandardMaterial color="#1e40af" metalness={0.65} roughness={0.35} />
      </mesh>
      {/* Motor fan cover */}
      <mesh position={[0.75, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.18, 0.22, 0.08, 8]} />
        <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Pump body */}
      <mesh position={[0.35, -0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.12, 0.12, 0.2, 12]} />
        <meshStandardMaterial color="#4a4a4a" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* Pressure gauge */}
      <mesh position={[0.15, 0.35, 0.26]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.025, 16]} />
        <meshStandardMaterial color="#f0f0f0" metalness={0.4} roughness={0.3} />
      </mesh>
      {/* Gauge needle center */}
      <mesh position={[0.15, 0.35, 0.275]}>
        <sphereGeometry args={[0.005, 6, 6]} />
        <meshStandardMaterial color="#111" metalness={0.3} roughness={0.5} />
      </mesh>
      {/* Temperature sensor */}
      <mesh position={[-0.3, -0.32, 0.1]}>
        <cylinderGeometry args={[0.008, 0.008, 0.06, 6]} />
        <meshStandardMaterial color="#b87333" metalness={0.8} roughness={0.3} />
      </mesh>
    </PBRPart>
  );
};

// ─── Valve Block ───
export const PBR_ValveBlock = ({ position }: { position: [number, number, number] }) => {
  return (
    <PBRPart componentId="vvvf-drive" position={position} label="Valf Bloğu">
      {/* Main valve body */}
      <mesh>
        <boxGeometry args={[0.3, 0.35, 0.2]} />
        <meshStandardMaterial color="#3a3a3a" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* Solenoid valves */}
      {[-0.08, 0.08].map((x, i) => (
        <group key={i}>
          <mesh position={[x, 0.1, 0.11]}>
            <cylinderGeometry args={[0.02, 0.02, 0.06, 8]} />
            <meshStandardMaterial color="#1a1a1a" metalness={0.5} roughness={0.5} />
          </mesh>
          {/* Solenoid coil */}
          <mesh position={[x, 0.1, 0.15]}>
            <cylinderGeometry args={[0.025, 0.025, 0.03, 8]} />
            <meshStandardMaterial color="#b87333" metalness={0.7} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {/* Manual lowering valve */}
      <mesh position={[0, -0.12, 0.11]}>
        <cylinderGeometry args={[0.015, 0.015, 0.04, 8]} />
        <meshStandardMaterial color="#cc2222" metalness={0.5} roughness={0.5} />
      </mesh>
      {/* Valve handle */}
      <mesh position={[0, -0.12, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.04, 0.008, 0.008]} />
        <meshStandardMaterial color="#cc2222" metalness={0.4} roughness={0.5} />
      </mesh>
      {/* Hose connections */}
      {[-0.1, 0, 0.1].map((x, i) => (
        <mesh key={`hc-${i}`} position={[x, -0.18, 0]}>
          <cylinderGeometry args={[0.015, 0.018, 0.03, 8]} />
          <meshStandardMaterial color="#c5a34f" metalness={0.75} roughness={0.25} />
        </mesh>
      ))}
    </PBRPart>
  );
};

// ─── Hydraulic Hoses ───
export const PBR_HydraulicHoses = ({ from, to }: { from: [number, number, number]; to: [number, number, number] }) => {
  return (
    <PBR_CableBundle
      points={[from, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 0.3, (from[2] + to[2]) / 2], to]}
      colors={['#111827', '#1a1a1a']}
      thickness={0.025}
    />
  );
};

// ─── Hydraulic Assembly (Full PBR) ───
export const HydraulicPBRAssembly = () => {
  const { animationState } = useElevatorStore();

  return (
    <>
      <PBR_HydraulicCylinder position={[-1.3, 1, 0]} />
      <PBR_HydraulicPowerUnit position={[-2.5, -4.2, 1]} />
      <PBR_ValveBlock position={[-1.8, -3.5, 0]} />
      <PBR_CircuitBreaker position={[-2.5, -3.2, 1.5]} />
      <PBR_Contactor position={[-2.2, -3.5, 1.5]} componentId="main-contactor" label="Pompa Kontaktörü" isPulled={animationState.contactorPulled} />

      {/* Hydraulic hoses */}
      <PBR_HydraulicHoses from={[-1.8, -3.5, 0]} to={[-1.3, -2, 0]} />
      <PBR_HydraulicHoses from={[-2.5, -4.2, 1]} to={[-1.8, -3.5, 0]} />

      {/* Electrical cables */}
      <PBR_CableBundle
        points={[[-2.5, -3.2, 1.5], [-2.3, -3.5, 1.2], [-2.5, -3.8, 1]]}
        colors={['#cc2222', '#222', '#84cc16']}
        thickness={0.01}
      />
    </>
  );
};
