/**
 * A byte-for-byte port of the parts of the broker's wire format the site shows.
 * Request layouts follow app/protocol/message/*.py; responses are what
 * app/main.py would send back for the sample topic below.
 */

export type FieldKind = "size" | "key" | "version" | "correlation" | "error" | "body";

export interface Field {
  name: string;
  kind: FieldKind;
  bytes: number[];
  /** Decoded value, when it says more than the raw bytes. */
  value?: string;
}

export type ApiId = "versions" | "describe" | "fetch" | "produce";

export interface Exchange {
  request: Field[];
  response: Field[];
  summary: string;
}

export const APIS: Record<ApiId, { label: string; key: number; version: number }> = {
  versions: { label: "ApiVersions", key: 18, version: 4 },
  describe: { label: "DescribeTopicPartitions", key: 75, version: 0 },
  fetch: { label: "Fetch", key: 1, version: 16 },
  produce: { label: "Produce", key: 0, version: 11 },
};

export const TOPIC = { name: "orders", id: "71a59a51-8968-4f8b-937e-f6e5a1b2c3d4" };
export const GHOST = { name: "ghost", id: "00000000-0000-4000-8000-00000000dead" };
const NIL_UUID = "00000000-0000-0000-0000-000000000000";
const CLIENT_ID = "demo";

/* ---------- primitives ---------- */

const int = (value: number | bigint, size: 1 | 2 | 4 | 8): number[] => {
  const view = new DataView(new ArrayBuffer(8));
  view.setBigInt64(0, BigInt(value));
  return [...new Uint8Array(view.buffer)].slice(8 - size);
};
const i8 = (v: number) => int(v, 1);
const i16 = (v: number) => int(v, 2);
const i32 = (v: number) => int(v, 4);
const i64 = (v: number | bigint) => int(v, 8);

const uvarint = (value: number): number[] => {
  const out: number[] = [];
  do {
    const low = value & 0x7f;
    value >>>= 7;
    out.push(value ? low | 0x80 : low);
  } while (value);
  return out;
};
const varint = (value: number) => uvarint(value >= 0 ? value * 2 : -value * 2 - 1);

const utf8 = (s: string) => [...new TextEncoder().encode(s)];
const string = (s: string) => [...i16(utf8(s).length), ...utf8(s)];
const compactString = (s: string) => [...uvarint(utf8(s).length + 1), ...utf8(s)];
const uuid = (s: string) => s.replaceAll("-", "").match(/../g)!.map((h) => parseInt(h, 16));

const field = (name: string, bytes: number[], value?: string | number, kind: FieldKind = "body"): Field => ({
  name,
  kind,
  bytes,
  value: value === undefined ? undefined : String(value),
});
const tags = () => field("Tagged fields", [0], "none");
const count = (name: string, n: number) => field(name, uvarint(n + 1), n);

const frame = (fields: Field[]): Field[] => {
  const size = fields.reduce((n, f) => n + f.bytes.length, 0);
  return [field("Message size", i32(size), `${size} bytes`, "size"), ...fields];
};

/* ---------- a sample partition log ---------- */

const crc32c = (bytes: number[]): number => {
  let crc = ~0;
  for (const b of bytes) {
    crc ^= b;
    for (let i = 0; i < 8; i++) crc = crc & 1 ? (crc >>> 1) ^ 0x82f63b78 : crc >>> 1;
  }
  return ~crc >>> 0;
};

export const partitionLog = (message: string): number[] => {
  const value = utf8(message);
  const record = [...i8(0), ...varint(0), ...varint(0), ...varint(-1), ...varint(value.length), ...value, ...varint(0)];
  const time = 1_735_430_400_000;
  const checked = [
    ...i16(0), ...i32(0), ...i64(time), ...i64(time), ...i64(-1), ...i16(-1), ...i32(-1),
    ...i32(1), ...varint(record.length), ...record,
  ];
  const batch = [...i32(0), ...i8(2), ...i32(crc32c(checked)), ...checked];
  return [...i64(0), ...i32(batch.length), ...batch];
};
export const LOG_MESSAGE = "order 1042 paid";

/* ---------- requests ---------- */

const requestHeader = (api: ApiId, correlationId: number): Field[] => {
  const { key, version, label } = APIS[api];
  return [
    field("API key", i16(key), `${key} ${label}`, "key"),
    field("API version", i16(version), version, "version"),
    field("Correlation ID", i32(correlationId), correlationId, "correlation"),
    field("Client ID", string(CLIENT_ID), CLIENT_ID),
    tags(),
  ];
};

const requestBody = (api: ApiId, known: boolean): Field[] => {
  const topic = known ? TOPIC : GHOST;
  switch (api) {
    case "versions":
      return [
        field("Client software", compactString("demo-client"), "demo-client"),
        field("Software version", compactString("1.0"), "1.0"),
        tags(),
      ];
    case "describe":
      return [
        count("Topics", 1),
        field("Topic name", compactString(topic.name), topic.name),
        tags(),
        field("Partition limit", i32(100), 100),
        field("Cursor", [0xff], "null"),
        tags(),
      ];
    case "fetch":
      return [
        field("Max wait", i32(500), "500 ms"),
        field("Min bytes", i32(1), 1),
        field("Max bytes", i32(1_048_576), "1 MiB"),
        field("Isolation level", i8(0), 0),
        field("Session ID", i32(0), 0),
        field("Session epoch", i32(0), 0),
        count("Topics", 1),
        field("Topic ID", uuid(topic.id), topic.id),
        count("Partitions", 1),
        field("Partition", i32(0), 0),
        field("Leader epoch", i32(-1), -1),
        field("Fetch offset", i64(0), 0),
        field("Last fetched epoch", i32(-1), -1),
        field("Log start offset", i64(-1), -1),
        field("Partition max bytes", i32(1_048_576), "1 MiB"),
        tags(),
        tags(),
        count("Forgotten topics", 0),
        field("Rack ID", compactString(""), "empty"),
        tags(),
      ];
    case "produce":
      return []; // The broker rejects this from the header alone.
  }
};

/* ---------- responses ---------- */

const NONE = "0 none";
const error = (code: number, text: string) => field("Error code", i16(code), text, "error");

const partitionFields = (index: number): Field[] => [
  error(0, NONE),
  field("Partition", i32(index), index),
  field("Leader", i32(1), "broker 1"),
  field("Leader epoch", i32(0), 0),
  field("Replicas", [...uvarint(2), ...i32(1)], "[1]"),
  field("In-sync replicas", [...uvarint(2), ...i32(1)], "[1]"),
  count("Eligible leaders", 0),
  count("Last known ELR", 0),
  count("Offline replicas", 0),
  tags(),
];

const respond = (api: ApiId, known: boolean, correlationId: number): Field[] => {
  const correlation = field("Correlation ID", i32(correlationId), correlationId, "correlation");
  switch (api) {
    case "produce":
      return [correlation, error(35, "35 unsupported version")];
    case "versions":
      return [
        correlation,
        error(0, NONE),
        count("API keys", 3),
        ...(["fetch", "versions", "describe"] as const).flatMap((id) => [
          field(APIS[id].label, i16(APIS[id].key), `key ${APIS[id].key}`),
          field("Min version", i16(APIS[id].version), APIS[id].version),
          field("Max version", i16(APIS[id].version), APIS[id].version),
          tags(),
        ]),
        field("Throttle", i32(0), "0 ms"),
        tags(),
      ];
    case "describe":
      return [
        correlation,
        tags(),
        field("Throttle", i32(0), "0 ms"),
        count("Topics", 1),
        known ? error(0, NONE) : error(3, "3 unknown topic"),
        field("Topic name", compactString(known ? TOPIC.name : GHOST.name), known ? TOPIC.name : GHOST.name),
        field("Topic ID", uuid(known ? TOPIC.id : NIL_UUID), known ? TOPIC.id : "all zeros"),
        field("Internal", [0], "false"),
        count("Partitions", known ? 2 : 0),
        ...(known ? [0, 1].flatMap(partitionFields) : []),
        field("Authorized operations", i32(0), 0),
        tags(),
        field("Cursor", [0xff], "null"),
        tags(),
      ];
    case "fetch": {
      const log = known ? partitionLog(LOG_MESSAGE) : [];
      return [
        correlation,
        tags(),
        field("Throttle", i32(0), "0 ms"),
        error(0, NONE),
        field("Session ID", i32(0), 0),
        count("Responses", 1),
        field("Topic ID", uuid(known ? TOPIC.id : GHOST.id), known ? TOPIC.id : GHOST.id),
        count("Partitions", 1),
        field("Partition", i32(0), 0),
        known ? error(0, NONE) : error(100, "100 unknown topic ID"),
        field("High watermark", i64(0), 0),
        field("Last stable offset", i64(0), 0),
        field("Log start offset", i64(0), 0),
        count("Aborted transactions", 0),
        field("Preferred replica", i32(0), 0),
        field("Records", [...uvarint(log.length + 1), ...log], known ? `${log.length} bytes, straight from the log file` : "empty"),
        tags(),
        tags(),
        tags(),
      ];
    }
  }
};

const summarise = (api: ApiId, known: boolean): string => {
  switch (api) {
    case "versions":
      return "The broker lists the three APIs it speaks, each with exactly one version. Nothing is read from disk.";
    case "describe":
      return known
        ? "The broker finds “orders” in the metadata log, then returns its ID and both partitions."
        : "No topic called “ghost” exists, so the broker returns error 3 with a zeroed ID and no partitions.";
    case "fetch":
      return known
        ? "The broker matches the topic ID, opens partition 0’s log file and sends every byte in it."
        : "The ID matches nothing in the metadata log, so the broker returns error 100 and no records.";
    case "produce":
      return "MyKafka has no Produce handler. It sends a 10-byte reply with error 35 and keeps the connection open.";
  }
};

export const exchange = (api: ApiId, known: boolean, correlationId: number): Exchange => ({
  request: frame([...requestHeader(api, correlationId), ...requestBody(api, known)]),
  response: frame(respond(api, known, correlationId)),
  summary: summarise(api, known),
});

export const hex = (byte: number) => byte.toString(16).padStart(2, "0");
export const flatten = (fields: Field[]) => fields.flatMap((f) => f.bytes);
