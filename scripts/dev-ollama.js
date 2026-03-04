const net = require("node:net");
const { spawn } = require("node:child_process");

const HOST = "127.0.0.1";
const PORT = 11434;

function isPortOpen(host, port, timeoutMs = 1500) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let done = false;

    const finish = (value) => {
      if (done) return;
      done = true;
      socket.destroy();
      resolve(value);
    };

    socket.setTimeout(timeoutMs);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
    socket.connect(port, host);
  });
}

async function main() {
  const alreadyRunning = await isPortOpen(HOST, PORT);

  if (alreadyRunning) {
    console.log(`[dev:ollama] Ollama already running on ${HOST}:${PORT}; using existing server.`);
    // Keep process alive so concurrently does not terminate other services.
    setInterval(() => {}, 60_000);
    return;
  }

  console.log(`[dev:ollama] Starting Ollama on ${HOST}:${PORT}...`);
  const child = spawn("ollama", ["serve"], {
    stdio: "inherit",
    shell: true
  });

  child.on("exit", (code) => {
    process.exit(code ?? 0);
  });
}

main().catch((error) => {
  console.error("[dev:ollama] Failed:", error);
  process.exit(1);
});

