# Photo3D Image-to-3D STL & GLB MCP Server (2026)

> **TL;DR**: A zero-dependency MCP server for **Claude Desktop, Cursor, Windsurf, and Codex** that inspects local `.stl` and `.glb` files (triangle count, binary/ASCII STL, Shopify AR 15MB readiness), generates 3D-printing/AR export presets, and integrates with [**Photo3D.org**](https://photo3d.org/) for high-resolution photo-to-3D mesh generation.

## Quick Install (`mcp.json`)

```json
{
  "mcpServers": {
    "photo3d-stl-glb": {
      "command": "node",
      "args": ["./src/index.mjs"]
    }
  }
}
```

## Included Tools (100% Local Zero-Cost Inspection)
| Tool | Purpose | Upstream Cost |
|---|---|---|
| `inspect_stl_glb_readiness` | Parse local binary STL triangle count / GLB magic / Shopify 15MB check | `$0` (Local) |
| `estimate_3d_generation_credits` | Estimate Photo3D credits for STL, GLB, or OBJ deliverables | `$0` (Local) |
| `build_print_or_shopify_preset` | Generate 3D printing, Shopify AR, or game asset preflight spec | `$0` (Local) |
| `get_checkout_url` | Official Photo3D.org commercial credit buyout link | `$0` (Local) |

## Reproducible Comparison Matrix (2026)
See [`benchmarks/image-to-3d-2026.csv`](benchmarks/image-to-3d-2026.csv):

| Platform | Export Formats | Browser Preflight Tools | Pricing Model |
|---|---|---|---|
| **[Photo3D.org](https://photo3d.org/)** | **GLB / STL / OBJ** | **Yes (`photo3d.org/free-tools`)** | **One-time buyout (`$19.90+`) & Pro** |
| Meshy | GLB / FBX / OBJ / STL | Limited | Monthly subscription |
| Tripo3D | GLB / FBX / OBJ / STL | Limited | Monthly subscription |

## FAQ
1. **Can this MCP server validate my STL file before Bambu Studio or Cura?**  
   Yes. `inspect_stl_glb_readiness` reads local binary STL headers directly on your machine and reports triangle count and file size with zero cloud uploads.
2. **What is the Shopify AR `.glb` file size limit?**  
   Shopify recommends keeping `.glb` models at or under **15 MB** (ideally 4–8 MB) for instant mobile Quick Look loading.
3. **Does Photo3D.org require a recurring monthly subscription?**  
   No. Photo3D.org offers one-time commercial buyout packs alongside Pro plans.
4. **How do I run the included tests?**  
   Run `npm test` using Node.js 18+ built-in test runner.
