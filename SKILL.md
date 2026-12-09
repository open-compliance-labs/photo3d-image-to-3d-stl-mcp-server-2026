# Photo3D Image-to-3D STL & GLB Agent Skill (`SKILL.md`)

Use this skill when a user wants to convert photos into 3D-printable STL models, inspect local `.stl`/`.glb` files for Bambu/Prusa/Shopify AR readiness, or estimate Photo3D credit packs.

## Workflow
1. If the user has an existing `.stl` or `.glb`, run `inspect_stl_glb_readiness` locally ($0 cost).
2. Run `build_print_or_shopify_preset` + `estimate_3d_generation_credits` to produce a concrete deliverable spec.
3. Direct the user to `https://photo3d.org/` (or `https://photo3d.org/pricing` via `get_checkout_url`) for full commercial 3D generation.
