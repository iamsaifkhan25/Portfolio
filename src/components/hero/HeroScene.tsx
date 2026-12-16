"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, MeshTransmissionMaterial, PerformanceMonitor, RoundedBox } from "@react-three/drei";
import { AdditiveBlending, Color, IcosahedronGeometry, NormalBlending, Vector3, type Group, type Mesh } from "three";
import { glowTexture } from "@/components/three/glowTexture";
import type { Theme } from "@/lib/theme";

type Field = { color: string; opacity: number; position: [number, number, number]; size: number };

const palettes: Record<Theme, {
  canvas: string;
  attenuation: string;
  core: string;
  glow: number;
  light: number;
  fields: Field[];
  crystals: string[];
  blending: typeof AdditiveBlending | typeof NormalBlending;
}> = {
  dark: {
    canvas: "#070A14",
    attenuation: "#C7D2FE",
    core: "#FBBF24",
    glow: 0.6,
    light: 8,
    fields: [
      { color: "#4F46E5", opacity: 0.95, position: [-2.4, 1.3, -3], size: 7.5 },
      { color: "#7C3AED", opacity: 0.85, position: [2.3, -1.1, -3.2], size: 7 },
      { color: "#F59E0B", opacity: 0.5, position: [0.3, -1.9, -2.6], size: 4.6 },
      { color: "#14B8A6", opacity: 0.35, position: [2.6, 2.2, -3.4], size: 4 },
    ],
    crystals: ["#C7D2FE", "#FDE68A", "#99F6E4", "#DDD6FE", "#FBCFE8", "#BFDBFE", "#C4B5FD"],
    blending: AdditiveBlending,
  },
  light: {
    canvas: "#EEF0F8",
    attenuation: "#E0E7FF",
    core: "#F59E0B",
    glow: 0.28,
    light: 3,
    fields: [
      { color: "#818CF8", opacity: 0.55, position: [-2.4, 1.3, -3], size: 7.5 },
      { color: "#C4B5FD", opacity: 0.6, position: [2.3, -1.1, -3.2], size: 7 },
      { color: "#FCD34D", opacity: 0.55, position: [0.3, -1.9, -2.6], size: 4.6 },
      { color: "#5EEAD4", opacity: 0.35, position: [2.6, 2.2, -3.4], size: 4 },
    ],
    crystals: ["#A5B4FC", "#FCD34D", "#5EEAD4", "#C4B5FD", "#F9A8D4", "#93C5FD", "#A78BFA"],
    blending: NormalBlending,
  },
};

// A softly lumpy sphere: reads as hand-made glass rather than a perfect ball.
function pebbleGeometry() {
  const geometry = new IcosahedronGeometry(1, 48);
  const position = geometry.attributes.position;
  const v = new Vector3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i).normalize();
    const n =
      0.085 * Math.sin(2.1 * v.x + 1.3) * Math.cos(1.7 * v.y) +
      0.055 * Math.sin(3.3 * v.z + 2.0 * v.y) +
      0.035 * Math.cos(4.1 * v.x - 2.7 * v.z);
    v.multiplyScalar(1 + n);
    v.y *= 0.94;
    position.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

type Pointer = RefObject<{ x: number; y: number }>;

function ColourFields({ theme }: { theme: Theme }) {
  const palette = palettes[theme];
  const map = useMemo(() => glowTexture(), []);
  return (
    <group>
      {palette.fields.map((field) => (
        <mesh key={field.color} position={field.position}>
          <planeGeometry args={[field.size, field.size]} />
          <meshBasicMaterial
            map={map}
            color={field.color}
            transparent
            opacity={field.opacity}
            blending={palette.blending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function Orb({ theme, pointer, lowPower, still }: { theme: Theme; pointer: Pointer; lowPower: boolean; still: boolean }) {
  const palette = palettes[theme];
  const group = useRef<Group>(null);
  const glass = useRef<Mesh>(null);
  const geometry = useMemo(() => pebbleGeometry(), []);
  const glow = useMemo(() => glowTexture(), []);
  const background = useMemo(() => new Color(palette.canvas), [palette.canvas]);

  useFrame((_, delta) => {
    if (glass.current) glass.current.rotation.y += delta * 0.16;
    const g = group.current;
    if (!g || !pointer.current) return;
    g.rotation.y += (pointer.current.x * 0.45 - g.rotation.y) * 0.05;
    g.rotation.x += (pointer.current.y * 0.3 - g.rotation.x) * 0.05;
  });

  return (
    <group ref={group} scale={1.3}>
      <mesh ref={glass} geometry={geometry}>
        <MeshTransmissionMaterial
          background={background}
          backside={!lowPower}
          backsideThickness={0.35}
          samples={lowPower ? 4 : 10}
          resolution={lowPower ? 256 : 768}
          transmission={1}
          roughness={0.04}
          thickness={1.15}
          ior={1.45}
          chromaticAberration={0.16}
          anisotropicBlur={0.12}
          distortion={0.5}
          distortionScale={0.45}
          temporalDistortion={still ? 0 : 0.14}
          clearcoat={1}
          clearcoatRoughness={0.06}
          iridescence={0.65}
          iridescenceIOR={1.3}
          iridescenceThicknessRange={[100, 600]}
          attenuationColor={palette.attenuation}
          attenuationDistance={2.6}
          envMapIntensity={1.3}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[theme === "light" ? 0.13 : 0.17, 48, 48]} />
        <meshBasicMaterial color={palette.core} toneMapped={false} />
      </mesh>
      <sprite scale={1.5}>
        <spriteMaterial map={glow} color={palette.core} blending={AdditiveBlending} depthTest={false} transparent opacity={palette.glow} />
      </sprite>
      <pointLight color={palette.core} intensity={palette.light} distance={5} decay={1.6} />
    </group>
  );
}

// Seven crystals, one per project, on a tilted orbit around the orb.
function Crystals({ theme }: { theme: Theme }) {
  const palette = palettes[theme];
  const ring = useRef<Group>(null);
  const items = useRef<(Mesh | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    items.current.forEach((mesh, i) => {
      if (!mesh) return;
      const angle = (i / palette.crystals.length) * Math.PI * 2 + t * 0.2;
      const radius = 2.05 + (i % 2) * 0.14;
      mesh.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, Math.sin(angle * 2) * 0.15);
      mesh.rotation.set(t * (0.3 + i * 0.07), t * (0.25 + i * 0.05), 0);
    });
  });

  return (
    <group ref={ring} rotation={[1.12, 0, -0.38]}>
      {palette.crystals.map((color, i) => {
        const material = (
          <meshPhysicalMaterial
            color={color}
            transmission={1}
            thickness={0.5}
            roughness={0.08}
            ior={1.5}
            clearcoat={1}
            iridescence={0.5}
            envMapIntensity={1.6}
          />
        );
        const place = (mesh: Mesh | null) => { items.current[i] = mesh; };
        return i === 3 ? (
          <mesh key={color} ref={place}>
            <icosahedronGeometry args={[0.24, 1]} />
            {material}
          </mesh>
        ) : (
          <RoundedBox key={color} ref={place} args={[0.26, 0.26, 0.26]} radius={0.06} smoothness={4}>
            {material}
          </RoundedBox>
        );
      })}
    </group>
  );
}

function Studio({ core }: { core: string }) {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={4} position={[0, 5, -1]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
      <Lightformer form="rect" intensity={2.5} position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[3, 8, 1]} />
      <Lightformer form="rect" intensity={1.5} position={[5, -1, 2]} rotation-y={-Math.PI / 2} scale={[3, 6, 1]} />
      <Lightformer form="ring" color={core} intensity={3} position={[3, -3, 4]} scale={2} />
      <Lightformer form="circle" intensity={2} position={[-2, 3, 5]} scale={1.2} />
    </Environment>
  );
}

// Signals the first drawn frame so the CSS poster can fade out, and in
// still mode draws a few frames so the environment and glass buffers settle.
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

export default function HeroScene({ theme, active, still, onReady }: {
  theme: Theme;
  active: boolean;
  still: boolean;
  onReady: () => void;
}) {
  const [lowPower, setLowPower] = useState(false);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (still) return;
    const move = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [still]);

  return (
    <Canvas
      dpr={lowPower ? 1 : [1, 1.75]}
      frameloop={!active ? "never" : still ? "demand" : "always"}
      camera={{ position: [0, 0, 9], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <PerformanceMonitor onDecline={() => setLowPower(true)} />
      <Studio core={palettes[theme].core} />
      <ColourFields theme={theme} />
      <Float speed={still ? 0 : 1.3} rotationIntensity={0.2} floatIntensity={0.55}>
        <Orb theme={theme} pointer={pointer} lowPower={lowPower} still={still} />
      </Float>
      <Crystals theme={theme} />
      <FirstFrame onReady={onReady} still={still} />
    </Canvas>
  );
}
