import { STEPS } from "@/data/content";
import { exchange, hex, TOPIC } from "@/data/wire";

const ID = 709502384;
const { request, response } = exchange("describe", true, ID);
const size = request[0];

/** Where the packet sits at each step: client, socket, child, disk, client. */
const PACKET = [
  [185, 62], [375, 62], [440, 222], [440, 222], [440, 222], [375, 524], [375, 62],
];

function Table({ rows, pick }: { rows: [string, string][]; pick?: number }) {
  return rows.map(([a, b], i) => (
    <g key={a} transform={`translate(246 ${270 + i * 42})`}>
      <rect width="258" height="36" className={i === pick ? "s-pick" : "s-cell"} />
      <text x="10" y="25" className={i === pick ? "s-on" : undefined}>{a}</text>
      <text x="248" y="25" textAnchor="end" className={i === pick ? "s-on s-mono" : "s-mono"}>{b}</text>
    </g>
  ));
}

/** The client, broker processes and disk, redrawn for the current step. */
export default function Scene({ step }: { step: number }) {
  const [x, y] = PACKET[step];
  const show = (...steps: number[]) => `s-layer${steps.includes(step) ? " is-on" : ""}`;

  return (
    <svg className="scene" viewBox="0 0 560 580" role="img" aria-label={`Step ${step + 1}: ${STEPS[step].title}`}>
      <rect x="20" y="16" width="520" height="92" className="s-client" />
      <text x="40" y="70" className="s-title">Client</text>

      <path d="M185 108V176" className={`s-wire ${show(0)}`} />
      <path d="M375 108V176" className={`s-wire ${show(1, 2, 3, 4, 5, 6)}`} />

      <rect x="20" y="176" width="520" height="240" className="s-broker" />
      <text x="40" y="216" className="s-title s-on">Parent</text>
      <text x="40" y="246" className="s-on">accepts on</text>
      <text x="40" y="274" className="s-on s-mono">:9092</text>

      <g className={`s-child${step > 0 ? " is-on" : ""}`}>
        <rect x="230" y="190" width="290" height="212" className="s-panel" />
        <text x="246" y="226" className="s-title">Child</text>

        <g className={show(1)}>
          <text x="246" y="300">Serves this client</text>
          <text x="246" y="328">until it hangs up</text>
        </g>
        <g className={show(2)}>
          {size.bytes.map((b, i) => (
            <g key={i} transform={`translate(${246 + i * 66} 270)`}>
              <rect width="60" height="60" className="s-byte" />
              <text x="30" y="39" textAnchor="middle" className="s-on s-mono s-big">{hex(b)}</text>
            </g>
          ))}
          <text x="246" y="370">{`then read ${size.value}`}</text>
        </g>
        <g className={show(3)}>
          <Table rows={[["API key", "75"], ["Version", "0"], ["ID", String(ID)]]} />
        </g>
        <g className={show(4)}>
          <Table pick={1} rows={[["ApiVersions", "18, 4"], ["Describe", "75, 0"], ["Fetch", "1, 16"]]} />
        </g>
        <g className={show(5)}>
          <Table rows={[["Name", TOPIC.name], ["Topic ID", `${TOPIC.id.slice(0, 8)}…`], ["Partitions", "2"]]} />
        </g>
        <g className={show(6)}>
          <Table rows={[["Size", response[0].value!], ["ID", String(ID)], ["Error", "0"]]} />
        </g>
      </g>

      <path d="M375 416V484" className={`s-wire ${show(5)}`} />
      <rect x="20" y="484" width="520" height="80" className="s-disk" />
      <text x="40" y="533" className="s-title s-on">Log files</text>

      <g className="s-packet" style={{ transform: `translate(${x}px, ${y}px)` }}>
        <rect x="-26" y="-20" width="52" height="40" />
        <path d="M-26 -20L0 4L26 -20" />
      </g>
    </svg>
  );
}
