"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Sky } from "@react-three/drei";
import { Physics, RigidBody, CuboidCollider, type RapierRigidBody } from "@react-three/rapier";
import { Group, Vector3 } from "three";
import Bike from "./Bike";
import TrackEnvironment from "./TrackEnvironment";
import { GAME_CONFIG } from "@/lib/game-config";
import type { GameInput, GameSnapshot } from "@/types/game";

const GEAR_POSITIONS: [number, number, number][] = [
  [0, 1.45, -6],
  [-2.7, 1.35, -19],
  [2.8, 1.35, -32],
  [-1.8, 1.5, -45],
  [0.3, 1.5, -54]
];

function Gear({ position, collected }: { position: [number, number, number]; collected: boolean }) {
  const ref = useRef<Group>(null);
  useFrame((state, delta) => {
    if (!ref.current || collected) return;
    ref.current.rotation.y += delta * 1.8;
    ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2.5 + position[2]) * 0.12;
  });
  if (collected) return null;
  return (
    <group ref={ref} position={position}>
      <mesh castShadow>
        <torusGeometry args={[0.28, 0.09, 10, 20]} />
        <meshStandardMaterial color="#d8ef79" metalness={0.35} roughness={0.28} emissive="#6c8f24" emissiveIntensity={0.35} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.12, 12]} />
        <meshStandardMaterial color="#f4f6d8" metalness={0.5} />
      </mesh>
      <pointLight color="#c5f36b" intensity={0.8} distance={2.2} />
      {[0, 1, 2, 3].map((index) => (
        <mesh key={index} position={[Math.cos(index * Math.PI / 2) * 0.48, Math.sin(index * Math.PI / 2) * 0.48, 0]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshBasicMaterial color="#f0ffc8" />
        </mesh>
      ))}
    </group>
  );
}

function RiderController({
  input,
  onSnapshot,
  onResetReady,
  started,
  paused,
  onCollect,
  onClearCollectibles
}: {
  input: React.RefObject<GameInput>;
  onSnapshot: (snapshot: GameSnapshot) => void;
  onResetReady: (reset: () => void) => void;
  started: boolean;
  paused: boolean;
  onCollect: (index: number) => void;
  onClearCollectibles: () => void;
}) {
  const body = useRef<RapierRigidBody>(null);
  const cameraTarget = useRef(new Vector3(0, 4, 9));
  const previousJump = useRef(false);
  const jumpCooldown = useRef(0);
  const status = useRef<GameSnapshot["status"]>("ready");
  const startZ = useRef(1);
  const snapshotTimer = useRef(0);
  const airtime = useRef(0);
  const previousGrounded = useRef(true);
  const landingBonus = useRef(0);
  const collected = useRef(new Set<number>());
  const { camera } = useThree();

  const reset = useCallback(() => {
    if (!body.current) return;
    body.current.setTranslation({ x: 0, y: GAME_CONFIG.groundY, z: 1 }, true);
    body.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
    body.current.setAngvel({ x: 0, y: 0, z: 0 }, true);
    status.current = "ready";
    startZ.current = 1;
    previousJump.current = false;
    jumpCooldown.current = 0;
    airtime.current = 0;
    previousGrounded.current = true;
    landingBonus.current = 0;
    collected.current.clear();
    onClearCollectibles();
    onSnapshot({ distance: 0, speed: 0, score: 0, collectibles: 0, status: "ready", airtime: 0 });
  }, [onSnapshot, onClearCollectibles]);

  useEffect(() => {
    onResetReady(reset);
  }, [onResetReady, reset]);

  useEffect(() => {
    if (started && status.current === "ready") status.current = "riding";
    if (!started && status.current !== "crashed" && status.current !== "finished") status.current = "ready";
  }, [started]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "r") reset();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [reset]);

  useFrame((state, delta) => {
    const rb = body.current;
    if (!rb) return;
    const dt = Math.min(delta, 0.035);
    const controls = input.current;
    const velocity = rb.linvel();
    const position = rb.translation();
    const grounded = position.y <= GAME_CONFIG.groundY + 0.16;

    if (paused) {
      rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      rb.setGravityScale(0, true);
      snapshotTimer.current += dt;
      if (snapshotTimer.current > 0.07) {
        snapshotTimer.current = 0;
        const distance = Math.max(0, Math.min(60, Math.abs(position.z - startZ.current) * 0.8));
        onSnapshot({
          distance,
          speed: 0,
          score: Math.floor(distance * 2 + collected.current.size * 100 + landingBonus.current),
          collectibles: collected.current.size,
          status: "paused",
          airtime: 0
        });
      }
      return;
    }

    rb.setGravityScale(1, true);
    if (status.current === "ready" && started) status.current = "riding";

    if (status.current === "riding") {
      if (controls.accelerate) {
        velocity.z = Math.max(-GAME_CONFIG.maxSpeed, velocity.z - GAME_CONFIG.acceleration * dt);
      } else if (controls.brake) {
        velocity.z = Math.min(0, velocity.z + GAME_CONFIG.braking * dt);
      } else {
        velocity.z *= Math.pow(0.987, dt * 60);
      }

      const steer = Number(controls.right) - Number(controls.left);
      const speed = Math.abs(velocity.z);
      const steerAuthority = grounded ? 1 : 0.42;
      const lateralTarget = steer * Math.min(5.1, 2.2 + speed * 0.17) * steerAuthority;
      velocity.x += (lateralTarget - velocity.x) * Math.min(1, dt * (grounded ? 5.8 : 1.7));
      velocity.x = Math.max(-5.4, Math.min(5.4, velocity.x));

      if (controls.jump && !previousJump.current && grounded && jumpCooldown.current <= 0) {
        // A speed-weighted bunny hop: easy to trigger, with a little more lift when moving.
        velocity.y = GAME_CONFIG.jumpImpulse * (0.82 + Math.min(speed / GAME_CONFIG.maxSpeed, 1) * 0.22);
        jumpCooldown.current = 0.42;
      }
      previousJump.current = controls.jump;
      jumpCooldown.current = Math.max(0, jumpCooldown.current - dt);
      rb.setLinvel(velocity, true);

      if (position.x < -8.5 || position.x > 8.5 || position.y < -1.5) {
        status.current = "crashed";
        rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      }

      if (Math.abs(position.z) >= 59) {
        status.current = "finished";
        rb.setLinvel({ x: 0, y: 0, z: 0 }, true);
      }
    } else {
      previousJump.current = controls.jump;
      rb.setLinvel({ x: 0, y: velocity.y, z: 0 }, true);
    }

    if (!grounded) airtime.current += dt;
    if (grounded && !previousGrounded.current && airtime.current >= 0.25) {
      // Reward controlled airtime without making tricks or extra buttons mandatory.
      landingBonus.current += Math.min(100, Math.floor(airtime.current * 45));
    }
    if (grounded) airtime.current = 0;
    previousGrounded.current = grounded;

    const distance = Math.max(0, Math.min(60, Math.abs(position.z - startZ.current) * 0.8));
    GEAR_POSITIONS.forEach((gear, index) => {
      if (collected.current.has(index)) return;
      const dx = position.x - gear[0];
      const dy = position.y + 0.25 - gear[1];
      const dz = position.z - gear[2];
      if (Math.sqrt(dx * dx + dy * dy + dz * dz) < 1.15) {
        collected.current.add(index);
        onCollect(index);
      }
    });

    snapshotTimer.current += dt;
    if (snapshotTimer.current > 0.07) {
      snapshotTimer.current = 0;
      const count = collected.current.size;
      onSnapshot({
        distance,
        speed: Math.abs(velocity.z),
        score: Math.floor(distance * 2 + count * 100 + landingBonus.current),
        collectibles: count,
        status: status.current,
        airtime: airtime.current
      });
    }

    const speedFactor = Math.min(1, Math.abs(velocity.z) / GAME_CONFIG.maxSpeed);
    const desired = new Vector3(position.x * 0.28, position.y + 3.15 + speedFactor * 0.45, position.z + 8.1 + speedFactor * 1.1);
    cameraTarget.current.lerp(desired, 1 - Math.exp(-3.4 * dt));
    camera.position.copy(cameraTarget.current);
    camera.lookAt(position.x * 0.22, position.y + 0.38, position.z - 4.6);
  });

  return (
    <RigidBody
      ref={body}
      colliders={false}
      position={[0, GAME_CONFIG.groundY, 1]}
      mass={1}
      linearDamping={0.2}
      angularDamping={3}
      enabledRotations={[false, false, false]}
      ccd
    >
      <CuboidCollider args={[0.34, 0.55, 0.62]} />
      <Bike body={body} />
    </RigidBody>
  );
}

export default function GameScene({
  input,
  onSnapshot,
  onResetReady,
  started,
  paused,
  quality,
  onPickupSound
}: {
  input: React.RefObject<GameInput>;
  onSnapshot: (snapshot: GameSnapshot) => void;
  onResetReady: (reset: () => void) => void;
  started: boolean;
  paused: boolean;
  quality: "balanced" | "high";
  onPickupSound: () => void;
}) {
  const [collected, setCollected] = useState<number[]>([]);
  const handleCollect = useCallback((index: number) => {
    setCollected((current) => current.includes(index) ? current : [...current, index]);
    onPickupSound();
  }, [onPickupSound]);
  const clearCollectibles = useCallback(() => setCollected([]), []);

  return (
    <>
      <color attach="background" args={["#c7d4b5"]} />
      <Sky sunPosition={[4, 8, -10]} turbidity={7} rayleigh={2} />
      <ambientLight intensity={1.25} />
      <directionalLight position={[5, 12, 6]} intensity={2.0} castShadow={quality === "high"} shadow-mapSize={quality === "high" ? [1536, 1536] : [512, 512]} />
      <Environment preset="apartment" />
      <Physics gravity={[0, GAME_CONFIG.gravity, 0]}>
        <TrackEnvironment />
        <RigidBody type="fixed" colliders={false} position={[0, -0.15, 0]}>
          <CuboidCollider args={[12, 0.2, 65]} />
        </RigidBody>
        {GEAR_POSITIONS.map((position, index) => (
          <Gear key={index} position={position} collected={collected.includes(index)} />
        ))}
        <RiderController
          input={input}
          onSnapshot={onSnapshot}
          onResetReady={onResetReady}
          started={started}
          paused={paused}
          onCollect={handleCollect}
          onClearCollectibles={clearCollectibles}
        />
      </Physics>
    </>
  );
}
