"use client";

import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { Shape } from "three";

const TRACK_SHAPE = new Shape();
TRACK_SHAPE.moveTo(-13, -1.2);
TRACK_SHAPE.lineTo(-13, 4.8);
TRACK_SHAPE.lineTo(-10, 4);
TRACK_SHAPE.bezierCurveTo(-8.8, 3.8, -7.2, 0.12, -5.5, 0.12);
TRACK_SHAPE.lineTo(5.5, 0.12);
TRACK_SHAPE.bezierCurveTo(7.2, 0.12, 8.8, 3.8, 10, 4);
TRACK_SHAPE.lineTo(13, 4.8);
TRACK_SHAPE.lineTo(13, -1.2);
TRACK_SHAPE.closePath();

function Carrot({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={1.3}>
      <mesh position={[0, 1.15, 0]} rotation={[Math.PI, 0, 0]} castShadow>
        <coneGeometry args={[0.78, 2.55, 10]} />
        <meshStandardMaterial color="#ef762d" roughness={0.82} />
      </mesh>
      {[0, 1, 2, 3].map((index) => (
        <mesh key={index} position={[Math.cos(index * Math.PI / 2) * 0.34, 2.35, Math.sin(index * Math.PI / 2) * 0.34]} rotation={[0, 0, (index - 1.5) * 0.25]} castShadow>
          <coneGeometry args={[0.22, 1.3, 6]} />
          <meshStandardMaterial color={index % 2 ? "#4e8d45" : "#71a947"} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function Corn({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={1.2}>
      <mesh position={[0, 1.25, 0]} castShadow>
        <cylinderGeometry args={[0.48, 0.62, 2.5, 10]} />
        <meshStandardMaterial color="#f0c84b" roughness={0.78} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.42, 0.7, 0]} rotation={[0, 0, side * 0.48]} castShadow>
          <coneGeometry args={[0.35, 1.8, 7]} />
          <meshStandardMaterial color="#4d8c46" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function Pumpkin({ position, color = "#ed7a37" }: { position: [number, number, number]; color?: string }) {
  return (
    <group position={position} scale={1.25}>
      <mesh position={[0, 0.68, 0]} scale={[1.05, 0.78, 0.92]} castShadow>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color={color} roughness={0.86} />
      </mesh>
      <mesh position={[0, 1.46, 0]} rotation={[0.12, 0, -0.1]} castShadow>
        <cylinderGeometry args={[0.11, 0.17, 0.42, 8]} />
        <meshStandardMaterial color="#557442" roughness={0.9} />
      </mesh>
    </group>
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
        <meshStandardMaterial color="#bd713a" roughness={0.94} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[2.95, 0.025, 4.25]} />
        <meshStandardMaterial color="#d5914e" roughness={0.86} />
      </mesh>
      {[-0.9, 0, 0.9].map((x) => (
        <mesh key={x} position={[x, 0.18, 0]}>
          <boxGeometry args={[0.045, 0.018, 3.8]} />
          <meshStandardMaterial color={color} roughness={0.8} />
        </mesh>
      ))}
    </RigidBody>
  );
}

function FenceLine({ side }: { side: -1 | 1 }) {
  const x = side * 13.5;
  return (
    <group>
      <mesh position={[x, -0.35, -29]} receiveShadow>
        <boxGeometry args={[0.34, 0.5, 74]} />
        <meshStandardMaterial color="#657e43" roughness={1} />
      </mesh>
      {[1.05, 2.75, 4.45].map((y, index) => (
        <mesh key={y} position={[x, y, -30]} castShadow receiveShadow>
          <boxGeometry args={[0.24, index === 1 ? 0.28 : 0.2, 72]} />
          <meshStandardMaterial color={index === 1 ? "#765039" : "#946344"} roughness={0.94} />
        </mesh>
      ))}
      {Array.from({ length: 28 }, (_, index) => {
        const z = 5 - index * 2.55;
        const height = 5.4 + (index % 3) * 0.35;
        return (
          <mesh key={z} position={[x, height / 2 - 0.35, z]} rotation={[0, 0, ((index % 3) - 1) * 0.025]} castShadow receiveShadow>
            <boxGeometry args={[0.27 + (index % 2) * 0.08, height, 0.34]} />
            <meshStandardMaterial color={index % 2 ? "#876044" : "#9b714d"} roughness={0.96} />
          </mesh>
        );
      })}
    </group>
  );
}

function Coop() {
  return (
    <group position={[0, 0, -72]}>
      <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.5, 5.2, 7]} />
        <meshStandardMaterial color="#b95f57" roughness={0.9} />
      </mesh>
      <mesh position={[0, 5.5, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[7.2, 3.2, 4]} />
        <meshStandardMaterial color="#704b40" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.2, 3.56]}>
        <boxGeometry args={[1.9, 2.8, 0.08]} />
        <meshStandardMaterial color="#573c32" roughness={0.92} />
      </mesh>
      {[-2.75, 2.75].map((x) => (
        <group key={x} position={[x, 3.65, 3.58]}>
          <mesh>
            <circleGeometry args={[0.7, 24]} />
            <meshStandardMaterial color="#f1d994" />
          </mesh>
          <mesh position={[0, 0, 0.015]}>
            <circleGeometry args={[0.48, 20]} />
            <meshStandardMaterial color="#394a35" />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 5.3, 3.7]} castShadow>
        <boxGeometry args={[3.2, 1.25, 0.18]} />
        <meshStandardMaterial color="#f1d994" roughness={0.88} />
      </mesh>
      <mesh position={[0, 5.3, 3.82]}>
        <sphereGeometry args={[0.42, 12, 10]} />
        <meshStandardMaterial color="#fff0c1" roughness={0.86} />
      </mesh>
    </group>
  );
}

function Gate({ z, finish = false }: { z: number; finish?: boolean }) {
  const color = finish ? "#e67b38" : "#f2dfb5";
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
        <meshStandardMaterial color={finish ? "#704b40" : "#d5b986"} roughness={0.88} />
      </mesh>
      {finish && (
        <group position={[0, 4.04, 0.2]}>
          <mesh>
            <boxGeometry args={[3.8, 0.28, 0.08]} />
            <meshStandardMaterial color="#f0d477" emissive="#bd8736" emissiveIntensity={0.25} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function DirtRuts() {
  const lanes = [-3.6, -2.9, 2.9, 3.6];
  return (
    <group>
      {lanes.flatMap((lane, laneIndex) => Array.from({ length: 11 }, (_, segment) => {
        const x = lane + Math.sin(segment * 1.7 + laneIndex) * 0.12;
        const z = -1 - segment * 5.5;
        const length = 1.5 + (segment % 3) * 0.55;
        return (
          <mesh key={`${laneIndex}-${segment}`} position={[x, 0.128, z]} rotation={[0, (segment % 2 ? 1 : -1) * 0.025, 0]}>
            <boxGeometry args={[0.045 + (segment % 2) * 0.02, 0.006, length]} />
            <meshStandardMaterial color={segment % 2 ? "#a96038" : "#d18a4d"} roughness={1} />
          </mesh>
        );
      }))}
    </group>
  );
}

export default function TrackEnvironment() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.8, -30]} receiveShadow>
        <planeGeometry args={[100, 120]} />
        <meshStandardMaterial color="#6e8d4c" roughness={1} />
      </mesh>
      <mesh position={[0, 0, -64]} castShadow receiveShadow>
        <extrudeGeometry args={[TRACK_SHAPE, { depth: 72, bevelEnabled: false, steps: 1 }]} />
        <meshStandardMaterial color="#c4773e" roughness={0.98} flatShading />
      </mesh>
      {[-2.4, -1.8, 1.8, 2.4].map((x, index) => (
        <mesh key={x} position={[x, 0.075, -29]} receiveShadow>
          <boxGeometry args={[0.035, 0.012, 65]} />
          <meshStandardMaterial color={index % 2 ? "#b76b39" : "#d18a4d"} roughness={1} />
        </mesh>
      ))}
      <DirtRuts />
      <RigidBody type="fixed" colliders={false} position={[0, -0.2, -29]}>
        <CuboidCollider args={[12, 0.2, 38]} />
      </RigidBody>
      <Ramp position={[0, 0.18, -7]} color="#d69852" />
      <Ramp position={[0, 0.18, -25]} color="#e0aa5d" rotation={0.05} />
      <Ramp position={[0, 0.18, -46]} color="#d99a51" rotation={-0.04} />

      <Carrot position={[-8.4, 3, -10]} rotation={0.12} />
      <Carrot position={[8.6, 3.1, -17]} rotation={-0.18} />
      <Corn position={[-9.2, 3.8, -27]} rotation={0.2} />
      <Pumpkin position={[8.8, 3.25, -35]} />
      <Corn position={[9.1, 3.7, -48]} rotation={-0.14} />
      <Carrot position={[-8.6, 3.1, -51]} rotation={-0.1} />
      <Pumpkin position={[-8.9, 3.25, -39]} color="#e8a541" />

      <FenceLine side={-1} />
      <FenceLine side={1} />
      <Coop />

      <Gate z={-3.5} />
      <Gate z={-58.2} finish />
    </>
  );
}
