/**
 * PBR Shaft Equipment Components
 * Kuyu içi ekipmanlar: Sınır kesiciler, tamponlar, regülatör halatı, gergi ağırlığı, kuyu dibi stop butonu
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useElevatorStore } from '@/store/elevatorStore';
import { PBRPart } from './PBRComponents';

const METALS = {
  steel: { color: '#8a8a8a', metalness: 0.85, roughness: 0.25 },
  darkSteel: { color: '#4a4a4a', metalness: 0.8, roughness: 0.3 },
  castIron: { color: '#3a3a3a', metalness: 0.7, roughness: 0.55 },
  brass: { color: '#c5a34f', metalness: 0.75, roughness: 0.25 },
  chrome: { color: '#d4d4d4', metalness: 0.95, roughness: 0.05 },
};

const PLASTICS = {
  red: { color: '#cc2222', metalness: 0.0, roughness: 0.5 },
  yellow: { color: '#eab308', metalness: 0.0, roughness: 0.5 },
  black: { color: '#1a1a1a', metalness: 0.0, roughness: 0.7 },
  gray: { color: '#555', metalness: 0.05, roughness: 0.6 },
};

// ═══════════════════════════════════════
// FINAL LIMIT SWITCH (Son Kat Kesici)
// ═══════════════════════════════════════
export const PBR_LimitSwitch = ({ position, componentId, label }: {
  position: [number, number, number]; componentId: string; label: string;
}) => {
  return (
    <PBRPart componentId={componentId} position={position} label={label}>
      {/* Mounting bracket - L shaped */}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[0.06, 0.08, 0.015]} />
        <meshStandardMaterial {...METALS.steel} />
      </mesh>
      <mesh position={[0, -0.04, -0.035]}>
        <boxGeometry args={[0.06, 0.015, 0.04]} />
        <meshStandardMaterial {...METALS.steel} />
      </mesh>
      {/* Switch body */}
      <mesh>
        <boxGeometry args={[0.05, 0.06, 0.025]} />
        <meshStandardMaterial {...PLASTICS.black} />
      </mesh>
      {/* Roller lever arm */}
      <mesh position={[0, 0.04, 0.015]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[0.008, 0.05, 0.003]} />
        <meshStandardMaterial {...METALS.steel} />
      </mesh>
      {/* Roller */}
      <mesh position={[0, 0.065, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.01, 12]} />
        <meshStandardMaterial {...METALS.chrome} />
      </mesh>
      {/* Terminal screws */}
      {[-0.015, 0.015].map((x, i) => (
        <mesh key={i} position={[x, -0.035, 0]}>
          <cylinderGeometry args={[0.004, 0.004, 0.008, 6]} />
          <meshStandardMaterial {...METALS.brass} />
        </mesh>
      ))}
      {/* Cable entry */}
      <mesh position={[0, -0.035, 0]}>
        <cylinderGeometry args={[0.006, 0.008, 0.01, 8]} />
        <meshStandardMaterial {...METALS.brass} />
      </mesh>
    </PBRPart>
  );
};

// ═══════════════════════════════════════
// OIL BUFFER (Yağlı Tampon)
// ═══════════════════════════════════════
export const PBR_OilBuffer = ({ position, componentId, label }: {
  position: [number, number, number]; componentId: string; label: string;
}) => {
  return (
    <PBRPart componentId={componentId} position={position} label={label}>
      {/* Base plate */}
      <mesh position={[0, -0.2, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.03, 16]} />
        <meshStandardMaterial {...METALS.darkSteel} />
      </mesh>
      {/* Anchor bolts */}
      {[0, 1, 2, 3].map(i => {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <mesh key={i} position={[Math.cos(angle) * 0.12, -0.2, Math.sin(angle) * 0.12]}>
            <cylinderGeometry args={[0.008, 0.008, 0.05, 6]} />
            <meshStandardMaterial {...METALS.steel} />
          </mesh>
        );
      })}
      {/* Outer cylinder */}
      <mesh>
        <cylinderGeometry args={[0.1, 0.1, 0.4, 20]} />
        <meshStandardMaterial color="#8b4513" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Piston rod */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.2, 12]} />
        <meshStandardMaterial {...METALS.chrome} />
      </mesh>
      {/* Piston head (contact plate) */}
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.03, 16]} />
        <meshStandardMaterial {...METALS.darkSteel} />
      </mesh>
      {/* Rubber cushion on top */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.015, 16]} />
        <meshStandardMaterial color="#222" metalness={0} roughness={0.9} />
      </mesh>
      {/* Oil level sight glass */}
      <mesh position={[0.101, -0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.015, 0.015, 0.005, 12]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.1} roughness={0.3} transparent opacity={0.7} />
      </mesh>
      {/* Return check switch */}
      <mesh position={[-0.08, 0.15, 0.08]}>
        <boxGeometry args={[0.03, 0.02, 0.02]} />
        <meshStandardMaterial {...PLASTICS.black} />
      </mesh>
      {/* Nameplate */}
      <mesh position={[0, 0.05, 0.101]} rotation={[0, 0, 0]}>
        <planeGeometry args={[0.06, 0.03]} />
        <meshStandardMaterial color="#f0f0f0" metalness={0.3} roughness={0.5} />
      </mesh>
    </PBRPart>
  );
};

// ═══════════════════════════════════════
// SPRING BUFFER (Yay Tampon - düşük hız)
// ═══════════════════════════════════════
export const PBR_SpringBuffer = ({ position, componentId, label }: {
  position: [number, number, number]; componentId: string; label: string;
}) => {
  return (
    <PBRPart componentId={componentId} position={position} label={label}>
      {/* Base plate */}
      <mesh position={[0, -0.12, 0]}>
        <boxGeometry args={[0.14, 0.02, 0.14]} />
        <meshStandardMaterial {...METALS.darkSteel} />
      </mesh>
      {/* Spring coil */}
      <mesh>
        <torusGeometry args={[0.05, 0.012, 8, 20]} />
        <meshStandardMaterial color="#dd6b20" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <torusGeometry args={[0.045, 0.012, 8, 20]} />
        <meshStandardMaterial color="#dd6b20" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <torusGeometry args={[0.04, 0.012, 8, 20]} />
        <meshStandardMaterial color="#dd6b20" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <torusGeometry args={[0.035, 0.012, 8, 20]} />
        <meshStandardMaterial color="#dd6b20" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Top plate */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.02, 12]} />
        <meshStandardMaterial {...METALS.steel} />
      </mesh>
      {/* Rubber pad */}
      <mesh position={[0, 0.175, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.01, 12]} />
        <meshStandardMaterial color="#222" metalness={0} roughness={0.9} />
      </mesh>
    </PBRPart>
  );
};

// ═══════════════════════════════════════
// GOVERNOR ROPE (Regülatör Halatı)
// ═══════════════════════════════════════
export const PBR_GovernorRope = ({ topY, bottomY, xPos }: {
  topY: number; bottomY: number; xPos: number;
}) => {
  const ropeLen = topY - bottomY;
  return (
    <group>
      {/* Governor rope - single steel wire */}
      <mesh position={[xPos, (topY + bottomY) / 2, 0]}>
        <cylinderGeometry args={[0.005, 0.005, ropeLen, 8]} />
        <meshStandardMaterial color="#a0aec0" metalness={0.85} roughness={0.15} />
      </mesh>
      {/* Return side */}
      <mesh position={[xPos + 0.08, (topY + bottomY) / 2, 0]}>
        <cylinderGeometry args={[0.005, 0.005, ropeLen, 8]} />
        <meshStandardMaterial color="#a0aec0" metalness={0.85} roughness={0.15} />
      </mesh>
    </group>
  );
};

// ═══════════════════════════════════════
// GOVERNOR TENSION WEIGHT (Regülatör Gergi Ağırlığı)
// ═══════════════════════════════════════
export const PBR_GovernorTensionWeight = ({ position }: { position: [number, number, number] }) => {
  return (
    <PBRPart componentId="governor-tension" position={position} label="Regülatör Gergi Ağırlığı">
      {/* Tension pulley */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.03, 16]} />
        <meshStandardMaterial {...METALS.castIron} />
      </mesh>
      {/* Pulley groove */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.07, 0.008, 8, 20]} />
        <meshStandardMaterial {...METALS.steel} />
      </mesh>
      {/* Shaft */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.06, 8]} />
        <meshStandardMaterial {...METALS.chrome} />
      </mesh>
      {/* Weight block */}
      <mesh position={[0, -0.12, 0]}>
        <boxGeometry args={[0.12, 0.15, 0.06]} />
        <meshStandardMaterial {...METALS.castIron} />
      </mesh>
      {/* Hanger bracket */}
      <mesh position={[0, -0.03, 0]}>
        <boxGeometry args={[0.04, 0.08, 0.015]} />
        <meshStandardMaterial {...METALS.steel} />
      </mesh>
      {/* Guide shoes on weight */}
      {[-1, 1].map(side => (
        <mesh key={side} position={[side * 0.07, -0.12, 0]}>
          <boxGeometry args={[0.015, 0.1, 0.04]} />
          <meshStandardMaterial color="#555" metalness={0.2} roughness={0.7} />
        </mesh>
      ))}
    </PBRPart>
  );
};

// ═══════════════════════════════════════
// PIT STOP BUTTON (Kuyu Dibi Stop Butonu)
// ═══════════════════════════════════════
export const PBR_PitStopButton = ({ position }: { position: [number, number, number] }) => {
  return (
    <PBRPart componentId="pit-stop-button" position={position} label="Kuyu Dibi Acil Stop">
      {/* Mounting box */}
      <mesh>
        <boxGeometry args={[0.08, 0.1, 0.04]} />
        <meshStandardMaterial {...PLASTICS.yellow} />
      </mesh>
      {/* Button mushroom head */}
      <mesh position={[0, 0.02, 0.025]}>
        <cylinderGeometry args={[0.02, 0.015, 0.015, 12]} />
        <meshStandardMaterial {...PLASTICS.red} />
      </mesh>
      {/* Red ring around button */}
      <mesh position={[0, 0.02, 0.022]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.022, 0.003, 6, 16]} />
        <meshStandardMaterial {...PLASTICS.red} />
      </mesh>
      {/* Label area */}
      <mesh position={[0, -0.02, 0.021]}>
        <planeGeometry args={[0.05, 0.02]} />
        <meshStandardMaterial color="#fff" metalness={0.1} roughness={0.7} />
      </mesh>
      {/* Cable gland bottom */}
      <mesh position={[0, -0.055, 0]}>
        <cylinderGeometry args={[0.008, 0.01, 0.02, 8]} />
        <meshStandardMaterial {...METALS.brass} />
      </mesh>
    </PBRPart>
  );
};

// ═══════════════════════════════════════
// COMPENSATING CHAIN (Kompanzasyon Zinciri)
// ═══════════════════════════════════════
export const PBR_CompensatingChain = ({ topY, bottomY }: { topY: number; bottomY: number }) => {
  const len = topY - bottomY;
  const midY = (topY + bottomY) / 2;
  
  return (
    <group>
      {/* Chain - represented as a thicker segmented line */}
      <mesh position={[0.5, midY, 0.3]}>
        <cylinderGeometry args={[0.008, 0.008, len, 8]} />
        <meshStandardMaterial color="#5a5a5a" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Chain links visual */}
      {Array.from({ length: Math.floor(len / 0.3) }).map((_, i) => (
        <mesh key={i} position={[0.5, bottomY + i * 0.3, 0.3]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.012, 0.003, 4, 8]} />
          <meshStandardMaterial color="#666" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
};

// ═══════════════════════════════════════
// CAR TOP INSPECTION BOX (Kabin Üstü Revizyon Kutusu)
// ═══════════════════════════════════════
export const PBR_InspectionBox = ({ position }: { position: [number, number, number] }) => {
  return (
    <PBRPart componentId="car-top-inspection" position={position} label="Kabin Üstü Revizyon Kutusu">
      {/* Metal enclosure */}
      <mesh>
        <boxGeometry args={[0.12, 0.08, 0.05]} />
        <meshStandardMaterial {...METALS.darkSteel} />
      </mesh>
      {/* Buttons */}
      {/* Up button */}
      <mesh position={[-0.03, 0.015, 0.026]}>
        <cylinderGeometry args={[0.008, 0.008, 0.005, 8]} />
        <meshStandardMaterial color="#22c55e" metalness={0.1} roughness={0.5} />
      </mesh>
      {/* Down button */}
      <mesh position={[0, 0.015, 0.026]}>
        <cylinderGeometry args={[0.008, 0.008, 0.005, 8]} />
        <meshStandardMaterial color="#22c55e" metalness={0.1} roughness={0.5} />
      </mesh>
      {/* Stop button */}
      <mesh position={[0.03, 0.015, 0.026]}>
        <cylinderGeometry args={[0.01, 0.008, 0.006, 8]} />
        <meshStandardMaterial {...PLASTICS.red} />
      </mesh>
      {/* Key switch */}
      <mesh position={[0, -0.015, 0.026]}>
        <cylinderGeometry args={[0.006, 0.006, 0.008, 6]} />
        <meshStandardMaterial {...METALS.brass} />
      </mesh>
      {/* Cable entry */}
      <mesh position={[0, 0, -0.028]}>
        <cylinderGeometry args={[0.01, 0.012, 0.015, 8]} />
        <meshStandardMaterial {...METALS.brass} />
      </mesh>
    </PBRPart>
  );
};

// ═══════════════════════════════════════
// GUIDE RAIL BRACKET (Ray Braketi)
// ═══════════════════════════════════════
export const PBR_RailBracket = ({ position }: { position: [number, number, number] }) => {
  return (
    <group position={position}>
      {/* Wall anchor plate */}
      <mesh position={[0, 0, 0.04]}>
        <boxGeometry args={[0.12, 0.04, 0.01]} />
        <meshStandardMaterial {...METALS.steel} />
      </mesh>
      {/* Bracket arm */}
      <mesh>
        <boxGeometry args={[0.04, 0.04, 0.1]} />
        <meshStandardMaterial {...METALS.steel} />
      </mesh>
      {/* Rail clip */}
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[0.06, 0.06, 0.015]} />
        <meshStandardMaterial {...METALS.darkSteel} />
      </mesh>
      {/* Bolts */}
      {[-0.04, 0.04].map((x, i) => (
        <mesh key={i} position={[x, 0, 0.046]}>
          <cylinderGeometry args={[0.005, 0.005, 0.01, 6]} />
          <meshStandardMaterial {...METALS.brass} />
        </mesh>
      ))}
    </group>
  );
};
