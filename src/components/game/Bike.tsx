"use client";

import { useMemo, useRef } from "react";
import { Group, Quaternion, Vector3 } from "three";
import { useFrame } from "@react-three/fiber";
import type { RapierRigidBody } from "@react-three/rapier";

const FRAME = "#c5f36b";
const DARK = "#18221b";
const METAL = "#aeb9aa";
const RUBBER = "#151a17";

function Tube({
  from,
  to,
  radius = 0.035,
  color = FRAME
}: {
  from: [number, number, number];
  to: [number, number, number];
  radius?: number;
  color?: string;
}) {
  const start = useMemo(() => new Vector3(...from), [from]);
  const end = useMemo(() => new Vector3(...to), [to]);
  const direction = useMemo(() => end.clone().sub(start), [end, start]);
  const midpoint = useMemo(() => start.clone().add(end).multiplyScalar(0.5), [start, end]);
  const quaternion = useMemo(() => new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.clone().normalize()), [direction]);
  return (
    <mesh position={midpoint} quaternion={quaternion} castShadow>
      <cylinderGeometry args={[radius, radius, direction.length(), 10]} />
      <meshStandardMaterial color={color} metalness={0.58} roughness={0.32} />
    </mesh>
  );
}


function Wheel({
  wheelRef,
  rear = false
}: {
  wheelRef: React.RefObject<Group | null>;
  rear?: boolean;
}) {
  const radius = 0.36;
  const rimRadius = 0.285;
  const spokeLines = Array.from({ length: 12 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 12;
    const y = Math.sin(angle);
    const z = Math.cos(angle);
    return { index, y, z };
  });

  return (
    // The wheel lies in the Y/Z plane and spins around its X axle.
    <group ref={wheelRef}>
      {/* Wide rounded BMX tyre: the torus is rotated so its plane matches the wheel. */}
      <mesh rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
        <torusGeometry args={[radius, 0.085, 14, 48]} />
        <meshStandardMaterial color={RUBBER} roughness={0.96} metalness={0.02} />
      </mesh>

      {/* Subtle raised sidewall bead on both sides makes the tyre read as real rubber. */}
      {[-0.073, 0.073].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.315, 0.009, 6, 40]} />
          <meshStandardMaterial color="#303833" roughness={0.9} />
        </mesh>
      ))}

      {/* Small tread lugs around the crown; they rotate with the tyre. */}
      {Array.from({ length: 28 }, (_, index) => {
        const angle = (Math.PI * 2 * index) / 28;
        return (
          <mesh
            key={`tread-${index}`}
            position={[0, Math.sin(angle) * (radius + 0.005), Math.cos(angle) * (radius + 0.005)]}
            rotation={[Math.PI / 2 - angle, 0, 0]}
            castShadow
          >
            <boxGeometry args={[0.17, 0.048, 0.04]} />
            <meshStandardMaterial color={index % 2 === 0 ? "#202722" : "#252d28"} roughness={1} />
          </mesh>
        );
      })}

      {/* Double-wall rim, correctly aligned with the axle. */}
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[rimRadius, 0.018, 8, 40]} />
        <meshStandardMaterial color={rear ? "#89958d" : "#a7b2a9"} metalness={0.82} roughness={0.28} />
      </mesh>
      {[-0.055, 0.055].map((x) => (
        <mesh key={`rim-${x}`} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[rimRadius, 0.009, 6, 40]} />
          <meshStandardMaterial color="#66736b" metalness={0.72} roughness={0.32} />
        </mesh>
      ))}

      {/* Real wheel spokes sit in the wheel plane, on both sides of the hub. */}
      {[-0.047, 0.047].flatMap((x, side) => spokeLines.map(({ index, y, z }) => {
        const from = new Vector3(x, 0, 0);
        const to = new Vector3(x, y * (rimRadius - 0.015), z * (rimRadius - 0.015));
        const direction = to.clone().sub(from);
        const midpoint = from.clone().add(to).multiplyScalar(0.5);
        const quaternion = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.clone().normalize());
        return (
          <mesh key={`spoke-${side}-${index}`} position={midpoint} quaternion={quaternion}>
            <cylinderGeometry args={[0.0035, 0.0035, direction.length(), 5]} />
            <meshStandardMaterial color="#c0c9c1" metalness={0.8} roughness={0.3} />
          </mesh>
        );
      }))}

      {/* Axle and hub run across the bike, not along its direction of travel. */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.052, 0.052, 0.19, 16]} />
        <meshStandardMaterial color="#89968d" metalness={0.82} roughness={0.25} />
      </mesh>
      {[-0.105, 0.105].map((x) => (
        <mesh key={`cap-${x}`} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.034, 0.034, 0.018, 12]} />
          <meshStandardMaterial color={METAL} metalness={0.85} roughness={0.22} />
        </mesh>
      ))}
    </group>
  );
}

export default function Bike({ body }: { body: React.RefObject<RapierRigidBody | null> }) {
  const visual = useRef<Group>(null);
  const frontWheel = useRef<Group>(null);
  const rearWheel = useRef<Group>(null);
  const rider = useRef<Group>(null);
  const crank = useRef<Group>(null);
  const handlebar = useRef<Group>(null);

  useFrame((_, delta) => {
    const rb = body.current;
    if (!rb || !visual.current) return;
    const velocity = rb.linvel();
    const position = rb.translation();
    const dt = Math.min(delta, 0.04);
    const speed = Math.abs(velocity.z);
    const airborne = position.y > 0.94;

    // The body sits above the wheel axles; this offset keeps the tyres visually planted.
    // Bike is a child of the Rapier body, so keep this transform local to that body.
    visual.current.position.set(0, -0.75, 0);
    const targetLean = Math.max(-0.34, Math.min(0.34, -velocity.x * 0.065));
    visual.current.rotation.z += (targetLean - visual.current.rotation.z) * (1 - Math.exp(-8 * dt));
    const targetPitch = airborne ? Math.max(-0.2, Math.min(0.2, -velocity.y * 0.025)) : 0;
    visual.current.rotation.x += (targetPitch - visual.current.rotation.x) * (1 - Math.exp(-5 * dt));

    const spin = speed * dt * 3.1;
    if (frontWheel.current) frontWheel.current.rotation.x -= spin;
    if (rearWheel.current) rearWheel.current.rotation.x -= spin;
    if (crank.current && speed > 0.25 && !airborne) crank.current.rotation.z -= spin * 0.72;
    if (rider.current) {
      const bob = airborne ? 0.025 : Math.sin(position.z * 2.8) * Math.min(0.018, speed * 0.0012);
      rider.current.position.y = 0.68 + bob;
    }
    if (handlebar.current) handlebar.current.rotation.y = Math.max(-0.18, Math.min(0.18, -velocity.x * 0.025));
  });

  return (
    <group ref={visual}>
      {/* Compact BMX wheels, frame triangle, fork and cockpit. */}
      <group position={[0, 0.32, 0.48]}>
        <Wheel wheelRef={rearWheel} rear />
      </group>
      <group position={[0, 0.32, -0.48]}>
        <Wheel wheelRef={frontWheel} />
      </group>
      <Tube from={[0, 0.32, 0.48]} to={[0, 0.32, 0.08]} />
      <Tube from={[0, 0.32, 0.08]} to={[0, 0.77, 0.08]} />
      <Tube from={[0, 0.77, 0.08]} to={[0, 0.94, -0.38]} />
      <Tube from={[0, 0.94, -0.38]} to={[0, 0.32, 0.08]} />
      <Tube from={[0, 0.94, -0.38]} to={[0, 0.32, -0.48]} radius={0.025} color={METAL} />
      <mesh position={[0, 0.78, 0.1]} castShadow>
        <boxGeometry args={[0.25, 0.07, 0.17]} />
        <meshStandardMaterial color={DARK} roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.1, 12]} />
        <meshStandardMaterial color={METAL} metalness={0.75} />
      </mesh>
      <group ref={crank} position={[0, 0.32, 0.08]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.12, 12]} />
          <meshStandardMaterial color={METAL} metalness={0.8} />
        </mesh>
        <mesh position={[0.16, 0, 0]}>
          <boxGeometry args={[0.3, 0.035, 0.035]} />
          <meshStandardMaterial color={METAL} metalness={0.8} />
        </mesh>
        <mesh position={[-0.16, 0, 0]}>
          <boxGeometry args={[0.3, 0.035, 0.035]} />
          <meshStandardMaterial color={METAL} metalness={0.8} />
        </mesh>
      </group>
      <group ref={handlebar} position={[0, 0.97, -0.42]}>
        <Tube from={[-0.32, 0, 0]} to={[0.32, 0, 0]} radius={0.025} color={METAL} />
        <mesh position={[-0.31, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.14, 10]} />
          <meshStandardMaterial color={DARK} />
        </mesh>
        <mesh position={[0.31, 0, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.14, 10]} />
          <meshStandardMaterial color={DARK} />
        </mesh>
      </group>

      {/* Original low-poly rider silhouette, deliberately kept clean and readable. */}
      <group ref={rider} position={[0, 0.68, 0.02]}>
        <mesh position={[0, 0.28, 0.12]} rotation={[0.18, 0, -0.12]} castShadow>
          <capsuleGeometry args={[0.13, 0.34, 5, 10]} />
          <meshStandardMaterial color="#e8eee0" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.55, 0.08]} castShadow>
          <sphereGeometry args={[0.135, 18, 14]} />
          <meshStandardMaterial color="#c98f69" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.66, 0.08]} castShadow>
          <sphereGeometry args={[0.15, 16, 12]} />
          <meshStandardMaterial color="#26352a" roughness={0.88} />
        </mesh>
        <Tube from={[-0.1, 0.35, 0.1]} to={[-0.24, 0.08, -0.36]} radius={0.055} color="#27372b" />
        <Tube from={[0.1, 0.35, 0.1]} to={[0.24, 0.08, -0.36]} radius={0.055} color="#27372b" />
        <Tube from={[-0.1, 0.45, 0.12]} to={[-0.2, 0.17, -0.42]} radius={0.045} color="#d5dfcc" />
        <Tube from={[0.1, 0.45, 0.12]} to={[0.2, 0.17, -0.42]} radius={0.045} color="#d5dfcc" />
      </group>
    </group>
  );
}
