"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Float, Html, Lightformer, MeshTransmissionMaterial, RoundedBox } from "@react-three/drei";
import { AdditiveBlending, Color, IcosahedronGeometry, NormalBlending, Vector3, type Group, type Mesh, type MeshPhysicalMaterial, type SpriteMaterial } from "three";
import { glowTexture } from "@/components/three/glowTexture";
import type { Theme } from "@/lib/theme";
import { needsAntialias } from "@/components/three/stage";
import stageStyles from "./HeroStage.module.css";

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
  // Ink & Paper: warm sumi night with a vermilion heart. Fields are faint ink washes, not glows.
  dark: {
    canvas: "#13110F",
    attenuation: "#F1E4D0",
    core: "#E8704F",
    glow: 0.14,
    light: 1.6,
    fields: [
      { color: "#6E5480", opacity: 0.4, position: [-2.4, 1.3, -3], size: 7.5 },
      { color: "#8A3A28", opacity: 0.2, position: [2.3, -1.1, -3.2], size: 7 },
      { color: "#C9A24A", opacity: 0.1, position: [0.3, -1.9, -2.6], size: 4.6 },
    ],
    // Traditional colours: shu, murasaki, kin, ai, matcha, sakura, kurenai, yamabuki, sora, sumi.
    crystals: ["#E0573A", "#A884C0", "#D9B45A", "#6F93B8", "#9CB87C", "#EBB5AC", "#D2454B", "#EDB04A", "#8DB8CC", "#A39A8F"],
    blending: AdditiveBlending,
  },
  light: {
    canvas: "#F2ECE1",
    attenuation: "#F3E6D4",
    core: "#C83C24",
    glow: 0.16,
    light: 1.6,
    fields: [
      { color: "#C9B3D6", opacity: 0.4, position: [-2.4, 1.3, -3], size: 7.5 },
      { color: "#E9B5A3", opacity: 0.32, position: [2.3, -1.1, -3.2], size: 7 },
      { color: "#E6CC8C", opacity: 0.26, position: [0.3, -1.9, -2.6], size: 4.6 },
    ],
    crystals: ["#C83C24", "#74468A", "#B8902E", "#3A5F84", "#6E8C4E", "#D98E84", "#B7282E", "#D99A2B", "#5F93AE", "#5E564E"],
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
    // Time-based easing: the follow stays smooth at any frame rate.
    const follow = 1 - Math.exp(-3 * Math.min(delta, 0.1));
    g.rotation.y += (pointer.current.x * 0.45 - g.rotation.y) * follow;
    g.rotation.x += (pointer.current.y * 0.3 - g.rotation.x) * follow;
  });

  return (
    <group ref={group} scale={1.3}>
      <mesh ref={glass} geometry={geometry}>
        {/* One refraction pass per frame (no backside pass) into a modest
            buffer: the glass is soft and distorted, so 512px reads the same. */}
        <MeshTransmissionMaterial
          background={background}
          samples={lowPower ? 4 : 6}
          resolution={lowPower ? 256 : 512}
          transmission={1}
          roughness={0.04}
          thickness={1.15}
          ior={1.45}
          chromaticAberration={0.06}
          anisotropicBlur={0.12}
          distortion={0.5}
          distortionScale={0.45}
          temporalDistortion={still ? 0 : 0.14}
          clearcoat={1}
          clearcoatRoughness={0.06}
          iridescence={0.25}
          iridescenceIOR={1.3}
          iridescenceThicknessRange={[100, 600]}
          attenuationColor={palette.attenuation}
          attenuationDistance={2.6}
          envMapIntensity={1.3}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.1, 48, 48]} />
        <meshBasicMaterial color={palette.core} toneMapped={false} />
      </mesh>
      <sprite scale={1.5}>
        <spriteMaterial map={glow} color={palette.core} blending={AdditiveBlending} depthTest={false} transparent opacity={palette.glow} />
      </sprite>
      <pointLight color={palette.core} intensity={palette.light} distance={5} decay={1.6} />
    </group>
  );
}

export type OrbitProject = { id: string; title: string };

/** Where a crystal is on screen, so the project dialog can grow out of it. */
export type CrystalSpot = { x: number; y: number; size: number; color: string };
export type CrystalLocator = (id: string) => CrystalSpot | null;

type CrystalLabel = { id: string; hint: string } | null;

const baseSpeed = 0.2;
// Only each crystal's invisible hit sphere is tested against the pointer.
const noRaycast = () => null;

// One crystal per project on a tilted orbit around the orb. Crystals glow,
// grow and show their name on hover, tap or keyboard focus; the orbit eases
// to a crawl while the pointer is over the scene and stops on a crystal so
// it is easy to hit. Mouse and pen open a project on click. Touch takes two
// taps: the first shows the name, the second opens it.
function Crystals({ theme, projects, still, focusedId, openId, onLocator, selected, onSelect, onOpen, labels }: {
  theme: Theme;
  projects: readonly OrbitProject[];
  still: boolean;
  focusedId: string | null;
  openId: string | null;
  onLocator: (locate: CrystalLocator) => void;
  selected: string | null;
  onSelect: (id: string | null) => void;
  onOpen: (id: string) => void;
  labels: RefObject<HTMLDivElement | null>;
}) {
  const palette = palettes[theme];
  const crystals = useRef<(Group | null)[]>([]);
  const materials = useRef<(MeshPhysicalMaterial | null)[]>([]);
  const halos = useRef<(SpriteMaterial | null)[]>([]);
  const phase = useRef(0);
  const speed = useRef(1);
  const near = useRef(false);
  const pointerType = useRef("mouse");
  const [hovered, setHovered] = useState<string | null>(null);
  const glow = useMemo(() => glowTexture(), []);
  const { gl, invalidate, camera } = useThree();

  const highlighted = hovered ?? selected ?? focusedId;
  const label: CrystalLabel = openId
    ? null
    : hovered
    ? { id: hovered, hint: "Open project" }
    : selected
      ? { id: selected, hint: "Tap again to open" }
      : null;
  // Fewer, larger crystals read best; past eight they shrink to keep the ring clear.
  const size = Math.sqrt(8 / Math.max(projects.length, 8));

  // The orbit slows while the pointer is anywhere over the scene.
  useEffect(() => {
    const canvas = gl.domElement;
    const enter = (event: PointerEvent) => { if (event.pointerType !== "touch") near.current = true; };
    // Fast exits can skip the crystal's own pointer-out; clear hover here too.
    const leave = () => { near.current = false; setHovered(null); canvas.style.cursor = ""; };
    canvas.addEventListener("pointerenter", enter);
    canvas.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      canvas.removeEventListener("pointerenter", enter);
      canvas.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      canvas.style.cursor = "";
    };
  }, [gl]);

  // A still scene only draws on demand, so redraw when the highlight moves.
  useEffect(() => { invalidate(); }, [highlighted, openId, invalidate]);

  // Projects a crystal's centre onto the page.
  const locate = useCallback<CrystalLocator>((id) => {
    const index = projects.findIndex((project) => project.id === id);
    const crystal = crystals.current[index];
    if (!crystal) return null;
    const point = crystal.getWorldPosition(new Vector3()).project(camera);
    const bounds = gl.domElement.getBoundingClientRect();
    return {
      x: bounds.left + ((point.x + 1) / 2) * bounds.width,
      y: bounds.top + ((1 - point.y) / 2) * bounds.height,
      size: Math.max(44, Math.min(72, bounds.height * 0.085)),
      color: palette.crystals[index % palette.crystals.length],
    };
  }, [projects, camera, gl, palette]);

  useEffect(() => { onLocator(locate); }, [locate, onLocator]);

  useFrame((_, delta) => {
    const ease = still ? 1 : Math.min(1, delta * 6);
    // The orbit stops on a highlighted crystal, and while a project is open so
    // the dialog shrinks back into the same spot.
    const target = still || highlighted || openId ? 0 : near.current ? 0.3 : 1;
    speed.current += (target - speed.current) * Math.min(1, delta * 3);
    phase.current += delta * baseSpeed * speed.current;
    const spin = still ? 0 : delta * (0.25 + 0.75 * speed.current);

    crystals.current.forEach((crystal, i) => {
      if (!crystal) return;
      const angle = (i / projects.length) * Math.PI * 2 + phase.current;
      const radius = 2.05 + (i % 2) * 0.14;
      crystal.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, Math.sin(angle * 2) * 0.15);
      const lit = projects[i]?.id === highlighted;
      // The open project's crystal has become the dialog; it grows back on close.
      const open = projects[i]?.id === openId;
      const scale = crystal.scale.x + ((open ? 0 : lit ? 1.5 : 1) * size - crystal.scale.x) * ease;
      crystal.scale.setScalar(scale);
      const body = crystal.children[0];
      if (body) {
        body.rotation.x += spin * (0.3 + i * 0.07);
        body.rotation.y += spin * (0.25 + i * 0.05);
      }
      const material = materials.current[i];
      if (material) material.emissiveIntensity += ((lit ? 1.3 : 0) - material.emissiveIntensity) * ease;
      const halo = halos.current[i];
      if (halo) {
        halo.opacity += ((lit ? 1 : 0) - halo.opacity) * ease;
        halo.visible = halo.opacity > 0.01;
      }
    });
  });

  return (
    <group rotation={[1.12, 0, -0.38]}>
      {projects.map((project, i) => {
        const color = palette.crystals[i % palette.crystals.length];
        const material = (
          <meshPhysicalMaterial
            ref={(m: MeshPhysicalMaterial | null) => { materials.current[i] = m; }}
            color={color}
            emissive={color}
            emissiveIntensity={0}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.05}
            iridescence={0.3}
            envMapIntensity={1.6}
          />
        );
        const shown = label?.id === project.id ? label : null;
        return (
          <group
            key={project.id}
            ref={(g: Group | null) => { crystals.current[i] = g; }}
            onPointerDown={(event: ThreeEvent<PointerEvent>) => { pointerType.current = event.pointerType; }}
            onPointerOver={(event: ThreeEvent<PointerEvent>) => {
              if (event.pointerType === "touch") return;
              event.stopPropagation();
              (event.nativeEvent.target as HTMLElement).style.cursor = "pointer";
              setHovered(project.id);
            }}
            onPointerOut={(event: ThreeEvent<PointerEvent>) => {
              if (event.pointerType === "touch") return;
              (event.nativeEvent.target as HTMLElement).style.cursor = "";
              setHovered((current) => (current === project.id ? null : current));
            }}
            onClick={(event: ThreeEvent<MouseEvent>) => {
              event.stopPropagation();
              (event.nativeEvent.target as HTMLElement).style.cursor = "";
              if (pointerType.current === "touch" && selected !== project.id) {
                onSelect(project.id);
                return;
              }
              onSelect(null);
              setHovered(null);
              onOpen(project.id);
            }}
          >
            {i % 4 === 3 ? (
              <mesh raycast={noRaycast}>
                <icosahedronGeometry args={[0.24, 1]} />
                {material}
              </mesh>
            ) : (
              <RoundedBox args={[0.26, 0.26, 0.26]} radius={0.06} smoothness={4} raycast={noRaycast}>
                {material}
              </RoundedBox>
            )}
            {/* A larger invisible sphere makes the small crystals easier to hit. */}
            <mesh visible={false}>
              <sphereGeometry args={[0.42, 12, 12]} />
              <meshBasicMaterial />
            </mesh>
            <sprite scale={1.3} raycast={noRaycast}>
              <spriteMaterial
                ref={(m: SpriteMaterial | null) => { halos.current[i] = m; }}
                map={glow}
                color={color}
                blending={palette.blending}
                transparent
                opacity={0}
                visible={false}
                depthWrite={false}
              />
            </sprite>
            {shown ? (
              <Html center portal={labels as RefObject<HTMLElement>} pointerEvents="none" zIndexRange={[30, 0]}>
                <span className={stageStyles.crystalLabel}>
                  <strong>{project.title}</strong>
                  <span>{shown.hint}</span>
                </span>
              </Html>
            ) : null}
          </group>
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
      <Lightformer form="ring" color={core} intensity={1.5} position={[3, -3, 4]} scale={2} />
      <Lightformer form="circle" intensity={2} position={[-2, 3, 5]} scale={1.2} />
    </Environment>
  );
}

// Signals the first drawn frame so the CSS poster can fade out, and in
// still mode draws a few frames so the environment and glass buffers settle.
// Paces the scene instead of drawing every display frame. While the visitor
// moves the pointer the scene runs at up to 60 fps; at rest the orb only
// drifts, so 30 fps looks the same at half the GPU work. Once a project's
// dialog has covered the page the scene stops until it closes. If the device
// cannot keep up, the scene switches to its low-power settings.
const busyFor = 2500;
const settleFor = 1200;

function Pacer({ lastMove, openId, onSlow }: { lastMove: RefObject<number>; openId: string | null; onSlow: () => void }) {
  const invalidate = useThree((state) => state.invalidate);
  const drawn = useRef(0);
  useFrame(() => { drawn.current++; });

  useEffect(() => {
    const openedAt = openId ? performance.now() : 0;
    let id = 0;
    let last = 0;
    let windowStart = performance.now();
    let wanted = 0;
    let strikes = 0;
    drawn.current = 0;
    const tick = (now: number) => {
      id = requestAnimationFrame(tick);
      if (openId && now - openedAt > settleFor) return;
      const fps = now - lastMove.current < busyFor || openId ? 60 : 30;
      if (now - last < 1000 / fps - 2) return;
      last = now;
      wanted++;
      invalidate();
      // Every 2 s, compare frames drawn with frames asked for.
      if (now - windowStart > 2000) {
        strikes = drawn.current < wanted * 0.7 ? strikes + 1 : 0;
        if (strikes >= 2) onSlow();
        windowStart = now;
        wanted = 0;
        drawn.current = 0;
      }
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [openId, lastMove, invalidate, onSlow]);

  return null;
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

export default function HeroScene({ theme, active, still, onReady, projects, focusedId, openId, onLocator, onOpen, labels }: {
  theme: Theme;
  active: boolean;
  still: boolean;
  onReady: () => void;
  projects: readonly OrbitProject[];
  focusedId: string | null;
  openId: string | null;
  onLocator: (locate: CrystalLocator) => void;
  onOpen: (id: string) => void;
  labels: RefObject<HTMLDivElement | null>;
}) {
  const [lowPower, setLowPower] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const lastMove = useRef(0);
  const slow = useCallback(() => setLowPower(true), []);

  useEffect(() => {
    if (still) return;
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      lastMove.current = performance.now();
      pointer.current.x = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth) * 2 - 1));
      pointer.current.y = Math.max(-1, Math.min(1, (event.clientY / window.innerHeight) * 2 - 1));
    };
    // A pointer that leaves the window fast reports no final position:
    // ease the orb back to centre instead of holding its last tilt.
    const recentre = () => { pointer.current.x = 0; pointer.current.y = 0; };
    const out = (event: PointerEvent) => { if (!event.relatedTarget) recentre(); };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", out);
    window.addEventListener("blur", recentre);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", out);
      window.removeEventListener("blur", recentre);
    };
  }, [still]);

  return (
    <Canvas
      dpr={lowPower ? 1 : [1, 1.5]}
      frameloop={active ? "demand" : "never"}
      camera={{ position: [0, 0, 9], fov: 35 }}
      // The default GPU: asking for "high-performance" wakes a laptop's discrete GPU.
      gl={{ antialias: needsAntialias(), alpha: true }}
      onPointerMissed={() => setSelected(null)}
    >
      {active && !still ? <Pacer lastMove={lastMove} openId={openId} onSlow={slow} /> : null}
      <Studio core={palettes[theme].core} />
      <ColourFields theme={theme} />
      <Float speed={still ? 0 : 1.3} rotationIntensity={0.2} floatIntensity={0.55}>
        <Orb theme={theme} pointer={pointer} lowPower={lowPower} still={still} />
      </Float>
      <Crystals
        theme={theme}
        projects={projects}
        still={still}
        focusedId={focusedId}
        openId={openId}
        onLocator={onLocator}
        selected={selected}
        onSelect={setSelected}
        onOpen={onOpen}
        labels={labels}
      />
      <FirstFrame onReady={onReady} still={still} />
    </Canvas>
  );
}
