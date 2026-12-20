import { useState } from "react";
import { Board, solve } from "./circuit";
export default function Trace({ boards }: { boards: Board[] }) {
  const [metric, choose] = useState(0);
  const values = boards.slice(-12).map((b) => {
    const m = solve(b);
    return [
      m.total,
      m.rows[0].amps,
      m.rows[1].amps,
      m.watts,
      b.cell ? b.volts : 0,
    ];
  });
  const scale = Math.max(0.01, ...values.map((a) => a[metric]));
  const pts = values.map((a, i) => [
    20 + (i * 400) / Math.max(1, values.length - 1),
    154 - (120 * a[metric]) / scale,
  ]);
  const unit = metric === 4 ? "V" : metric === 3 ? "W" : "A";
  const delta = values.at(-1)![metric] - values[0][metric];
  return (
    <>
      <p>
        Compare the last 12 circuit states on this board. Each dot represents a
        change. Undo removes the most recent change.
      </p>
      <button data-rank="1" onClick={() => choose((metric + 1) % 5)}>
        Plot ·{" "}
        {
          ["Total current", "Branch A", "Branch B", "Total power", "Voltage"][
            metric
          ]
        }{" "}
        · {unit}
      </button>
      <svg
        className="chart"
        viewBox="0 0 440 180"
        aria-label="History chart. Values in table below."
        role="img"
      >
        {[34, 74, 114, 154].map((y) => (
          <line key={y} x1="18" x2="425" y1={y} y2={y} stroke="#d0ccf0" />
        ))}
        <polyline
          points={pts.map((x) => x.join(",")).join(" ")}
          stroke="#6844dd"
          fill="none"
          strokeWidth="3"
        />
        {pts.map(([x, y], i) => (
          <g key={i}>
            <circle r="5" cx={x} cy={y} fill="#4324ad" />
            <text textAnchor="middle" x={x} y={y - 11} fontSize="12">
              {values[i][metric].toFixed(2)}
            </text>
          </g>
        ))}
      </svg>
      <h3>
        Change · {delta > 0 ? "+" : ""}
        {delta.toFixed(2)} {unit}
      </h3>
      <table>
        <thead>
          <tr>
            {["Step", "V", "A (A)", "B (A)", "Total A", "W"].map((k) => (
              <th key={k}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {values.map((a, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              {[4, 1, 2, 0, 3].map((k) => (
                <td key={k}>{a[k].toFixed(2)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
