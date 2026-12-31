# Selected T-shirt model — P00 provenance and structural audit

Status: SELECTED FOR TECHNICAL VALIDATION | Related tasks: P00-T002, P06-T001, P07-T001, P07-T007

## Provenance and use

The human developer provided `C:/Users/profe/Downloads/t_shirt.glb`, stated that they created it, and explicitly authorized its use in WearCraft in conversation. This records project-specific authorization for the selected file. It is distinct from the technical reference repository's `shirt_baked.glb` and from the named Sketchfab reference; neither reference asset is selected or copied.

| Property | Observed value |
| --- | --- |
| Filename | `t_shirt.glb` |
| SHA-256 | `174D2439C1505A928E189234209A65656646C89C9C6344963C9F5C82B30831F1` |
| File size | 6,786,916 bytes |
| Container | glTF 2.0 binary; JSON and BIN chunks; declared length matches file length |
| Exporter metadata | `Sketchfab-14.32.1`; no copyright field in glTF metadata |
| Scene | One scene, 21 nodes, 10 triangle meshes, two PBR materials |
| Geometry | 122,543 vertex records and 237,938 triangles across the 10 meshes |
| Resources | No embedded image, texture, animation, camera or required glTF extension |

## Candidate garment-region map

| Business region | Model nodes | Structural finding |
| --- | --- | --- |
| `body` | `Body_Front_Node_4`, `Body_Back_Node_5` | Six child meshes; share material 0 with ribbing. |
| `collar` | `Ribbing_Node_2`, `Ribbing_Node_3` | Two separate meshes; visual confirmation is required before assigning both to collar. |
| `sleeves` | `Sleeves_Node_6`, `Sleeves_Node_7` | Two separate meshes using material 1. |

All 10 primitives have `POSITION`, `NORMAL` and `TEXCOORD_0`. A local read-only binary check found no out-of-range indices, malformed triangle counts, non-finite UV values or buffer-view bounds errors. All sampled UV accessors span well outside 0–1; all vertex UV records contain at least one coordinate outside that interval. This does **not** prove that the UV layout is unusable, but texture tiling, full-surface patterns and decal placement need visual checks and potentially UV correction. The high triangle count also needs mobile rendering measurements.

The body and ribbing share one material index. Independent region colors must use separate runtime material instances or prepared material slots; changing the shared source material would alter multiple regions. Exact mesh-to-business mapping, print anchors, UV behavior, orientation, scale, renderer performance, and optimization remain P06-T001 acceptance checks. No binary asset was copied into the repository during P00.
