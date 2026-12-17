"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, MeshTransmissionMaterial, RoundedBox } from "@react-three/drei";
import { AdditiveBlending, Color, NormalBlending, type Group, type Mesh } from "three";
import { glowTexture } from "@/components/three/glowTexture";
import { needsAntialias } from "@/components/three/stage";
import type { Theme } from "@/lib/theme";

export type CoverVariant = "orbit" | "documents" | "blocks" | "cards" | "frost" | "budget" | "rings";

const tones: Record<Theme, {
  canvas: string;
  accent: string;
  indigo: string;
  violet: string;
  glass: string;
  line: string;
  blending: typeof AdditiveBlending | typeof NormalBlending;
  field: number;
  core: number;
  light: number;
}> = {
  // Ink & Paper: vermilion accent, murasaki and kin-gold details, warm clear glass.
  dark: { canvas: "#13110F", accent: "#E0573A", indigo: "#A884C0", violet: "#C9A24A", glass: "#F1E6D6", line: "#EADFCF", blending: AdditiveBlending, field: 0.3, core: 0.16, light: 4 },
  // On paper, a faint warm tint keeps the glass reading as glass rather than frosted white.
  light: { canvas: "#F2ECE1", accent: "#C83C24", indigo: "#8E62A6", violet: "#C99A3A", glass: "#EFE4D4", line: "#B9A58E", blending: NormalBlending, field: 0.16, core: 0.11, light: 1.2 },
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
      chromaticAberration={0.06}
      distortion={0.25}
      distortionScale={0.4}
      temporalDistortion={0}
      clearcoat={1}
      iridescence={0.2}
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
                  <meshBasicMaterial color={node === 0 && ring === 0 ? tone.accent : tone.line} toneMapped={false} />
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
            <meshPhysicalMaterial color={tone.glass} transmission={1} thickness={0.15} roughness={0.12} ior={1.4} clearcoat={1} iridescence={0.2} envMapIntensity={theme === "light" ? 1 : 1.4} />
          </RoundedBox>
          {i === 2
            ? [0.32, 0.1, -0.12].map((y, line) => (
                <mesh key={y} position={[-0.25 + (line === 2 ? -0.1 : 0), y, 0.05]}>
                  <boxGeometry args={[line === 2 ? 0.9 : 1.1, 0.07, 0.02]} />
                  <meshBasicMaterial color={line === 2 ? tone.accent : tone.line} toneMapped={false} />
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
          <meshBasicMaterial color="#2A0F08" />
        </mesh>
        <mesh position={[0.05, 0.03, 0.05]} rotation={[0, 0, -Math.PI / 3.2]}>
          <boxGeometry args={[0.24, 0.04, 0.02]} />
          <meshBasicMaterial color="#2A0F08" />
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
                <meshPhysicalMaterial color={tone.glass} transmission={1} thickness={0.4} roughness={0.08} ior={1.45} clearcoat={1} iridescence={0.2} attenuationColor={tone.indigo} attenuationDistance={1.4} envMapIntensity={theme === "light" ? 1 : 1.5} />
              )}
            </RoundedBox>
          </group>
        );
      })}
    </group>
  );
}

// Open Study Deck: a fan of glass study cards; the top card keeps flipping.
function Cards({ theme }: { theme: Theme }) {
  const tone = tones[theme];
  const top = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (top.current) top.current.rotation.y = Math.sin(clock.elapsedTime * 0.7) * 0.9;
  });
  const glass = (
    <meshPhysicalMaterial color={tone.glass} transmission={1} thickness={0.2} roughness={0.1} ior={1.4} clearcoat={1} iridescence={0.2} envMapIntensity={theme === "light" ? 1 : 1.4} />
  );
  const line = tone.line;
  return (
    <group rotation={[0.2, -0.25, 0]} position={[0, -0.1, 0]}>
      {[-0.42, -0.14].map((angle, i) => (
        <group key={angle} rotation={[0, 0, angle]} position={[-0.25 + i * 0.12, -0.05, -0.3 + i * 0.15]}>
          <RoundedBox args={[1.5, 1, 0.04]} radius={0.06} smoothness={4} position={[0, 0.5, 0]}>
            {glass}
          </RoundedBox>
        </group>
      ))}
      <group ref={top} position={[0.15, 0.45, 0.15]} rotation={[0, 0, 0.12]}>
        <RoundedBox args={[1.5, 1, 0.04]} radius={0.06} smoothness={4}>
          {glass}
        </RoundedBox>
        {[0.22, 0.02, -0.18].map((y, row) => (
          <mesh key={y} position={[-0.12 + (row === 0 ? 0.1 : 0), y, 0.03]}>
            <boxGeometry args={[row === 0 ? 0.6 : 0.95, row === 0 ? 0.09 : 0.06, 0.01]} />
            <meshBasicMaterial color={row === 0 ? tone.accent : line} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <mesh position={[0.95, 1.05, 0.4]}>
        <octahedronGeometry args={[0.12, 0]} />
        <meshStandardMaterial color={tone.accent} emissive={tone.accent} emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

// CSS Frosting: frosted glass panes over drifting colour, the effect itself.
function Frost({ theme }: { theme: Theme }) {
  const tone = tones[theme];
  const blobs = useRef<(Mesh | null)[]>([]);
  const background = useMemo(() => new Color(tone.canvas), [tone.canvas]);
  const colours = ["#E59A92", tone.indigo, "#7FA36A", tone.accent];
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    blobs.current.forEach((blob, i) => {
      if (!blob) return;
      blob.position.x = Math.sin(t * 0.5 + i * 1.7) * 0.9;
      blob.position.y = Math.cos(t * 0.4 + i * 2.1) * 0.5;
    });
  });
  return (
    <group>
      {colours.map((colour, i) => (
        <mesh key={colour} ref={(mesh) => { blobs.current[i] = mesh; }} position={[0, 0, -0.9]}>
          <sphereGeometry args={[0.38 - i * 0.04, 32, 32]} />
          <meshBasicMaterial color={colour} toneMapped={false} />
        </mesh>
      ))}
      <RoundedBox args={[2.1, 1.3, 0.12]} radius={0.12} smoothness={4} rotation={[0.08, -0.22, 0]}>
        <MeshTransmissionMaterial
          background={background}
          samples={4}
          resolution={256}
          transmission={1}
          roughness={0.45}
          thickness={0.35}
          ior={1.3}
          chromaticAberration={0.06}
          anisotropicBlur={0.4}
          clearcoat={1}
          color={theme === "light" ? "#FFFFFF" : "#F1E6D6"}
          envMapIntensity={1.2}
        />
      </RoundedBox>
      <RoundedBox args={[0.8, 0.5, 0.08]} radius={0.08} smoothness={4} position={[0.85, -0.55, 0.45]} rotation={[0.1, -0.35, 0.05]}>
        <meshPhysicalMaterial color={tone.glass} transmission={1} thickness={0.2} roughness={0.3} clearcoat={1} envMapIntensity={1.2} />
      </RoundedBox>
    </group>
  );
}

// December's budget agent: glass bars share a fixed budget that keeps moving
// between them; the funded placement glows amber.
function Budget({ theme }: { theme: Theme }) {
  const tone = tones[theme];
  const bars = useRef<(Mesh | null)[]>([]);
  const count = 5;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.6;
    const weights = Array.from({ length: count }, (_, i) => 1.2 + Math.sin(t + i * 1.3) * 0.7 + (i === 2 ? 0.9 : 0));
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    bars.current.forEach((bar, i) => {
      if (!bar) return;
      const height = (weights[i] / total) * 4.2;
      bar.scale.y = height;
      bar.position.y = height / 2 - 0.75;
    });
  });
  return (
    <group rotation={[0.3, -0.55, 0]} position={[0, -0.05, 0]}>
      <RoundedBox args={[2.6, 0.06, 0.9]} radius={0.03} smoothness={3} position={[0, -0.8, 0]}>
        <meshPhysicalMaterial color={tone.glass} transmission={1} thickness={0.2} roughness={0.2} clearcoat={1} envMapIntensity={1.1} />
      </RoundedBox>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i} ref={(mesh) => { bars.current[i] = mesh; }} position={[(i - 2) * 0.48, 0, 0]}>
          <boxGeometry args={[0.32, 1, 0.32]} />
          {i === 2 ? (
            <meshStandardMaterial color={tone.accent} emissive={tone.accent} emissiveIntensity={0.9} roughness={0.25} />
          ) : (
            <meshPhysicalMaterial color={i % 2 ? tone.violet : tone.indigo} transmission={0.9} thickness={0.4} roughness={0.1} clearcoat={1} iridescence={0.2} envMapIntensity={1.3} />
          )}
        </mesh>
      ))}
    </group>
  );
}

// EchoScape: a luminous glass ring inside a circular equaliser that pulses
// like music. Drawn on the world card's dark glass in both themes.
function Rings() {
  const ring = useRef<Mesh>(null);
  const bars = useRef<(Mesh | null)[]>([]);
  const background = useMemo(() => new Color("#120E12"), []);
  const count = 36;
  const colours = useMemo(() => Array.from({ length: count }, (_, i) => {
    const colour = new Color("#8E6AAE").lerp(new Color(i % 3 === 0 ? "#D9B45A" : "#E0573A"), (Math.sin((i / count) * Math.PI * 2) + 1) / 2);
    return `#${colour.getHexString()}`;
  }), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ring.current) {
      ring.current.rotation.x = 0.5 + Math.sin(t * 0.4) * 0.25;
      ring.current.rotation.y = t * 0.35;
    }
    bars.current.forEach((bar, i) => {
      if (!bar) return;
      const level = 0.25 + Math.abs(Math.sin(t * 2.2 + i * 0.55) * Math.cos(t * 0.9 + i * 0.21)) * 0.85;
      bar.scale.y = level;
    });
  });
  return (
    <group>
      <mesh ref={ring}>
        <torusGeometry args={[0.62, 0.2, 48, 128]} />
        <MeshTransmissionMaterial
          background={background}
          samples={4}
          resolution={256}
          transmission={1}
          roughness={0.05}
          thickness={0.8}
          ior={1.5}
          chromaticAberration={0.16}
          distortion={0.3}
          distortionScale={0.4}
          temporalDistortion={0}
          iridescence={0.45}
          iridescenceIOR={1.3}
          clearcoat={1}
          color="#E6D6EE"
          envMapIntensity={1.6}
        />
      </mesh>
      <pointLight color="#A884C0" intensity={4} distance={4} />
      {colours.map((colour, i) => {
        const angle = (i / count) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(angle) * 1.25, Math.sin(angle) * 1.25, -0.2]} rotation={[0, 0, angle - Math.PI / 2]}>
            <mesh ref={(mesh) => { bars.current[i] = mesh; }}>
              <boxGeometry args={[0.06, 0.5, 0.06]} />
              <meshBasicMaterial color={colour} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Scene({ variant, theme }: { variant: CoverVariant; theme: Theme }) {
  switch (variant) {
    case "orbit": return <Orbit theme={theme} />;
    case "documents": return <Documents theme={theme} />;
    case "blocks": return <Blocks theme={theme} />;
    case "cards": return <Cards theme={theme} />;
    case "frost": return <Frost theme={theme} />;
    case "budget": return <Budget theme={theme} />;
    case "rings": return <Rings />;
  }
}

// Signals the first drawn frame so the skeleton can fade out. Outside the
// render loop (paused or reduced motion) it draws a few frames so the
// environment and glass buffers settle into a finished still.
function FirstFrame({ onReady, still }: { onReady: () => void; still: boolean }) {
  const invalidate = useThree((state) => state.invalidate);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    onReady();
  });
  useEffect(() => {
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

// A paused cover freezes on its current frame. On resume the clock skips the
// paused time, so the scene carries on from that frame instead of jumping.
function Resume({ paused }: { paused: boolean }) {
  const get = useThree((state) => state.get);
  useEffect(() => {
    if (!paused) get().clock.oldTime = performance.now();
  }, [paused, get]);
  return null;
}

export default function CoverScene({ variant, theme, active, still, paused, onReady }: {
  variant: CoverVariant;
  theme: Theme;
  active: boolean;
  still: boolean;
  paused: boolean;
  onReady: () => void;
}) {
  // EchoScape's card is dark glass in both themes, so its scene is too.
  const tone = variant === "rings" ? "dark" : theme;
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={!active ? "never" : still || paused ? "demand" : "always"}
      camera={{ position: [0, 0, 5], fov: 35 }}
      gl={{ antialias: needsAntialias(), alpha: true, preserveDrawingBuffer: true }}
    >
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={4} position={[0, 4, 1]} rotation-x={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={2} position={[-4, 0, 2]} rotation-y={Math.PI / 2} scale={[2, 6, 1]} />
        <Lightformer form="ring" color={tones[tone].accent} intensity={2.5} position={[3, -2, 3]} scale={1.6} />
      </Environment>
      <Fields theme={tone} />
      <Float speed={still ? 0 : 1.2} rotationIntensity={0.25} floatIntensity={0.35}>
        <Scene variant={variant} theme={theme} />
      </Float>
      <FirstFrame onReady={onReady} still={still} />
      <Resume paused={paused} />
    </Canvas>
  );
}
