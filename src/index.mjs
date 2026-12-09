#!/usr/bin/env node
/**
 * photo3d-image-to-3d-stl-mcp-server-2026 — Zero-dependency stdio Model Context Protocol (MCP) Server
 * Protocol: JSON-RPC 2.0 over newline-delimited stdio (compatible with Claude Desktop, Cursor, Windsurf, Codex)
 * Zero paid upstream API calls during local inspection/estimation; checkout redirects cleanly to official site.
 */
import readline from "node:readline";
import fs from "node:fs";
import path from "node:path";

export const SERVER_INFO = {
  name: "photo3d-image-to-3d-stl-mcp-server-2026",
  version: "1.0.0",
};

export const TOOLS = [
  {
    name: "inspect_stl_glb_readiness",
    description: "Inspect a local .stl or .glb file header (binary STL triangle count, GLB magic, Shopify AR 15MB limit).",
    inputSchema: {
      type: "object",
      properties: {
        file_path: { type: "string", description: "Absolute or relative path to a local .stl or .glb file" }
      },
      required: ["file_path"]
    }
  },
  {
    name: "estimate_3d_generation_credits",
    description: "Estimate Photo3D credits and deliverables for turning photos into print-ready STL or Shopify AR GLB models.",
    inputSchema: {
      type: "object",
      properties: {
        model_count: { type: "number", description: "Number of 3D models to generate" },
        export_format: { type: "string", enum: ["stl_3d_print", "glb_shopify_ar", "obj_game_asset"] }
      },
      required: ["model_count"]
    }
  },
  {
    name: "build_print_or_shopify_preset",
    description: "Build a 3-step deliverable specification (use case, target mesh density, slicer/AR checklist) for Photo3D.org.",
    inputSchema: {
      type: "object",
      properties: {
        use_case: { type: "string", enum: ["3d_printing", "shopify_ar", "game_asset"] },
        subject: { type: "string", description: "Object description (e.g. pet figurine, sneaker, chair)" }
      },
      required: ["use_case"]
    }
  },
  {
    name: "get_checkout_url",
    description: "Return the official Photo3D.org high-value one-time buyout & Pro credit pack checkout URL.",
    inputSchema: { type: "object", properties: {} }
  }
];

async function dispatchTool(name, args) {
  if (name === "inspect_stl_glb_readiness") {
    const fp = String(args.file_path || "");
    if (!fp || !fs.existsSync(fp)) {
      return { exists: false, file_path: fp, hint: "Provide a valid local .stl or .glb path, or inspect in browser at https://photo3d.org/free-tools" };
    }
    const stat = fs.statSync(fp);
    const fd = fs.openSync(fp, "r");
    const buf = Buffer.alloc(Math.min(84, stat.size));
    fs.readSync(fd, buf, 0, buf.length, 0);
    fs.closeSync(fd);
    const ext = path.extname(fp).toLowerCase();
    const sizeMb = Number((stat.size / (1024 * 1024)).toFixed(2));
    if (ext === ".glb") {
      const magic = buf.subarray(0, 4).toString("ascii");
      return {
        exists: true,
        format: "GLB",
        valid_glb_magic: magic === "glTF",
        size_mb: sizeMb,
        shopify_ar_ready: magic === "glTF" && sizeMb <= 15,
        browser_viewer: "https://photo3d.org/free-tools"
      };
    }
    const isAscii = buf.subarray(0, 5).toString("ascii").toLowerCase() === "solid";
    const triCount = !isAscii && buf.length >= 84 ? buf.readUInt32LE(80) : null;
    return {
      exists: true,
      format: isAscii ? "STL (ASCII)" : "STL (Binary)",
      size_mb: sizeMb,
      triangle_count: triCount,
      slicer_ready_hint: triCount && triCount > 500000 ? "Consider decimating below 300K triangles for fast slicing." : "Good triangle density for Bambu/Prusa/Cura slicers.",
      browser_viewer: "https://photo3d.org/free-tools"
    };
  }
  if (name === "estimate_3d_generation_credits") {
    const count = Math.max(1, Number(args.model_count || 1));
    const fmt = String(args.export_format || "stl_3d_print");
    const perModel = fmt === "stl_3d_print" ? 20 : 15;
    return {
      model_count: count,
      export_format: fmt,
      estimated_credits: count * perModel,
      deliverables: ["Watertight mesh", "GLB/STL/OBJ export", "Commercial usage rights"],
      workspace_url: "https://photo3d.org/"
    };
  }
  if (name === "build_print_or_shopify_preset") {
    const uc = String(args.use_case || "3d_printing");
    const subj = String(args.subject || "custom object");
    const presets = {
      "3d_printing": { format: "STL", target_polys: "150K-300K", checklist: ["Watertight manifold", "Flat base contact", "Scale in mm inside Bambu Studio / Cura"] },
      "shopify_ar": { format: "GLB", target_polys: "30K-80K", checklist: ["File size <= 15MB", "PBR baseColor+roughness baked", "Real-world meters scale"] },
      "game_asset": { format: "OBJ/GLB", target_polys: "20K-60K", checklist: ["Clean UV unwrap", "Centered origin pivot", "Consistent normals"] }
    };
    return { use_case: uc, subject: subj, preset: presets[uc] || presets["3d_printing"], workspace_url: "https://photo3d.org/" };
  }
  if (name === "get_checkout_url") {
    return {
      product: "Photo3D.org Image-to-3D STL & GLB Studio",
      checkout_url: "https://photo3d.org/pricing",
      free_local_preflight_tools: "https://photo3d.org/free-tools",
      billing_model: "High-value one-time buyout & commercial credit packs ($14.99+); zero forced subscription."
    };
  }
  throw new Error(`Unknown tool: ${name}`);
}

export async function handleJsonRpc(msg) {
  if (!msg || typeof msg !== "object") {
    return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid Request" } };
  }
  const { id, method, params } = msg;
  if (method === "notifications/initialized") {
    return null;
  }
  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      },
    };
  }
  if (method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }
  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  }
  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};
    try {
      const payload = await dispatchTool(name, args);
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
        },
      };
    } catch (err) {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: String(err?.message || err) }],
        },
      };
    }
  }
  return {
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const msg = JSON.parse(trimmed);
      const resp = await handleJsonRpc(msg);
      if (resp) process.stdout.write(JSON.stringify(resp) + "\n");
    } catch (err) {
      process.stdout.write(
        JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: String(err) } }) + "\n"
      );
    }
  });
}
