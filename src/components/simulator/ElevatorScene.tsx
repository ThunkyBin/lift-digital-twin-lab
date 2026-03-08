import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, PerspectiveCamera, Html } from '@react-three/drei';
import { Suspense, useRef, useState } from 'react';
import { useElevatorStore } from '@/store/elevatorStore';
import { elevatorComponents } from '@/data/elevatorComponents';
import * as THREE from 'three';
import {
  PBR_PMSM_Motor, PBR_Contactor, PBR_Brake, PBR_VVVFDrive,
  PBR_Encoder, PBR_CircuitBreaker, PBR_CableBundle,
  PBR_SpeedGovernor, PBR_RescueDevice
} from './PBRComponents';
import { GearedPBRAssembly } from './PBRGearedComponents';
import { HydraulicPBRAssembly } from './PBRHydraulicComponents';
import { FreightPBRAssembly } from './PBRFreightComponents';
import { FaultEffectsController } from './FaultEffects';

// ─── Reusable clickable part ───
const ElevatorPart = ({ component }: { component: typeof elevatorComponents[0] }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { selectedComponentId, hoveredComponentId, selectComponent, hoverComponent, visibleCategories } = useElevatorStore();
  if (!visibleCategories.includes(component.category)) return null;

  const isSelected = selectedComponentId === component.id;
  const isHovered = hoveredComponentId === component.id;
  const opacity = selectedComponentId && !isSelected ? 0.3 : 1;
  const color = isSelected ? '#e8a020' : isHovered ? '#60a5fa' : component.color;

  return (
    <group position={component.position}>
      <mesh
        ref={meshRef}
        onClick={(e) => { e.stopPropagation(); selectComponent(isSelected ? null : component.id); }}
        onPointerEnter={(e) => { e.stopPropagation(); hoverComponent(component.id); document.body.style.cursor = 'pointer'; }}
        onPointerLeave={() => { hoverComponent(null); document.body.style.cursor = 'default'; }}
      >
        {component.meshType === 'box' && <boxGeometry args={component.scale} />}
        {component.meshType === 'cylinder' && (
          <cylinderGeometry args={[component.scale[0] / 2, component.scale[0] / 2, component.scale[1], 16]} />
        )}
        <meshStandardMaterial color={color} transparent opacity={opacity} metalness={0.6} roughness={0.4}
          emissive={isSelected ? '#e8a020' : isHovered ? '#3b82f6' : '#000000'}
          emissiveIntensity={isSelected ? 0.3 : isHovered ? 0.15 : 0} />
      </mesh>
      {isHovered && !isSelected && (
        <Html distanceFactor={10} position={[0, component.scale[1] / 2 + 0.3, 0]}>
          <div className="bg-card/95 border border-border rounded px-2 py-1 text-[10px] font-mono text-foreground whitespace-nowrap backdrop-blur-sm pointer-events-none">
            {component.name}
          </div>
        </Html>
      )}
      {isSelected && (
        <mesh scale={[1.05, 1.05, 1.05]}>
          {component.meshType === 'box' && <boxGeometry args={component.scale} />}
          {component.meshType === 'cylinder' && (
            <cylinderGeometry args={[component.scale[0] / 2, component.scale[0] / 2, component.scale[1], 16]} />
          )}
          <meshBasicMaterial color="#e8a020" wireframe transparent opacity={0.4} />
        </mesh>
      )}
    </group>
  );
};

// ─── Interactive 3D part (custom geometry, not from component registry) ───
const CustomPart = ({ position, scale, color, label, meshType = 'box', metalness = 0.6, roughness = 0.4 }: {
  position: [number, number, number]; scale: [number, number, number]; color: string; label: string;
  meshType?: 'box' | 'cylinder'; metalness?: number; roughness?: number;
}) => {
  const ref = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  return (
    <group position={position}>
      <mesh ref={ref}
        onPointerEnter={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerLeave={() => { setHovered(false); document.body.style.cursor = 'default'; }}
      >
        {meshType === 'box' && <boxGeometry args={scale} />}
        {meshType === 'cylinder' && <cylinderGeometry args={[scale[0] / 2, scale[0] / 2, scale[1], 16]} />}
        <meshStandardMaterial color={hovered ? '#60a5fa' : color} metalness={metalness} roughness={roughness}
          emissive={hovered ? '#3b82f6' : '#000'} emissiveIntensity={hovered ? 0.15 : 0} />
      </mesh>
      {hovered && (
        <Html distanceFactor={10} position={[0, scale[1] / 2 + 0.3, 0]}>
          <div className="bg-card/95 border border-border rounded px-2 py-1 text-[10px] font-mono text-foreground whitespace-nowrap backdrop-blur-sm pointer-events-none">
            {label}
          </div>
        </Html>
      )}
    </group>
  );
};


// ─── Animated Cabin ───
const AnimatedCabin = () => {
  const groupRef = useRef<THREE.Group>(null);
  const elevatorType = useElevatorStore(s => s.elevatorType);

  useFrame(() => {
    const cabinY = useElevatorStore.getState().animationState.cabinY;
    if (groupRef.current) groupRef.current.position.y = cabinY;
  });

  const cabinComponents = elevatorComponents.filter(c =>
    ['cabin', 'cabin-frame', 'guide-shoes', 'safety-gear', 'landing-door', 'door-lock', 'door-operator', 'photocell', 'floor-sensors'].includes(c.id)
  );

  // Freight has a bigger cabin
  const scaleMultiplier = elevatorType === 'freight' ? 1.4 : 1;

  return (
    <group ref={groupRef} scale={[scaleMultiplier, 1, scaleMultiplier]}>
      {cabinComponents.map(comp => (
        <ElevatorPart key={comp.id} component={comp} />
      ))}
      <DoorAnimation />
      {/* Freight: vertical sliding door indicator */}
      {elevatorType === 'freight' && (
        <FreightDoorOverlay />
      )}
    </group>
  );
};

// ─── Freight vertical sliding door (guillotine) ───
const FreightDoorOverlay = () => {
  const doorRef = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const doorPercent = useElevatorStore.getState().animationState.doorOpenPercent;
    if (doorRef.current) doorRef.current.position.y = 1.1 + (doorPercent / 100) * 2.2;
  });
  return (
    <group position={[0, 0, -1.25]}>
      <mesh ref={doorRef} position={[0, 1.1, 0.05]}>
        <boxGeometry args={[1.3, 2.2, 0.06]} />
        <meshStandardMaterial color="#6b7280" metalness={0.8} roughness={0.25} transparent opacity={0.6} />
      </mesh>
      {/* Door frame */}
      <mesh position={[0, 0, 0.03]}>
        <boxGeometry args={[1.5, 0.06, 0.08]} />
        <meshStandardMaterial color="#374151" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
};

// ─── Door Animation (horizontal split for standard types) ───
const DoorAnimation = () => {
  const leftDoorRef = useRef<THREE.Mesh>(null);
  const rightDoorRef = useRef<THREE.Mesh>(null);
  const elevatorType = useElevatorStore(s => s.elevatorType);

  useFrame(() => {
    const doorPercent = useElevatorStore.getState().animationState.doorOpenPercent;
    const offset = (doorPercent / 100) * 0.6;
    if (leftDoorRef.current) leftDoorRef.current.position.x = -0.35 - offset;
    if (rightDoorRef.current) rightDoorRef.current.position.x = 0.35 + offset;
  });

  if (elevatorType === 'freight') return null; // freight uses vertical door

  return (
    <group position={[0, 0, -1.25]}>
      <mesh ref={leftDoorRef} position={[-0.35, 0, 0]}>
        <boxGeometry args={[0.55, 2.1, 0.04]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh ref={rightDoorRef} position={[0.35, 0, 0]}>
        <boxGeometry args={[0.55, 2.1, 0.04]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
};

// ─── Traction Sheave (animated, for traction types only) ───
const AnimatedSheave = () => {
  const sheaveRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const rotation = useElevatorStore.getState().animationState.sheaveRotation;
    if (sheaveRef.current) sheaveRef.current.rotation.z = THREE.MathUtils.degToRad(rotation);
  });

  const comp = elevatorComponents.find(c => c.id === 'traction-sheave')!;
  const { selectedComponentId, hoveredComponentId, selectComponent, hoverComponent } = useElevatorStore();
  const isSelected = selectedComponentId === comp.id;
  const isHovered = hoveredComponentId === comp.id;

  return (
    <group position={comp.position}>
      <mesh ref={sheaveRef}
        onClick={(e) => { e.stopPropagation(); selectComponent(isSelected ? null : comp.id); }}
        onPointerEnter={(e) => { e.stopPropagation(); hoverComponent(comp.id); document.body.style.cursor = 'pointer'; }}
        onPointerLeave={() => { hoverComponent(null); document.body.style.cursor = 'default'; }}
      >
        <cylinderGeometry args={[comp.scale[0] / 2, comp.scale[0] / 2, comp.scale[1], 16]} />
        <meshStandardMaterial
          color={isSelected ? '#e8a020' : isHovered ? '#60a5fa' : comp.color}
          metalness={0.6} roughness={0.4}
          emissive={isSelected ? '#e8a020' : isHovered ? '#3b82f6' : '#000000'}
          emissiveIntensity={isSelected ? 0.3 : isHovered ? 0.15 : 0} />
      </mesh>
      {[-0.03, 0, 0.03].map((offset, i) => (
        <mesh key={i} position={[0, offset, 0]}>
          <torusGeometry args={[comp.scale[0] / 2 - 0.02, 0.008, 8, 32]} />
          <meshStandardMaterial color="#2d3748" metalness={0.8} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
};

// ═══════════════════════════════════════
// TYPE-SPECIFIC 3D ASSEMBLIES
// ═══════════════════════════════════════

// ─── MRL Gearless: Compact motor at shaft top ───
const MRLAssembly = () => {
  const { animationState, ioSignals } = useElevatorStore();
  const contactorPulled = animationState.contactorPulled;

  // Keep non-PBR components for structural parts
  const structuralIds = ['ropes', 'counterweight', 'guide-rails', 'buffers'];
  const structuralComps = elevatorComponents.filter(c => structuralIds.includes(c.id));

  return (
    <>
      {structuralComps.map(comp => <ElevatorPart key={comp.id} component={comp} />)}
      <AnimatedSheave />

      {/* PBR Components */}
      <PBR_PMSM_Motor position={[0, 7.3, 0.6]} />
      <PBR_Brake position={[0, 7.0, 0.6]} />
      <PBR_Encoder position={[0.4, 7.3, 0.6]} />
      <PBR_VVVFDrive position={[-1.5, 6.8, 0.5]} />
      <PBR_CircuitBreaker position={[-1.5, 7.5, 0.5]} />
      <PBR_Contactor position={[-1.2, 7.2, 0.5]} componentId="main-contactor" label="Ana Kontaktör KM1" isPulled={contactorPulled} />
      <PBR_Contactor position={[-1.2, 7.0, 0.5]} componentId="brake-contactor" label="Fren Kontaktörü KM2" isPulled={animationState.brakeOpen} />
      <PBR_SpeedGovernor position={[1.5, 7.5, 0]} />
      <PBR_RescueDevice position={[-1.5, 6.3, 0.5]} />

      {/* PBR Cable bundles */}
      <PBR_CableBundle
        points={[[-1.5, 7.4, 0.5], [-1.2, 7.35, 0.55], [-0.5, 7.35, 0.6], [0, 7.3, 0.6]]}
        colors={['#cc2222', '#222', '#888']}
        thickness={0.012}
      />
      <PBR_CableBundle
        points={[[-1.5, 6.9, 0.5], [-0.8, 6.95, 0.55], [0, 7.0, 0.6]]}
        colors={['#dc2626', '#222']}
        thickness={0.01}
      />

      <Html position={[0, 8.5, 0]} distanceFactor={10}>
        <div className="text-[8px] font-mono text-primary/60 pointer-events-none whitespace-nowrap">
          ⚡ MRL – DİŞLİSİZ (PBR)
        </div>
      </Html>
    </>
  );
};

// ─── Machine Room Geared: Separate machine room + gear reducer ───
const GearedAssembly = () => {
  const staticIds = ['ropes', 'counterweight', 'traction-machine', 'brake', 'motor',
    'vvvf-drive', 'speed-governor', 'guide-rails', 'main-contactor', 'brake-contactor',
    'control-board', 'buffers', 'main-switch', 'rescue-device'];
  const staticComps = elevatorComponents.filter(c => staticIds.includes(c.id));

  return (
    <>
      {staticComps.map(comp => <ElevatorPart key={comp.id} component={comp} />)}
      <AnimatedSheave />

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

      {/* Gear Reducer (worm gear housing) */}
      <CustomPart position={[-0.8, 7.2, 0]} scale={[0.9, 0.6, 0.7]} color="#4b5563" label="Dişli Redüktör (Solucan Dişli)" metalness={0.75} roughness={0.25} />
      {/* Oil sight glass on reducer */}
      <mesh position={[-0.8, 7.0, 0.36]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.02, 16]} />
        <meshStandardMaterial color="#fbbf24" transparent opacity={0.7} metalness={0.3} roughness={0.1} />
      </mesh>
      {/* Larger motor for geared system */}
      <CustomPart position={[-1.6, 7.2, 0]} scale={[0.8, 0.7, 0.8]} color="#1e40af" label="Asenkron Motor" meshType="cylinder" metalness={0.65} roughness={0.35} />
      {/* Motor fan shroud */}
      <mesh position={[-2.1, 7.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.35, 0.4, 0.15, 8]} />
        <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
      </mesh>

      <Html position={[0, 12, 0]} distanceFactor={10}>
        <div className="text-[8px] font-mono text-primary/60 pointer-events-none whitespace-nowrap">
          ⚙️ MAKİNE DAİRELİ – DİŞLİLİ
        </div>
      </Html>
    </>
  );
};

// ─── Hydraulic: Piston, pump unit, tank ───
const HydraulicAssembly = () => {
  const pistonRef = useRef<THREE.Group>(null);

  // Animate piston with cabin
  useFrame(() => {
    const cabinY = useElevatorStore.getState().animationState.cabinY;
    if (pistonRef.current) pistonRef.current.scale.y = 1 + cabinY * 0.15;
  });

  const staticIds = ['speed-governor', 'guide-rails', 'buffers', 'main-switch', 'control-board',
    'main-contactor', 'brake-contactor'];
  const staticComps = elevatorComponents.filter(c => staticIds.includes(c.id));

  return (
    <>
      {staticComps.map(comp => <ElevatorPart key={comp.id} component={comp} />)}

      {/* ── Hydraulic Cylinder (fixed) ── */}
      <CustomPart position={[-1.3, 1, 0]} scale={[0.35, 8, 0.35]} color="#6b7280" label="Hidrolik Silindir" meshType="cylinder" metalness={0.8} roughness={0.2} />
      
      {/* ── Piston rod (extends with cabin) ── */}
      <group ref={pistonRef} position={[-1.3, -1.5, 0]}>
        <mesh>
          <cylinderGeometry args={[0.08, 0.08, 5, 12]} />
          <meshStandardMaterial color="#d1d5db" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>

      {/* ── Piston head (chrome) ── */}
      <mesh position={[-1.3, 4.8, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.12, 16]} />
        <meshStandardMaterial color="#e5e7eb" metalness={0.95} roughness={0.05} />
      </mesh>

      {/* ── Hydraulic Pump Unit (at ground level) ── */}
      <group position={[-2.5, -4.2, 1]}>
        {/* Tank */}
        <CustomPart position={[0, 0, 0]} scale={[1.0, 0.8, 0.6]} color="#1f2937" label="Hidrolik Tank" metalness={0.7} roughness={0.3} />
        {/* Pump motor */}
        <CustomPart position={[0.7, 0.2, 0]} scale={[0.5, 0.5, 0.5]} color="#1e40af" label="Pompa Motoru" meshType="cylinder" metalness={0.65} roughness={0.35} />
        {/* Pump body */}
        <CustomPart position={[0.35, -0.1, 0]} scale={[0.3, 0.3, 0.3]} color="#4b5563" label="Hidrolik Pompa" meshType="cylinder" metalness={0.75} roughness={0.25} />
        {/* Oil level sight glass */}
        <mesh position={[-0.51, 0.1, 0]}>
          <boxGeometry args={[0.02, 0.4, 0.08]} />
          <meshStandardMaterial color="#fbbf24" transparent opacity={0.6} metalness={0.3} roughness={0.1} />
        </mesh>
        {/* Pressure gauge */}
        <mesh position={[0.2, 0.45, 0.31]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.03, 16]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.4} roughness={0.3} />
        </mesh>
      </group>

      {/* ── Valve block ── */}
      <CustomPart position={[-1.8, -3.5, 0]} scale={[0.4, 0.5, 0.3]} color="#374151" label="Valf Bloğu" metalness={0.7} roughness={0.3} />

      {/* ── Hydraulic hoses ── */}
      {[0, 0.15].map((z, i) => (
        <mesh key={`hose-${i}`} position={[-1.8, -1.5, z]}>
          <cylinderGeometry args={[0.03, 0.03, 4, 8]} />
          <meshStandardMaterial color="#111827" metalness={0.3} roughness={0.8} />
        </mesh>
      ))}

      {/* ── Manual lowering valve ── */}
      <CustomPart position={[-2.2, -3.8, 0.5]} scale={[0.15, 0.25, 0.15]} color="#dc2626" label="Manuel İniş Valfi" meshType="cylinder" metalness={0.5} roughness={0.5} />

      <Html position={[0, 6, 0]} distanceFactor={10}>
        <div className="text-[8px] font-mono text-primary/60 pointer-events-none whitespace-nowrap">
          🛢️ HİDROLİK ASANSÖR
        </div>
      </Html>
    </>
  );
};

// ─── Freight / Monşarj: Heavy duty, geared, big cabin ───
const FreightAssembly = () => {
  const staticIds = ['ropes', 'counterweight', 'traction-machine', 'brake', 'motor',
    'vvvf-drive', 'speed-governor', 'guide-rails', 'main-contactor', 'brake-contactor',
    'control-board', 'buffers', 'main-switch', 'rescue-device'];
  const staticComps = elevatorComponents.filter(c => staticIds.includes(c.id));

  return (
    <>
      {staticComps.map(comp => <ElevatorPart key={comp.id} component={comp} />)}
      <AnimatedSheave />

      {/* Machine room floor */}
      <mesh position={[0, 9.5, 0]}>
        <boxGeometry args={[6, 0.15, 6]} />
        <meshStandardMaterial color="#374151" metalness={0.5} roughness={0.5} />
      </mesh>

      {/* Heavy duty gear reducer */}
      <CustomPart position={[-0.8, 7.2, 0]} scale={[1.1, 0.7, 0.9]} color="#4b5563" label="Ağır Hizmet Redüktör" metalness={0.75} roughness={0.25} />
      {/* Large motor */}
      <CustomPart position={[-1.8, 7.2, 0]} scale={[0.9, 0.8, 0.9]} color="#1e3a5f" label="Ağır Hizmet Motor" meshType="cylinder" metalness={0.65} roughness={0.35} />

      {/* Heavy duty guide rails (thicker) */}
      <mesh position={[-1.5, 3, 0]}>
        <boxGeometry args={[0.12, 10, 0.12]} />
        <meshStandardMaterial color="#6b7280" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[1.8, 3, 0]}>
        <boxGeometry args={[0.12, 10, 0.12]} />
        <meshStandardMaterial color="#6b7280" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Load cell platform indicator */}
      <CustomPart position={[0, -4.6, 0]} scale={[2, 0.08, 2]} color="#92400e" label="Yük Hücresi Platformu" metalness={0.5} roughness={0.5} />

      {/* Light curtain sensors */}
      {[-1, 1].map((x, i) => (
        <mesh key={`lc-${i}`} position={[x * 1.0, 0, -1.25]}>
          <boxGeometry args={[0.04, 2.2, 0.04]} />
          <meshStandardMaterial color="#eab308" metalness={0.5} roughness={0.3}
            emissive="#eab308" emissiveIntensity={0.2} />
        </mesh>
      ))}

      <Html position={[0, 12, 0]} distanceFactor={10}>
        <div className="text-[8px] font-mono text-primary/60 pointer-events-none whitespace-nowrap">
          📦 MONŞARJ – YÜK ASANSÖRÜ
        </div>
      </Html>
    </>
  );
};

// ═══════════════════════════════════════
// SHAFT STRUCTURE
// ═══════════════════════════════════════
const ShaftStructure = () => {
  const elevatorType = useElevatorStore(s => s.elevatorType);
  const isHydraulic = elevatorType === 'hydraulic';
  const shaftHeight = isHydraulic ? 10 : 14;

  return (
    <group>
      {/* Shaft walls */}
      <mesh position={[0, 2, 2]}>
        <boxGeometry args={[4, shaftHeight, 0.1]} />
        <meshStandardMaterial color="#1a1f2e" transparent opacity={0.15} metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2, -2]}>
        <boxGeometry args={[4, shaftHeight, 0.1]} />
        <meshStandardMaterial color="#1a1f2e" transparent opacity={0.15} metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[2, 2, 0]}>
        <boxGeometry args={[0.1, shaftHeight, 4]} />
        <meshStandardMaterial color="#1a1f2e" transparent opacity={0.1} metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[-2, 2, 0]}>
        <boxGeometry args={[0.1, shaftHeight, 4]} />
        <meshStandardMaterial color="#1a1f2e" transparent opacity={0.1} metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Guide rail */}
      <mesh position={[1.2, 3, 0]}>
        <boxGeometry args={[0.08, 10, 0.08]} />
        <meshStandardMaterial color="#718096" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Floor lines */}
      {(isHydraulic ? [0, 3, 6] : [-3, 0, 3, 6, 9]).map((y, i) => (
        <group key={i}>
          <mesh position={[0, y, -1.95]}>
            <boxGeometry args={[3.8, 0.02, 0.02]} />
            <meshStandardMaterial color="#4a5568" />
          </mesh>
          <Html position={[-1.8, y + 0.3, -1.95]} distanceFactor={10}>
            <div className="text-[8px] font-mono text-muted-foreground/50 pointer-events-none">
              {isHydraulic ? i : (i === 0 ? 'B' : i - 1)}
            </div>
          </Html>
        </group>
      ))}

      {/* Pit floor */}
      <mesh position={[0, -5, 0]}>
        <boxGeometry args={[4, 0.2, 4]} />
        <meshStandardMaterial color="#2d3748" metalness={0.3} roughness={0.7} />
      </mesh>

      {/* Rope lines (only for traction types) */}
      {!isHydraulic && (
        <>
          {[-0.15, 0, 0.15].map((x, i) => (
            <mesh key={`rope-${i}`} position={[x, 3.5, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 7, 8]} />
              <meshStandardMaterial color="#a0aec0" metalness={0.8} roughness={0.2} />
            </mesh>
          ))}
          {[-0.08, 0.08].map((x, i) => (
            <mesh key={`cw-rope-${i}`} position={[3 + x, 3.5, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 7, 8]} />
              <meshStandardMaterial color="#a0aec0" metalness={0.8} roughness={0.2} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
};

// ═══════════════════════════════════════
// MAIN SCENE
// ═══════════════════════════════════════
const ElevatorScene = () => {
  const selectComponent = useElevatorStore(s => s.selectComponent);
  const elevatorType = useElevatorStore(s => s.elevatorType);

  return (
    <div className="w-full h-full canvas-container">
      <Canvas shadows onPointerMissed={() => selectComponent(null)}>
        <PerspectiveCamera makeDefault position={[8, 4, 8]} fov={45} />
        <OrbitControls enableDamping dampingFactor={0.05} minDistance={4} maxDistance={25} maxPolarAngle={Math.PI * 0.85} />

        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 10, 5]} intensity={0.8} castShadow />
        <directionalLight position={[-3, 6, -3]} intensity={0.3} />
        <pointLight position={[0, 0, 3]} intensity={0.5} color="#e8a020" />

        <Suspense fallback={null}>
          <Environment preset="warehouse" />
          <ShaftStructure />
          <AnimatedCabin />

          {elevatorType === 'mrl-gearless' && <MRLAssembly />}
          {elevatorType === 'machine-room-geared' && <GearedAssembly />}
          {elevatorType === 'hydraulic' && <HydraulicAssembly />}
          {elevatorType === 'freight' && <FreightAssembly />}

          <ContactShadows position={[0, -5.1, 0]} opacity={0.4} scale={20} blur={2} />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default ElevatorScene;
