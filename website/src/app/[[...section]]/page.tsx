import CopyCommands from "@/components/CopyCommands";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Playground from "@/components/Playground";
import RollButton from "@/components/RollButton";
import Workflow from "@/components/Workflow";
import { BATCH, LIMITS, NAV, RECORD_TYPES, REPO, REQUESTS, SECTIONS } from "@/data/content";

const COMMANDS = `git clone ${REPO}.git
cd MyKafka
python3 -m app.main`;

const headerBytes = BATCH.reduce((n, f) => n + f.bytes, 0);

/** "/" and one static page per section; anything else is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => [{ section: [] }, ...SECTIONS.map((id) => ({ section: [id] }))];

/** Runs while the page loads, so opening /workflow directly never flashes the hero first. */
const OPEN_AT_SECTION = `document.getElementById(location.pathname.split("/")[1])?.scrollIntoView({ behavior: "instant" })`;

export default function Page() {
  return (
    <>
      <Header />
      <main>
        <Hero />

        <section className="what" id="what">
          <h2>It listens for three questions and answers them from files on disk</h2>
          <p className="lead">
            Kafka stores messages in append-only logs and serves them over a binary protocol. MyKafka rebuilds the
            serving half from scratch in about 1,000 lines of Python: sockets, framing, encoding and log parsing.
          </p>
          <ul className="requests">
            {REQUESTS.map((r) => (
              <li key={r.name}>
                <h3>{r.asks}</h3>
                <p>{r.answer}</p>
                <p className="request-name">{r.name}<span>{r.code}</span></p>
              </li>
            ))}
          </ul>
        </section>

        <Workflow />
        <Playground />

        <section className="log" id="log">
          <div className="log-intro">
            <h2>Its map of the cluster is a single file</h2>
            <p className="lead">
              There is no database. Topics and partitions are recorded as entries in the cluster metadata log, and the
              broker reads it from the start to find out what exists.
            </p>
            <code className="path">/tmp/kraft-combined-logs/<wbr />__cluster_metadata-0/<wbr />00000000000000000000.log</code>
            <h3>Three kinds of record</h3>
            <dl>
              {RECORD_TYPES.map((r) => (
                <div key={r.type}>
                  <dt>{r.name} <span>type {r.type}</span></dt>
                  <dd>{r.text}</dd>
                </div>
              ))}
            </dl>
            <p>
              Describe looks a topic up by name, Fetch by UUID. Partition records carry the same UUID, which is how the
              broker finds a topic’s partitions.
            </p>
          </div>
          <div className="batch">
            <h3>A batch starts with {headerBytes} bytes of header</h3>
            <ul>
              {BATCH.map((f) => (
                <li key={f.name}>
                  <span>{f.name}</span>
                  <span className="cells" aria-hidden="true">
                    {Array.from({ length: f.bytes }, (_, i) => <i key={i} />)}
                  </span>
                  <b>{f.bytes}<span className="sr-only"> bytes</span></b>
                </li>
              ))}
            </ul>
            <p>One square is one byte. The records follow, with variable-length integers to keep them small.</p>
          </div>
        </section>

        <section className="limits" id="limits">
          <h2>What it leaves out</h2>
          <p className="lead">This is a project for learning how Kafka works, not a replacement for it.</p>
          <ul>
            {LIMITS.map((l) => (
              <li key={l.title}>
                <h3>{l.title}</h3>
                <p>{l.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="run" id="run">
          <div>
            <h2>Run it yourself</h2>
            <p className="lead">
              You need Python 3.10 or newer on Linux or macOS. On Windows, use WSL, because the broker relies on fork.
              Describe and Fetch also need Kafka log files in /tmp/kraft-combined-logs.
            </p>
          </div>
          <div className="terminal">
            <pre tabIndex={0}>{COMMANDS}</pre>
            <div className="row">
              <CopyCommands text={COMMANDS} />
              <RollButton href={REPO}>View on GitHub</RollButton>
            </div>
          </div>
        </section>
      </main>
      <footer className="footer">
        <nav aria-label="Footer">
          {NAV.map((item) => (
            <RollButton key={item.href} href={item.href} variant="plain">{item.label}</RollButton>
          ))}
        </nav>
        <RollButton href="/" variant="plain" className="wordmark">MyKafka</RollButton>
      </footer>
      <script dangerouslySetInnerHTML={{ __html: OPEN_AT_SECTION }} />
    </>
  );
}
