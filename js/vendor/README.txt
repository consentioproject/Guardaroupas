three.js r187 (MIT, ver three.LICENSE), pacote só com as classes usadas.
Gerado com: esbuild entry.js --bundle --minify --format=esm
entry.js reexporta de "three": WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Vector3,
Quaternion, Matrix4, CylinderGeometry, SphereGeometry, BoxGeometry, CircleGeometry, PlaneGeometry,
MeshStandardMaterial, ShadowMaterial, HemisphereLight, DirectionalLight, PCFSoftShadowMap, REVISION,
BufferGeometry, Float32BufferAttribute; e de three/examples/jsm: GLTFLoader e SkeletonUtils.clone.

body.glb: manequim humanoide "X Bot" (esqueleto Mixamo, sem textura), tirado dos exemplos do
three.js (examples/models/gltf/Xbot.glb, r160). Sem as animações originais; geometria quantizada
(gltf-transform: prune + quantize). Modelo do Mixamo/Adobe: uso permitido em projetos próprios,
mas não redistribuir o arquivo isoladamente.
