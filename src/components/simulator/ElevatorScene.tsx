import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, PerspectiveCamera, Html } from '@react-three/drei';
import { Suspense, useRef } from 'react';
import { useElevatorStore } from '@/store/elevatorStore';
import { elevatorComponents } from '@/data/elevatorComponents';
import * as THREE from 'three';

// Individual clickable elevator component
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
        onClick={(e) => {
          e.stopPropagation();
          selectComponent(isSelected ? null : component.id);
        }}
        onPointerEnter={(e) => {
          e.stopPropagation();
          hoverComponent(component.id);
          document.body.style.cursor = 'pointer';
        }}
        onPointerLeave={() => {
          hoverComponent(null);
          document.body.style.cursor = 'default';
        }}
      >
        {component.meshType === 'box' && <boxGeometry args={component.scale} />}
        {component.meshType === 'cylinder' && (
          <cylinderGeometry args={[component.scale[0] / 2, component.scale[0] / 2, component.scale[1], 16]} />
        )}
        <meshStandardMaterial
          color={color}
          transparent
          opacity={opacity}
          metalness={0.6}
          roughness={0.4}
          emissive={isSelected ? '#e8a020' : isHovered ? '#3b82f6' : '#000000'}
          emissiveIntensity={isSelected ? 0.3 : isHovered ? 0.15 : 0}
        />
      </mesh>
      {/* Label on hover */}
      {isHovered && !isSelected && (
        <Html distanceFactor={10} position={[0, component.scale[1] / 2 + 0.3, 0]}>
          <div className="bg-card/95 border border-border rounded px-2 py-1 text-[10px] font-mono text-foreground whitespace-nowrap backdrop-blur-sm pointer-events-none">
            {component.name}
          </div>
        </Html>
      )}
      {/* Outline effect for selected */}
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

// Shaft walls (transparent)
const ShaftStructure = () => (
  <group>
    {/* Shaft walls */}
    <mesh position={[0, 2, 2]}>
      <boxGeometry args={[4, 14, 0.1]} />
      <meshStandardMaterial color="#1a1f2e" transparent opacity={0.15} metalness={0.8} roughness={0.3} />
    </mesh>
    <mesh position={[0, 2, -2]}>
      <boxGeometry args={[4, 14, 0.1]} />
      <meshStandardMaterial color="#1a1f2e" transparent opacity={0.15} metalness={0.8} roughness={0.3} />
    </mesh>
    <mesh position={[2, 2, 0]}>
      <boxGeometry args={[0.1, 14, 4]} />
      <meshStandardMaterial color="#1a1f2e" transparent opacity={0.1} metalness={0.8} roughness={0.3} />
    </mesh>
    <mesh position={[-2, 2, 0]}>
      <boxGeometry args={[0.1, 14, 4]} />
      <meshStandardMaterial color="#1a1f2e" transparent opacity={0.1} metalness={0.8} roughness={0.3} />
    </mesh>

    {/* Second guide rail */}
    <mesh position={[1.2, 3, 0]}>
      <boxGeometry args={[0.08, 10, 0.08]} />
      <meshStandardMaterial color="#718096" metalness={0.7} roughness={0.3} />
    </mesh>

    {/* Floor lines */}
    {[-3, 0, 3].map((y, i) => (
      <mesh key={i} position={[0, y, -1.95]}>
        <boxGeometry args={[3.8, 0.02, 0.02]} />
        <meshStandardMaterial color="#4a5568" />
      </mesh>
    ))}

    {/* Pit floor */}
    <mesh position={[0, -5, 0]}>
      <boxGeometry args={[4, 0.2, 4]} />
      <meshStandardMaterial color="#2d3748" metalness={0.3} roughness={0.7} />
    </mesh>

    {/* Rope lines (visual) */}
    {[-0.15, 0, 0.15].map((x, i) => (
      <mesh key={`rope-${i}`} position={[x, 3.5, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 7, 8]} />
        <meshStandardMaterial color="#a0aec0" metalness={0.8} roughness={0.2} />
      </mesh>
    ))}

    {/* CW rope lines */}
    {[-0.08, 0.08].map((x, i) => (
      <mesh key={`cw-rope-${i}`} position={[3 + x, 3.5, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 7, 8]} />
        <meshStandardMaterial color="#a0aec0" metalness={0.8} roughness={0.2} />
      </mesh>
    ))}
  </group>
);

const ElevatorScene = () => {
  const selectComponent = useElevatorStore(s => s.selectComponent);

  return (
    <div className="w-full h-full canvas-container">
      <Canvas shadows onPointerMissed={() => selectComponent(null)}>
        <PerspectiveCamera makeDefault position={[8, 4, 8]} fov={45} />
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          minDistance={4}
          maxDistance={25}
          maxPolarAngle={Math.PI * 0.85}
        />

        {/* Lighting */}
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 10, 5]} intensity={0.8} castShadow />
        <directionalLight position={[-3, 6, -3]} intensity={0.3} />
        <pointLight position={[0, 0, 3]} intensity={0.5} color="#e8a020" />

        <Suspense fallback={null}>
          <Environment preset="warehouse" />
          <ShaftStructure />

          {/* Render all elevator components */}
          {elevatorComponents.map((comp) => (
            <ElevatorPart key={comp.id} component={comp} />
          ))}

          <ContactShadows position={[0, -5.1, 0]} opacity={0.4} scale={20} blur={2} />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default ElevatorScene;
