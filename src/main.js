import * as THREE from 'three';

const $ = (selector) => document.querySelector(selector);
const stage = $('#stage');
const loading = $('#loading');
const errorPanel = $('#error');

const THREE_VERSION = '0.180.0';
const PHASES = ['Silver mist', 'Clear morning', 'Gilded afternoon', 'Ember sunset', 'Blue evening'];
const PHASE_SHORT = ['Mist', 'Morning', 'Gold', 'Sunset', 'Evening'];
const QUALITY = {
  high: { density: 1, mist: 1 },
  balanced: { density: 0.84, mist: 0.62 },
  light: { density: 0.64, mist: 0.36 },
};

const PALETTES_HEX = {
  water: [
    ['#84949a','#b4a1ac','#758b92','#d9c8c8','#98a4ad','#c6b2b5','#657985','#8da39b','#e6d2c8','#b0acb4','#738d8b','#b8a1b5'],
    ['#356b8c','#6ea6b1','#477b6d','#b3c6b2','#d994a2','#788fa9','#cad5cf','#3e6273','#a9c9bc','#e4b9a5','#54668e','#d8cfc2'],
    ['#1b6871','#57916f','#b3a74c','#e2bd64','#e87d50','#3b6881','#a4b75c','#f2d48a','#4c5f85','#967184','#dc9861','#4f8c82'],
    ['#30284c','#584274','#8b5682','#f16437','#ff9b47','#e7aa94','#694b83','#bd5754','#f6c36f','#283b62','#d87c62','#b996ad'],
    ['#202c53','#3c4f7b','#536d98','#326875','#8277a2','#bd9dab','#dfd3d1','#40566e','#7d9299','#917b9d','#c3a9a8','#b8c6ca'],
  ],
  pad: [
    ['#596d68','#829082','#a7a08b','#748785','#aa8e99','#5e7774','#c4aaa0','#9aa89c','#7d827a','#596b7d','#b6b19d','#728e84'],
    ['#2d674e','#4f815b','#6b9963','#9da77b','#c2938c','#36756a','#c0b788','#567c82','#50865b','#779d88','#d2b5a7','#355e5d'],
    ['#476937','#7b9645','#b0a64d','#d3bf6d','#d47d58','#2f806f','#98a75c','#e6d08a','#648348','#829a71','#e5b684','#3e7772'],
    ['#47435d','#6c5681','#877188','#cc765e','#ef8851','#4c6970','#ae8b84','#e2b491','#5e6777','#7e7390','#d7a17d','#526e73'],
    ['#263452','#3d4e69','#5d6882','#7c7b91','#a08aa0','#526575','#c3b5b5','#5a685d','#485c72','#667a80','#9b8c9c','#a1a890'],
  ],
  flower: [
    ['#e8dfd8','#d1d5d6','#e4c5ce','#c3bbce','#f0ddcf','#9ba3b4','#d9b3bf','#f2e6d9','#d89a81','#e2bd80','#b78ca8','#c7d2cf'],
    ['#fff1e4','#f7d9de','#e6a5b6','#fff4d9','#d3a5c5','#f8e8e4','#e7b4ba','#eee0f0','#dd8b70','#e6b75e','#bd748f','#d9c1d9'],
    ['#fff0c8','#f7d8bd','#eda8a6','#f1c6cc','#ffe2b6','#f8e6cf','#d8817b','#fff6db','#df814d','#edb23d','#b96878','#eac9a0'],
    ['#ffca83','#f17b5b','#f4c0a8','#da7583','#ffa279','#d6aecb','#fff0cc','#bd6076','#f3a048','#e98743','#a85f76','#dfb0a5'],
    ['#dce5e9','#c6cee0','#e6bad3','#fff2dc','#b3b9d0','#d2adbb','#cadadb','#f0e3de','#d18c85','#debd88','#a97691','#c3cbd2'],
  ],
  willow: [
    ['#6c7e7b','#8d9890','#a6a8a2','#6c7582','#c0a9b0','#667d80','#c6bdb4','#89908a','#71717b','#9b8699','#bac9c3','#807e8b'],
    ['#477b66','#759579','#9ab39c','#68818c','#c18f9f','#4a716d','#d4c9bb','#628b8b','#46725a','#a6bca6','#b9a7bd','#5d6d7c'],
    ['#657d35','#a0a644','#c4bb65','#798c55','#dfaa76','#4a7568','#e0d08f','#577f73','#879c40','#c8bc81','#edc09b','#5a6478'],
    ['#463a69','#685079','#8c718d','#9a5668','#d29676','#415c70','#dcab9b','#695989','#50436f','#b6969b','#d9bbac','#314664'],
    ['#34405f','#56627b','#758297','#426872','#a38ca0','#3d536a','#cbc0c2','#596f7b','#364963','#8c8196','#b5b5b3','#475e66'],
  ],
  bank: [
    ['#667b78','#829185','#a39987','#777c8a','#bd9fa7','#586e70','#c7bcae','#8b9488','#59656b','#9a8296','#a6b9ae','#807c86'],
    ['#3c6f57','#5b8660','#91a070','#577775','#c695a2','#476d69','#d2c3ac','#74948a','#42634e','#96a984','#a998b5','#657381'],
    ['#4c663b','#789047','#ad9b43','#79815d','#da985e','#3e7668','#e0c979','#687d63','#667844','#a4ab5d','#dfb393','#62617b'],
    ['#443956','#5b4772','#756181','#926075','#ce8768','#3f5b6c','#d2aa93','#655576','#403650','#a88797','#d4b7a8','#354360'],
    ['#273650','#46536d','#69728b','#425c69','#94849b','#3f5365','#c1b4b6','#63747b','#34425e','#7c7790','#a8a6aa','#4c6269'],
  ],
  iris: [
    ['#657b78','#8f959b','#aa9bac','#71788c','#c1a5b7','#576c7a','#ddd0c8','#8e928c','#766c8c','#b9bdc0','#d5bfc4','#687d78'],
    ['#476d65','#6b8877','#899d91','#4d628d','#aa83ad','#506a7d','#d2c8d0','#74896a','#545c9b','#c7b2cf','#debbc0','#46677d'],
    ['#5c743d','#7d8a53','#c3a963','#536f92','#8f72a6','#496b75','#eed08e','#718454','#645da1','#bd8eb4','#f1c4a1','#4c6a82'],
    ['#3c3c68','#594d88','#7f63a0','#465f8a','#b16d9d','#3c596d','#e5bdab','#635d96','#54457b','#cf879d','#e6c6b7','#354b70'],
    ['#2d3d68','#485b85','#7880a4','#4b6d8d','#9c8ab7','#3b536f','#ded9d6','#67737f','#646294','#c29ab8','#e3c6d3','#3a5969'],
  ],
  wisteria: [
    ['#827b8e','#aa9aad','#c4b3bd','#776d89','#d2c2c4','#8a879d','#d6c9c0','#706e87','#9e94a9','#c3a9b8','#d9d4ce','#7a8995'],
    ['#67628f','#9283a8','#b8a0bd','#5a5c82','#d9bdd0','#797fa4','#e2d1c7','#5e668f','#8477a2','#cba7c3','#d9d4d2','#6c819d'],
    ['#66558b','#9271a4','#b895be','#5a628f','#e2c3c6','#7379a8','#ecd8bd','#645a8e','#856c9d','#d2a2b8','#ead3ca','#657b9d'],
    ['#51406f','#75548c','#a4759d','#494d7d','#e1aabd','#695c9b','#efc7a6','#534a7a','#876096','#d98d99','#f0d2bc','#5a6b8e'],
    ['#474a76','#686b98','#a29ab7','#444f83','#d2bdd3','#6977a6','#e4d8d8','#50598c','#7773a2','#c5a8c4','#e2d7da','#647999'],
  ],
  bridge: [
    ['#635d62','#8c7b79','#b49a8c','#5a6870','#c7b5a9','#6e7774','#d2b8a5','#756c71','#9d8580','#bdafa0','#4c5f6b','#e0c8b5'],
    ['#285a64','#47766f','#6e8b7e','#435d71','#bd9486','#5a726c','#d4c2ad','#31586c','#8e9c88','#d9b1a1','#3c6475','#e3d3c2'],
    ['#5a593f','#7d7950','#ac9554','#385f68','#d89157','#6c7657','#e1c26d','#345963','#919264','#d7a17e','#4c6577','#f0d993'],
    ['#453550','#6c4966','#91657b','#483e70','#d78252','#665067','#e2ab78','#3c4467','#a17779','#e8c5a0','#566079','#f3ca75'],
    ['#2b3c5b','#48536f','#6b778a','#3e626b','#ab8799','#51636f','#cdc4bd','#334a68','#77858e','#b8a3ac','#405b70','#dfd5cd'],
  ],
  sky: [
    ['#89979d','#b6a8b2','#d0b4ba','#747f91','#e1d2c9','#9a9bae','#c6b8c3','#828e92','#d8c2be','#a8b3b4','#e7d5c6','#7a8191'],
    ['#517c9a','#83aeb6','#b8c8c3','#6589a4','#d5b6ba','#789aa8','#c7d5d3','#457087','#eed7c6','#9ab9bd','#d1c4c9','#5f7796'],
    ['#3c7187','#74a4a4','#b8c9b2','#548598','#e5c58e','#6b9c9d','#d9d7c0','#3d687c','#e1b894','#91b9b0','#c9c7d0','#5f6d8b'],
    ['#452b52','#65416d','#b36164','#f27b4d','#f2a166','#69406f','#d99494','#47395c','#efc486','#8e6284','#c26e73','#343a63'],
    ['#1c284e','#2f3e6e','#4b5e8d','#776e9f','#a28aa7','#3d527d','#bac0cc','#283958','#d0abb0','#65799b','#918aa8','#172743'],
  ],
  poplar: [
    ['#60747c','#788789','#938f91','#4f5e76','#b6a0a9','#526a73','#c0b4ad','#707d7f','#445362','#928094','#9daca8','#6a7281'],
    ['#366a5b','#4c7c69','#7f9582','#496984','#b18291','#365f65','#c9bba8','#527873','#345b52','#879c80','#a18ba3','#465970'],
    ['#496b3c','#688247','#93914c','#3a6577','#c9855d','#41695f','#d9c172','#537663','#354f42','#8da04a','#bd967e','#485976'],
    ['#403456','#57426a','#7d5e7c','#4b435f','#c47760','#394d62','#d3a38f','#544873','#382f4c','#946d82','#c3a193','#394563'],
    ['#253353','#39486c','#5d6986','#395c70','#8d839d','#304a66','#b5adb5','#31405d','#202b48','#77748b','#9a929f','#364f61'],
  ],
  hull: [
    ['#554447','#78615c','#9a786b','#4d5961','#c39b7c','#735a52','#d0b49a','#564b51','#94766b','#b58c77','#485665','#e0c5a5'],
    ['#58443a','#80604a','#a27b5a','#495863','#cf9f77','#795d4c','#dec1a0','#594b44','#9f7759','#c19575','#4a6170','#e6d0b4'],
    ['#583f34','#8b5b3e','#b27543','#4a5663','#d4975c','#895b40','#e8bc83','#665044','#a76c45','#d19d63','#495d6a','#f0d2a0'],
    ['#45384c','#69515d','#a56d5e','#374959','#df9465','#6f4e4f','#e8b27d','#5b4655','#95695e','#d89a6c','#3b5064','#efd0a0'],
    ['#303c58','#515a71','#847681','#354b62','#c1a0a1','#596372','#d7c7bd','#394b62','#85737b','#b9a09a','#42566b','#e6d7c8'],
  ],
  fish: [
    ['#495b71','#35485f','#6f7890','#445362','#77748d','#263e56','#8c8793','#41596a','#6d6878','#344b5c','#918995','#354353'],
    ['#294c67','#385a73','#4a6c79','#30485e','#756f8d','#27445c','#8a7d91','#365466','#6f7084','#283e55','#9990a0','#3a5969'],
    ['#1f4956','#315c67','#476c70','#294956','#6e6481','#22434f','#93808c','#305d61','#716478','#233e51','#a3908d','#325b68'],
    ['#292b4b','#3c365d','#624765','#343b5d','#9b626c','#2b3f58','#ba7c72','#413954','#896878','#283650','#c08c80','#374463'],
    ['#172749','#28385b','#3f4d72','#233c56','#716a8b','#1c314f','#9a90a0','#2b465e','#6e6a82','#20324d','#b2a4ae','#2f4c64'],
  ],
  starsWater: [
    ['#778c92','#8c8d9b','#6a7d88','#a797a3'],
    ['#466579','#536c86','#456777','#a4969e'],
    ['#526b65','#5f6d82','#a98a5f','#8c737e'],
    ['#6c4b70','#8d5d6d','#d78858','#ad8595'],
    ['#fff1d2','#dce7ea','#f5d1c9','#d2deef'],
  ],
  starsSky: [
    ['#8b969a','#a8a2ae','#93919e','#beb0b4'],
    ['#6f91a4','#88aab4','#7894a5','#b9a9b4'],
    ['#6e8b8c','#82958e','#baaa81','#a89998'],
    ['#8e6384','#a66d75','#d28d73','#ae8197'],
    ['#fff2d0','#e0e6f4','#f8d4da','#d2dcf2'],
  ],
  mist: [
    ['#c6c6c6','#e0ccd0','#b7c2c6','#d4c6d0','#c8d2cf','#ead7cf','#a8b3bc','#d0bec9','#e6ded5','#adb9bf','#c9c4cd','#d9c9c0'],
    ['#b8cad0','#d6c4c9','#a9c2c6','#d4d0cf','#c4d2cd','#e0d0cc','#a4b2c4','#c8bdcc','#dce0d8','#b3c3c7','#c4c5ce','#d7d1cb'],
    ['#c3c3ae','#ddc7a8','#b5c7bc','#d6ccb7','#d2d6c8','#e4d0b8','#b3c0bf','#d4c7c2','#e3d8c6','#bac7bf','#c8c6cc','#d9c3b3'],
    ['#ad9298','#c9aaa2','#a89bad','#d9b6a5','#c7a5aa','#e4c0a4','#9e9eaa','#c4a4b7','#dfb89f','#b59eae','#c8ac9e','#d4b7a9'],
    ['#8d9daf','#b6b9c8','#899db3','#c2b7c7','#a9b2c4','#d3c0c5','#8492ac','#b5a9c0','#d2cbd0','#9eacc0','#bbb6c6','#c5b7bd'],
  ],
};

const paletteCache = Object.fromEntries(Object.entries(PALETTES_HEX).map(([role, states]) => [
  role,
  states.map((state) => state.map((hex) => new THREE.Color(hex))),
]));

let renderer, scene, camera, clock;
let waterLOD;
let waterUnderpaintMaterial;
let allPaintClouds = [];
let dynamicClouds = [];
const depthRevealObjects = [];
let depthRevealed = false;
let padBaseMesh;
let padRecords = [];
let padPaintCloud;
let flowerCloud;
let willowCloud;
let bridgeCloud;
let wisteriaCloud;
let bankCloud;
let irisCloud;
let poplarCloud;
let skyCloud;
let mistCloud;
let starsSkyCloud;
let starsWaterCloud;
let fishCloud;
let rippleCloud;
let dragonflyCloud;
let detachedPetalCloud;
let wakeCloud;
let boatGroup;
let route;
let routeLength = 1;
let routeT = 0.005;
let elapsed = 0;
let cyclePosition = 0.21;
let cycleHold = 0;
let driftSpeed = 0.8;
let brushScale = 1;
let qualityMode = 'balanced';
let introAge = 0;
let introActive = true;
let flightMode = false;
let rudderMode = false;
let manualX = 0;
let manualTarget = 0;
let lastCameraPosition = new THREE.Vector3();
let lastPaintTarget = new THREE.Vector3();
let cameraBlend = null;
let colorUpdateTimer = 0;
let transformUpdateTimer = 0;
let uiTimer = 0;
let hudHasShown = false;
let pointerReady = false;
let isDragging = false;
let lastPointer = { x: 0, y: 0 };
let flightYaw = 0;
let flightPitch = -0.08;
let flightVelocity = new THREE.Vector3();
let flightKeys = new Set();
let lastFrameTime = 0;
let currentPreset = 'opening';
let isCycleInput = false;
const padMotion = [];
const fishSchools = [];
const rippleCenters = [];
const dragonflies = [];
const detachablePetals = [];
const wakeSpecs = [];
const scratchObject = new THREE.Object3D();
const scratchQuaternion = new THREE.Quaternion();
const scratchYaw = new THREE.Quaternion();
const scratchLocal = new THREE.Quaternion();
const WORLD_UP = new THREE.Vector3(0, 1, 0);
const GROUND_QUATERNION = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
const SIDE_LEFT_QUATERNION = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0));
const SIDE_RIGHT_QUATERNION = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, 0));

function registerDepthReveal(object) {
  object.visible = false;
  depthRevealObjects.push(object);
  return object;
}

function revealDepthWorld() {
  if (depthRevealed) return;
  depthRevealed = true;
  for (const object of depthRevealObjects) object.visible = true;
  if (boatGroup) boatGroup.visible = true;
}

function concealDepthWorld() {
  depthRevealed = false;
  for (const object of depthRevealObjects) object.visible = false;
  if (boatGroup) boatGroup.visible = false;
}

function mulberry32(seed) {
  return function random() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const random = mulberry32(731942);
const rand = (min = 0, max = 1) => min + (max - min) * random();
const choose = (values) => values[Math.floor(random() * values.length)];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const mod = (value, n) => ((value % n) + n) % n;
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function shuffled(source) {
  const result = source.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function writePaintRGB(target, p, role, swatch, cycle, offset = 0, tone = 1, waveTime = elapsed) {
  const states = paletteCache[role] || paletteCache.water;
  const count = states.length;
  const wave = 0.22 * Math.sin((waveTime * 0.014) - (offset * 6.0));
  const local = mod(cycle + offset + wave, count);
  const from = Math.floor(local);
  const to = (from + 1) % count;
  const fraction = local - from;
  const eased = fraction * fraction * (3 - 2 * fraction);
  const a = states[from][swatch % states[from].length];
  const b = states[to][swatch % states[to].length];
  target[p] = (a.r + (b.r - a.r) * eased) * tone;
  target[p + 1] = (a.g + (b.g - a.g) * eased) * tone;
  target[p + 2] = (a.b + (b.b - a.b) * eased) * tone;
}

let nextMaterialId = 0;
function makePaintMaterial({ transparent = false, opacity = 1, brush = true } = {}) {
  const material = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
    transparent,
    opacity: 1,
    depthWrite: !transparent,
    alphaToCoverage: false,
  });
  const materialId = nextMaterialId++;
  const uniforms = {
    time: { value: 0 },
    brush: { value: 1 },
    opacity: { value: opacity },
  };
  material.userData.paintUniforms = uniforms;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPaintTime = uniforms.time;
    shader.uniforms.uBrushScale = uniforms.brush;
    shader.uniforms.uPaintOpacity = uniforms.opacity;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <common>',
      '#include <common>\nattribute float aSeed;\nuniform float uPaintTime;\nuniform float uBrushScale;\nvarying float vPaintFlicker;',
    );
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      float paintClock = uPaintTime * 0.43 + aSeed * 19.17;
      float paintTurn = sin(paintClock * 0.79) * 0.052;
      mat2 paintRotation = mat2(cos(paintTurn), -sin(paintTurn), sin(paintTurn), cos(paintTurn));
      transformed.xy = paintRotation * transformed.xy;
      transformed.xy *= vec2(1.0 + 0.028 * sin(paintClock), 1.0 + 0.052 * cos(paintClock * 0.83));
      transformed.xy *= uBrushScale;
      transformed.xy += vec2(sin(paintClock * 1.1), cos(paintClock * 0.87)) * 0.042;
      vPaintFlicker = 0.945 + 0.075 * sin(paintClock * 1.31);`,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      '#include <common>\nuniform float uPaintOpacity;\nvarying float vPaintFlicker;',
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      '#include <color_fragment>\ndiffuseColor.rgb *= vPaintFlicker;\ndiffuseColor.a *= uPaintOpacity;',
    );
  };
  material.customProgramCacheKey = () => `giverny-paint-${materialId}-${brush ? 'dab' : 'form'}`;
  return material;
}

function makeLozengeGeometry(depth = 0) {
  const shape = new THREE.Shape();
  shape.moveTo(-0.50, 0.018);
  shape.lineTo(-0.34, 0.135);
  shape.lineTo(-0.035, 0.205);
  shape.lineTo(0.265, 0.15);
  shape.lineTo(0.5, 0.035);
  shape.lineTo(0.36, -0.105);
  shape.lineTo(0.06, -0.195);
  shape.lineTo(-0.26, -0.16);
  shape.lineTo(-0.5, 0.018);
  const geometry = depth > 0
    ? new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, steps: 1, curveSegments: 1 })
    : new THREE.ShapeGeometry(shape, 1);
  if (depth > 0) geometry.translate(0, 0, -depth / 2);
  geometry.computeVertexNormals();
  return geometry;
}

function makeFlatQuadGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.5, -0.24);
  shape.lineTo(-0.36, 0.23);
  shape.lineTo(0.48, 0.17);
  shape.lineTo(0.32, -0.27);
  shape.closePath();
  const geometry = new THREE.ShapeGeometry(shape, 1);
  geometry.computeVertexNormals();
  return geometry;
}

const LOZENGE_SOLID = makeLozengeGeometry(0.075);
const LOZENGE_FLAT = makeLozengeGeometry(0);
const QUAD_FLAT = makeFlatQuadGeometry();

function setSeedAttribute(geometry, items) {
  const seeds = new Float32Array(items.length);
  for (let i = 0; i < items.length; i += 1) seeds[i] = items[i].seed ?? random();
  const attribute = new THREE.InstancedBufferAttribute(seeds, 1);
  attribute.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('aSeed', attribute);
  return attribute;
}

const LOCAL_NORMAL = new THREE.Vector3(0, 0, 1);
function setOrientation(item, target, angleOverride = undefined) {
  const plane = item.plane || 'ground';
  const angle = angleOverride ?? item.angle ?? 0;
  if (plane === 'vertical') {
    target.setFromAxisAngle(LOCAL_NORMAL, angle);
  } else if (plane === 'sideLeft' || plane === 'sideRight') {
    scratchLocal.setFromAxisAngle(LOCAL_NORMAL, angle);
    target.copy(plane === 'sideLeft' ? SIDE_LEFT_QUATERNION : SIDE_RIGHT_QUATERNION).multiply(scratchLocal);
  } else {
    scratchYaw.setFromAxisAngle(WORLD_UP, angle);
    target.copy(scratchYaw).multiply(GROUND_QUATERNION);
  }
}

function writeMatrix(mesh, index, item, transform = null) {
  const x = transform?.x ?? item.x;
  const y = transform?.y ?? item.y;
  const z = transform?.z ?? item.z;
  const width = transform?.w ?? item.w;
  const height = transform?.h ?? item.h;
  const angle = transform?.angle ?? item.angle ?? 0;
  setOrientation(item, scratchQuaternion, angle);
  scratchObject.position.set(x, y, z);
  scratchObject.quaternion.copy(scratchQuaternion);
  scratchObject.scale.set(width, height, transform?.depth ?? item.depth ?? 1);
  scratchObject.updateMatrix();
  mesh.setMatrixAt(index, scratchObject.matrix);
}

function updateColorBuffer(mesh, items, role, cycle, count = items.length, time = elapsed) {
  if (!mesh.instanceColor) mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count * 3), 3);
  const attribute = mesh.instanceColor;
  const colors = attribute.array;
  for (let i = 0; i < count; i += 1) {
    const item = items[i];
    const offset = item.cycleOffset ?? (0.14 * Math.sin(item.x * 0.018 + item.z * 0.013));
    const tone = item.tone ?? 1;
    const p = i * 3;
    writePaintRGB(colors, p, role, item.swatch ?? 0, cycle, offset, tone, time);
  }
  attribute.needsUpdate = true;
}

function orientDab(item, x, y, z, w = item.w, h = item.h, angle = item.angle) {
  return { x, y, z, w, h, angle };
}

class PaintCloud {
  constructor(name, role, sourceItems, options = {}) {
    this.name = name;
    this.role = role;
    this.items = options.shuffle === false ? sourceItems : shuffled(sourceItems);
    this.geometry = (options.geometry || LOZENGE_SOLID).clone();
    this.seedAttribute = setSeedAttribute(this.geometry, this.items);
    this.material = makePaintMaterial({ transparent: !!options.transparent, opacity: options.opacity ?? 1 });
    this.mesh = new THREE.InstancedMesh(this.geometry, this.material, Math.max(1, this.items.length));
    this.mesh.name = name;
    this.mesh.count = this.items.length;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = options.renderOrder ?? 0;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.items.length * 3), 3);
    this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.parent = options.parent || scene;
    this.parent.add(this.mesh);
    this.transparent = !!options.transparent;
    this.qualityScale = 1;
    this.transformer = options.transformer || null;
    this.alwaysAnimate = !!options.alwaysAnimate;
    this.hasSway = this.items.some((item) => item.motion === 'sway');
    this.lastCycle = -10;
    this.lastTime = -10;
    this.updateColors(1.05, 0);
    this.updateTransforms(0, 1.05, true);
    if (options.animated) dynamicClouds.push(this);
    allPaintClouds.push(this);
  }

  setQuality(factor) {
    this.qualityScale = factor;
    this.mesh.count = Math.max(0, Math.floor(this.items.length * factor));
    this.updateColors(1.05, elapsed);
    if (this.transformer || this.hasSway || this.alwaysAnimate) this.updateTransforms(elapsed, 1.05, true);
  }

  updateColors(cycle, time = elapsed) {
    const count = this.mesh.count;
    updateColorBuffer(this.mesh, this.items, this.role, cycle, count, time);
    this.lastCycle = cycle;
    this.lastTime = time;
  }

  updateTransforms(time, cycle, force = false) {
    if (!this.transformer && !this.alwaysAnimate && !this.hasSway && !force) return;
    const count = this.mesh.count;
    for (let i = 0; i < count; i += 1) {
      const item = this.items[i];
      let transform = null;
      if (this.transformer) transform = this.transformer(item, i, time, cycle);
      else if (item.motion === 'sway') {
        const phase = item.seed * 18 + (item.swayPhase || 0);
        transform = {
          x: item.x + Math.sin(time * (item.swayRate || 0.65) + phase) * (item.swayX || 0.22),
          y: item.y + Math.sin(time * 0.47 + phase) * (item.swayY || 0.05),
          z: item.z + Math.cos(time * 0.43 + phase) * (item.swayZ || 0.2),
          w: item.w,
          h: item.h,
          angle: item.angle + Math.sin(time * 0.45 + phase) * 0.025,
        };
      }
      writeMatrix(this.mesh, i, item, transform);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

class WaterDabLOD {
  constructor(sourceItems) {
    this.items = shuffled(sourceItems);
    this.qualityScale = 1;
    this.nearIndices = [];
    this.midIndices = [];
    this.farIndices = [];
    this.nearGeometry = LOZENGE_SOLID.clone();
    this.midGeometry = QUAD_FLAT.clone();
    this.nearSeeds = setSeedAttribute(this.nearGeometry, this.items);
    this.midSeeds = setSeedAttribute(this.midGeometry, this.items);
    this.nearMaterial = makePaintMaterial();
    this.midMaterial = makePaintMaterial();
    this.nearMesh = new THREE.InstancedMesh(this.nearGeometry, this.nearMaterial, this.items.length);
    this.midMesh = new THREE.InstancedMesh(this.midGeometry, this.midMaterial, this.items.length);
    this.nearMesh.name = 'Water — near lozenges';
    this.midMesh.name = 'Water — mid quads';
    this.nearMesh.count = 0;
    this.midMesh.count = 0;
    this.nearMesh.frustumCulled = false;
    this.midMesh.frustumCulled = false;
    this.nearMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.midMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.nearMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.items.length * 3), 3);
    this.midMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.items.length * 3), 3);
    this.nearMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.midMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    scene.add(this.nearMesh, this.midMesh);
    this.pointGeometry = new THREE.BufferGeometry();
    this.pointPositions = new Float32Array(this.items.length * 3);
    this.pointColors = new Float32Array(this.items.length * 3);
    this.pointSeeds = new Float32Array(this.items.length);
    this.pointSizes = new Float32Array(this.items.length);
    this.pointAspects = new Float32Array(this.items.length);
    this.pointAngles = new Float32Array(this.items.length);
    this.pointGeometry.setAttribute('position', new THREE.BufferAttribute(this.pointPositions, 3).setUsage(THREE.DynamicDrawUsage));
    this.pointGeometry.setAttribute('color', new THREE.BufferAttribute(this.pointColors, 3).setUsage(THREE.DynamicDrawUsage));
    this.pointGeometry.setAttribute('aSeed', new THREE.BufferAttribute(this.pointSeeds, 1).setUsage(THREE.DynamicDrawUsage));
    this.pointGeometry.setAttribute('aSize', new THREE.BufferAttribute(this.pointSizes, 1).setUsage(THREE.DynamicDrawUsage));
    this.pointGeometry.setAttribute('aAspect', new THREE.BufferAttribute(this.pointAspects, 1).setUsage(THREE.DynamicDrawUsage));
    this.pointGeometry.setAttribute('aAngle', new THREE.BufferAttribute(this.pointAngles, 1).setUsage(THREE.DynamicDrawUsage));
    this.pointGeometry.setDrawRange(0, 0);
    this.pointUniforms = {
      time: { value: 0 },
      brush: { value: 1 },
      viewportHeight: { value: window.innerHeight * Math.min(window.devicePixelRatio || 1, 2) },
      fov: { value: THREE.MathUtils.degToRad(52) },
    };
    const pointMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uPaintTime: this.pointUniforms.time,
        uBrushScale: this.pointUniforms.brush,
        uViewportHeight: this.pointUniforms.viewportHeight,
        uFovY: this.pointUniforms.fov,
      },
      vertexShader: `
        attribute float aSeed;
        attribute float aSize;
        attribute float aAspect;
        attribute float aAngle;
        attribute vec3 color;
        uniform float uPaintTime;
        uniform float uBrushScale;
        uniform float uViewportHeight;
        uniform float uFovY;
        varying vec3 vPaintColor;
        varying float vSeed;
        varying float vAspect;
        varying float vAngle;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          float waterPulse = uPaintTime * 0.18 + aSeed * 22.0;
          mvPosition.x += sin(waterPulse) * 0.055;
          mvPosition.z += cos(waterPulse * 0.71) * 0.045;
          gl_Position = projectionMatrix * mvPosition;
          float depth = max(-mvPosition.z, 0.8);
          float pixels = aSize * uViewportHeight / (2.0 * tan(uFovY * 0.5) * depth);
          gl_PointSize = clamp(pixels * uBrushScale, 1.0, 14.0);
          vPaintColor = color;
          vSeed = aSeed;
          vAspect = aAspect;
          vAngle = aAngle;
        }
      `,
      fragmentShader: `
        uniform float uPaintTime;
        varying vec3 vPaintColor;
        varying float vSeed;
        varying float vAspect;
        varying float vAngle;
        void main() {
          vec2 p = gl_PointCoord - 0.5;
          float c = cos(vAngle);
          float s = sin(vAngle);
          p = mat2(c, -s, s, c) * p;
          float aspect = max(vAspect, 0.16);
          float shape = abs(p.x) / 0.49 + abs(p.y) / (0.49 * aspect);
          if (shape > 1.0) discard;
          float fleck = 0.955 + 0.065 * sin(uPaintTime * 0.91 + vSeed * 20.0);
          gl_FragColor = vec4(vPaintColor * fleck, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      depthWrite: true,
      depthTest: true,
      transparent: false,
    });
    this.pointMaterial = pointMaterial;
    this.points = new THREE.Points(this.pointGeometry, pointMaterial);
    this.points.name = 'Water — far point dabs';
    this.points.frustumCulled = false;
    scene.add(this.points);
    this.lastCamera = new THREE.Vector3(1e6, 1e6, 1e6);
    this.lastCycle = -10;
    this.lastTime = -10;
  }

  setQuality(factor, cameraPosition, cycle) {
    this.qualityScale = factor;
    this.rebuild(cameraPosition, cycle, elapsed, true);
  }

  setBrush(scale) {
    this.nearMaterial.userData.paintUniforms.brush.value = scale;
    this.midMaterial.userData.paintUniforms.brush.value = scale;
    this.pointUniforms.brush.value = scale;
  }

  setViewport(height, fov) {
    this.pointUniforms.viewportHeight.value = height;
    this.pointUniforms.fov.value = THREE.MathUtils.degToRad(fov);
  }

  rebuild(cameraPosition, cycle, time, force = false) {
    if (!force && this.lastCamera.distanceTo(cameraPosition) < 4.5 && Math.abs(cycle - this.lastCycle) < 0.06) return;
    this.lastCamera.copy(cameraPosition);
    this.lastCycle = cycle;
    const activeCount = Math.floor(this.items.length * this.qualityScale);
    const near = [];
    const mid = [];
    const far = [];
    const nearLimitSq = 34 * 34;
    const midLimitSq = 118 * 118;
    for (let i = 0; i < activeCount; i += 1) {
      const item = this.items[i];
      const dx = cameraPosition.x - item.x;
      const dy = cameraPosition.y - item.y;
      const dz = cameraPosition.z - item.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < nearLimitSq) near.push(i);
      else if (d2 < midLimitSq) mid.push(i);
      else far.push(i);
    }
    this.nearIndices = near;
    this.midIndices = mid;
    this.farIndices = far;
    this.nearMesh.count = near.length;
    this.midMesh.count = mid.length;
    const nearSeed = this.nearGeometry.getAttribute('aSeed').array;
    const midSeed = this.midGeometry.getAttribute('aSeed').array;
    for (let i = 0; i < near.length; i += 1) {
      const item = this.items[near[i]];
      nearSeed[i] = item.seed;
      writeMatrix(this.nearMesh, i, item, { y: item.y + 0.045, depth: 0.7 });
    }
    for (let i = 0; i < mid.length; i += 1) {
      const item = this.items[mid[i]];
      midSeed[i] = item.seed;
      writeMatrix(this.midMesh, i, item, { y: item.y + 0.035, depth: 0.1 });
    }
    this.nearGeometry.getAttribute('aSeed').needsUpdate = true;
    this.midGeometry.getAttribute('aSeed').needsUpdate = true;
    this.nearMesh.instanceMatrix.needsUpdate = true;
    this.midMesh.instanceMatrix.needsUpdate = true;
    const positionAttribute = this.pointGeometry.getAttribute('position');
    const colorAttribute = this.pointGeometry.getAttribute('color');
    const seedAttribute = this.pointGeometry.getAttribute('aSeed');
    const sizeAttribute = this.pointGeometry.getAttribute('aSize');
    const aspectAttribute = this.pointGeometry.getAttribute('aAspect');
    const angleAttribute = this.pointGeometry.getAttribute('aAngle');
    for (let i = 0; i < far.length; i += 1) {
      const item = this.items[far[i]];
      const p = i * 3;
      this.pointPositions[p] = item.x;
      this.pointPositions[p + 1] = item.y + 0.025;
      this.pointPositions[p + 2] = item.z;
      this.pointSeeds[i] = item.seed;
      this.pointSizes[i] = Math.max(item.w, item.h) * 0.77;
      this.pointAspects[i] = Math.min(item.w, item.h) / Math.max(item.w, item.h);
      this.pointAngles[i] = item.angle;
    }
    this.pointGeometry.setDrawRange(0, far.length);
    positionAttribute.needsUpdate = true;
    seedAttribute.needsUpdate = true;
    sizeAttribute.needsUpdate = true;
    aspectAttribute.needsUpdate = true;
    angleAttribute.needsUpdate = true;
    colorAttribute.needsUpdate = true;
    this.updateColors(cycle, time);
  }

  updateColors(cycle, time = elapsed) {
    const write = (indices, mesh, role, destinationOffset = 0) => {
      const target = mesh.instanceColor.array;
      for (let i = 0; i < indices.length; i += 1) {
        const item = this.items[indices[i]];
        const localOffset = 0.14 * Math.sin(item.x * 0.018 + item.z * 0.013);
        const p = (i + destinationOffset) * 3;
        writePaintRGB(target, p, role, item.swatch, cycle, localOffset, item.tone, time);
      }
      mesh.instanceColor.needsUpdate = true;
    };
    write(this.nearIndices, this.nearMesh, 'water');
    write(this.midIndices, this.midMesh, 'water');
    for (let i = 0; i < this.farIndices.length; i += 1) {
      const item = this.items[this.farIndices[i]];
      const p = i * 3;
      writePaintRGB(this.pointColors, p, 'water', item.swatch, cycle, 0.14 * Math.sin(item.x * 0.018 + item.z * 0.013), item.tone, time);
    }
    this.pointGeometry.getAttribute('color').needsUpdate = true;
    this.nearMaterial.userData.paintUniforms.time.value = time;
    this.midMaterial.userData.paintUniforms.time.value = time;
    this.pointUniforms.time.value = time;
    this.lastTime = time;
  }
}

function makeShapeGeometry(points, close = true) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) shape.lineTo(points[i][0], points[i][1]);
  if (close) shape.closePath();
  const geometry = new THREE.ShapeGeometry(shape, 1);
  geometry.computeVertexNormals();
  return geometry;
}

function makeLilyGeometry() {
  const points = [];
  const start = 0.36;
  const end = Math.PI * 2 - 0.36;
  const segments = 26;
  for (let i = 0; i <= segments; i += 1) {
    const angle = start + (end - start) * (i / segments);
    const wobble = 1 + 0.025 * Math.sin(angle * 7);
    points.push([Math.cos(angle) * 0.5 * wobble, Math.sin(angle) * 0.5 * wobble]);
  }
  points.push([0, 0]);
  return makeShapeGeometry(points);
}

function makeWaterPlane() {
  const geometry = new THREE.PlaneGeometry(1000, 1000, 1, 1);
  const material = new THREE.MeshBasicMaterial({ color: 0x182b48, side: THREE.DoubleSide });
  waterUnderpaintMaterial = material;
  const plane = new THREE.Mesh(geometry, material);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = -0.12;
  plane.name = 'A deep, dark ground for the painted water';
  scene.add(plane);
}

function makeRoute() {
  const points = [
    new THREE.Vector3(0, 0, 34),
    new THREE.Vector3(-3, 0, 17),
    new THREE.Vector3(3, 0, 1),
    new THREE.Vector3(8, 0, -22),
    new THREE.Vector3(2, 0, -43),
    new THREE.Vector3(-5, 0, -64),
    new THREE.Vector3(-2, 0, -84),
    new THREE.Vector3(0, 0, -105),
    new THREE.Vector3(6, 0, -132),
    new THREE.Vector3(4, 0, -160),
    new THREE.Vector3(-4, 0, -187),
    new THREE.Vector3(-22, 0, -207),
    new THREE.Vector3(-49, 0, -210),
    new THREE.Vector3(-68, 0, -183),
    new THREE.Vector3(-72, 0, -143),
    new THREE.Vector3(-67, 0, -99),
    new THREE.Vector3(-70, 0, -55),
    new THREE.Vector3(-61, 0, -12),
    new THREE.Vector3(-43, 0, 25),
    new THREE.Vector3(-19, 0, 48),
  ];
  route = new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.48);
  routeLength = route.getLength();
}

function makeBackdropAndWaterDabs() {
  makeWaterPlane();
  const items = [];
  const reflectionColumns = [
    { x: -105, width: 11.5, phase: 0.7 },
    { x: -76, width: 13.2, phase: 1.9 },
    { x: -47, width: 12.5, phase: 3.1 },
    { x: -18, width: 11.8, phase: 4.4 },
    { x: 12, width: 13.6, phase: 2.6 },
    { x: 43, width: 12.4, phase: 5.2 },
    { x: 73, width: 14.2, phase: 0.2 },
    { x: 103, width: 10.8, phase: 3.8 },
  ];
  const skyClouds = [
    { x: -60, z: -24, rx: 28, rz: 16 },
    { x: 48, z: 5, rx: 33, rz: 18 },
    { x: 11, z: -99, rx: 27, rz: 15 },
    { x: -94, z: -118, rx: 23, rz: 21 },
  ];
  const raftFields = [
    [-34, 38, 18], [-23, 15, 17], [-8, -7, 17], [10, -30, 18], [25, -53, 17],
    [34, -81, 17], [-31, -51, 17], [8, -115, 20], [42, -147, 19], [-48, -151, 18],
  ];
  const spacingX = 0.72;
  const spacingZ = 0.72;
  for (let z = -310; z <= 112; z += spacingZ) {
    for (let x = -212; x <= 212; x += spacingX) {
      if (random() < 0.09) continue;
      const px = x + rand(-0.34, 0.34);
      const pz = z + rand(-0.34, 0.34);
      let column = 0;
      for (const reflection of reflectionColumns) {
        const spine = reflection.x
          + Math.sin(pz * 0.024 + reflection.phase) * 3.4
          + Math.sin(pz * 0.061 + reflection.phase * 1.7) * 1.15;
        const width = reflection.width + 1.8 * Math.cos(pz * 0.029 + reflection.phase);
        const strength = Math.exp(-((px - spine) * (px - spine)) / (width * width));
        column = Math.max(column, strength);
      }
      let cloud = 0;
      for (const patch of skyClouds) {
        const dx = (px - patch.x) / patch.rx;
        const dz = (pz - patch.z) / patch.rz;
        cloud = Math.max(cloud, Math.exp(-(dx * dx + dz * dz) * 1.1));
      }
      let raft = 0;
      for (const [cx, cz, radius] of raftFields) {
        const dx = (px - cx) / radius;
        const dz = (pz - cz) / radius;
        raft = Math.max(raft, Math.exp(-(dx * dx + dz * dz) * 1.7));
      }
      let swatch;
      let verticalReflection = false;
      const strokePick = random();
      if (column > 0.28 && strokePick < 0.52 + column * 0.38) {
        verticalReflection = true;
        swatch = random() < 0.62 ? choose([0, 2, 5, 7, 10]) : choose([1, 3, 4, 6, 9, 11]);
      } else if (cloud > 0.34 && random() < cloud * 0.94) swatch = choose([3, 4, 6, 8, 9, 11]);
      else if (raft > 0.3 && random() < raft * 0.78) swatch = choose([1, 2, 3, 4, 6, 8, 9, 11]);
      else swatch = choose([0, 1, 2, 4, 5, 6, 7, 9, 10, 11]);
      const longStroke = random() < 0.78;
      const width = longStroke ? rand(1.15, 3.25) : rand(0.82, 2.05);
      const height = longStroke ? rand(0.42, 1.05) : rand(0.48, 1.15);
      const bandTurn = verticalReflection
        ? Math.PI / 2 + rand(-0.34, 0.34)
        : rand(-0.52, 0.52);
      items.push({
        x: px,
        y: 0.055 + rand(-0.008, 0.01),
        z: pz,
        w: width,
        h: height,
        angle: bandTurn,
        plane: 'ground',
        swatch,
        tone: rand(0.82, 1.16),
        seed: random(),
      });
    }
  }

  // The dark, broken vertical ribbons are inverted willow curtains; they are not a texture
  // laid over the water, but thousands of individual touches that share the water's LOD.
  for (const reflection of reflectionColumns.slice(1, -1)) {
    const strands = 21;
    for (let strand = 0; strand < strands; strand += 1) {
      const x0 = reflection.x + rand(-reflection.width * 0.62, reflection.width * 0.62);
      const z0 = rand(-308, -126);
      const length = Math.min(rand(88, 270), 108 - z0);
      const step = rand(0.88, 1.42);
      const phase = rand(0, Math.PI * 2);
      for (let z = z0; z < z0 + length; z += step) {
        if (random() < 0.13) continue;
        const t = (z - z0) / length;
        const silhouette = Math.sin(Math.PI * t);
        const branch = Math.sin(z * 0.024 + phase) * 2.8 + Math.sin(z * 0.061 + phase * 1.7) * 0.85;
        const x = x0 + branch + rand(-0.42, 0.42);
        const highlight = random() < 0.27 + silhouette * 0.1;
        items.push({
          x,
          y: 0.064 + rand(-0.004, 0.012),
          z: z + rand(-0.3, 0.3),
          w: rand(0.92, 2.75),
          h: rand(0.34, 0.91),
          angle: Math.PI / 2 + rand(-0.3, 0.3),
          plane: 'ground',
          swatch: highlight ? choose([1, 3, 4, 6, 9, 11]) : choose([0, 2, 5, 7, 10]),
          tone: rand(0.9, 1.22),
          seed: random(),
        });
      }
    }
  }

  // Cloud-light broken into short horizontal strokes, with clear openings between the banks.
  for (const patch of skyClouds) {
    for (let i = 0; i < 1500; i += 1) {
      const a = rand(-1, 1);
      const b = rand(-1, 1);
      if (a * a + b * b > 1.45) continue;
      items.push({
        x: patch.x + a * patch.rx * 0.86,
        y: 0.072 + rand(-0.005, 0.014),
        z: patch.z + b * patch.rz * 0.52,
        w: rand(1.25, 3.8),
        h: rand(0.32, 0.88),
        angle: rand(-0.4, 0.4),
        plane: 'ground',
        swatch: choose([3, 4, 6, 8, 9, 11]),
        tone: rand(0.9, 1.18),
        seed: random(),
      });
    }
  }
  waterLOD = new WaterDabLOD(items);

  const sunPath = [];
  for (let i = 0; i < 7600; i += 1) {
    const t = random();
    const z = -218 + t * 295;
    const centerX = 1.8 * Math.sin(t * 4.2) - 1.4;
    const spread = 1.1 + t * 6.5;
    sunPath.push({
      x: centerX + rand(-spread, spread),
      y: 0.073 + rand(0, 0.012),
      z: z + rand(-0.7, 0.7),
      w: rand(1.0, 3.6),
      h: rand(0.22, 0.72),
      angle: rand(-0.2, 0.2),
      plane: 'ground',
      swatch: choose([3, 4, 8, 9, 11]),
      tone: rand(0.86, 1.14),
      seed: random(),
      cycleOffset: 0.08,
    });
  }
  new PaintCloud('Long reflected light', 'water', sunPath, { geometry: LOZENGE_SOLID, animated: false });

  const skyItems = [];
  const skyDabCount = 62000;
  for (let i = 0; i < skyDabCount; i += 1) {
    const x = rand(-390, 390);
    const y = rand(17, 168);
    const z = -372 + rand(-0.7, 0.7);
    const cloudA = Math.exp(-(((x + 115) / 75) ** 2 + ((y - 93) / 17) ** 2));
    const cloudB = Math.exp(-(((x - 65) / 112) ** 2 + ((y - 121) / 23) ** 2));
    const cloudC = Math.exp(-(((x - 248) / 68) ** 2 + ((y - 72) / 15) ** 2));
    const inCloud = Math.max(cloudA, cloudB, cloudC);
    let swatch = inCloud > 0.24 && random() < inCloud ? choose([3, 4, 8, 9, 10, 11]) : choose([0, 1, 2, 5, 6, 7]);
    if (y < 34) swatch = choose([0, 1, 2, 5, 7]);
    skyItems.push({ x, y, z, w: rand(1.55, 5.4), h: rand(0.55, 1.85), angle: rand(-0.48, 0.48), plane: 'vertical', swatch, tone: rand(0.78, 1.13), seed: random() });
  }
  skyCloud = new PaintCloud('Sky — broken strokes', 'sky', skyItems, { geometry: LOZENGE_FLAT });
}

function makePadClusters() {
  const clusters = [
    { x: -34, z: 39, rx: 12, rz: 10, n: 38 },
    { x: -22, z: 16, rx: 12, rz: 10, n: 40 },
    { x: -8, z: -7, rx: 12, rz: 10, n: 42 },
    { x: 10, z: -30, rx: 13, rz: 11, n: 40 },
    { x: 25, z: -53, rx: 13, rz: 11, n: 42 },
    { x: 34, z: -81, rx: 14, rz: 12, n: 42 },
    { x: -31, z: -51, rx: 13, rz: 11, n: 39 },
    { x: 8, z: -115, rx: 14, rz: 12, n: 42 },
    { x: 42, z: -147, rx: 15, rz: 13, n: 40 },
    { x: -48, z: -151, rx: 14, rz: 12, n: 39 },
    { x: 54, z: 16, rx: 12, rz: 10, n: 32 },
    { x: -64, z: -8, rx: 11, rz: 13, n: 30 },
    { x: 66, z: -101, rx: 14, rz: 15, n: 34 },
    { x: -57, z: -91, rx: 15, rz: 13, n: 35 },
  ];
  const pads = [];
  for (let c = 0; c < clusters.length; c += 1) {
    const cluster = clusters[c];
    for (let i = 0; i < Math.round(cluster.n * 1.28); i += 1) {
      const theta = rand(0, Math.PI * 2);
      const radius = Math.sqrt(random());
      const x = cluster.x + Math.cos(theta) * radius * cluster.rx + rand(-0.8, 0.8);
      const z = cluster.z + Math.sin(theta) * radius * cluster.rz + rand(-0.7, 0.7);
      const r = rand(0.88, 1.9);
      const angle = rand(0, Math.PI * 2);
      const swatch = choose([0, 1, 2, 3, 4, 5, 6, 7]);
      pads.push({ id: pads.length, x, z, r, angle, swatch, seed: random(), cluster: c });
    }
  }
  padRecords = pads;
  for (let i = 0; i < pads.length; i += 1) {
    padMotion.push({ dx: 0, dy: 0, dz: 0 });
  }

  const lilyShape = makeLilyGeometry();
  const lilyGeo = lilyShape.clone();
  const lilySeeds = new Float32Array(pads.length);
  const lilyMesh = new THREE.InstancedMesh(lilyGeo, makePaintMaterial({ brush: false }), pads.length);
  lilyMesh.name = 'Lily pads — quiet underpainting';
  lilyMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  lilyMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(pads.length * 3), 3);
  lilyMesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < pads.length; i += 1) lilySeeds[i] = pads[i].seed;
  lilyGeo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(lilySeeds, 1));
  lilyMesh.frustumCulled = false;
  scene.add(lilyMesh);
  padBaseMesh = lilyMesh;
  padBaseMesh.userData.items = pads.map((p) => ({ x: p.x, y: 0.16, z: p.z, w: p.r * 2.08, h: p.r * 2.08, angle: p.angle, plane: 'ground', swatch: p.swatch, tone: rand(0.7, 0.9), seed: p.seed }));

  const padDabs = [];
  const flowerDabs = [];
  const flowerCenters = [];
  for (const pad of pads) {
    const leafDabs = Math.round(rand(18, 34));
    for (let i = 0; i < leafDabs; i += 1) {
      const a = rand(0, Math.PI * 2);
      const rr = Math.sqrt(random()) * pad.r * 0.82;
      const dx = Math.cos(a) * rr;
      const dz = Math.sin(a) * rr;
      const swatch = choose([0, 1, 2, 3, 4, 5, 6, 7]);
      padDabs.push({
        x: pad.x + dx,
        y: 0.212 + rand(0, 0.018),
        z: pad.z + dz,
        w: rand(0.38, 0.92) * pad.r,
        h: rand(0.2, 0.42) * pad.r,
        angle: rand(-0.5, 0.5) + pad.angle,
        plane: 'ground',
        swatch,
        tone: rand(0.88, 1.18),
        seed: random(),
        padId: pad.id,
        localX: dx,
        localZ: dz,
      });
    }
    if (random() < 0.39) {
      const fx = pad.x + rand(-0.26, 0.26) * pad.r;
      const fz = pad.z + rand(-0.26, 0.26) * pad.r;
      const flowerId = flowerCenters.length;
      const fr = rand(0.38, 0.72) * pad.r;
      flowerCenters.push({ x: fx, z: fz, padId: pad.id, r: fr, seed: random() });
      const petalCount = Math.floor(rand(12, 19));
      for (let p = 0; p < petalCount; p += 1) {
        const angle = Math.PI * 2 * p / petalCount + rand(-0.12, 0.12);
        const radial = fr * rand(0.43, 0.78);
        const cx = Math.cos(angle) * radial;
        const cz = Math.sin(angle) * radial;
        const swatch = choose([0, 1, 2, 3, 4, 5, 6, 7]);
        const petals = random() < 0.52 ? 2 : 3;
        for (let d = 0; d < petals; d += 1) {
          const layer = (d - (petals - 1) / 2) * 0.12;
          const dx = cx + Math.cos(angle) * layer;
          const dz = cz + Math.sin(angle) * layer;
          flowerDabs.push({
            x: fx + dx,
            y: 0.42 + rand(0.01, 0.12),
            z: fz + dz,
            w: rand(0.42, 0.86) * pad.r,
            h: rand(0.17, 0.34) * pad.r,
            angle: angle + rand(-0.2, 0.2),
            plane: 'ground',
            swatch,
            tone: rand(0.89, 1.22),
            seed: random(),
            padId: pad.id,
            flowerId,
            centerX: fx,
            centerZ: fz,
            petalX: dx,
            petalZ: dz,
            petalScale: rand(0.92, 1.08),
          });
        }
      }
      const centerDabs = Math.floor(rand(4, 8));
      for (let d = 0; d < centerDabs; d += 1) {
        const a = rand(0, Math.PI * 2);
        const r = rand(0.015, fr * 0.19);
        flowerDabs.push({
          x: fx + Math.cos(a) * r,
          y: 0.48 + rand(0, 0.04),
          z: fz + Math.sin(a) * r,
          w: rand(0.16, 0.34) * pad.r,
          h: rand(0.11, 0.2) * pad.r,
          angle: rand(-0.4, 0.4),
          plane: 'ground',
          swatch: choose([8, 9, 10]),
          tone: rand(0.92, 1.22),
          seed: random(),
          padId: pad.id,
          flowerId,
          centerX: fx,
          centerZ: fz,
          petalX: 0,
          petalZ: 0,
          petalScale: 1,
        });
      }
    }
  }

  padPaintCloud = new PaintCloud('Pad surfaces — loose brushwork', 'pad', padDabs, {
    geometry: LOZENGE_SOLID,
    animated: true,
    transformer: (item, _i, time) => {
      const motion = padMotion[item.padId];
      const phase = item.seed * 16;
      return {
        x: item.x + motion.dx + Math.sin(time * 0.43 + phase) * 0.018,
        y: item.y + motion.dy,
        z: item.z + motion.dz + Math.cos(time * 0.37 + phase) * 0.018,
        w: item.w,
        h: item.h,
        angle: item.angle + Math.sin(time * 0.5 + phase) * 0.025,
      };
    },
  });
  flowerCloud = new PaintCloud('Water-lily blossoms — petal touches', 'flower', flowerDabs, {
    geometry: LOZENGE_SOLID,
    animated: true,
    transformer: (item, _i, time, cycle) => {
      const open = 1 - 0.28 * smoothstep(2.45, 4.8, cycle % 5);
      const motion = padMotion[item.padId];
      const x = item.centerX + item.petalX * open + motion.dx;
      const z = item.centerZ + item.petalZ * open + motion.dz;
      const bob = Math.sin(time * 0.55 + item.seed * 15) * 0.012;
      return {
        x,
        y: item.y + motion.dy + bob,
        z,
        w: item.w * (0.87 + 0.13 * open) * item.petalScale,
        h: item.h * (0.9 + 0.1 * open),
        angle: item.angle + Math.sin(time * 0.6 + item.seed * 13) * 0.018,
      };
    },
  });
  return flowerCenters;
}

function makeWillowCurtains() {
  const items = [];
  const groups = [
    { x: -1, z: -23, width: 42, depth: 10, top: 18.5 },
    { x: 2, z: -52, width: 49, depth: 12, top: 20 },
    { x: -4, z: -117, width: 52, depth: 13, top: 21 },
    { x: -36, z: -187, width: 36, depth: 11, top: 23 },
    { x: 59, z: -152, width: 33, depth: 13, top: 21 },
  ];
  for (const group of groups) {
    const canopyCount = 1120;
    for (let i = 0; i < canopyCount; i += 1) {
      const x = group.x + rand(-group.width / 2, group.width / 2);
      const z = group.z + rand(-group.depth / 2, group.depth / 2);
      const y = group.top + rand(-1.1, 2.6);
      items.push({ x, y, z, w: rand(0.75, 2.5), h: rand(0.28, 0.78), angle: rand(-0.34, 0.34), plane: 'ground', swatch: choose([0, 1, 2, 3, 4, 5, 6, 7]), tone: rand(0.78, 1.08), seed: random(), motion: 'sway', swayX: 0.04, swayY: 0.08, swayZ: 0.06, swayRate: 0.32 });
    }
    const strandCount = Math.floor(group.width * 1.34);
    for (let strand = 0; strand < strandCount; strand += 1) {
      const x0 = group.x + rand(-group.width / 2, group.width / 2);
      const z0 = group.z + rand(-group.depth / 2, group.depth / 2);
      const length = rand(7.5, 17.2);
      const step = rand(0.32, 0.62);
      const count = Math.floor(length / step);
      const seed = random();
      for (let j = 0; j < count; j += 1) {
        const y = group.top - j * step;
        if (y < 1.45) continue;
        const sway = Math.sin(j * 0.31 + seed * 16) * (0.12 + j * 0.012);
        items.push({
          x: x0 + sway,
          y,
          z: z0 + Math.cos(j * 0.2 + seed * 12) * 0.58,
          w: rand(0.25, 0.78),
          h: rand(0.43, 0.9),
          angle: rand(-0.28, 0.28),
          plane: 'vertical',
          swatch: choose([0, 1, 2, 3, 4, 5, 6, 7]),
          tone: rand(0.76, 1.13),
          seed: random(),
          motion: 'sway',
          swayX: 0.36 + j * 0.008,
          swayY: 0.018,
          swayZ: 0.24,
          swayRate: 0.52,
        });
      }
    }
  }
  willowCloud = new PaintCloud('Willow curtains — hanging dabs', 'willow', items, { geometry: LOZENGE_SOLID, animated: true });
}

function makeArchTube(points, radius, color, segments = 72) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geometry = new THREE.TubeGeometry(curve, segments, radius, 7, false);
  const material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);
  registerDepthReveal(mesh);
  return curve;
}

function makeBridge() {
  const bridgeZ = -91;
  const half = 24;
  const deckY = (x) => 2.75 + 3.4 * (1 - (x * x) / (half * half));
  const archPoints = [];
  const railLeft = [];
  const railRight = [];
  for (let i = 0; i <= 32; i += 1) {
    const x = -half + (2 * half * i) / 32;
    archPoints.push(new THREE.Vector3(x, deckY(x), bridgeZ));
    railLeft.push(new THREE.Vector3(x, deckY(x) + 1.35, bridgeZ - 1.8));
    railRight.push(new THREE.Vector3(x, deckY(x) + 1.35, bridgeZ + 1.8));
  }
  makeArchTube(archPoints, 0.42, 0x354943, 72);
  makeArchTube(railLeft, 0.16, 0x31534d, 72);
  makeArchTube(railRight, 0.16, 0x31534d, 72);

  const deckItems = [];
  for (let i = 0; i < 1250; i += 1) {
    const x = rand(-half, half);
    const lane = rand(-1.45, 1.45);
    deckItems.push({ x, y: deckY(x) + 0.48, z: bridgeZ + lane, w: rand(0.52, 1.35), h: rand(0.27, 0.62), angle: rand(-0.14, 0.14), plane: 'ground', swatch: choose([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), tone: rand(0.82, 1.12), seed: random() });
  }
  for (let x = -half; x <= half; x += 2.35) {
    for (const side of [-1, 1]) {
      const y = deckY(x);
      for (let j = 0; j < 5; j += 1) {
        deckItems.push({ x: x + rand(-0.18, 0.18), y: y + 0.55 + j * 0.24, z: bridgeZ + side * 1.8, w: rand(0.24, 0.6), h: rand(0.3, 0.75), angle: rand(-0.12, 0.12), plane: 'vertical', swatch: choose([0, 2, 3, 5, 6, 8, 10]), tone: rand(0.78, 1.08), seed: random() });
      }
    }
  }
  bridgeCloud = new PaintCloud('Japanese bridge — painted planks and rails', 'bridge', deckItems, { geometry: LOZENGE_SOLID });

  const wisteria = [];
  const strandCount = 42;
  for (let strand = 0; strand < strandCount; strand += 1) {
    const x = rand(-20, 20);
    const side = random() < 0.5 ? -1 : 1;
    const z = bridgeZ + side * rand(1.55, 2.5);
    const length = rand(2.3, 7.8);
    const step = rand(0.34, 0.58);
    for (let j = 0; j < length / step; j += 1) {
      const y = deckY(x) + 2.1 - j * step;
      wisteria.push({ x: x + Math.sin(j * 0.3 + strand) * 0.24, y, z: z + Math.cos(j * 0.18 + strand) * 0.26, w: rand(0.26, 0.65), h: rand(0.36, 0.78), angle: rand(-0.23, 0.23), plane: 'vertical', swatch: choose([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), tone: rand(0.82, 1.13), seed: random(), motion: 'sway', swayX: 0.22, swayZ: 0.15, swayY: 0.025, swayRate: 0.47 });
    }
  }
  wisteriaCloud = new PaintCloud('Wisteria — a lilac rain over the bridge', 'wisteria', wisteria, { geometry: LOZENGE_SOLID, animated: true });
}

function makeBanksAndFloweringEdges() {
  const bankBase = new THREE.Mesh(new THREE.BoxGeometry(49, 22, 490), new THREE.MeshBasicMaterial({ color: 0x26373d }));
  bankBase.position.set(-108, 10.3, -113);
  scene.add(bankBase);
  registerDepthReveal(bankBase);
  const bankBaseRight = bankBase.clone();
  bankBaseRight.position.x = 108;
  scene.add(bankBaseRight);
  registerDepthReveal(bankBaseRight);

  const banks = [];
  for (const side of [-1, 1]) {
    const plane = side < 0 ? 'sideLeft' : 'sideRight';
    for (let z = -334; z <= 112; z += 0.76) {
      for (let y = 0.7; y <= 21; y += 0.78) {
        if (random() < 0.19) continue;
        const pz = z + rand(-0.24, 0.24);
        const py = y + rand(-0.25, 0.25) + 1.2 * Math.sin(pz * 0.03 + side);
        banks.push({ x: side * (83.7 + rand(-0.24, 0.24)), y: py, z: pz, w: rand(1.05, 2.6), h: rand(0.48, 1.42), angle: rand(-0.46, 0.46), plane, swatch: choose([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), tone: rand(0.83, 1.13), seed: random() });
      }
    }
  }
  bankCloud = new PaintCloud('Garden banks — color-built slopes', 'bank', banks, { geometry: LOZENGE_SOLID });

  const iris = [];
  for (const side of [-1, 1]) {
    for (let z = -310; z <= 100; z += 7.1) {
      const groupN = Math.floor(rand(2, 5));
      for (let g = 0; g < groupN; g += 1) {
        const x = side * rand(67, 82);
        const zz = z + rand(-3.1, 3.1);
        const rootY = rand(0.65, 1.35);
        const stalkCount = Math.floor(rand(2, 5));
        for (let stalk = 0; stalk < stalkCount; stalk += 1) {
          const tilt = rand(-0.42, 0.42);
          const height = rand(1.8, 4.6);
          for (let s = 0; s < 3; s += 1) {
            iris.push({ x: x + tilt * s * 0.32, y: rootY + s * height / 3, z: zz + rand(-0.18, 0.18), w: rand(0.18, 0.36), h: rand(0.58, 1.2), angle: tilt, plane: 'vertical', swatch: choose([0, 1, 2, 3, 4, 5, 6, 7]), tone: rand(0.79, 1.1), seed: random() });
          }
          const blossomY = rootY + height;
          const petals = Math.floor(rand(4, 8));
          for (let p = 0; p < petals; p += 1) {
            const angle = Math.PI * 2 * p / petals + rand(-0.2, 0.2);
            iris.push({ x: x + Math.cos(angle) * rand(0.15, 0.56), y: blossomY + rand(-0.2, 0.3), z: zz + Math.sin(angle) * rand(0.12, 0.42), w: rand(0.3, 0.78), h: rand(0.18, 0.45), angle: angle + rand(-0.3, 0.3), plane: 'vertical', swatch: choose([4, 5, 6, 7, 8, 9, 10, 11]), tone: rand(0.9, 1.23), seed: random() });
          }
        }
      }
    }
  }
  irisCloud = new PaintCloud('Iris and agapanthus — bank-side touches', 'iris', iris, { geometry: LOZENGE_SOLID });
}

function makePoplars() {
  const items = [];
  const centers = [];
  for (let i = 0; i < 16; i += 1) {
    const x = -154 + i * 20.4 + rand(-5, 5);
    const z = -271 + rand(-12, 7);
    const height = rand(34, 57);
    const width = rand(7.5, 13.5);
    centers.push({ x, z, height, width });
    for (let j = 0; j < 1320; j += 1) {
      const y = rand(10, height);
      const taper = 0.22 + Math.sin((y / height) * Math.PI) * 0.82;
      const dx = rand(-width, width) * taper;
      const dz = rand(-2.9, 2.9);
      items.push({ x: x + dx, y, z: z + dz, w: rand(0.92, 3.15), h: rand(0.5, 1.72), angle: rand(-0.42, 0.42), plane: 'vertical', swatch: choose([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), tone: rand(0.77, 1.1), seed: random() });
    }
    for (let j = 0; j < 148; j += 1) {
      const y = rand(1.5, height * 0.71);
      items.push({ x: x + rand(-0.75, 0.75), y, z: z + rand(-0.6, 0.6), w: rand(0.18, 0.5), h: rand(0.7, 1.7), angle: rand(-0.18, 0.18), plane: 'vertical', swatch: choose([0, 2, 5, 6, 9]), tone: rand(0.76, 1.02), seed: random() });
    }
  }
  poplarCloud = new PaintCloud('Poplars — distant broken silhouettes', 'poplar', items, { geometry: LOZENGE_SOLID });
}

function makeMist() {
  const items = [];
  const veils = [
    { x: -34, z: 14, width: 76, y: 4.7 },
    { x: 10, z: -42, width: 88, y: 6.2 },
    { x: 34, z: -103, width: 99, y: 7.8 },
    { x: -34, z: -160, width: 92, y: 6.6 },
  ];
  for (const veil of veils) {
    for (let i = 0; i < 520; i += 1) {
      const x = veil.x + rand(-veil.width / 2, veil.width / 2);
      const y = veil.y + rand(-3.4, 4.5);
      const z = veil.z + rand(-8, 8);
      items.push({ x, y, z, w: rand(1.4, 5.1), h: rand(0.4, 1.7), angle: rand(-0.3, 0.3), plane: random() < 0.64 ? 'vertical' : 'ground', swatch: Math.floor(rand(0, 12)), tone: rand(0.88, 1.13), seed: random(), motion: 'sway', swayX: rand(0.18, 0.58), swayY: 0.11, swayZ: rand(0.08, 0.36), swayRate: rand(0.12, 0.3) });
    }
  }
  mistCloud = new PaintCloud('Morning mist — slow floating veils', 'mist', items, { geometry: LOZENGE_FLAT, transparent: true, opacity: 0, animated: true, renderOrder: 3 });
}

function makeStarPaint() {
  const skyStars = [];
  const waterStars = [];
  for (let i = 0; i < 82; i += 1) {
    const x = rand(-320, 320);
    const y = rand(29, 152);
    skyStars.push({ x, y, z: -370.6, w: rand(0.38, 1.05), h: rand(0.25, 0.8), angle: rand(-0.5, 0.5), plane: 'vertical', swatch: Math.floor(rand(0, 4)), tone: rand(0.94, 1.22), seed: random(), cycleOffset: -0.09 });
  }
  for (let i = 0; i < 124; i += 1) {
    const z = rand(-235, -100);
    const spread = 2.2 + (Math.abs(z + 160) * 0.025);
    waterStars.push({ x: rand(-spread, spread), y: 0.09, z, w: rand(0.45, 1.15), h: rand(0.22, 0.48), angle: rand(-0.4, 0.4), plane: 'ground', swatch: Math.floor(rand(0, 4)), tone: rand(0.95, 1.24), seed: random(), cycleOffset: 0.14 });
  }
  starsSkyCloud = new PaintCloud('First stars — high dabs', 'starsSky', skyStars, { geometry: LOZENGE_FLAT });
  starsWaterCloud = new PaintCloud('First stars — in the reflection', 'starsWater', waterStars, { geometry: LOZENGE_FLAT });
}

function makeFishAndRipples() {
  const fish = [];
  const fishZones = [
    { x: -18, z: 3, phase: 1.1, speed: 0.16, rx: 13, rz: 8 },
    { x: 31, z: -58, phase: 2.6, speed: 0.12, rx: 11, rz: 12 },
    { x: -38, z: -111, phase: 0.3, speed: 0.1, rx: 12, rz: 14 },
    { x: 26, z: -158, phase: 3.9, speed: 0.14, rx: 15, rz: 9 },
    { x: -51, z: -34, phase: 4.7, speed: 0.11, rx: 9, rz: 11 },
  ];
  fishZones.forEach((school, fishId) => {
    fishSchools.push(school);
    for (let f = 0; f < 3; f += 1) {
      const localX = rand(-1.3, 1.3);
      const localZ = rand(-0.8, 0.8);
      const length = rand(1.4, 2.7);
      for (let d = 0; d < 7; d += 1) {
        const along = (d / 6 - 0.5) * length;
        fish.push({ x: school.x + localX + along, y: 0.025, z: school.z + localZ, w: rand(0.38, 0.88), h: rand(0.2, 0.48), angle: rand(-0.3, 0.3), plane: 'ground', swatch: choose([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), tone: rand(0.52, 0.78), seed: random(), motion: 'fish', fishId, localX: localX + along, localZ: localZ + rand(-0.15, 0.15), fishF: f });
      }
    }
  });
  fishCloud = new PaintCloud('Fish shadows — under the painted surface', 'fish', fish, {
    geometry: LOZENGE_FLAT,
    animated: true,
    transformer: (item, _i, time) => {
      const school = fishSchools[item.fishId];
      const angle = time * school.speed + school.phase + item.fishF * 2.2;
      return {
        x: school.x + Math.cos(angle) * school.rx + item.localX,
        y: 0.028 + Math.sin(time * 0.44 + item.seed * 9) * 0.008,
        z: school.z + Math.sin(angle * 0.78) * school.rz + item.localZ,
        w: item.w,
        h: item.h,
        angle: item.angle + angle * 0.15,
      };
    },
  });

  const rings = [];
  for (let i = 0; i < 7; i += 1) {
    const fishId = i % fishZones.length;
    const c = fishZones[fishId];
    const ring = { x: c.x + rand(-7, 7), z: c.z + rand(-8, 8), phase: rand(0, Math.PI * 2), period: rand(1.8, 4.2), radius: rand(1.2, 3.2) };
    rippleCenters.push(ring);
    const count = 18;
    for (let d = 0; d < count; d += 1) {
      const angle = Math.PI * 2 * d / count;
      rings.push({ x: ring.x + Math.cos(angle) * ring.radius, y: 0.078, z: ring.z + Math.sin(angle) * ring.radius, w: rand(0.42, 0.9), h: rand(0.13, 0.28), angle: angle + Math.PI * 0.5, plane: 'ground', swatch: choose([1, 3, 4, 6, 8, 9, 11]), tone: rand(0.64, 0.86), seed: random(), motion: 'ripple', rippleId: rippleCenters.length - 1, ringAngle: angle });
    }
  }
  rippleCloud = new PaintCloud('Fish rings — quick pearl dabs', 'water', rings, {
    geometry: LOZENGE_FLAT,
    animated: true,
    transformer: (item, _i, time) => {
      const ring = rippleCenters[item.rippleId];
      const wave = 0.5 + 0.5 * Math.sin(time * (Math.PI * 2 / ring.period) + ring.phase);
      const radius = ring.radius + wave * 1.15;
      return { x: ring.x + Math.cos(item.ringAngle) * radius, y: 0.08, z: ring.z + Math.sin(item.ringAngle) * radius, w: item.w * (0.82 + wave * 0.35), h: item.h, angle: item.angle };
    },
  });
}

function makeDragonflies() {
  const items = [];
  for (let i = 0; i < 8; i += 1) {
    const dragonfly = {
      x: rand(-36, 38),
      z: rand(-150, 30),
      y: rand(1.4, 3.2),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.28, 0.58),
      radius: rand(1.8, 5.5),
    };
    dragonflies.push(dragonfly);
    for (let d = 0; d < 5; d += 1) {
      items.push({ x: dragonfly.x, y: dragonfly.y, z: dragonfly.z, w: d === 0 ? rand(0.9, 1.25) : rand(0.28, 0.72), h: d === 0 ? rand(0.18, 0.28) : rand(0.12, 0.34), angle: (d - 2) * 0.44, plane: d === 0 ? 'vertical' : 'vertical', swatch: d === 0 ? 0 : choose([1, 2, 3, 4, 5, 6, 7]), tone: rand(0.96, 1.25), seed: random(), motion: 'dragonfly', dragonflyId: i, part: d });
    }
  }
  dragonflyCloud = new PaintCloud('Dragonflies — fast little notes', 'starsSky', items, {
    geometry: LOZENGE_FLAT,
    animated: true,
    transformer: (item, _i, time) => {
      const flyer = dragonflies[item.dragonflyId];
      const t = time * flyer.speed + flyer.phase;
      const x = flyer.x + Math.cos(t) * flyer.radius;
      const z = flyer.z + Math.sin(t * 0.76) * flyer.radius * 1.4;
      const y = flyer.y + Math.sin(t * 2.3) * 0.58;
      const wing = item.part === 0 ? 0 : (item.part % 2 === 0 ? 1 : -1);
      return { x: x + (item.part > 0 ? Math.cos(t + wing) * 0.22 : 0), y: y + (item.part > 0 ? 0.12 : 0), z: z + (item.part > 0 ? wing * 0.24 : 0), w: item.w, h: item.h, angle: item.angle + Math.sin(t * 9) * 0.12 };
    },
  });
}

function makeFallingPetals(flowerCenters) {
  const items = [];
  for (let i = 0; i < 24; i += 1) {
    const flower = choose(flowerCenters);
    const start = rand(0, 40);
    const period = rand(15, 32);
    const phase = rand(0, 100);
    const item = { x: flower.x, y: 0.09, z: flower.z, w: rand(0.6, 1.2), h: rand(0.2, 0.42), angle: rand(-0.4, 0.4), plane: 'ground', swatch: choose([1, 2, 3, 5, 6, 7]), tone: rand(0.82, 1.14), seed: random(), motion: 'petal', originX: flower.x, originZ: flower.z, start, period, phase, drift: rand(-1, 1), cycleOffset: 0.1 };
    items.push(item);
    detachablePetals.push(item);
  }
  detachedPetalCloud = new PaintCloud('Loose petals — drifting downwind', 'flower', items, {
    geometry: LOZENGE_SOLID,
    animated: true,
    transformer: (item, _i, time) => {
      const age = mod(time + item.phase + item.start, item.period);
      return {
        x: item.originX + Math.sin(age * 0.42 + item.seed * 5) * 2.2 + item.drift * age * 0.045,
        y: 0.13 + Math.sin(age * 1.4 + item.seed * 17) * 0.04,
        z: item.originZ - age * (0.8 + item.seed * 0.35),
        w: item.w * (0.85 + 0.12 * Math.sin(age * 0.8)),
        h: item.h,
        angle: item.angle + Math.sin(age * 0.7 + item.seed) * 0.3,
      };
    },
  });
}

function makeWake() {
  const items = [];
  for (let i = 0; i < 170; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const distance = rand(1.8, 23);
    const spread = 0.4 + distance * 0.19;
    const lateral = side * (0.75 + spread * rand(0.72, 1.12));
    const item = { x: 0, y: 0.09, z: 0, w: rand(0.45, 1.6), h: rand(0.16, 0.4), angle: rand(-0.35, 0.35), plane: 'ground', swatch: choose([1, 3, 4, 6, 8, 9, 11]), tone: rand(0.54, 0.9), seed: random(), motion: 'wake', side, distance, lateral, cycleOffset: 0.05 };
    items.push(item);
    wakeSpecs.push(item);
  }
  wakeCloud = new PaintCloud('Bow wake — broken V of light', 'water', items, { geometry: LOZENGE_FLAT, animated: true });
}

function makeBoat() {
  boatGroup = new THREE.Group();
  boatGroup.name = 'Flat-bottomed skiff';
  const hullShape = new THREE.Shape();
  hullShape.moveTo(0, 4.9);
  hullShape.lineTo(1.0, 3.65);
  hullShape.lineTo(1.7, 1.15);
  hullShape.lineTo(1.85, -3.7);
  hullShape.quadraticCurveTo(0, -4.55, -1.85, -3.7);
  hullShape.lineTo(-1.7, 1.15);
  hullShape.lineTo(-1.0, 3.65);
  hullShape.lineTo(0, 4.9);
  const hullGeometry = new THREE.ShapeGeometry(hullShape, 5);
  hullGeometry.rotateX(-Math.PI / 2);
  const hull = new THREE.Mesh(hullGeometry, new THREE.MeshBasicMaterial({ color: 0x43383a, side: THREE.DoubleSide }));
  hull.position.y = 0.11;
  boatGroup.add(hull);

  const inner = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 6.7), new THREE.MeshBasicMaterial({ color: 0x6f594f, side: THREE.DoubleSide }));
  inner.rotation.x = -Math.PI / 2;
  inner.position.set(0, 0.2, 0.05);
  boatGroup.add(inner);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.2, 0.34), new THREE.MeshBasicMaterial({ color: 0x80624d }));
  seat.position.set(0, 0.39, 1.45);
  boatGroup.add(seat);
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.28, 6.4), new THREE.MeshBasicMaterial({ color: 0x634b40 }));
    rail.position.set(side * 1.47, 0.32, 0.15);
    boatGroup.add(rail);
  }
  const oar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, 6.2), new THREE.MeshBasicMaterial({ color: 0x987253 }));
  oar.position.set(0, 0.51, 0.65);
  oar.rotation.y = 0.18;
  boatGroup.add(oar);
  const boatPaint = [];
  for (let i = 0; i < 850; i += 1) {
    const x = rand(-1.58, 1.58);
    const z = rand(-4.0, 4.0);
    if (Math.abs(x) > 1.2 && Math.abs(z) > 2.8) continue;
    boatPaint.push({ x, y: rand(0.13, 0.35), z, w: rand(0.26, 0.74), h: rand(0.12, 0.34), angle: rand(-0.35, 0.35), plane: 'ground', swatch: choose([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), tone: rand(0.76, 1.1), seed: random() });
  }
  new PaintCloud('Skiff — ochre paint dabs', 'hull', boatPaint, { parent: boatGroup, geometry: LOZENGE_SOLID });
  scene.add(boatGroup);
}

function makeStarsAndSkyDetails() {
  makeStarPaint();
}

function makeWorld() {
  makeRoute();
  makeBackdropAndWaterDabs();
  const flowers = makePadClusters();
  makeWillowCurtains();
  makeBridge();
  makeBanksAndFloweringEdges();
  makePoplars();
  makeMist();
  makeStarsAndSkyDetails();
  makeFishAndRipples();
  makeDragonflies();
  makeFallingPetals(flowers);
  makeWake();
  makeBoat();
  for (const cloud of [willowCloud, bridgeCloud, wisteriaCloud, bankCloud, irisCloud, poplarCloud, skyCloud, mistCloud, starsSkyCloud, starsWaterCloud, fishCloud, rippleCloud, dragonflyCloud, detachedPetalCloud, wakeCloud]) {
    if (cloud) registerDepthReveal(cloud.mesh);
  }
  registerDepthReveal(boatGroup);
}

function currentCycle() {
  return cyclePosition * 5;
}

function updatePadMotion(time) {
  const boatPoint = route.getPointAt(routeT);
  for (let i = 0; i < padRecords.length; i += 1) {
    const pad = padRecords[i];
    const phase = pad.seed * 18;
    const wakeLift = Math.max(0, 1 - Math.abs(boatPoint.x - pad.x) / 13) * Math.max(0, 1 - Math.abs(boatPoint.z - pad.z) / 17);
    padMotion[i].dx = Math.sin(time * 0.11 + phase) * 0.11 + Math.sin(time * 0.7 + phase) * 0.025;
    padMotion[i].dz = Math.cos(time * 0.09 + phase) * 0.09;
    padMotion[i].dy = Math.sin(time * 0.65 + phase) * 0.045 + wakeLift * Math.sin(time * 2.3 + phase) * 0.045;
  }
  for (let i = 0; i < padBaseMesh.count; i += 1) {
    const pad = padRecords[i];
    const motion = padMotion[i];
    writeMatrix(padBaseMesh, i, padBaseMesh.userData.items[i], { x: pad.x + motion.dx, y: 0.15 + motion.dy, z: pad.z + motion.dz, w: pad.r * 2.08, h: pad.r * 2.08, angle: pad.angle + Math.sin(time * 0.48 + pad.seed * 9) * 0.025, depth: 1 });
  }
  padBaseMesh.instanceMatrix.needsUpdate = true;
}

function updateWake() {
  const p = route.getPointAt(routeT);
  const tangent = route.getTangentAt(routeT).normalize();
  const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
  const items = wakeCloud.items;
  for (const item of items) {
    const d = item.distance;
    const spread = item.lateral;
    item.x = p.x - tangent.x * d + side.x * spread;
    item.z = p.z - tangent.z * d + side.z * spread;
    item.y = 0.082 + Math.sin(elapsed * 1.7 + item.seed * 14) * 0.012;
    item.angle = Math.atan2(side.z, side.x) * 0.22 + item.side * 0.08;
  }
}

function updateDynamicClouds(time, cycle) {
  for (const cloud of dynamicClouds) cloud.updateTransforms(time, cycle);
  updateWake();
  wakeCloud.updateTransforms(time, cycle, true);
}

function updateQuality(mode) {
  qualityMode = QUALITY[mode] ? mode : 'balanced';
  const setting = QUALITY[qualityMode];
  if (waterLOD && camera) waterLOD.setQuality(setting.density, camera.position, currentCycle());
  for (const cloud of allPaintClouds) {
    const factor = cloud === mistCloud ? setting.mist : setting.density;
    cloud.setQuality(factor);
  }
  if (mistCloud?.material?.userData?.paintUniforms) mistCloud.material.userData.paintUniforms.opacity.value = 0;
}

function setBrushSize(value) {
  brushScale = value;
  for (const cloud of allPaintClouds) {
    cloud.material.userData.paintUniforms.brush.value = value;
  }
  waterLOD?.setBrush(value);
  const button = $('#touch');
  button.textContent = value > 1 ? 'Bold touch' : 'Fine touch';
  button.classList.toggle('selected', value > 1);
}

function setCycle(position, holdSeconds = 2.6) {
  cyclePosition = mod(position, 1);
  cycleHold = holdSeconds;
  const slider = $('#cycle');
  slider.value = String(cyclePosition);
  updatePhaseReadout();
  colorUpdateTimer = 0;
}

function updatePhaseReadout() {
  const phase = currentCycle();
  const idx = Math.floor(phase) % 5;
  $('#phase-name').textContent = PHASES[idx];
}

function nearestRouteT(position) {
  const point = new THREE.Vector3(position[0], position[1] ?? 0, position[2]);
  let bestT = 0;
  let best = Infinity;
  for (let i = 0; i <= 700; i += 1) {
    const t = i / 700;
    const sample = route.getPointAt(t);
    const d = sample.distanceToSquared(point);
    if (d < best) { best = d; bestT = t; }
  }
  return bestT;
}

const OPENING_POSITION = new THREE.Vector3(0, 43, 26);
const OPENING_TARGET = new THREE.Vector3(0, 0, -20);
const tempRoutePoint = new THREE.Vector3();
const tempTangent = new THREE.Vector3();
const tempSide = new THREE.Vector3();

function routeRig(t, time) {
  const position = route.getPointAt(mod(t, 1));
  const tangent = route.getTangentAt(mod(t, 1)).normalize();
  const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
  const rudder = manualX;
  position.addScaledVector(side, rudder * 2.7);
  const heading = tangent.clone().addScaledVector(side, rudder * 0.075).normalize();
  const cameraPosition = position.clone().addScaledVector(heading, -5.5);
  cameraPosition.y = 3.55 + Math.sin(time * 0.7) * 0.045;
  const target = position.clone().addScaledVector(heading, 18);
  target.y = 0.65;
  const boatPosition = position.clone();
  boatPosition.y = -0.02;
  const yaw = Math.atan2(-heading.x, -heading.z);
  return { position: cameraPosition, target, boatPosition, yaw, tangent: heading, point: position };
}

function setCameraTarget(position, target) {
  camera.position.copy(position);
  camera.lookAt(target);
  lastPaintTarget.copy(target);
}

function beginRouteTransition(t, duration = 1.65) {
  const fromPosition = camera.position.clone();
  const fromTarget = lastPaintTarget.clone();
  routeT = mod(t, 1);
  introActive = false;
  const rig = routeRig(routeT, elapsed);
  cameraBlend = { start: elapsed, duration, fromPosition, fromTarget };
  lastPaintTarget.copy(rig.target);
}

function setActivePreset(id) {
  currentPreset = id;
  document.querySelectorAll('.preset').forEach((button) => {
    const active = button.dataset.preset === id;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function applyPreset(id) {
  setActivePreset(id);
  const presetTargets = {
    blossoms: [0, 0, -1],
    willow: [0, 0, -33],
    bridge: [0, 0, -73],
    sunset: [8, 0, -157],
    mist: [3, 0, -120],
  };
  if (id === 'opening') {
    concealDepthWorld();
    routeT = nearestRouteT([0, 0, 34]);
    introAge = 0;
    introActive = true;
    cameraBlend = null;
    manualX = 0;
    manualTarget = 0;
    setCycle(0.21, 3.5);
    setCameraTarget(OPENING_POSITION, OPENING_TARGET);
    return;
  }
  revealDepthWorld();
  if (id === 'sunset') setCycle(0.69, 12);
  if (id === 'mist') setCycle(0.03, 12);
  if (id === 'blossoms') setCycle(0.23, 5);
  const t = nearestRouteT(presetTargets[id] || [0, 0, -70]);
  beginRouteTransition(t);
}

function setFlightMode(enabled) {
  flightMode = enabled;
  $('#flight').setAttribute('aria-pressed', String(enabled));
  $('#flight').classList.toggle('selected', enabled);
  cameraBlend = null;
  if (enabled) {
    revealDepthWorld();
    introActive = false;
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    flightYaw = Math.atan2(-direction.x, -direction.z);
    flightPitch = Math.asin(clamp(direction.y, -0.9, 0.9));
    flightVelocity.set(0, 0, 0);
  } else {
    const position = camera.position.clone();
    routeT = nearestRouteT([position.x, 0, position.z]);
    beginRouteTransition(routeT, 1.2);
  }
}

function updateFlight(dt) {
  const forward = new THREE.Vector3(-Math.sin(flightYaw), 0, -Math.cos(flightYaw));
  const right = new THREE.Vector3(Math.cos(flightYaw), 0, -Math.sin(flightYaw));
  let x = 0;
  let z = 0;
  let y = 0;
  if (flightKeys.has('KeyW') || flightKeys.has('ArrowUp')) { x += forward.x; z += forward.z; }
  if (flightKeys.has('KeyS') || flightKeys.has('ArrowDown')) { x -= forward.x; z -= forward.z; }
  if (flightKeys.has('KeyD')) { x += right.x; z += right.z; }
  if (flightKeys.has('KeyA')) { x -= right.x; z -= right.z; }
  if (flightKeys.has('KeyE') || flightKeys.has('Space')) y += 1;
  if (flightKeys.has('KeyQ') || flightKeys.has('ShiftLeft')) y -= 1;
  const move = new THREE.Vector3(x, y, z);
  if (move.lengthSq() > 0) move.normalize().multiplyScalar(10.5 * dt);
  camera.position.add(move);
  camera.rotation.order = 'YXZ';
  camera.rotation.set(flightPitch, flightYaw, 0, 'YXZ');
  const direction = new THREE.Vector3();
  camera.getWorldDirection(direction);
  lastPaintTarget.copy(camera.position).addScaledVector(direction, 30);
}

function mixCameraBlend(rig) {
  if (!cameraBlend) return rig;
  const progress = clamp((elapsed - cameraBlend.start) / cameraBlend.duration, 0, 1);
  const t = smoothstep(0, 1, progress);
  const position = cameraBlend.fromPosition.clone().lerp(rig.position, t);
  const target = cameraBlend.fromTarget.clone().lerp(rig.target, t);
  if (progress >= 1) cameraBlend = null;
  return { ...rig, position, target };
}

function updateBoatAndCamera(dt) {
  if (!flightMode) {
    if (!introActive) {
      if (driftSpeed > 0) routeT = mod(routeT + (driftSpeed * dt) / routeLength, 1);
      manualX += (manualTarget - manualX) * Math.min(1, dt * 3.1);
    }
    let rig = routeRig(routeT, elapsed);
    if (boatGroup) {
      boatGroup.position.copy(rig.boatPosition);
      boatGroup.rotation.y = rig.yaw;
    }
    if (introActive) {
      introAge += dt;
      if (introAge < 1.48) {
        setCameraTarget(OPENING_POSITION, OPENING_TARGET);
      } else {
        revealDepthWorld();
        if (driftSpeed > 0) routeT = mod(routeT + (driftSpeed * dt) / routeLength, 1);
        rig = routeRig(routeT, elapsed);
        if (boatGroup) {
          boatGroup.position.copy(rig.boatPosition);
          boatGroup.rotation.y = rig.yaw;
        }
        const progress = smoothstep(1.48, 4.65, introAge);
        const cameraPosition = OPENING_POSITION.clone().lerp(rig.position, progress);
        const target = OPENING_TARGET.clone().lerp(rig.target, progress);
        setCameraTarget(cameraPosition, target);
        if (progress >= 1) introActive = false;
      }
    } else {
      rig = mixCameraBlend(rig);
      setCameraTarget(rig.position, rig.target);
    }
  } else {
    updateFlight(dt);
    const p = route.getPointAt(routeT);
    const tangent = route.getTangentAt(routeT).normalize();
    boatGroup.position.set(p.x, -0.02, p.z);
    boatGroup.rotation.y = Math.atan2(-tangent.x, -tangent.z);
  }
}

function updateWorld(delta) {
  elapsed += delta;
  if (cycleHold > 0) cycleHold = Math.max(0, cycleHold - delta);
  else cyclePosition = mod(cyclePosition + delta / 600, 1);
  const cycle = currentCycle();
  updatePhaseReadout();
  if (!isCycleInput) $('#cycle').value = String(cyclePosition);

  updateBoatAndCamera(delta);
  updatePadMotion(elapsed);
  const twilight = mod(cycle, 5);
  if (starsWaterCloud) starsWaterCloud.mesh.visible = depthRevealed && twilight >= 3.62;
  if (starsSkyCloud) starsSkyCloud.mesh.visible = depthRevealed && twilight >= 4.08;
  transformUpdateTimer += delta;
  if (transformUpdateTimer >= 1 / 30) {
    updateDynamicClouds(elapsed, cycle);
    transformUpdateTimer = 0;
  }

  const mistDistance = Math.min(cycle, 5 - cycle);
  const mistStrength = Math.max(0, 1 - mistDistance / 0.92);
  if (mistCloud?.material?.userData?.paintUniforms) {
    mistCloud.material.userData.paintUniforms.opacity.value = 0.19 * mistStrength;
  }

  colorUpdateTimer += delta;
  if (colorUpdateTimer >= 0.16) {
    for (const cloud of allPaintClouds) {
      cloud.updateColors(cycle, elapsed);
      cloud.material.userData.paintUniforms.time.value = elapsed;
    }
    updateColorBuffer(padBaseMesh, padBaseMesh.userData.items, 'pad', cycle, padBaseMesh.count, elapsed);
    padBaseMesh.material.userData.paintUniforms.time.value = elapsed;
    const skyTone = paletteCache.sky[Math.floor(cycle) % 5][0];
    const nextSky = paletteCache.sky[(Math.floor(cycle) + 1) % 5][0];
    const phase = cycle - Math.floor(cycle);
    scene.background.setRGB(
      skyTone.r + (nextSky.r - skyTone.r) * phase,
      skyTone.g + (nextSky.g - skyTone.g) * phase,
      skyTone.b + (nextSky.b - skyTone.b) * phase,
    );
    const waterTone = paletteCache.water[Math.floor(cycle) % 5][0];
    const nextWaterTone = paletteCache.water[(Math.floor(cycle) + 1) % 5][0];
    waterUnderpaintMaterial.color.setRGB(
      waterTone.r + (nextWaterTone.r - waterTone.r) * phase,
      waterTone.g + (nextWaterTone.g - waterTone.g) * phase,
      waterTone.b + (nextWaterTone.b - waterTone.b) * phase,
    );
    waterLOD.updateColors(cycle, elapsed);
    colorUpdateTimer = 0;
  }

  if (waterLOD.lastCamera.distanceTo(camera.position) > 4.5) {
    waterLOD.rebuild(camera.position, cycle, elapsed, true);
  }
  waterLOD.setViewport(renderer.domElement.height, camera.fov);
  waterLOD.pointUniforms.time.value = elapsed;
}

function showHud(show = true) {
  if (document.body.classList.contains('photo-mode')) return;
  const hud = $('#hud');
  const reveal = $('#reveal');
  if (show) {
    hud.classList.add('visible');
    hud.setAttribute('aria-hidden', 'false');
    reveal.classList.remove('shown');
    hudHasShown = true;
    window.clearTimeout(uiTimer);
    uiTimer = window.setTimeout(() => {
      if (!hud.matches(':hover') && !reveal.matches(':hover')) {
        hud.classList.remove('visible');
        hud.setAttribute('aria-hidden', 'true');
        reveal.classList.add('shown');
      }
    }, 5400);
  } else {
    hud.classList.remove('visible');
    hud.setAttribute('aria-hidden', 'true');
    reveal.classList.add('shown');
  }
}

function togglePhotoMode() {
  const active = !document.body.classList.contains('photo-mode');
  document.body.classList.toggle('photo-mode', active);
  $('#photo').setAttribute('aria-pressed', String(active));
  if (!active) showHud(true);
}

function setupControls() {
  document.querySelectorAll('.preset').forEach((button) => {
    button.addEventListener('click', () => applyPreset(button.dataset.preset));
  });
  $('#cycle').addEventListener('pointerdown', () => { isCycleInput = true; });
  $('#cycle').addEventListener('pointerup', () => { isCycleInput = false; cycleHold = 3.5; });
  $('#cycle').addEventListener('input', (event) => {
    cyclePosition = Number(event.target.value);
    cycleHold = 3.5;
    updatePhaseReadout();
    colorUpdateTimer = 0;
  });
  $('#speed').addEventListener('input', (event) => {
    driftSpeed = Number(event.target.value);
    $('#speed-value').textContent = driftSpeed.toFixed(1);
  });
  $('#quality').addEventListener('change', (event) => updateQuality(event.target.value));
  $('#touch').addEventListener('click', () => setBrushSize(brushScale > 1 ? 0.78 : 1.32));
  $('#rudder').addEventListener('click', () => {
    rudderMode = !rudderMode;
    $('#rudder').setAttribute('aria-pressed', String(rudderMode));
    $('#rudder').classList.toggle('selected', rudderMode);
  });
  $('#flight').addEventListener('click', () => setFlightMode(!flightMode));
  $('#photo').addEventListener('click', togglePhotoMode);
  $('#reset').addEventListener('click', () => applyPreset('opening'));
  $('#reveal').addEventListener('click', () => showHud(true));
  $('#hud').addEventListener('pointerenter', () => window.clearTimeout(uiTimer));
  $('#hud').addEventListener('pointerleave', () => showHud(false));
  $('#reveal').addEventListener('pointerenter', () => window.clearTimeout(uiTimer));

  window.addEventListener('pointermove', () => {
    if (pointerReady && !flightMode) showHud(true);
  });
  window.addEventListener('keydown', (event) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) return;
    if (event.code === 'KeyH') {
      if (document.body.classList.contains('photo-mode')) togglePhotoMode();
      else if ($('#hud').classList.contains('visible')) showHud(false);
      else showHud(true);
      return;
    }
    if (event.code === 'KeyP') { togglePhotoMode(); return; }
    if (event.code === 'KeyF') { setFlightMode(!flightMode); return; }
    if (event.code === 'Escape' && flightMode) { setFlightMode(false); return; }
    flightKeys.add(event.code);
    if (!flightMode && rudderMode) {
      if (event.code === 'ArrowLeft' || event.code === 'KeyA') manualTarget = -1;
      if (event.code === 'ArrowRight' || event.code === 'KeyD') manualTarget = 1;
    }
  });
  window.addEventListener('keyup', (event) => {
    flightKeys.delete(event.code);
    if (!flightMode && rudderMode && ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(event.code)) manualTarget = 0;
  });
  window.addEventListener('blur', () => { flightKeys.clear(); manualTarget = 0; });

  renderer.domElement.addEventListener('pointerdown', (event) => {
    if (!flightMode) return;
    isDragging = true;
    lastPointer.x = event.clientX;
    lastPointer.y = event.clientY;
    renderer.domElement.setPointerCapture?.(event.pointerId);
  });
  renderer.domElement.addEventListener('pointermove', (event) => {
    if (!flightMode || !isDragging) return;
    const dx = event.clientX - lastPointer.x;
    const dy = event.clientY - lastPointer.y;
    lastPointer.x = event.clientX;
    lastPointer.y = event.clientY;
    flightYaw -= dx * 0.0026;
    flightPitch = clamp(flightPitch - dy * 0.002, -1.25, 1.25);
  });
  renderer.domElement.addEventListener('pointerup', () => { isDragging = false; });
}

function showError(message) {
  errorPanel.hidden = false;
  errorPanel.textContent = message;
  loading.classList.add('off');
}

function onResize() {
  if (!renderer || !camera) return;
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  waterLOD?.setViewport(renderer.domElement.height, camera.fov);
}

function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  const delta = Math.min((now - lastFrameTime) / 1000 || 0, 0.05);
  lastFrameTime = now;
  updateWorld(delta);
  renderer.render(scene, camera);
}

function initialize() {
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.sortObjects = true;
    renderer.domElement.setAttribute('aria-label', 'A living Monet-inspired water-lily painting. Use H to reveal controls.');
    stage.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = new THREE.Color('#82919a');
    camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 900);
    camera.position.copy(OPENING_POSITION);
    camera.lookAt(OPENING_TARGET);
    lastPaintTarget.copy(OPENING_TARGET);
    clock = new THREE.Clock();

    makeWorld();
    updateColorBuffer(padBaseMesh, padBaseMesh.userData.items, 'pad', currentCycle(), padBaseMesh.count, 0);
    setCameraTarget(OPENING_POSITION, OPENING_TARGET);
    updatePadMotion(0);
    updateDynamicClouds(0, currentCycle());
    waterLOD.rebuild(camera.position, currentCycle(), 0, true);
    updateQuality('balanced');
    setBrushSize(1.0);
    setupControls();
    onResize();

    window.addEventListener('resize', onResize);
    window.setTimeout(() => { pointerReady = true; }, 2200);
    window.setTimeout(() => showHud(true), 5100);
    window.setTimeout(() => loading.classList.add('off'), 450);
    lastFrameTime = performance.now();
    animate();
  } catch (error) {
    console.error(error);
    showError(`The painting could not start: ${error?.message || error}. Please try a WebGL-enabled browser.`);
  }
}

initialize();
