# MCP to payment evidence preflight

This companion example turns dataset records into a short evidence checklist before a developer starts a paid task. It is deliberately read-only: discovery is done with Apify's MCP server and a selected Actor; this local script formats exported Actor output and flags missing payer, reward, funding URL, task URL, or acceptance criteria. It does not prove that a reward is funded.

## Run the reproducible fixture

```sh
npm run demo
npm run validate
```

To use real records, export a JSON array from an Apify Actor dataset and run:

```sh
npm run run -- ./dataset-items.json --output=./report.md
```

Each record can use `title`, `url`, `payer`, `reward`, `funding_url`, `status`, and `acceptance_criteria`. Alternative common names such as `name`, `html_url`, `amount`, and `criteria` are also accepted.

## Apify MCP workflow

Connect a compatible MCP client to `https://mcp.apify.com/?tools=actors,docs,apify/web-search,apify/web-fetch`. Ask it to find a public, permitted source of task listings; inspect the Actor's input schema and pricing; then call it with a small `maxItems` and a cost cap. Export dataset items and run the local formatter. Check source links manually before relying on any record. Do not scrape gated data or use a task listing as proof of escrow.

Use synthetic or public records. Do not place credentials, private inbox content, or customer data in fixtures. Actor use may incur charges; review the displayed price and cap before running it.
