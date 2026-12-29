export const REPO = "https://github.com/kushagras22/MyKafka";
/** Pinned so the line numbers keep pointing at the code described here. */
const COMMIT = "b7d27628f460ae10361ee39295bcec253e54ad3a";
export const source = (path: string, from: number, to: number) => `${REPO}/blob/${COMMIT}/${path}#L${from}-L${to}`;

/** Section ids on the page. Each one is also a route: /workflow opens the page at that section. */
export const SECTIONS = ["what", "workflow", "try", "log", "limits", "run"];

export const NAV = [
  { label: "What it does", href: "/what" },
  { label: "Workflow", href: "/workflow" },
  { label: "Try a request", href: "/try" },
  { label: "The log", href: "/log" },
  { label: "Limits", href: "/limits" },
];

export interface Step {
  title: string;
  text: string;
  code: string;
  file: string;
  lines: [number, number];
}

export const STEPS: Step[] = [
  {
    title: "Listen on port 9092",
    text: "The parent process opens a TCP socket on localhost and blocks until a client connects. It never reads a request itself.",
    code: 'socket.create_server(("localhost", PORT), reuse_port=True)',
    file: "app/main.py",
    lines: [225, 232],
  },
  {
    title: "Fork a process for the client",
    text: "Each connection gets its own child process. The parent closes its copy of the socket and goes straight back to accepting, so a slow client holds up nobody else.",
    code: "pid = os.fork()",
    file: "app/main.py",
    lines: [235, 251],
  },
  {
    title: "Read one whole message",
    text: "TCP is a stream with no message boundaries. Kafka solves that with a 4-byte size in front of every message, so the child reads four bytes, then exactly that many more.",
    code: 'message_size, = struct.unpack("!i", data)',
    file: "app/protocol/protocol.py",
    lines: [61, 73],
  },
  {
    title: "Decode the header",
    text: "The header says which API is being called, in which version, and by whom. The correlation ID is the client’s own label for this request. The broker keeps it for the reply.",
    code: "RequestHeaderV2.deserialize(reader)",
    file: "app/protocol/message/base.py",
    lines: [45, 67],
  },
  {
    title: "Pick a decoder",
    text: "The API key and version together look up a decoder in a dictionary. If the pair is missing, the broker replies with error 35, unsupported version, without reading the body.",
    code: "self.DESERIALIZERS.get((api_key, api_version))",
    file: "app/protocol/protocol.py",
    lines: [33, 59],
  },
  {
    title: "Look it up on disk",
    text: "For Describe and Fetch, the child replays the cluster metadata log to learn which topics and partitions exist. Fetch then opens the partition’s own log file too. ApiVersions skips this step.",
    code: "topics, partitions = _read_batches()",
    file: "app/main.py",
    lines: [23, 44],
  },
  {
    title: "Reply with the same ID",
    text: "The response is written to a buffer, measured, and sent with its size in front. It carries the original correlation ID so the client can match it up. Then the child waits for the next request.",
    code: 'self._socket.send(struct.pack("!i", len(bytes)))',
    file: "app/protocol/protocol.py",
    lines: [86, 100],
  },
];

export const REQUESTS = [
  {
    name: "ApiVersions",
    code: "Key 18, version 4",
    asks: "What can you do?",
    answer: "The three APIs it supports and the version of each. Clients send this first.",
  },
  {
    name: "DescribeTopicPartitions",
    code: "Key 75, version 0",
    asks: "What does this topic look like?",
    answer: "The topic’s ID and, for every partition, its leader, replicas and in-sync replicas.",
  },
  {
    name: "Fetch",
    code: "Key 1, version 16",
    asks: "Give me the messages.",
    answer: "The raw record batches for each partition asked for, copied from its log file.",
  },
];

export const BATCH: { name: string; bytes: number; note?: string }[] = [
  { name: "Base offset", bytes: 8 },
  { name: "Batch length", bytes: 4 },
  { name: "Leader epoch", bytes: 4 },
  { name: "Magic", bytes: 1 },
  { name: "CRC", bytes: 4 },
  { name: "Attributes", bytes: 2 },
  { name: "Last offset delta", bytes: 4 },
  { name: "Base timestamp", bytes: 8 },
  { name: "Max timestamp", bytes: 8 },
  { name: "Producer ID", bytes: 8 },
  { name: "Producer epoch", bytes: 2 },
  { name: "Base sequence", bytes: 4 },
  { name: "Record count", bytes: 4 },
];

export const RECORD_TYPES = [
  { type: 2, name: "Topic", text: "Ties a topic name to its UUID." },
  { type: 3, name: "Partition", text: "Ties a partition to a topic UUID, with its leader and replicas." },
  { type: 12, name: "Feature level", text: "A cluster setting. Decoded, then ignored." },
];

export const LIMITS = [
  { title: "It can’t accept messages", text: "There is no Produce API. The logs it serves have to be on disk already." },
  { title: "Fetch ignores the offset", text: "It returns the partition’s entire first log file, whatever offset or byte limit you ask for." },
  { title: "No caching", text: "Every Describe and Fetch reads the whole metadata log again." },
  { title: "One version per API", text: "Real brokers support a range. Here, one version off means error 35." },
  { title: "Checksums aren’t verified", text: "The CRC of each batch is read, but never compared with the data." },
  { title: "A single broker", text: "Leaders and replicas are reported from metadata. Nothing is replicated or elected." },
];
