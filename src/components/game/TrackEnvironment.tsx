"use client";

import { RigidBody, CuboidCollider } from "@react-three/rapier";

function Book({
  position,
  color,
  rotation = 0,
  size = [2.1, 0.38, 1.3]
}: {
  position: [number, number, number];
  color: string;
  rotation?: number;
  size?: [number, number, number];
}) {
  return (
    <RigidBody type="fixed" colliders="cuboid" position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.86} />
      </mesh>
      <mesh position={[0, size[1] / 2 + 0.025, 0]}>
        <boxGeometry args={[size[0] * 0.94, 0.035, size[2] * 0.94]} />
        <meshStandardMaterial color="#e8dfc8" roughness={0.92} />
      </mesh>
      <mesh position={[-size[0] / 2 + 0.08, 0, 0]}>
        <boxGeometry args={[0.12, size[1] + 0.04, size[2] * 0.98]} />
        <meshStandardMaterial color="#e6d8b6" roughness={0.8} />
      </mesh>
    </RigidBody>
  );
}

function Pencil({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <RigidBody type="fixed" colliders="cuboid" position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.28, 0.28, 3.4]} />
        <meshStandardMaterial color="#e5bf48" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, -1.73]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.14, 0.35, 8]} />
        <meshStandardMaterial color="#d7b58a" />
      </mesh>
    </RigidBody>
  );
}

function Ramp({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <RigidBody type="fixed" colliders="hull" position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3.1, 0.28, 2.2]} />
        <meshStandardMaterial color="#a8d45f" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.17, 0]} rotation={[-0.18, 0, 0]}>
        <boxGeometry args={[2.8, 0.035, 1.9]} />
        <meshStandardMaterial color="#d7ef9b" roughness={0.5} />
      </mesh>
    </RigidBody>
  );
}

export default function TrackEnvironment() {
  return (
    <>
      {/* Desk surface and course */}
      <RigidBody type="fixed" colliders={false} position={[0, -0.2, -35]}>
        <CuboidCollider args={[10, 0.2, 55]} />
        <mesh receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[20, 0.35, 110]} />
          <meshStandardMaterial color="#c4b99d" roughness={0.94} />
        </mesh>
      </RigidBody>

      {/* Notebook / book-stack terrain */}
      <Book position={[-2.0, 0.12, -8]} color="#557b62" rotation={0.04} />
      <Book position={[2.0, 0.12, -17]} color="#c8794f" rotation={-0.07} size={[2.6, 0.42, 1.45]} />
      <Book position={[-1.9, 0.12, -30]} color="#7485a0" rotation={0.05} />
      <Book position={[1.9, 0.12, -43]} color="#9c6b85" rotation={-0.04} />

      {/* Pencil obstacle across one side of the course */}
      <Pencil position={[2.5, 0.48, -12]} rotation={0.08} />
      <Pencil position={[-2.5, 0.48, -37]} rotation={-0.12} />

      {/* Ramps */}
      <Ramp position={[0, 0.05, -4]} />
      <Ramp position={[-0.8, 0.05, -24]} rotation={0.08} />
      <Ramp position={[0.6, 0.05, -50]} rotation={-0.06} />

      {/* Desk edge rails / boundaries */}
      {[-7.5, 7.5].map((x) => (
        <group key={x}>
          {Array.from({ length: 13 }).map((_, i) => (
            <mesh key={i} position={[x, 0.42, -i * 8 - 2]} castShadow>
              <boxGeometry args={[0.35, 0.84, 0.35]} />
              <meshStandardMaterial color="#879477" roughness={0.85} />
            </mesh>
          ))}
        </group>
      ))}

      {/* A large pencil cup at the distant end adds scale and a visual landmark */}
      <mesh position={[-4.9, 1.2, -58]} castShadow>
        <cylinderGeometry args={[0.9, 0.82, 2.4, 24, 1, true]} />
        <meshStandardMaterial color="#d1a45c" roughness={0.5} side={2} />
      </mesh>
      {[-0.35, 0, 0.35].map((x) => (
        <mesh key={x} position={[-4.9 + x, 2.5, -58]} rotation={[0.08, 0, x]}>
          <cylinderGeometry args={[0.055, 0.055, 1.6, 8]} />
          <meshStandardMaterial color="#e3c34f" />
        </mesh>
      ))}
    </>
  );
}
