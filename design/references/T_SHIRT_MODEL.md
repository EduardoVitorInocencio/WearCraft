# Selected T-shirt model — P00 provenance and P06-T001 technical audit

Status: APPROVED FOR P06-T001 (CC-BY-4.0 ATTRIBUTION REQUIRED) | Related tasks: P00-T002, P06-T001, P06-T003, P06-T007, P07-T001, P07-T007

## Provenance, license, and attribution

The human developer provided `C:/Users/profe/Downloads/t_shirt.glb` and explicitly authorized its use in WearCraft in conversation. During the `P06-T001` glTF JSON chunk audit, embedded `asset.extras` metadata was found inside the binary:

- **Title:** `T Shirt`
- **Author:** `funlab117` (`https://sketchfab.com/funlab117`)
- **Source:** `https://sketchfab.com/3d-models/t-shirt-c1a3e5eb9b5445f4b7d4be82f1127eba`
- **License:** `CC-BY-4.0` (`http://creativecommons.org/licenses/by/4.0/`)

**Conflict / compliance note recorded per `AGENTS.md`:** P00 initially noted the file as user-created with no glTF copyright field. The `P06-T001` audit verified that `asset.extras` declares `CC-BY-4.0` by `funlab117`. `CC-BY-4.0` permits use, modification, and redistribution in WearCraft MVP **provided attribution is preserved** in repository documentation/credits. This model remains distinct from the technical reference repository's `shirt_baked.glb`.

| Property | Observed value |
| --- | --- |
| Filename | `t_shirt.glb` |
| SHA-256 | `174D2439C1505A928E189234209A65656646C89C9C6344963C9F5C82B30831F1` |
| File size | 6,786,916 bytes (~6.47 MB) |
| Container | glTF 2.0 binary; JSON and BIN chunks; declared length matches file length |
| Exporter metadata | `Sketchfab-14.32.1`; `asset.extras.license: CC-BY-4.0` |
| Scene | One scene, 21 nodes, 10 triangle meshes, two PBR materials |
| Geometry | 122,543 vertex records and 237,938 triangles across the 10 meshes |
| Raw bounds (`Cloth_1` meters) | `X: [-0.327103, 0.325850]`, `Y: [0.936287, 1.637911]`, `Z: [-0.149349, 0.159736]` |
| Resources | No embedded image, texture, animation, camera or required glTF extension |

## Verified garment-region map (`TSHIRT_REGISTRY_RECORD`)

| Business region | Model nodes / meshes | Material slot | P06-T001 geometric verification |
| --- | --- | --- | --- |
| `body` | `Body_Front_Node_4` (`Object_10`, `Object_11`, `Object_12`), `Body_Back_Node_5` (`Object_14`, `Object_15`, `Object_16`) | `0` (`Body_FRONT_2664`, shared — clone at runtime) | Confirmed front (`Z: [-0.042, +0.160]`) and back (`Z: [-0.149, +0.009]`) torso panels. |
| `collar` | `Ribbing_Node_2` (`Object_6`), `Ribbing_Node_3` (`Object_8`) | `0` (`Body_FRONT_2664`, shared — clone at runtime) | Confirmed back (`Y: [1.618, 1.638]`) and front (`Y: [1.561, 1.636]`) neckline ribbing. |
| `sleeves` | `Sleeves_Node_6` (`Object_18`), `Sleeves_Node_7` (`Object_20`) | `1` (`Sleeves_FRONT_2669`) | Confirmed +X (`X: [0.179, 0.326]`) and -X (`X: [-0.327, -0.180]`) short sleeves. |

All 10 primitives have finite `POSITION`, `NORMAL`, and `TEXCOORD_0`. UVs are authored in millimeter-scale garment pattern coordinates (`~[-256, 256] × [-406, 344]`, `normalizedToUnitSquare: false`). Full-surface patterns (`P07-T007`) must use `RepeatWrapping` with a normalized UV scale factor, and localized prints (`P07-T006`) use mesh projection anchored to `front` (`[0, 0.08, 0.16]`) and `back` (`[0, 0.08, -0.15]`) in centered garment space.

The body and collar share material index `0` (`Body_FRONT_2664`), so `TSHIRT_REGISTRY_RECORD.materialSlots[0].requiresInstanceCloning = true` enforces runtime material cloning before region color/material edits. The high triangle count (237,938 triangles / 6.47 MB) is flagged for mobile FPS and memory validation in `P06-T007` (with optional Draco/decimation preparation if needed). The canonical TypeScript registry contract is implemented in `frontend/src/rendering/models/garmentRegistry.ts`.
