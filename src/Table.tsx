import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { useRef, useLayoutEffect } from "react";
import { Group, CanvasTexture, SRGBColorSpace } from "three";
import { useMemo } from "react";
import { Box, Disc, Lead } from "./Parts";
import { Board, Kind, solve, ports } from "./circuit";
type P = [number, number, number];
const dark = "#20274a",
  metal = "#bac4df",
  orange = "#ff7725",
  blue = "#6144eb",
  teal = "#13abac";
type Props = {
  b: Board;
  selected: number;
  pick: (n: number) => void;
  xray: boolean;
  angle: number;
  zoom: number;
  still: boolean;
  top: boolean;
};
function Label({ text }: { text: string }) {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#514979";
    ctx.font = "bold 49px Arial";
    ctx.textAlign = "center";
    ctx.fillText(text, 64, 50);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, [text]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.235, 0.78]}>
      <planeGeometry args={[0.69, 0.345]} />
      <meshBasicMaterial map={map} transparent />
    </mesh>
  );
}
function Rotor({ speed, motor }: { speed: number; motor: boolean }) {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += Math.min(0.05, dt) * speed * 21;
  });
  return (
    <group ref={ref}>
      {Array.from({ length: motor ? 2 : 5 }, (_, i) => (
        <group key={i} rotation-y={(i * Math.PI * 2) / (motor ? 2 : 5)}>
          {motor ? (
            <Box p={[0.31, 0, 0]} s={[0.51, 0.09, 0.14]} c={orange} />
          ) : (
            <group rotation-x={0.3} rotation-y={0.32}>
              <mesh
                castShadow
                position={[0.45, 0, 0.11]}
                scale={[0.39, 0.074, 0.2]}
              >
                <sphereGeometry args={[1, 24, 16]} />
                <meshStandardMaterial
                  color={i === 0 ? "#68e6fa" : "#19bad0"}
                  metalness={0.21}
                  roughness={0.32}
                />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  );
}
function Device({
  k,
  a,
  b,
  still,
}: {
  k: Kind;
  a: number;
  b: Board;
  still: boolean;
}) {
  if (k === "cell")
    return (
      <group>
        <Box p={[0, 0.43, 0]} s={[1.56, 0.6, 2.8]} c={dark} r={0.16} />
        {[-0.35, 0.35].map((x) => (
          <group key={x} position={[x, 0.78, 0]} rotation-x={Math.PI / 2}>
            <Disc y={0} r={0.33} h={2.32} c="#2e3354" />
            <Disc y={-0.79} r={0.337} h={0.79} c={orange} />
            <Disc y={-0.36} r={0.342} h={0.055} c="#ffc574" />
            <Disc y={-1.22} r={0.17} h={0.13} c={metal} />
            <Box p={[0, -0.78, -0.34]} s={[0.07, 0.38, 0.02]} c="white" />
            <Box p={[0, -0.78, -0.34]} s={[0.36, 0.073, 0.02]} c="white" />
            <Box p={[0, 0.76, -0.34]} s={[0.34, 0.065, 0.02]} c="white" />
          </group>
        ))}
      </group>
    );
  if (k === "switch")
    return (
      <group>
        <Box p={[0, 0.39, 0]} s={[1.42, 0.63, 2.36]} c={dark} r={0.21} />
        <Box p={[0, 0.72, 0]} s={[1.27, 0.16, 2.19]} c="#edf2ff" />
        <group position={[0, 0.84, 0]} rotation-x={b.on ? 0.21 : -0.21}>
          <Box
            p={[0, 0, 0]}
            s={[1.03, 0.36, 1.89]}
            c={b.on ? teal : blue}
            r={0.14}
          />
          <Box p={[0, 0.19, -0.49]} s={[0.07, 0.03, 0.38]} c="white" />
          <mesh position={[0, 0.19, 0.45]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.16, 0.032, 10, 24]} />
            <meshBasicMaterial color="white" />
          </mesh>
        </group>
      </group>
    );
  if (k === "lamp" || k === "led")
    return (
      <group scale={k === "led" ? 0.78 : 1}>
        <Disc y={0.33} r={0.64} h={0.3} c={dark} />
        {[0.52, 0.63, 0.74].map((y) => (
          <Disc key={y} y={y} r={0.38} h={0.085} c="#eba145" />
        ))}
        <mesh position-y={1.34}>
          <sphereGeometry args={[0.71, 40, 32]} />
          <meshPhysicalMaterial
            color={a ? (k === "led" ? "#fe244b" : "#ffbe18") : "#b5cde6"}
            emissive={a ? (k === "led" ? "#f2112c" : "#ffaf00") : "#9c9bbd"}
            emissiveIntensity={a ? Math.min(0.95, 0.32 + a) : 0.15}
            opacity={a ? 0.88 : 0.5}
            transparent
            clearcoat={1}
          />
        </mesh>
        <Lead
          c={a ? "#fffbba" : dark}
          speed={0}
          r={0.028}
          points={[
            [-0.13, 0.67, 0],
            [-0.22, 1.48, 0],
            [0, 1.3, 0],
            [0.22, 1.48, 0],
            [0.13, 0.67, 0],
          ]}
        />
        {a > 0 && (
          <pointLight
            position={[0, 1.6, 0.5]}
            intensity={Math.min(a * 14, 8)}
            color={k === "led" ? "#ff1250" : "#ffba26"}
          />
        )}
      </group>
    );
  if (k === "fan" || k === "motor")
    return (
      <group>
        <Disc y={0.42} r={0.59} h={0.5} c={dark} />
        <Disc y={0.7} r={0.48} h={0.18} c={metal} />
        {k === "fan" && (
          <mesh rotation-x={Math.PI / 2} position-y={0.88}>
            <torusGeometry args={[0.92, 0.052, 12, 64]} />
            <meshStandardMaterial color={dark} />
          </mesh>
        )}
        <group position-y={0.94}>
          <Rotor speed={still ? 0 : a} motor={k === "motor"} />
          <Disc y={0.05} h={0.21} r={0.21} c="#fde4a1" />
          <Disc y={0.17} h={0.04} r={0.1} c={dark} />
        </group>
      </group>
    );
  if (k === "resistor")
    return (
      <group position-y={0.59} rotation-z={Math.PI / 2}>
        <Disc y={0} r={0.34} h={1.55} c="#e7ba80" />
        {["#833e20", "#1e1823", "#1e1823", "#edac26"].map((c, i) => (
          <Disc key={i} y={-0.53 + i * 0.33} r={0.35} h={0.092} c={c} />
        ))}
      </group>
    );
  return (
    <group>
      <Disc y={0.48} r={0.6} h={0.6} c={k === "cap" ? "#335bea" : dark} />
      <Disc
        y={0.82}
        h={0.12}
        r={0.54}
        c={k === "cap" ? metal : k === "dial" ? blue : dark}
      />
      {k === "dial" ? (
        <group rotation-y={(15 - b.ohms) * 0.155}>
          <Box p={[0, 0.9, -0.29]} s={[0.083, 0.05, 0.44]} c="white" />
          {Array.from({ length: 20 }, (_, i) => (
            <group key={i} rotation-y={(i * Math.PI) / 10}>
              <Box p={[0, 0.55, 0.6]} s={[0.046, 0.37, 0.035]} c="#7882a6" />
            </group>
          ))}
        </group>
      ) : k === "buzz" ? (
        <Disc y={0.9} r={0.15} h={0.04} c="#060519" />
      ) : (
        <>
          <Box p={[0, 0.89, 0]} s={[0.68, 0.02, 0.06]} c={dark} />
          <Box p={[0, 0.89, 0]} s={[0.06, 0.02, 0.68]} c={dark} />
        </>
      )}
    </group>
  );
}
function Table({ b, angle, zoom, top, xray, selected, pick, still }: Props) {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    camera.position.set(0, top ? 20 : 14, top ? 0.01 : 10);
    camera.lookAt(0, 0, 0);
    camera.zoom =
      Math.min(size.width / 12.9, size.height / (top ? 9.6 : 8)) * zoom;
    camera.updateProjectionMatrix();
  }, [angle, top, zoom, size, camera]);
  const m = solve(b);
  return (
    <>
      <hemisphereLight intensity={1.95} color="#fffaff" groundColor="#9992db" />
      <directionalLight
        position={[-4, 10, 3]}
        intensity={2.45}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
      />
      <mesh receiveShadow rotation-x={-Math.PI / 2} position-y={-0.48}>
        <planeGeometry args={[40, 40]} />
        <shadowMaterial opacity={0.18} />
      </mesh>
      <group rotation-y={angle}>
        <Box p={[0, -0.28, 0]} s={[11.78, 0.36, 6.5]} r={0.17} c="#989ec1" />
        <Box
          p={[0, -0.1, 0]}
          s={[11.85, 0.33, 6.55]}
          r={0.16}
          c={xray ? "#242945" : "#f4f6ff"}
        />
        {[-5.55, 5.55].flatMap((x) =>
          [-2.93, 2.93].map((z) => (
            <Disc
              key={x + "," + z}
              x={x}
              y={0.08}
              z={z}
              r={0.105}
              h={0.035}
              c="#838baa"
            />
          )),
        )}
        {[-1, 1]
          .filter((sign) => (sign < 0 ? b.cell : b.sw))
          .map((sign) => (
            <group key={sign}>
              <Lead
                points={[
                  [4.57 * sign, 0.38, -1.54],
                  [4.26 * sign, 0.41, -2.18],
                  [3.86 * sign, 0.41, -2.17],
                  [3.86 * sign, 0.41, 0],
                  [3.86 * sign, 0.41, 2.17],
                ]}
                c={xray ? "#23d6eb" : sign < 0 ? "#ff5836" : dark}
                speed={0}
                r={0.064}
              />
              {[-1, 1].map((z) => (
                <Disc
                  key={z}
                  x={sign * 3.86}
                  y={0.39}
                  z={z * 2.17}
                  r={0.125}
                  h={0.19}
                  c="#efa134"
                />
              ))}
            </group>
          ))}
        {m.rows.map(({ ids, amps }, j) => {
          const z = j ? 1.54 : -1.54;
          if (!ids.length) return null;
          const path = [-1, ...ids, 6];
          return (
            <group key={j}>
              {path.slice(1).map((to, n) => {
                const from = path[n],
                  left = from === -1,
                  right = to === 6;
                const start = left ? -3.86 : ((from % 3) - 1) * 2.64 + 0.94,
                  end = right ? 3.86 : ((to % 3) - 1) * 2.64 - 0.94;
                const s = left ? Math.sign(z) * 2.17 : z,
                  e = right ? Math.sign(z) * 2.17 : z;
                const mid = (start + end) / 2,
                  bend = z + (j ? 0.24 : -0.24);
                const p: P[] = [
                  [start, 0.4, s],
                  [start + (mid - start) * 0.48, 0.49, bend],
                  [mid, 0.51, bend],
                  [mid + (end - mid) * 0.52, 0.49, bend],
                  [end, 0.4, e],
                ];
                return b.links[j][n] ? (
                  <Lead
                    key={n}
                    points={p}
                    c={xray ? "#23d6eb" : right ? "#383856" : "#ff5836"}
                    speed={still ? 0 : amps}
                    r={0.067}
                  />
                ) : (
                  <group key={n}>
                    <Lead points={p.slice(0, 2)} c="#e85744" speed={0} />
                    <Lead points={p.slice(3)} c={dark} speed={0} />
                  </group>
                );
              })}
            </group>
          );
        })}
        {b.cell && b.sw && (
          <Lead
            c={xray ? "#23d6eb" : dark}
            speed={still ? 0 : m.total}
            points={[
              [4.57, 0.38, 1.54],
              [4.6, 0.2, 2.58],
              [4.23, 0.18, 2.95],
              [0, 0.18, 3],
              [-4.23, 0.18, 2.95],
              [-4.6, 0.2, 2.58],
              [-4.57, 0.38, 1.54],
            ]}
          />
        )}
        {[
          ...b.parts,
          b.cell ? ("cell" as const) : null,
          b.sw ? ("switch" as const) : null,
        ].map((k, i) => {
          const pos: P =
            i === 6
              ? [-4.57, 0, 0]
              : i === 7
                ? [4.57, 0, 0]
                : [((i % 3) - 1) * 2.64, 0, i < 3 ? -1.54 : 1.54];
          const a = i < 6 ? m.rows[i < 3 ? 0 : 1].amps : m.total;
          return (
            <group
              key={i}
              position={pos}
              onClick={(e) => {
                e.stopPropagation();
                pick(i);
              }}
            >
              <Box
                p={[0, 0.11, 0]}
                s={[2.21, 0.09, i < 6 ? 2.16 : 3.48]}
                r={0.04}
                c={selected === i ? "#784cff" : xray ? "#424665" : "#d8ddf2"}
              />
              <Box
                p={[0, 0.17, 0]}
                s={[2.06, 0.1, i < 6 ? 2 : 3.32]}
                c={
                  k
                    ? xray
                      ? "#393e60"
                      : "#fffaff"
                    : xray
                      ? "#262c49"
                      : "#edf0ff"
                }
              />
              {[-1, 1].map((side) => (
                <Disc
                  key={side}
                  x={i < 6 ? 0.94 * side : 0}
                  y={0.29}
                  z={i < 6 ? 0 : side * 1.54}
                  r={0.117}
                  h={0.17}
                  c={k ? "#f3a336" : "#969fbf"}
                />
              ))}
              {!k && (
                <>
                  <Box p={[0, 0.23, 0]} s={[0.45, 0.024, 0.07]} c="#8591b2" />
                  <Box p={[0, 0.23, 0]} s={[0.07, 0.024, 0.45]} c="#8591b2" />
                </>
              )}
              {i < 6 && !xray && <Label text={ports[i]} />}
              {k && (
                <group scale={xray ? 0.74 : 1}>
                  <Device k={k} a={a} b={b} still={still} />
                </group>
              )}
              {k && xray && i < 6 && (
                <Lead
                  points={[
                    [-0.94, 0.42, 0],
                    [0, 1.6, 0],
                    [0.94, 0.42, 0],
                  ]}
                  c="#10e3fa"
                  speed={still ? 0 : a}
                />
              )}
            </group>
          );
        })}
      </group>
    </>
  );
}
export default function Lab3D(props: Props) {
  return (
    <Canvas
      shadows
      orthographic
      dpr={[1, 1.6]}
      frameloop={props.still || !solve(props.b).total ? "demand" : "always"}
      gl={{ alpha: true, antialias: true }}
    >
      <Table {...props} />
    </Canvas>
  );
}
