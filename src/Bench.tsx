import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, Vector3, Mesh } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useMemo, useRef, useLayoutEffect } from "react";
type P = [number, number, number];
type Props = {
  closed: boolean;
  connected: boolean;
  extra: boolean;
  current: number;
  still: boolean;
};
const ink = "#303458",
  gold = "#f8a539",
  steel = "#adb8d2";
function Box({ p, s, c, r = 0.08 }: { p: P; s: P; c: string; r?: number }) {
  const geo = useMemo(() => new RoundedBoxGeometry(...s, 4, r), [...s, r]);
  return (
    <mesh castShadow receiveShadow position={p} geometry={geo}>
      <meshStandardMaterial color={c} />
    </mesh>
  );
}
function Disc({
  x = 0,
  y,
  z = 0,
  r,
  h,
  c,
}: {
  x?: number;
  y: number;
  z?: number;
  r: number;
  h: number;
  c: string;
}) {
  return (
    <mesh castShadow receiveShadow position={[x, y, z]}>
      <cylinderGeometry args={[r, r, h, 64]} />
      <meshStandardMaterial color={c} metalness={0.22} roughness={0.4} />
    </mesh>
  );
}
function Lead({
  points,
  c,
  speed,
  r = 0.076,
}: {
  points: P[];
  c: string;
  speed: number;
  r?: number;
}) {
  const path = useMemo(
    () => new CatmullRomCurve3(points.map((p) => new Vector3(...p))),
    [JSON.stringify(points)],
  );
  const dots = useRef<Mesh[]>([]);
  const phase = useRef(0);
  const count = Math.ceil(path.getLength() / 1.1);
  useFrame((_, dt) => {
    if (speed) {
      phase.current += (dt * speed * 3) / path.getLength();
      dots.current.forEach((d, i) => {
        if (d)
          d.position.copy(path.getPointAt((i / count + phase.current) % 1));
      });
    }
  });
  return (
    <>
      <mesh castShadow>
        <tubeGeometry args={[path, 80, r, 10, false]} />
        <meshStandardMaterial color={c} />
      </mesh>
      {speed > 0 &&
        Array.from({ length: count }, (_, i) => (
          <mesh
            key={i}
            ref={(m) => {
              if (m) dots.current[i] = m;
            }}
          >
            <sphereGeometry args={[0.098, 12, 10]} />
            <meshBasicMaterial color="#fffda5" />
          </mesh>
        ))}
    </>
  );
}
function Scene({ closed, connected, extra, current, still }: Props) {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    camera.zoom = Math.min(size.width / 10.6, size.height / 6.8);
    camera.updateProjectionMatrix();
  }, [size, camera]);
  const speed = still ? 0 : current;
  return (
    <>
      <hemisphereLight intensity={2.15} color="#fffaff" groundColor="#afaae0" />
      <directionalLight
        position={[-4, 8, 4]}
        intensity={2.45}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
        shadow-radius={5}
      />
      <mesh receiveShadow rotation-x={-Math.PI / 2}>
        <planeGeometry args={[30, 30]} />
        <shadowMaterial opacity={0.16} />
      </mesh>
      <Lead
        c="#ff593a"
        speed={speed}
        points={[
          [-3, 2.56, 0],
          [-3.46, 2.5, -0.42],
          [-3.76, 0.28, -1.48],
          [-3.3, 0.13, -2.25],
          [-1.7, 0.12, -2.45],
          [0, 0.12, -2.45],
          [2, 0.12, -2.45],
          [3, 0.13, -2.1],
          [3, 0.3, -0.72],
        ]}
      />
      <Lead
        c={ink}
        speed={speed}
        points={[
          [3, 0.25, 0.68],
          [3, 0.12, 1.56],
          [2.7, 0.12, 2.08],
          [2.1, 0.12, 2.25],
          [1, 0.27, 2.25],
        ]}
      />
      <Lead
        c={ink}
        speed={speed}
        points={
          connected
            ? [
                [-1, 0.27, 2.25],
                [-2.1, 0.12, 2.25],
                [-2.8, 0.12, 2],
                [-3, 0.12, 1.38],
                [-3, 0.2, 0.42],
              ]
            : [
                [-1, 0.27, 2.25],
                [-1.4, 0.15, 2.25],
                [-1.7, 0.13, 2.34],
              ]
        }
      />
      {!connected && (
        <Lead
          c={ink}
          speed={0}
          points={[
            [-2.5, 0.13, 1.88],
            [-3, 0.12, 1.38],
            [-3, 0.2, 0.42],
          ]}
        />
      )}
      {extra && (
        <group position={[0, 0.25, -2.45]} rotation-z={Math.PI / 2}>
          <Disc y={0} r={0.23} h={1.35} c="#edbe83" />
          {["#77503a", "#22223a", "#22223a", gold].map((c, i) => (
            <Disc key={i} y={-0.45 + i * 0.3} r={0.235} h={0.11} c={c} />
          ))}
        </group>
      )}
      <group position={[-3, 0, 0]}>
        <Disc y={0.14} r={0.63} h={0.24} c={steel} />
        <Disc y={1} r={0.65} h={1.65} c={ink} />
        <Disc y={2.04} r={0.65} h={0.57} c="#ff8629" />
        <Disc y={2.34} r={0.61} h={0.065} c="#ffbe65" />
        <Disc y={2.46} r={0.25} h={0.2} c={steel} />
        <Box p={[0, 2, 0.65]} s={[0.34, 0.07, 0.03]} c="white" />
        <Box p={[0, 2, 0.65]} s={[0.07, 0.34, 0.03]} c="white" />
        <Box p={[0, 0.5, 0.65]} s={[0.32, 0.07, 0.03]} c="white" />
        <group position={[0, 1.18, 0.66]} rotation-z={-0.42}>
          <Box p={[-0.07, 0.13, 0]} s={[0.15, 0.38, 0.04]} c={gold} />
          <Box p={[0.05, -0.14, 0]} s={[0.15, 0.39, 0.04]} c={gold} />
        </group>
      </group>
      <group position={[3, 0, 0]}>
        <Disc y={0.2} r={0.96} h={0.35} c={ink} />
        <Disc y={0.42} r={0.88} h={0.16} c="#f4f2ff" />
        <Disc y={0.63} r={0.56} h={0.36} c="#6c7498" />
        {[0.82, 0.94, 1.06].map((y) => (
          <Disc key={y} y={y} r={0.46} h={0.1} c={gold} />
        ))}
        <mesh position-y={1.88}>
          <sphereGeometry args={[0.91, 64, 48]} />
          <meshPhysicalMaterial
            color={current ? "#ffce43" : "#c0d7ff"}
            transparent
            opacity={current ? 0.43 + current * 0.72 : 0.46}
            roughness={0.15}
            clearcoat={1}
            emissive={current ? "#ffae14" : "#728ecb"}
            emissiveIntensity={current || 0.06}
          />
        </mesh>
        <Lead
          c={current ? "#fffed7" : "#59516d"}
          speed={0}
          r={0.035}
          points={[
            [-0.14, 1, 0],
            [-0.27, 1.97, 0],
            [-0.1, 1.8, 0],
            [0, 2, 0],
            [0.1, 1.8, 0],
            [0.27, 1.97, 0],
            [0.14, 1, 0],
          ]}
        />
        {current > 0 && (
          <pointLight
            position={[0, 2.2, 0.4]}
            intensity={current * 15}
            color="#ffb11a"
          />
        )}
      </group>
      <group position={[0, 0, 2.25]}>
        <Box p={[0, 0.2, 0]} s={[2.32, 0.4, 1.22]} c={ink} r={0.15} />
        <Box p={[0, 0.41, 0]} s={[2.19, 0.16, 1.1]} c="#f4f2ff" />
        {[-0.76, 0.76].map((x) => (
          <Disc key={x} x={x} y={0.6} r={0.21} h={0.25} c={gold} />
        ))}
        <group position={[-0.76, 0.75, 0]} rotation-z={closed ? 0 : 0.6}>
          <Box p={[0.76, 0, 0]} s={[1.72, 0.14, 0.25]} c={steel} />
          <Box
            p={[1.42, 0, 0]}
            s={[0.72, 0.29, 0.44]}
            c={closed ? "#168a73" : "#754be8"}
          />
        </group>
      </group>
    </>
  );
}
export default function Bench(p: Props) {
  return (
    <Canvas
      orthographic
      shadows
      camera={{ position: [0, 9, 12], near: 0.1, far: 50 }}
      frameloop={p.current && !p.still ? "always" : "demand"}
      dpr={[1, 1.7]}
      gl={{ antialias: true, alpha: true }}
    >
      <Scene {...p} />
    </Canvas>
  );
}
