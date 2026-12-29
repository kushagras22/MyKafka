# MyKafka website

A one-page Next.js site that explains how the broker in this repository handles a request.

```sh
cd website
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

- `src/data/wire.ts` encodes the requests and responses shown on the page. Keep it in step with `app/protocol/message/`.
- `src/data/content.ts` holds the text and the links to source lines, which are pinned to a commit.
- `src/components/RollButton.tsx` is the rolling button. Use it for every clickable control.
