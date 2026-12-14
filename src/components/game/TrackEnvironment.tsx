"use client";

import { CuboidCollider, RigidBody } from "@react-three/rapier";

function Book({ position, color, size = [2.2, 0.42, 1.45], rotation = 0 }: {
  position: [number, number, number]; color: string; size?: [number, number, number]; rotation?: number;
}) {
  return (
    <RigidBody type="fixed" colliders="cuboid" position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.86} />
      </mesh>
      <mesh position={[0, size[1] / 2 + 0.025, 0]}>
        <boxGeometry args={[size[0] * 0.94, 0.035, size[2] * 0.94]} />
        <meshStandardMaterial color="#eee6d3" roughness={0.92} />
      </mesh>
      <mesh position={[-size[0] / 2 + 0.08, 0, 0]}>
        <boxGeometry args={[0.12, size[1] + 0.04, size[2] * 0.98]} />
        <meshStandardMaterial color="#e1d2ae" roughness={0.8} />
      </mesh>
    </RigidBody>
  );
}

function Ramp({ position, color = "#a9d75e", rotation = 0 }: {
  position: [number, number, number]; color?: string; rotation?: number;
}) {
  return (
    <RigidBody type="fixed" colliders={false} position={position} rotation={[0.22, rotation, 0]}>
      <CuboidCollider args={[1.65, 0.16, 2.35]} />
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3.3, 0.28, 4.7]} />
        <meshStandardMaterial color={color} roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[2.95, 0.025, 4.25]} />
        <meshStandardMaterial color="#d9f39a" roughness={0.5} />
      </mesh>
      {[-0.9, 0, 0.9].map((x) => (
        <mesh key={x} position={[x, 0.18, 0]}>
          <boxGeometry args={[0.045, 0.018, 3.8]} />
          <meshStandardMaterial color="#668a3d" />
        </mesh>
      ))}
    </RigidBody>
  );
}

function Eraser({ position, color = "#e58b79", rotation = 0 }: {
  position: [number, number, number]; color?: string; rotation?: number;
}) {
  return (
    <RigidBody type="fixed" colliders="cuboid" position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.25, 0.42, 0.72]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.215, 0]}>
        <boxGeometry args={[1.18, 0.025, 0.66]} />
        <meshStandardMaterial color="#f5d9ca" roughness={0.75} />
      </mesh>
    </RigidBody>
  );
}

function Pencil({ position, rotation = 0, color = "#e8bd45" }: {
  position: [number, number, number]; rotation?: number; color?: string;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.12, 0.12, 3.8, 8]} />
        <meshStandardMaterial color={color} roughness={0.58} />
      </mesh>
      <mesh position={[0, -1.96, 0]}>
        <coneGeometry args={[0.12, 0.28, 8]} />
        <meshStandardMaterial color="#d7b58a" />
      </mesh>
      <mesh position={[0, 1.93, 0]}>
        <cylinderGeometry args={[0.125, 0.125, 0.18, 8]} />
        <meshStandardMaterial color="#d88988" />
      </mesh>
    </group>
  );
}

function Gate({ z, finish = false }: { z: number; finish?: boolean }) {
  const color = finish ? "#c5f36b" : "#f1e7cf";
  return (
    <group position={[0, 0, z]}>
      {[-5.1, 5.1].map((x) => (
        <group key={x} position={[x, 2.05, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.22, 4.1, 0.22]} />
            <meshStandardMaterial color={color} roughness={0.52} />
          </mesh>
          <mesh position={[0, -1.9, 0]}>
            <cylinderGeometry args={[0.32, 0.38, 0.18, 16]} />
            <meshStandardMaterial color="#8b927d" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 4.02, 0]} castShadow>
        <boxGeometry args={[10.4, 0.42, 0.32]} />
        <meshStandardMaterial color={finish ? "#263b28" : "#d5c9ae"} roughness={0.7} />
      </mesh>
      {finish && (
        <group position={[0, 4.04, 0.2]}>
          <mesh>
            <boxGeometry args={[3.8, 0.28, 0.08]} />
            <meshStandardMaterial color="#c5f36b" emissive="#7fae36" emissiveIntensity={0.4} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function DeskLeg({ x, z }: { x: number; z: number }) {
  return (
    <mesh position={[x, -2.15, z]} castShadow>
      <boxGeometry args={[0.5, 4, 0.5]} />
      <meshStandardMaterial color="#80664d" roughness={0.82} />
    </mesh>
  );
}

export default function TrackEnvironment() {
  return (
    <>
      {/* One continuous desktop gives the level a clear readable play space. */}
      <RigidBody type="fixed" colliders={false} position={[0, -0.2, -29]}>
        <CuboidCollider args={[10, 0.2, 34]} />
        <mesh receiveShadow>
          <boxGeometry args={[20, 0.38, 68]} />
          <meshStandardMaterial color="#c7b99d" roughness={0.94} />
        </mesh>
      </RigidBody>
      {[-8.8, 8.8].map((x) => <DeskLeg key={x} x={x} z={-4} />)}
      {[-8.8, 8.8].map((x) => <DeskLeg key={`${x}-back`} x={x} z={-55} />)}

      {/* Desk mat and subtle lane markings. */}
      <mesh position={[0, 0.012, -29]} receiveShadow>
        <boxGeometry args={[13.8, 0.025, 62]} />
        <meshStandardMaterial color="#89977c" roughness={0.96} />
      </mesh>
      {[-5.5, 5.5].map((x) => (
        <mesh key={x} position={[x, 0.03, -29]}>
          <boxGeometry args={[0.045, 0.012, 61]} />
          <meshStandardMaterial color="#dce8c6" roughness={0.9} />
        </mesh>
      ))}

      {/* A sequence of readable, jumpable desk-top features. */}
      <Ramp position={[0, 0.18, -7]} />
      <Book position={[2.6, 0.22, -14]} color="#587d67" size={[2.3, 0.44, 1.55]} rotation={0.04} />
      <Eraser position={[-2.4, 0.22, -19]} color="#d98275" rotation={-0.08} />
      <Ramp position={[0, 0.18, -25]} color="#d5a45b" rotation={0.05} />
      <Book position={[-2.6, 0.22, -34]} color="#7786a4" size={[2.5, 0.46, 1.6]} rotation={-0.05} />
      <Eraser position={[2.5, 0.22, -39]} color="#82a6b4" rotation={0.12} />
      <Ramp position={[0, 0.18, -46]} color="#a9d75e" rotation={-0.04} />
      <Book position={[2.7, 0.22, -52]} color="#a16f87" size={[2.2, 0.42, 1.5]} rotation={0.04} />

      {/* Oversized stationery turns the course into a tiny-world playground. */}
      <Pencil position={[-6.1, 0.45, -11]} rotation={Math.PI / 2} />
      <Pencil position={[6.1, 0.45, -31]} rotation={Math.PI / 2} color="#6c91b0" />
      <mesh position={[-6.2, 0.55, -48]} castShadow>
        <boxGeometry args={[1.2, 1.1, 1.2]} />
        <meshStandardMaterial color="#d8c9a8" roughness={0.9} />
      </mesh>

      {/* Side rails and warm bedroom-scale landmarks. */}
      {[-7.4, 7.4].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.42, -29]} castShadow>
            <boxGeometry args={[0.28, 0.78, 64]} />
            <meshStandardMaterial color="#78866e" roughness={0.88} />
          </mesh>
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} position={[x, 0.88, -i * 7 - 1]} castShadow>
              <boxGeometry args={[0.34, 0.16, 0.32]} />
              <meshStandardMaterial color="#d4c7a8" roughness={0.82} />
            </mesh>
          ))}
        </group>
      ))}

      {/* A small stack of notebooks and a pencil cup frame the finish. */}
      <Book position={[-5.7, 0.25, -57]} color="#d18b57" size={[2.3, 0.5, 1.7]} />
      <mesh position={[5.8, 1.1, -57]} castShadow>
        <cylinderGeometry args={[0.72, 0.78, 2.2, 24, 1, true]} />
        <meshStandardMaterial color="#d0a45f" roughness={0.55} side={2} />
      </mesh>
      <Pencil position={[5.55, 2.45, -57]} rotation={0.12} />
      <Pencil position={[5.95, 2.35, -57]} rotation={-0.08} color="#6f8ead" />

      <Gate z={1.5} />
      <Gate z={-58.2} finish />
    </>
  );
}
