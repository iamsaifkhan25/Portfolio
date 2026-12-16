"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, MeshTransmissionMaterial, RoundedBox } from "@react-three/drei";
import { AdditiveBlending, Color, NormalBlending, type Group, type Mesh } from "three";
import { glowTexture } from "@/components/three/glowTexture";
import type { Theme } from "@/lib/theme";

export type CoverVariant = "orbit" | "documents" | "blocks";

const tones: Record<Theme, {
  canvas: string;
  accent: string;
  indigo: string;
  violet: string;
  glass: string;
  blending: typeof AdditiveBlending | typeof NormalBlending;
  field: number;
  core: number;
  light: number;
}> = {
  dark: { canvas: "#0D1222", accent: "#FBBF24", indigo: "#6366F1", violet: "#8B5CF6", glass: "#E0E7FF", blending: AdditiveBlending, field: 0.8, core: 0.16, light: 5 },
  // On a pale canvas, tint the glass so it reads as glass rather than frosted white.
  light: { canvas: "#F8F9FD", accent: "#F59E0B", indigo: "#818CF8", violet: "#C4B5FD", glass: "#D7DCFB", blending: NormalBlending, field: 0.55, core: 0.11, light: 1.2 },
};

function Fields({ theme }: { theme: Theme }) {
  const tone = tones[theme];
  const map = useMemo(() => glowTexture(), []);
  return (
    <>
      {[
        { color: tone.indigo, position: [-1.6, 0.8, -2.5] as const, size: 5 },
        { color: tone.violet, position: [1.8, -0.6, -2.6] as const, size: 4.6 },
        { color: tone.accent, position: [0.2, -1.2, -2.2] as const, size: 2.6 },
      ].map((field) => (
        <mesh key={field.color} position={[...field.position]}>
          <planeGeometry args={[field.size, field.size]} />
          <meshBasicMaterial map={map} color={field.color} transparent opacity={tone.field} blending={tone.blending} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

function Glass({ theme, thickness = 0.6 }: { theme: Theme; thickness?: number }) {
  const tone = tones[theme];
  const background = useMemo(() => new Color(tone.canvas), [tone.canvas]);
  return (
    <MeshTransmissionMaterial
      background={background}
      samples={4}
      resolution={256}
      transmission={1}
      roughness={0.05}
      thickness={thickness}
      ior={1.45}
      chromaticAberration={0.12}
      distortion={0.25}
      distortionScale={0.4}
      temporalDistortion={0}
      clearcoat={1}
      iridescence={0.5}
      color={tone.glass}
      envMapIntensity={1.3}
    />
  );
}

// JARVIS: a glass mind with an amber core and memory nodes on two orbits.
function Orbit({ theme }: { theme: Theme }) {
  const tone = tones[theme];
  const rings = useRef<Group>(null);
  useFrame((_, delta) => {
    if (rings.current) rings.current.rotation.z += delta * 0.25;
  });
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.85, 64, 64]} />
        <Glass theme={theme} thickness={1} />
      </mesh>
      <mesh>
        <sphereGeometry args={[tone.core, 32, 32]} />
        <meshBasicMaterial color={tone.accent} toneMapped={false} />
      </mesh>
      <pointLight color={tone.accent} intensity={tone.light} distance={4} />
      <group ref={rings} rotation={[1.15, 0.2, 0]}>
        {[1.35, 1.7].map((radius, ring) => (
          <group key={radius} rotation={[0, ring * 0.5, 0]}>
            <mesh>
              <torusGeometry args={[radius, 0.012, 12, 160]} />
              <meshBasicMaterial color={ring ? tone.violet : tone.indigo} toneMapped={false} />
            </mesh>
            {[0, 1, 2].map((node) => {
              const angle = (node / 3) * Math.PI * 2 + ring;
              return (
                <mesh key={node} position={[Math.cos(angle) * radius, Math.sin(angle) * radius, 0]}>
                  <sphereGeometry args={[0.07, 20, 20]} />
                  <meshBasicMaterial color={node === 0 && ring === 0 ? tone.accent : "#E0E7FF"} toneMapped={false} />
                </mesh>
              );
            })}
          </group>
        ))}
      </group>
    </group>
  );
}

// Support Reply Checker: saved replies stacked as glass sheets, one verified.
function Documents({ theme }: { theme: Theme }) {
  const tone = tones[theme];
  return (
    <group rotation={[0.18, -0.5, 0.05]}>
      {[-0.55, 0, 0.55].map((z, i) => (
        <group key={z} position={[-0.35 + i * 0.3, 0.25 - i * 0.18, z]}>
          <RoundedBox args={[1.9, 1.3, 0.07]} radius={0.06} smoothness={4}>
            {/* Thin sheets: physical transmission avoids edge streaks from the refraction buffer. */}
            <meshPhysicalMaterial color={tone.glass} transmission={1} thickness={0.15} roughness={0.12} ior={1.4} clearcoat={1} iridescence={0.35} envMapIntensity={theme === "light" ? 1 : 1.4} />
          </RoundedBox>
          {i === 2
            ? [0.32, 0.1, -0.12].map((y, line) => (
                <mesh key={y} position={[-0.25 + (line === 2 ? -0.1 : 0), y, 0.05]}>
                  <boxGeometry args={[line === 2 ? 0.9 : 1.1, 0.07, 0.02]} />
                  <meshBasicMaterial color={line === 2 ? tone.accent : theme === "light" ? "#A5B4FC" : "#E0E7FF"} toneMapped={false} />
                </mesh>
              ))
            : null}
        </group>
      ))}
      <group position={[0.95, -0.55, 0.75]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 0.08, 48]} />
          <meshStandardMaterial color={tone.accent} emissive={tone.accent} emissiveIntensity={0.9} metalness={0.2} roughness={0.25} />
        </mesh>
        <mesh position={[-0.06, -0.02, 0.05]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.13, 0.04, 0.02]} />
          <meshBasicMaterial color="#1B1204" />
        </mesh>
        <mesh position={[0.05, 0.03, 0.05]} rotation={[0, 0, -Math.PI / 3.2]}>
          <boxGeometry args={[0.24, 0.04, 0.02]} />
          <meshBasicMaterial color="#1B1204" />
        </mesh>
      </group>
    </group>
  );
}

// October audit: records as glass blocks; deleted ones fade, one is flagged.
function Blocks({ theme }: { theme: Theme }) {
  const tone = tones[theme];
  const blocks = useRef<(Mesh | null)[]>([]);
  const faded = useMemo(() => new Set([2, 5, 9, 11]), []);
  useFrame(({ clock }) => {
    blocks.current.forEach((mesh, i) => {
      if (mesh) mesh.position.y = Math.sin(clock.elapsedTime * 1.2 + i * 0.6) * 0.06;
    });
  });
  return (
    <group rotation={[0.85, 0, -0.55]} position={[0, 0.1, 0]}>
      {Array.from({ length: 12 }, (_, i) => {
        const x = (i % 4) - 1.5;
        const z = Math.floor(i / 4) - 1;
        const flagged = i === 6;
        return (
          <group key={i} position={[x * 0.62, 0, z * 0.62]}>
            <RoundedBox ref={(mesh) => { blocks.current[i] = mesh; }} args={[0.46, 0.46, 0.46]} radius={0.07} smoothness={4}>
              {flagged ? (
                <meshStandardMaterial color={tone.accent} emissive={tone.accent} emissiveIntensity={1.1} roughness={0.2} />
              ) : faded.has(i) ? (
                <meshBasicMaterial color={tone.indigo} wireframe transparent opacity={0.35} />
              ) : (
                <meshPhysicalMaterial color={tone.glass} transmission={1} thickness={0.4} roughness={0.08} ior={1.45} clearcoat={1} iridescence={0.4} attenuationColor={tone.indigo} attenuationDistance={1.4} envMapIntensity={theme === "light" ? 1 : 1.5} />
              )}
            </RoundedBox>
          </group>
        );
      })}
    </group>
  );
}

function FirstFrame({ onReady, still }: { onReady: () => void; still: boolean }) {
  const invalidate = useThree((state) => state.invalidate);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    onReady();
  });
  useEffect(() => {
    if (!still) return;
    let frames = 0;
    let id = 0;
    const tick = () => {
      invalidate();
      if (++frames < 4) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [still, invalidate]);
  return null;
}

export default function CoverScene({ variant, theme, active, still, onReady }: {
  variant: CoverVariant;
  theme: Theme;
  active: boolean;
  still: boolean;
  onReady: () => void;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={!active ? "never" : still ? "demand" : "always"}
      camera={{ position: [0, 0, 5], fov: 35 }}
      gl={{ antialias: true, alpha: true }}
    >
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={4} position={[0, 4, 1]} rotation-x={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={2} position={[-4, 0, 2]} rotation-y={Math.PI / 2} scale={[2, 6, 1]} />
        <Lightformer form="ring" color={tones[theme].accent} intensity={2.5} position={[3, -2, 3]} scale={1.6} />
      </Environment>
      <Fields theme={theme} />
      <Float speed={still ? 0 : 1.2} rotationIntensity={0.25} floatIntensity={0.35}>
        {variant === "orbit" ? <Orbit theme={theme} /> : variant === "documents" ? <Documents theme={theme} /> : <Blocks theme={theme} />}
      </Float>
      <FirstFrame onReady={onReady} still={still} />
    </Canvas>
  );
}
