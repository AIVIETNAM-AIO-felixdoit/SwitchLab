import { useFrame } from "@react-three/fiber";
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
export function Box({
  p,
  s,
  c,
  r = 0.08,
}: {
  p: P;
  s: P;
  c: string;
  r?: number;
}) {
  const geo = useMemo(() => new RoundedBoxGeometry(...s, 4, r), [...s, r]);
  return (
    <mesh castShadow receiveShadow position={p} geometry={geo}>
      <meshStandardMaterial color={c} />
    </mesh>
  );
}
export function Disc({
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
export function Lead({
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
