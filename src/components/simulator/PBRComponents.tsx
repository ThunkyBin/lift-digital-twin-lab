/**
 * PBR (Physically Based Rendering) Components
 * Realistic 3D elevator parts with detailed geometry, proper materials, and industrial appearance
 */
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useElevatorStore } from '@/store/elevatorStore';

// ─── Shared material presets ───
const METALS = {
  steel: { color: '#8a8a8a', metalness: 0.85, roughness: 0.25 },
  darkSteel: { color: '#4a4a4a', metalness: 0.8, roughness: 0.3 },
  chrome: { color: '#d4d4d4', metalness: 0.95, roughness: 0.05 },
  brushedAluminum: { color: '#b0b0b0', metalness: 0.75, roughness: 0.35 },
  castIron: { color: '#3a3a3a', metalness: 0.7, roughness: 0.55 },
  copper: { color: '#b87333', metalness: 0.8, roughness: 0.3 },
  brass: { color: '#c5a34f', metalness: 0.75, roughness: 0.25 },
};

const PLASTICS = {
  black: { color: '#1a1a1a', metalness: 0.0, roughness: 0.7 },
  gray: { color: '#555', metalness: 0.05, roughness: 0.6 },
  red: { color: '#cc2222', metalness: 0.0, roughness: 0.5 },
  blue: { color: '#1e40af', metalness: 0.05, roughness: 0.55 },
  orange: { color: '#dd6b20', metalness: 0.0, roughness: 0.5 },
};

const RUBBER = { color: '#222', metalness: 0.0, roughness: 0.9 };

// ─── Interactive wrapper with selection glow ───
interface PBRPartProps {
  componentId: string;
  position: [number, number, number];
  children: React.ReactNode;
  label?: string;
}

export const PBRPart = ({ componentId, position, children, label }: PBRPartProps) => {
  const { selectedComponentId, hoveredComponentId, selectComponent, hoverComponent } = useElevatorStore();
  const isSelected = selectedComponentId === componentId;
  const isHovered = hoveredComponentId === componentId;

  return (
    <group
      position={position}
      onClick={(e) => { e.stopPropagation(); selectComponent(isSelected ? null : componentId); }}
      onPointerEnter={(e) => { e.stopPropagation(); hoverComponent(componentId); document.body.style.cursor = 'pointer'; }}
      onPointerLeave={() => { hoverComponent(null); document.body.style.cursor = 'default'; }}
    >
      {children}
      {/* Selection outline glow */}
      {isSelected && (
        <pointLight position={[0, 0, 0]} intensity={0.5} distance={2} color="#e8a020" />
      )}
      {isHovered && !isSelected && label && (
        <Html distanceFactor={8} position={[0, 0.8, 0]}>
          <div className="bg-card/95 border border-primary/30 rounded-md px-2.5 py-1 text-[10px] font-mono text-foreground whitespace-nowrap backdrop-blur-sm pointer-events-none shadow-lg">
            <span className="text-primary mr-1">●</span>{label}
          </div>
        </Html>
      )}
    </group>
  );
};

// ═══════════════════════════════════════
// PMSM MOTOR (MRL Gearless)
// ═══════════════════════════════════════
export const PBR_PMSM_Motor = ({ position }: { position: [number, number, number] }) => {
  const rotorRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const { isMoving, sheaveRotation } = useElevatorStore.getState().animationState;
    if (rotorRef.current && isMoving) {
      rotorRef.current.rotation.z = THREE.MathUtils.degToRad(sheaveRotation * 2);
    }
  });

  return (
    <PBRPart componentId="motor" position={position} label="PMSM Motor">
      {/* Motor housing - main body */}
      <mesh>
        <cylinderGeometry args={[0.35, 0.35, 0.3, 32]} />
        <meshStandardMaterial {...METALS.darkSteel} />
      </mesh>
      {/* Cooling fins */}
      {Array.from({ length: 16 }).map((_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(angle) * 0.33, 0, Math.sin(angle) * 0.33]} rotation={[0, -angle, 0]}>
            <boxGeometry args={[0.015, 0.28, 0.06]} />
            <meshStandardMaterial {...METALS.castIron} />
          </mesh>
        );
      })}
      {/* Front flange */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.38, 0.38, 0.02, 32]} />
        <meshStandardMaterial {...METALS.brushedAluminum} />
      </mesh>
      {/* Rear flange */}
      <mesh position={[0, -0.16, 0]}>
        <cylinderGeometry args={[0.38, 0.38, 0.02, 32]} />
        <meshStandardMaterial {...METALS.brushedAluminum} />
      </mesh>
      {/* Shaft stub */}
      <group ref={rotorRef}>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.12, 16]} />
          <meshStandardMaterial {...METALS.chrome} />
        </mesh>
      </group>
      {/* Terminal box */}
      <mesh position={[0.28, 0.05, 0]} rotation={[0, 0, Math.PI / 6]}>
        <boxGeometry args={[0.12, 0.1, 0.1]} />
        <meshStandardMaterial {...METALS.darkSteel} />
      </mesh>
      {/* Cable gland */}
      <mesh position={[0.35, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.02, 0.025, 0.04, 8]} />
        <meshStandardMaterial {...METALS.brass} />
      </mesh>
      {/* Nameplate */}
      <mesh position={[0, 0, 0.352]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.12, 0.06]} />
        <meshStandardMaterial color="#f0f0f0" metalness={0.3} roughness={0.5} />
      </mesh>
      {/* Mounting bolts */}
      {[0, 1, 2, 3].map(i => {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <mesh key={`bolt-${i}`} position={[Math.cos(angle) * 0.32, 0.17, Math.sin(angle) * 0.32]}>
            <cylinderGeometry args={[0.012, 0.012, 0.02, 6]} />
            <meshStandardMaterial {...METALS.steel} />
          </mesh>
        );
      })}
    </PBRPart>
  );
};

// ═══════════════════════════════════════
// CONTACTOR (Main / Brake)
// ═══════════════════════════════════════
export const PBR_Contactor = ({ position, componentId, label, isPulled = false }: {
  position: [number, number, number]; componentId: string; label: string; isPulled?: boolean;
}) => {
  return (
    <PBRPart componentId={componentId} position={position} label={label}>
      {/* DIN rail base */}
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[0.18, 0.02, 0.08]} />
        <meshStandardMaterial {...METALS.steel} />
      </mesh>
      {/* Main body */}
      <mesh>
        <boxGeometry args={[0.16, 0.12, 0.08]} />
        <meshStandardMaterial {...PLASTICS.black} />
      </mesh>
      {/* Top cover (colored) */}
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[0.14, 0.04, 0.07]} />
        <meshStandardMaterial {...PLASTICS.gray} />
      </mesh>
      {/* LED indicator */}
      <mesh position={[0.05, 0.065, 0]}>
        <sphereGeometry args={[0.008, 8, 8]} />
        <meshStandardMaterial
          color={isPulled ? '#22c55e' : '#666'}
          emissive={isPulled ? '#22c55e' : '#000'}
          emissiveIntensity={isPulled ? 0.8 : 0}
        />
      </mesh>
      {/* Terminal screws (top) */}
      {[-0.04, 0, 0.04].map((x, i) => (
        <mesh key={`t-${i}`} position={[x, 0.068, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.01, 6]} />
          <meshStandardMaterial {...METALS.brass} />
        </mesh>
      ))}
      {/* Terminal screws (bottom) */}
      {[-0.04, 0, 0.04].map((x, i) => (
        <mesh key={`b-${i}`} position={[x, -0.068, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.01, 6]} />
          <meshStandardMaterial {...METALS.brass} />
        </mesh>
      ))}
      {/* Label */}
      <mesh position={[0, 0, 0.041]}>
        <planeGeometry args={[0.1, 0.03]} />
        <meshStandardMaterial color="#e5e5e5" metalness={0.2} roughness={0.6} />
      </mesh>
    </PBRPart>
  );
};

// ═══════════════════════════════════════
// ELECTROMAGNETIC BRAKE
// ═══════════════════════════════════════
export const PBR_Brake = ({ position }: { position: [number, number, number] }) => {
  const { animationState } = useElevatorStore();

  return (
    <PBRPart componentId="brake" position={position} label="Elektromanyetik Fren">
      {/* Brake disc */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.03, 32]} />
        <meshStandardMaterial {...METALS.steel} />
      </mesh>
      {/* Disc grooves */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(angle) * 0.15, 0, Math.sin(angle) * 0.15]} rotation={[Math.PI / 2, 0, angle]}>
            <boxGeometry args={[0.08, 0.035, 0.003]} />
            <meshStandardMaterial color="#2a2a2a" metalness={0.7} roughness={0.4} />
          </mesh>
        );
      })}
      {/* Brake pads (2) */}
      {[-1, 1].map(side => (
        <mesh key={side} position={[0, side * (animationState.brakeOpen ? 0.04 : 0.018), 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.015, 32]} />
          <meshStandardMaterial color="#8b6914" metalness={0.3} roughness={0.7} />
        </mesh>
      ))}
      {/* Brake springs */}
      {[0, 1, 2, 3].map(i => {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 8;
        return (
          <mesh key={`spring-${i}`} position={[Math.cos(angle) * 0.18, 0.04, Math.sin(angle) * 0.18]}>
            <cylinderGeometry args={[0.015, 0.015, 0.05, 8]} />
            <meshStandardMaterial {...METALS.steel} />
          </mesh>
        );
      })}
      {/* Coil housing */}
      <mesh position={[0, 0.06, 0]}>
        <torusGeometry args={[0.15, 0.03, 8, 24]} />
        <meshStandardMaterial {...METALS.copper} />
      </mesh>
      {/* Status indicator */}
      <mesh position={[0.2, 0.06, 0.2]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshStandardMaterial
          color={animationState.brakeOpen ? '#22c55e' : '#ef4444'}
          emissive={animationState.brakeOpen ? '#22c55e' : '#ef4444'}
          emissiveIntensity={0.6}
        />
      </mesh>
    </PBRPart>
  );
};

// ═══════════════════════════════════════
// VVVF DRIVE UNIT
// ═══════════════════════════════════════
export const PBR_VVVFDrive = ({ position }: { position: [number, number, number] }) => {
  const getVal = (id: string) => useElevatorStore.getState().ioSignals.find(s => s.id === id)?.value;

  return (
    <PBRPart componentId="vvvf-drive" position={position} label="VVVF Frekans Dönüştürücü">
      {/* Main enclosure */}
      <mesh>
        <boxGeometry args={[0.35, 0.6, 0.2]} />
        <meshStandardMaterial {...METALS.darkSteel} />
      </mesh>
      {/* Front panel */}
      <mesh position={[0, 0, 0.101]}>
        <boxGeometry args={[0.33, 0.58, 0.005]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Display screen */}
      <mesh position={[0, 0.15, 0.105]}>
        <boxGeometry args={[0.12, 0.06, 0.005]} />
        <meshStandardMaterial
          color="#001a00"
          emissive="#00ff00"
          emissiveIntensity={0.15}
          metalness={0.2}
          roughness={0.3}
        />
      </mesh>
      {/* Keypad buttons */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[-0.03 + (i % 3) * 0.03, 0.05, 0.106]}>
          <cylinderGeometry args={[0.006, 0.006, 0.005, 8]} />
          <meshStandardMaterial {...PLASTICS.gray} />
        </mesh>
      ))}
      {/* Status LEDs */}
      {['#22c55e', '#eab308', '#ef4444'].map((color, i) => (
        <mesh key={`led-${i}`} position={[-0.04 + i * 0.04, 0.22, 0.106]}>
          <sphereGeometry args={[0.005, 8, 8]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={i === 0 ? 0.5 : 0.1} />
        </mesh>
      ))}
      {/* Ventilation grille (bottom) */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={`vent-${i}`} position={[0, -0.2 + i * 0.02, 0.105]}>
          <boxGeometry args={[0.2, 0.005, 0.005]} />
          <meshStandardMaterial {...METALS.darkSteel} />
        </mesh>
      ))}
      {/* Heatsink fins (sides) */}
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={`hs-${i}`} position={[0.177, -0.25 + i * 0.05, 0]}>
          <boxGeometry args={[0.005, 0.04, 0.18]} />
          <meshStandardMaterial {...METALS.brushedAluminum} />
        </mesh>
      ))}
      {/* Power cable entries (bottom) */}
      {[-0.08, 0, 0.08].map((x, i) => (
        <mesh key={`cable-${i}`} position={[x, -0.31, 0]}>
          <cylinderGeometry args={[0.015, 0.018, 0.03, 8]} />
          <meshStandardMaterial {...METALS.brass} />
        </mesh>
      ))}
      {/* Brand nameplate */}
      <mesh position={[0, -0.05, 0.106]}>
        <planeGeometry args={[0.1, 0.015]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.5} roughness={0.3} />
      </mesh>
      {/* DIN rail bracket */}
      <mesh position={[0, 0, -0.105]}>
        <boxGeometry args={[0.3, 0.05, 0.02]} />
        <meshStandardMaterial {...METALS.steel} />
      </mesh>
    </PBRPart>
  );
};

// ═══════════════════════════════════════
// ENCODER (Rotary)
// ═══════════════════════════════════════
export const PBR_Encoder = ({ position }: { position: [number, number, number] }) => {
  const bodyRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const { isMoving, sheaveRotation } = useElevatorStore.getState().animationState;
    if (bodyRef.current && isMoving) {
      bodyRef.current.rotation.y = THREE.MathUtils.degToRad(sheaveRotation * 5);
    }
  });

  return (
    <PBRPart componentId="encoder" position={position} label="Artışlı Enkoder">
      {/* Mounting flange */}
      <mesh position={[0, -0.03, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.01, 24]} />
        <meshStandardMaterial {...METALS.brushedAluminum} />
      </mesh>
      {/* Body */}
      <mesh ref={bodyRef}>
        <cylinderGeometry args={[0.04, 0.04, 0.06, 24]} />
        <meshStandardMaterial {...METALS.darkSteel} />
      </mesh>
      {/* Connector */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.02, 12]} />
        <meshStandardMaterial {...PLASTICS.gray} />
      </mesh>
      {/* Cable */}
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.04, 8]} />
        <meshStandardMaterial {...RUBBER} />
      </mesh>
      {/* Mounting bolts */}
      {[0, 1, 2].map(i => {
        const angle = (i / 3) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(angle) * 0.05, -0.035, Math.sin(angle) * 0.05]}>
            <cylinderGeometry args={[0.005, 0.005, 0.01, 6]} />
            <meshStandardMaterial {...METALS.steel} />
          </mesh>
        );
      })}
    </PBRPart>
  );
};

// ═══════════════════════════════════════
// CIRCUIT BREAKER (Main Switch)
// ═══════════════════════════════════════
export const PBR_CircuitBreaker = ({ position }: { position: [number, number, number] }) => {
  return (
    <PBRPart componentId="main-switch" position={position} label="Ana Şalter Q1">
      {/* Body */}
      <mesh>
        <boxGeometry args={[0.12, 0.16, 0.08]} />
        <meshStandardMaterial {...PLASTICS.black} />
      </mesh>
      {/* Toggle handle */}
      <mesh position={[0, 0.04, 0.042]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[0.03, 0.05, 0.01]} />
        <meshStandardMaterial {...PLASTICS.red} />
      </mesh>
      {/* Rating label */}
      <mesh position={[0, -0.03, 0.041]}>
        <planeGeometry args={[0.06, 0.02]} />
        <meshStandardMaterial color="#f0f0f0" metalness={0.2} roughness={0.6} />
      </mesh>
      {/* Terminal connections */}
      {[-0.03, 0, 0.03].map((x, i) => (
        <group key={i}>
          <mesh position={[x, 0.085, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.01, 6]} />
            <meshStandardMaterial {...METALS.brass} />
          </mesh>
          <mesh position={[x, -0.085, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.01, 6]} />
            <meshStandardMaterial {...METALS.brass} />
          </mesh>
        </group>
      ))}
      {/* DIN rail clip */}
      <mesh position={[0, 0, -0.042]}>
        <boxGeometry args={[0.08, 0.04, 0.005]} />
        <meshStandardMaterial {...METALS.steel} />
      </mesh>
    </PBRPart>
  );
};

// ═══════════════════════════════════════
// CABLE BUNDLE (PVC insulated)
// ═══════════════════════════════════════
export const PBR_CableBundle = ({ points, colors = ['#cc2222', '#222', '#888', '#2563eb', '#84cc16'], thickness = 0.015 }: {
  points: [number, number, number][];
  colors?: string[];
  thickness?: number;
}) => {
  const curve = useMemo(() => {
    const vectors = points.map(p => new THREE.Vector3(...p));
    return new THREE.CatmullRomCurve3(vectors);
  }, [points]);

  return (
    <group>
      {colors.map((color, i) => {
        const offset = (i - (colors.length - 1) / 2) * thickness * 1.2;
        return (
          <mesh key={i}>
            <tubeGeometry args={[
              new THREE.CatmullRomCurve3(
                curve.getPoints(20).map(p => new THREE.Vector3(p.x + offset * 0.5, p.y, p.z + offset * 0.5))
              ),
              20, thickness / 2, 6, false
            ]} />
            <meshStandardMaterial color={color} metalness={0.05} roughness={0.75} />
          </mesh>
        );
      })}
      {/* Cable ties */}
      {[0.25, 0.5, 0.75].map(t => {
        const pos = curve.getPoint(t);
        return (
          <mesh key={t} position={pos}>
            <torusGeometry args={[thickness * colors.length * 0.8, 0.003, 4, 12]} />
            <meshStandardMaterial {...PLASTICS.black} />
          </mesh>
        );
      })}
    </group>
  );
};

// ═══════════════════════════════════════
// SPEED GOVERNOR
// ═══════════════════════════════════════
export const PBR_SpeedGovernor = ({ position }: { position: [number, number, number] }) => {
  const wheelRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const { isMoving, sheaveRotation } = useElevatorStore.getState().animationState;
    if (wheelRef.current && isMoving) {
      wheelRef.current.rotation.z = THREE.MathUtils.degToRad(sheaveRotation * 1.5);
    }
  });

  return (
    <PBRPart componentId="speed-governor" position={position} label="Hız Regülatörü">
      {/* Mounting bracket */}
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[0.25, 0.35, 0.02]} />
        <meshStandardMaterial {...METALS.steel} />
      </mesh>
      {/* Governor wheel */}
      <mesh ref={wheelRef}>
        <cylinderGeometry args={[0.12, 0.12, 0.04, 24]} />
        <meshStandardMaterial {...METALS.castIron} />
      </mesh>
      {/* Groove */}
      <mesh>
        <torusGeometry args={[0.1, 0.01, 8, 24]} />
        <meshStandardMaterial {...METALS.steel} />
      </mesh>
      {/* Centrifugal weights */}
      {[0, 1].map(i => {
        const angle = i * Math.PI;
        return (
          <mesh key={i} position={[Math.cos(angle) * 0.07, 0.025, Math.sin(angle) * 0.07]}>
            <boxGeometry args={[0.02, 0.02, 0.015]} />
            <meshStandardMaterial {...METALS.brass} />
          </mesh>
        );
      })}
      {/* Switch contact */}
      <mesh position={[0.13, 0.1, 0]}>
        <boxGeometry args={[0.04, 0.05, 0.03]} />
        <meshStandardMaterial {...PLASTICS.gray} />
      </mesh>
    </PBRPart>
  );
};

// ═══════════════════════════════════════
// RESCUE DEVICE (ARD)
// ═══════════════════════════════════════
export const PBR_RescueDevice = ({ position }: { position: [number, number, number] }) => {
  return (
    <PBRPart componentId="rescue-device" position={position} label="ARD Kurtarma Cihazı">
      {/* Battery box */}
      <mesh>
        <boxGeometry args={[0.25, 0.15, 0.12]} />
        <meshStandardMaterial {...METALS.darkSteel} />
      </mesh>
      {/* Front panel */}
      <mesh position={[0, 0, 0.062]}>
        <boxGeometry args={[0.23, 0.13, 0.005]} />
        <meshStandardMaterial color="#1a3a1a" metalness={0.3} roughness={0.5} />
      </mesh>
      {/* LEDs */}
      {[{ color: '#22c55e', x: -0.06 }, { color: '#eab308', x: 0 }, { color: '#ef4444', x: 0.06 }].map((led, i) => (
        <mesh key={i} position={[led.x, 0.04, 0.066]}>
          <sphereGeometry args={[0.006, 8, 8]} />
          <meshStandardMaterial color={led.color} emissive={led.color} emissiveIntensity={i === 0 ? 0.5 : 0.1} />
        </mesh>
      ))}
      {/* Test button */}
      <mesh position={[0, -0.02, 0.066]}>
        <cylinderGeometry args={[0.01, 0.01, 0.008, 8]} />
        <meshStandardMaterial {...PLASTICS.orange} />
      </mesh>
    </PBRPart>
  );
};
