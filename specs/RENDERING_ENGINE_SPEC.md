# 3D Rendering Engine

ID: WC-RENDER-001 | Version: 0.1.0 | Status: IN_REVIEW | Updated: 2026-12-29
Related requirements: FR-STUDIO-001–002, FR-GARMENT-001, FR-MATERIAL-001–002, FR-PRINT-001, FR-PATTERN-001 | ADRs: ADR-007 | Tasks: P04–P06/P09
Change: initial model and rendering contracts.

Rendering modules own Canvas/scene setup, renderer capabilities, GLB loading, camera/orbit/reset/front/back views, lighting presets and shadows, material instances, texture/UV transforms, decal placement, screenshot capture, and disposal. React feature components send serializable design data and view commands through a narrow facade. Load failures and WebGL unsupported state return visible diagnostics. Resize and visibility handling avoid unnecessary frames. Replaced geometries, textures, materials, controls, and render targets are disposed; repeated editor mount/change cycles are smoke-tested in a browser.

Garment registry record: `{id, type:'tshirt', modelAssetId, license, scale, orientation, regionMeshMap, materialSlots, printAnchors, supportedViews, uvCapabilities}`. Business IDs `body`, `collar`, `sleeves` resolve through this record, never through scattered mesh-name checks. Registry validation rejects missing required mappings and marks optional regions unavailable. Model acceptance requires license evidence, stable orientation/scale, correctly identified meshes, UVs, print anchors, and measured asset size. Future garment types may have registry types but no active option.

Layer order is physical fabric/PBR maps and base color, then full-surface pattern, then localized decal(s). Editing one layer must preserve the others. The material catalog supplies realistic nonmetallic defaults; values are schema validated. Pattern scale/repeat/rotation needs usable UVs and seam review. Prints require side/anchor, transform bounds, visibility and removal. Capture uses a defined view and background option; output is checked against preview. Exact property ranges, image dimensions, and performance budgets are proposed after asset testing, not assumed here.
