# AquaFlow — Municipal Water Schedule Dashboard

AquaFlow is a responsive, Apple-inspired web dashboard for viewing municipal water-supply schedules. It includes:

- Overview dashboard with the next expected supply window and a seven-day outlook.
- Area/locality selector, schedule table, and area cards.
- Service-update view for maintenance and disruption notes returned by the data source.
- Flow Assistant, which sends questions to a locally hosted OpenAI-compatible AI model.
- A backend connector for an authorized municipality JSON API.
- Clearly labelled sample data so the interface can be demonstrated before an official source is connected.

**Important:** The project is currently in demo-data mode until an authorized municipality API endpoint and its response format are supplied. The example dates and localities are illustrative only; they are not official water-supply commitments.

## 1. Requirements

- Windows 10/11, macOS, or Linux.
- Node.js 18 or later. No npm package installation is required; the app uses Node's built-in modules.
- Optional: LM Studio, Ollama, or another local model server with an OpenAI-compatible `/v1/models` and `/v1/chat/completions` API.
- Optional: authorized municipality API endpoint and credentials.

## 2. Run on Windows

1. Extract the AquaFlow folder to a convenient location.
2. Open PowerShell inside the extracted `AquaFlow` folder.
3. Create the local configuration file:

   ```powershell
   Copy-Item .env.example .env
   ```

4. Start the dashboard:

   ```powershell
   npm start
   ```

   You can also use `node server.mjs`.

5. Open **http://localhost:4173** in Chrome or Edge. You can also double-click `Start-AquaFlow.bat` to start the server and open the dashboard.

The app starts in demo mode. This is expected until a real municipality endpoint is configured.

## 3. Connect a local AI model

AquaFlow does not call a hosted AI service. Its backend sends the chat prompt and the currently available schedule context to the endpoint in `LOCAL_AI_BASE_URL`.

### LM Studio on the same computer

1. Open LM Studio and load the model you want to use.
2. Start its local server and confirm the OpenAI-compatible server URL. A common default is `http://127.0.0.1:1235/v1`.
3. In AquaFlow's `.env` file, set:

   ```env
   LOCAL_AI_BASE_URL=http://127.0.0.1:1235/v1
   LOCAL_AI_MODEL=
   LOCAL_AI_API_KEY=
   ```

4. Save `.env`, restart AquaFlow, then open **Flow assistant** and **Data connections → Test local AI**.

Leave `LOCAL_AI_MODEL` blank to let AquaFlow select the first model returned by the local `/v1/models` endpoint. If your server requires a model ID, copy the exact ID reported by that endpoint into `LOCAL_AI_MODEL`.

### Ollama

Use an Ollama version/configuration that supports its OpenAI-compatible API and set the base URL, commonly:

```env
LOCAL_AI_BASE_URL=http://127.0.0.1:11434/v1
LOCAL_AI_MODEL=your-model-id
```

The model ID must match what the server reports.

### AI running on another computer

If the AI server runs on another computer on the same trusted Wi-Fi network, use that computer's LAN IP instead of `127.0.0.1`. For example:

```env
LOCAL_AI_BASE_URL=http://192.168.1.50:1235/v1
```

The example IP is only a placeholder. Find the AI computer's current Wi-Fi IPv4 address, enable its model server's LAN/network access if supported, and allow the model-server port through the computer's **Private network** firewall. Keep both computers on the same non-guest network. Do not expose a model server or the AquaFlow backend directly to the public internet.

If a local network proxy is already running on the same computer as AquaFlow and exposes an OpenAI-compatible API on port `8766`, you may instead use:

```env
LOCAL_AI_BASE_URL=http://127.0.0.1:8766/v1
```

Restart AquaFlow after changing `.env`.

## 4. Connect the municipality schedule source

AquaFlow needs an **authorized data interface**. A mobile app name alone is not enough to build a reliable connection. Obtain the municipality's API documentation, an approved endpoint, the authentication method, and permission to access the schedule data. If the mobile app does not provide an authorized API, ask the municipality for an approved integration, data export, or public schedule feed. Do not bypass app security or assume private app endpoints are public.

Set the endpoint in `.env`:

```env
MUNICIPALITY_API_URL=https://municipality.example/api/water-schedule
MUNICIPALITY_API_KEY=replace-with-authorized-key
MUNICIPALITY_AUTH_HEADER=Authorization
MUNICIPALITY_AUTH_SCHEME=Bearer
MUNICIPALITY_EXTRA_HEADERS_JSON={}
```

Use the real endpoint and credentials provided by the municipality; the example URL and key are placeholders. If the endpoint does not require an API key, leave `MUNICIPALITY_API_KEY` blank.

### Expected JSON response

AquaFlow accepts a top-level array or an array under `schedules`, `data`, or `result.schedules`. For example:

```json
{
  "schedules": [
    {
      "id": "schedule-001",
      "area": "Lakeview Colony",
      "zone": "North Zone",
      "date": "2026-11-30",
      "startTime": "06:00",
      "endTime": "08:00",
      "status": "Scheduled",
      "note": "Planned municipal water-supply window."
    }
  ]
}
```

The normalizer also recognizes common aliases:

- Date: `date`, `supplyDate`, `scheduledDate`, `deliveryDate`.
- Locality: `area`, `ward`, `locality`, `zoneName`, `location`.
- Start: `startTime`, `start`, `from`, `windowStart`.
- End: `endTime`, `end`, `to`, `windowEnd`.
- Status: `status`, `state`.
- Note: `note`, `message`, `remarks`.

If the official response uses a different shape, the small `normalizeSchedules()` function in `server.mjs` must be adapted to the municipality's documented response. Do not assume a live connection until the dashboard's source indicator says **LIVE MUNICIPAL DATA**.

Optional custom request headers can be configured as JSON:

```env
MUNICIPALITY_EXTRA_HEADERS_JSON={"X-Client-Name":"AquaFlow"}
```

Keep `.env` private. Do not paste API keys, passwords, or private tokens into chat or commit them to a public repository.

## 5. Data and AI behaviour

- When no municipality endpoint is configured, the app generates rolling sample schedules for the demo interface.
- When a configured endpoint fails or returns an unsupported response, AquaFlow clearly switches back to demo data and shows a connection message.
- The AI receives the current schedule context and is instructed not to invent supply dates, service notices, or municipal policies.
- When the schedule source is demo data, the AI is instructed to disclose that it is sample information.
- AquaFlow is an information dashboard. It does not control pumps, valves, meters, or municipal infrastructure.

## 6. Project structure

```text
AquaFlow/
├── public/
│   ├── index.html       # Dashboard pages and layout
│   ├── styles.css       # Responsive visual design
│   └── app.js           # Navigation, charts, schedule and assistant UI
├── .env.example         # Configuration template
├── .gitignore
├── package.json
├── README.md
└── server.mjs           # Static server, municipality adapter and local-AI proxy
```

## 7. Troubleshooting

**The page does not open**

- Confirm Node.js 18+ is installed: `node --version`.
- Check the PowerShell window for startup errors.
- If port 4173 is already in use, set a different `PORT` in `.env`, restart, and open that port in the browser.

**Local AI says it is offline**

- Confirm a model is loaded and the model server is running.
- Open the configured `/v1/models` URL locally to confirm the endpoint responds.
- Check that `LOCAL_AI_BASE_URL` includes `/v1` and that the port is correct.
- If AI is on another computer, use its current LAN IP and check its model-server network/firewall settings.
- Check the PowerShell window for errors from the model server.

**Municipality data remains in demo mode**

- Confirm that the municipality endpoint is authorized and reachable from the AquaFlow computer.
- Check authentication header settings and endpoint path.
- Confirm that the response is JSON and includes a supported schedules array and date field.
- Check the PowerShell window and the Data connections page for the connection status.

## 8. Before presenting this as a live service

Replace all sample data with a verified municipality data feed, confirm its schedule and notice semantics with the data provider, and test several localities and dates against the official source. Do not label the service as real-time or official until that integration has been verified.
