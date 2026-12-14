"use client";

import { useRef } from "react";
import { Group } from "three";
import { useFrame } from "@react-three/fiber";
import type { RapierRigidBody } from "@react-three/rapier";

export default function Bike({ body }: { body: React.RefObject<RapierRigidBody | null> }) {
  const visual = useRef<Group>(null);
  const frontWheel = useRef<Group>(null);
  const rearWheel = useRef<Group>(null);

  useFrame((_, delta) => {
    const rb = body.current;
    if (!rb || !visual.current) return;
    const velocity = rb.linvel();
    const pos = rb.translation();
    visual.current.position.set(pos.x, pos.y - 0.28, pos.z);
    visual.current.rotation.z = Math.max(-0.22, Math.min(0.22, -velocity.x * 0.035));
    const spin = -velocity.z * delta * 2.6;
    if (frontWheel.current) frontWheel.current.rotation.x += spin;
    if (rearWheel.current) rearWheel.current.rotation.x += spin;
  });

  return (
    <group ref={visual}>
      {/* Minimal procedural BMX placeholder; replace with licensed GLB model + rider rig. */}
      <mesh position={[0, 0.48, 0]} castShadow>
        <boxGeometry args={[0.16, 0.12, 0.82]} />
        <meshStandardMaterial color="#b8ec63" metalness={0.45} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.9, 0.05]} castShadow>
        <capsuleGeometry args={[0.17, 0.38, 4, 8]} />
        <meshStandardMaterial color="#25352a" roughness={0.75} />
      </mesh>
      {[0.43, -0.43].map((z) => (
        <group key={z} position={[0, 0.3, z]} rotation={[Math.PI / 2, 0, 0]} ref={z > 0 ? frontWheel : rearWheel}>
          <mesh>
            <torusGeometry args={[0.29, 0.045, 8, 24]} />
            <meshStandardMaterial color="#172019" roughness={0.8} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.035, 0.035, 0.1, 12]} />
            <meshStandardMaterial color="#a8b2a3" metalness={0.6} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.66, -0.08]} rotation={[0.2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.09, 0.32, 4, 8]} />
        <meshStandardMaterial color="#d6e2cb" />
      </mesh>
      <mesh position={[0, 0.96, -0.08]} castShadow>
        <sphereGeometry args={[0.13, 16, 16]} />
        <meshStandardMaterial color="#e5b58b" />
      </mesh>
      <mesh position={[0, 1.08, -0.08]} castShadow>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial color="#27352b" />
      </mesh>
    </group>
  );
}
