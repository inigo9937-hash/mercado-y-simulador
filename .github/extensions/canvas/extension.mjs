// Extension: canvas
// A custom Copilot CLI extension.
//
// extension.json declares this canvas and its actions, so the canvas is listed
// without starting this process; the process starts when the canvas is first
// opened. This entry point registers the canvas from that same declaration, so
// the two cannot drift apart: declare the canvas's actions and input schemas in
// extension.json, and add a handler below for each declared action. To add
// another canvas, declare it in extension.json and register it with its own
// createCanvas call below; every declared canvas must be registered.
// extension.json accepts only the $schema, schemaVersion, version, initialization,
// tools, canvases, and commands fields; any other field turns on-demand loading
// off.
//
// This single-file skeleton is a starting point. For more complex canvases
// (multiple actions with non-trivial logic, shared state, a custom renderer,
// etc.) prefer splitting things out: move each action handler into its own
// function, extract `open`/`onClose` into helpers, and pull large units
// (renderer assets, schema definitions, shared utilities) into sibling files
// imported from this entry point. Keep extension.mjs focused on wiring.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { joinSession, createCanvas } from "@microsoft/copilot-sdk/extension";
import manifest from "./extension.json" with { type: "json" };

const servers = new Map();

function renderHtml(instanceId, state) {
    const theme = state.theme === "dark" ? "dark" : "light";
    return `<!doctype html>
<html lang="en" data-theme="${theme}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#f6f7fb" />
    <title>Nexus</title>
    <style>
      :root {
        --status-bar-color: #f6f7fb;
        --ink: #17181c;
        --muted: #70727c;
        --surface: #ffffff;
        --surface-soft: #f6f7fb;
        --line: #e7e8ec;
        --accent: #625bf6;
        --accent-soft: #eeedff;
        --green: #27a26b;
        --shadow: 0 18px 50px rgba(24, 25, 31, 0.08);
      }
      :root[data-theme="dark"] {
        --status-bar-color: #17181c;
        --ink: #f4f4f6;
        --muted: #a7a9b2;
        --surface: #202126;
        --surface-soft: #17181c;
        --line: #34353c;
        --accent: #918aff;
        --accent-soft: #302e50;
        --green: #54c98d;
        --shadow: 0 18px 50px rgba(0, 0, 0, 0.24);
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        background: var(--surface-soft);
        color: var(--ink);
        font-family: var(--font-sans, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      }
      .shell {
        min-height: 100vh;
        display: grid;
        grid-template-columns: 230px 1fr;
      }
      aside {
        border-right: 1px solid var(--line);
        background: var(--surface);
        padding: 24px 18px;
        display: flex;
        flex-direction: column;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 18px;
        font-weight: 800;
        letter-spacing: -0.02em;
        margin: 2px 8px 34px;
      }
      .brand-mark {
        width: 30px;
        height: 30px;
        border-radius: 9px;
        background: var(--accent);
        display: grid;
        place-items: center;
        color: white;
        box-shadow: 0 8px 18px rgba(98, 91, 246, 0.28);
      }
      nav { display: grid; gap: 6px; }
      .nav-item {
        border: 0;
        width: 100%;
        background: transparent;
        color: var(--muted);
        text-align: left;
        border-radius: 10px;
        padding: 10px 12px;
        font: inherit;
        cursor: pointer;
      }
      .nav-item.active {
        color: var(--ink);
        background: var(--surface-soft);
        font-weight: 700;
      }
      .profile {
        margin-top: auto;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 8px 0;
      }
      .avatar {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: linear-gradient(135deg, #f0b7a5, #6b63d9);
      }
      .profile strong { display: block; font-size: 13px; }
      .profile span { color: var(--muted); font-size: 12px; }
      main { padding: 32px clamp(24px, 4vw, 56px) 48px; overflow: auto; }
      .topbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        margin-bottom: 28px;
      }
      h1 {
        margin: 0;
        font-size: clamp(28px, 4vw, 42px);
        letter-spacing: -0.045em;
        line-height: 1;
      }
      .top-actions { display: flex; gap: 8px; }
      button.icon {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 1px solid var(--line);
        background: var(--surface);
        color: var(--ink);
        cursor: pointer;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(12, 1fr);
        gap: 16px;
      }
      .card {
        background: var(--surface);
        border: 1px solid var(--line);
        border-radius: 16px;
        box-shadow: var(--shadow);
      }
      .hero {
        grid-column: span 8;
        min-height: 260px;
        padding: 30px;
        position: relative;
        overflow: hidden;
        background: linear-gradient(135deg, var(--surface) 0%, var(--accent-soft) 100%);
      }
      .hero::after {
        content: "";
        position: absolute;
        width: 260px;
        height: 260px;
        right: -70px;
        bottom: -125px;
        border: 34px solid color-mix(in srgb, var(--accent) 18%, transparent);
        border-radius: 50%;
      }
      .eyebrow {
        color: var(--accent);
        font-size: 12px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.12em;
      }
      .hero h2 {
        max-width: 480px;
        margin: 18px 0 12px;
        font-size: clamp(26px, 3vw, 38px);
        line-height: 1.04;
        letter-spacing: -0.04em;
      }
      .hero p { max-width: 460px; color: var(--muted); line-height: 1.6; }
      .cta {
        margin-top: 18px;
        border: 0;
        border-radius: 10px;
        background: var(--ink);
        color: var(--surface);
        padding: 12px 16px;
        font: inherit;
        font-weight: 750;
        cursor: pointer;
      }
      .metric {
        grid-column: span 4;
        padding: 24px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        min-height: 260px;
      }
      .metric-label { color: var(--muted); font-size: 13px; }
      .metric-value {
        font-size: 54px;
        line-height: 1;
        font-weight: 850;
        letter-spacing: -0.06em;
      }
      .trend { color: var(--green); font-size: 13px; font-weight: 800; }
      .chart {
        grid-column: span 8;
        height: 230px;
        padding: 22px 24px 16px;
      }
      .card-title { font-size: 15px; font-weight: 800; }
      .bars {
        height: 150px;
        display: flex;
        align-items: end;
        gap: 10px;
        margin-top: 18px;
      }
      .bar {
        flex: 1;
        min-width: 10px;
        border-radius: 7px 7px 3px 3px;
        background: var(--accent-soft);
      }
      .bar.active { background: var(--accent); }
      .activity {
        grid-column: span 4;
        padding: 22px 24px;
        height: 230px;
      }
      .activity ul { list-style: none; padding: 0; margin: 18px 0 0; }
      .activity li {
        display: flex;
        gap: 10px;
        align-items: center;
        padding: 10px 0;
        border-bottom: 1px solid var(--line);
        font-size: 13px;
      }
      .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); }
      .activity li span { color: var(--muted); margin-left: auto; font-size: 12px; }
      @media (max-width: 900px) {
        .shell { grid-template-columns: 74px 1fr; }
        aside { padding: 20px 12px; }
        .brand { margin-inline: 10px; }
        .brand-name, .nav-item span, .profile div { display: none; }
        .nav-item { text-align: center; }
        .hero, .chart { grid-column: span 12; }
        .metric, .activity { grid-column: span 6; }
      }
      @media (max-width: 620px) {
        .shell { display: block; }
        aside { display: none; }
        main { padding: 24px 16px; }
        .metric, .activity { grid-column: span 12; }
      }
    </style>
  </head>
  <body>
    <div class="shell">
      <aside>
        <div class="brand"><div class="brand-mark">N</div><span class="brand-name">Nexus</span></div>
        <nav>
          <button class="nav-item active"><span>Overview</span></button>
          <button class="nav-item"><span>Projects</span></button>
          <button class="nav-item"><span>Analytics</span></button>
          <button class="nav-item"><span>Team</span></button>
        </nav>
        <div class="profile"><div class="avatar"></div><div><strong>Alex Morgan</strong><span>Workspace admin</span></div></div>
      </aside>
      <main>
        <header class="topbar">
          <h1>Good morning, Alex</h1>
          <div class="top-actions">
            <button class="icon" id="themeButton" aria-label="Toggle theme">◐</button>
            <button class="icon" aria-label="Notifications">•••</button>
          </div>
        </header>
        <section class="grid">
          <article class="card hero">
            <div class="eyebrow">Weekly focus</div>
            <h2>Turn your best ideas into momentum.</h2>
            <p>Five priorities are moving this week. Your team has cleared 68% of the sprint backlog.</p>
            <button class="cta" id="actionButton">View sprint</button>
          </article>
          <article class="card metric">
            <div class="metric-label">Active projects</div>
            <div>
              <div class="metric-value">12</div>
              <div class="trend">↑ 8.2% this month</div>
            </div>
          </article>
          <article class="card chart">
            <div class="card-title">Team velocity</div>
            <div class="bars" aria-label="Weekly velocity chart">
              <div class="bar" style="height:36%"></div>
              <div class="bar" style="height:52%"></div>
              <div class="bar" style="height:44%"></div>
              <div class="bar" style="height:68%"></div>
              <div class="bar" style="height:61%"></div>
              <div class="bar active" style="height:84%"></div>
              <div class="bar" style="height:72%"></div>
              <div class="bar" style="height:92%"></div>
            </div>
          </article>
          <article class="card activity">
            <div class="card-title">Recent activity</div>
            <ul>
              <li><i class="dot"></i> Launch plan updated <span>12m</span></li>
              <li><i class="dot"></i> Design review complete <span>1h</span></li>
              <li><i class="dot"></i> New milestone created <span>3h</span></li>
            </ul>
          </article>
        </section>
      </main>
    </div>
    <script>
      const root = document.documentElement;
      const themeButton = document.getElementById("themeButton");
      async function setTheme(theme) {
        await fetch("/api/theme", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ theme })
        });
      }
      themeButton.addEventListener("click", () => {
        const next = root.dataset.theme === "dark" ? "light" : "dark";
        setTheme(next);
      });
      document.querySelectorAll(".nav-item").forEach((item) => {
        item.addEventListener("click", () => {
          document.querySelector(".nav-item.active")?.classList.remove("active");
          item.classList.add("active");
        });
      });
      document.getElementById("actionButton").addEventListener("click", () => {
        document.querySelector(".nav-item:nth-child(2)")?.click();
      });
      const events = new EventSource("/events");
      events.onmessage = (event) => {
        const state = JSON.parse(event.data);
        root.dataset.theme = state.theme;
        document.querySelector('meta[name="theme-color"]')?.setAttribute(
          "content",
          state.theme === "dark" ? "#17181c" : "#f6f7fb"
        );
      };
    </script>
  </body>
</html>`;
}

async function startServer(instanceId, workingDirectory) {
    const entry = { state: { theme: "light" }, subscribers: new Set(), server: null, url: "" };
    const root = resolve(workingDirectory || process.cwd());
    const server = createServer(async (req, res) => {
        const url = new URL(req.url || "/", "http://127.0.0.1");
        if (req.method === "GET" && url.pathname === "/events") {
            res.writeHead(200, {
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
            });
            res.write(`data: ${JSON.stringify(entry.state)}\n\n`);
            entry.subscribers.add(res);
            req.on("close", () => entry.subscribers.delete(res));
            return;
        }
        if (req.method === "POST" && url.pathname === "/api/theme") {
            let body = "";
            req.on("data", (chunk) => { body += chunk; });
            req.on("end", () => {
                try {
                    const { theme } = JSON.parse(body);
                    if (theme === "light" || theme === "dark") {
                        entry.state.theme = theme;
                        publish(entry);
                        res.writeHead(200, { "Content-Type": "application/json" });
                        res.end(JSON.stringify(entry.state));
                        return;
                    }
                } catch {}
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ error: "Invalid theme" }));
            });
            return;
        }
        if (req.method === "GET") {
            const relativePath = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
            const filePath = resolve(root, `.${relativePath}`);
            if (filePath !== root && !filePath.startsWith(root + sep)) {
                res.writeHead(403);
                res.end("Forbidden");
                return;
            }
            try {
                const content = await readFile(filePath);
                const types = {
                    ".html": "text/html; charset=utf-8",
                    ".css": "text/css; charset=utf-8",
                    ".js": "text/javascript; charset=utf-8",
                    ".json": "application/json; charset=utf-8",
                    ".svg": "image/svg+xml",
                    ".png": "image/png",
                    ".jpg": "image/jpeg",
                    ".jpeg": "image/jpeg",
                };
                res.setHeader("Content-Type", types[extname(filePath).toLowerCase()] || "application/octet-stream");
                res.end(content);
            } catch {
                res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
                res.end("Not found");
            }
            return;
        }
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(renderHtml(instanceId, entry.state));
    });
    entry.server = server;
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    entry.url = `http://127.0.0.1:${port}/`;
    return entry;
}

function publish(entry) {
    const payload = `data: ${JSON.stringify(entry.state)}\n\n`;
    for (const subscriber of entry.subscribers) {
        subscriber.write(payload);
    }
}

const actionHandlers = {
    set_theme: async (ctx) => {
        const entry = servers.get(ctx.instanceId);
        if (!entry) {
            throw new Error("Canvas is not open");
        }
        entry.state.theme = ctx.input.theme;
        publish(entry);
        return entry.state;
    },
    get_status: async (ctx) => {
        const entry = servers.get(ctx.instanceId);
        if (!entry) {
            throw new Error("Canvas is not open");
        }
        return { instanceId: ctx.instanceId, theme: entry.state.theme };
    },
};

const [declaration] = manifest.canvases;

await joinSession({
    canvases: { definitions: [
        createCanvas({
            ...declaration,
            actions: declaration.actions?.map((action) => {
                const handler = Object.hasOwn(actionHandlers, action.name)
                    ? actionHandlers[action.name]
                    : undefined;
                if (typeof handler !== "function") {
                    throw new Error(`No handler for action "${action.name}" declared in extension.json`);
                }
                return { ...action, handler };
            }),
            // Called when the agent or host opens the canvas. We boot a local
            // HTTP server on an ephemeral port and hand its URL back to the
            // host so it can render the canvas. Re-opens with the same
            // instanceId reuse the existing server. Use `ctx.session` to
            // interact with the session (for example `ctx.session.on(...)`).
            open: async (ctx) => {
                let entry = servers.get(ctx.instanceId);
                if (!entry) {
                    entry = await startServer(ctx.instanceId, ctx.workingDirectory);
                    servers.set(ctx.instanceId, entry);
                }
                return {
                    title: declaration.displayName,
                    url: entry.url,
                };
            },
            // Tear the per-instance server down when the canvas is closed so
            // ports are not leaked across the lifetime of the extension.
            onClose: async (ctx) => {
                const entry = servers.get(ctx.instanceId);
                if (entry) {
                    servers.delete(ctx.instanceId);
                    await new Promise((resolve) => entry.server.close(() => resolve()));
                }
            },
        }),
    ] },
});
