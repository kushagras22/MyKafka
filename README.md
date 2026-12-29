# MyKafka

A small Kafka broker written from scratch in Python, using only the standard library.
It listens on port 9092, speaks Kafka's binary wire protocol, and answers requests from log files on disk.
It is a project for learning how Kafka works, not a replacement for it.

## What it supports

| API | Key | Version | What it returns |
| --- | --- | --- | --- |
| ApiVersions | 18 | 4 | The APIs the broker supports |
| DescribeTopicPartitions | 75 | 0 | A topic's ID, partitions, leaders and replicas |
| Fetch | 1 | 16 | The record batches in a partition's log file |

Any other API or version gets error 35 (unsupported version).

## How a request is handled

1. The parent process accepts a TCP connection and forks a child process to serve it.
2. The child reads a 4-byte message size, then that many bytes.
3. It decodes the header and uses the API key and version to pick a decoder for the body.
4. For DescribeTopicPartitions and Fetch, it reads the cluster metadata log to find topics and partitions.
5. It sends the response with the same correlation ID, then waits for the next request.

## Run the broker

You need Python 3.10 or newer on Linux or macOS. On Windows, use WSL, because the broker relies on `os.fork`.

```sh
python3 -m app.main
```

DescribeTopicPartitions and Fetch read existing Kafka log files from `/tmp/kraft-combined-logs`.

## Limits

- There is no Produce API, so the broker can't accept messages.
- Fetch returns a partition's whole first log file and ignores the requested offset and byte limits.
- Batch checksums are read but not verified.
- There is no replication or leader election.

## Website

The [website](website/) folder has a Next.js site that walks through this workflow and shows the bytes of each request and response.

```sh
cd website
npm install
npm run dev   # http://localhost:3000
```
