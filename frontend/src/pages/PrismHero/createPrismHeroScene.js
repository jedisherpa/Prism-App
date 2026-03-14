import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  AmbientLight,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Clock,
  Color,
  CylinderGeometry,
  DodecahedronGeometry,
  DoubleSide,
  EdgesGeometry,
  FogExp2,
  Group,
  HalfFloatType,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Points,
  PointsMaterial,
  Raycaster,
  RingGeometry,
  Scene,
  SRGBColorSpace,
  SpotLight,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { FXAAShader } from "three/examples/jsm/shaders/FXAAShader.js";

const COLORS = {
  background: "#1A1A1A",
  gold: "#FFD700",
  goldSoft: "#F4D35E",
  teal: "#11C7CC",
  tealSoft: "#8EF8F5",
  red: "#EB3B4B",
  redSoft: "#FF9B9B",
};

const MODE_PRESETS = {
  idle: {
    color: new Color(COLORS.gold),
    accent: new Color("#FFF5CC"),
    bloom: 0.62,
    coreOpacity: 0.36,
    beamOpacity: 0.055,
    floorOpacity: 0.16,
    haloOpacity: 0.05,
    pointIntensity: 4.8,
    spotIntensity: 0.38,
    pulseAmplitude: 0.2,
    rotationSpeed: 0.08,
    jitter: 0,
    particleOpacity: 0.22,
  },
  thinking: {
    color: new Color(COLORS.teal),
    accent: new Color(COLORS.tealSoft),
    bloom: 0.68,
    coreOpacity: 0.3,
    beamOpacity: 0.065,
    floorOpacity: 0.14,
    haloOpacity: 0.08,
    pointIntensity: 4.6,
    spotIntensity: 0.48,
    pulseAmplitude: 0.26,
    rotationSpeed: 0.11,
    jitter: 0,
    particleOpacity: 0.24,
  },
  response: {
    color: new Color(COLORS.gold),
    accent: new Color("#FFF9E2"),
    bloom: 0.82,
    coreOpacity: 0.48,
    beamOpacity: 0.075,
    floorOpacity: 0.24,
    haloOpacity: 0.1,
    pointIntensity: 6.4,
    spotIntensity: 0.62,
    pulseAmplitude: 0.3,
    rotationSpeed: 0.095,
    jitter: 0,
    particleOpacity: 0.28,
  },
  error: {
    color: new Color(COLORS.red),
    accent: new Color(COLORS.redSoft),
    bloom: 0.44,
    coreOpacity: 0.18,
    beamOpacity: 0.025,
    floorOpacity: 0.08,
    haloOpacity: 0.03,
    pointIntensity: 3.2,
    spotIntensity: 0.18,
    pulseAmplitude: 0.14,
    rotationSpeed: 0.055,
    jitter: 0.03,
    particleOpacity: 0.16,
  },
};

const MODE_SEQUENCE = ["idle", "thinking", "response", "error"];
const DEFAULT_CONFIG = {
  exposure: 1,
  bloom: 1,
  glow: 1,
  motion: 1,
  reflections: 1,
  particles: 1,
  hover: 1,
  look: 0.4,
  spinX: 0,
  spinY: 0,
  spinZ: 0,
  zoom: 1,
  speed: 1,
  tilt: 1,
};

const CONFIG_LIMITS = {
  exposure: [0, 2],
  bloom: [0, 2],
  glow: [0, 2],
  motion: [0, 2],
  reflections: [0, 2],
  particles: [0, 2],
  hover: [0, 2],
  look: [0, 1],
  spinX: [-2, 2],
  spinY: [-2, 2],
  spinZ: [-2, 2],
  zoom: [0.65, 1.8],
  speed: [0, 3],
  tilt: [0, 5],
};

const LOOK_STYLES = {
  studio: {
    glassColor: new Color("#F8FBFF"),
    glassAttenuation: new Color("#FFF8E8"),
    innerColor: new Color("#EEF6FF"),
    innerAttenuation: new Color("#FFFFFF"),
    coreColor: new Color("#FFF9EE"),
    auraColor: new Color("#FFF3D9"),
    fillColor: new Color("#CFE6FF"),
    rimColor: new Color("#FFFFFF"),
    topColor: new Color("#FFFFFF"),
    sideColor: new Color("#DCEBFF"),
    floorColor: new Color("#F6F0E2"),
    stageDiscColor: new Color("#171717"),
    pedestalColor: new Color("#181818"),
    particleColor: new Color("#FFF2DB"),
    prismRoughnessMin: 0.014,
    prismRoughnessMax: 0.054,
    envMapMin: 1.05,
    envMapMax: 2.2,
    clearcoatRoughnessMin: 0.008,
    clearcoatRoughnessMax: 0.05,
    thickness: 1.82,
    attenuationDistance: 4.8,
    ior: 1.5,
    emissiveBoost: 0.74,
    innerEnvMapMin: 0.88,
    innerEnvMapMax: 1.4,
    innerOpacityBase: 0.24,
    innerOpacityReflection: 0.05,
    wireOpacityBase: 0.28,
    wireOpacityGlow: 0.06,
    coreOpacityBoost: 0.84,
    auraOpacityBoost: 0.8,
    beamBoost: 0.48,
    haloBoost: 0.5,
    floorBoost: 0.42,
    particleBoost: 0.7,
    particleSizeBoost: 0.95,
    topSpotBoost: 0.82,
    sideSpotBoost: 0.44,
    fillIntensityMinimal: 0.86,
    fillIntensityHero: 1.28,
    rimIntensityMinimal: 1.18,
    rimIntensityHero: 1.7,
    shadowBaseMinimal: 0.18,
    shadowBaseHero: 0.14,
    pedestalRoughness: 0.42,
    pedestalMetalness: 0.14,
    pedestalClearcoat: 0.28,
    stageDiscOpacity: 0.04,
    floorMinimalOpacity: 0.0035,
    floorHeroOpacity: 0.038,
    motionSpeed: 0.86,
    hoverLift: 0.06,
  },
  artifact: {
    glassColor: new Color("#FFF4E2"),
    glassAttenuation: new Color("#FFD68A"),
    innerColor: new Color("#FFF2D6"),
    innerAttenuation: new Color("#FFE6AE"),
    coreColor: new Color("#FFE4A3"),
    auraColor: new Color("#FFC84D"),
    fillColor: new Color("#5BE1EC"),
    rimColor: new Color("#FFF0BC"),
    topColor: new Color("#FFE0A0"),
    sideColor: new Color("#FFCF70"),
    floorColor: new Color(COLORS.gold),
    stageDiscColor: new Color("#241B08"),
    pedestalColor: new Color("#1E160A"),
    particleColor: new Color("#FFE7AE"),
    prismRoughnessMin: 0.02,
    prismRoughnessMax: 0.082,
    envMapMin: 0.95,
    envMapMax: 1.9,
    clearcoatRoughnessMin: 0.014,
    clearcoatRoughnessMax: 0.08,
    thickness: 2.65,
    attenuationDistance: 2.7,
    ior: 1.42,
    emissiveBoost: 1.25,
    innerEnvMapMin: 0.82,
    innerEnvMapMax: 1.24,
    innerOpacityBase: 0.34,
    innerOpacityReflection: 0.09,
    wireOpacityBase: 0.44,
    wireOpacityGlow: 0.1,
    coreOpacityBoost: 1.2,
    auraOpacityBoost: 1.18,
    beamBoost: 1.18,
    haloBoost: 1.2,
    floorBoost: 1.15,
    particleBoost: 1.05,
    particleSizeBoost: 1.08,
    topSpotBoost: 1.16,
    sideSpotBoost: 0.66,
    fillIntensityMinimal: 1.04,
    fillIntensityHero: 1.54,
    rimIntensityMinimal: 1.4,
    rimIntensityHero: 2.08,
    shadowBaseMinimal: 0.23,
    shadowBaseHero: 0.18,
    pedestalRoughness: 0.3,
    pedestalMetalness: 0.28,
    pedestalClearcoat: 0.36,
    stageDiscOpacity: 0.18,
    floorMinimalOpacity: 0.0075,
    floorHeroOpacity: 0.07,
    motionSpeed: 1.02,
    hoverLift: 0.085,
  },
};

function clampConfigValue(key, value) {
  const fallback = DEFAULT_CONFIG[key];
  if (!Number.isFinite(value)) return fallback;
  const [min, max] = CONFIG_LIMITS[key] ?? [0, 2];
  return MathUtils.clamp(value, min, max);
}

function normalizeConfig(config = {}) {
  return {
    exposure: clampConfigValue(
      "exposure",
      config.exposure ?? DEFAULT_CONFIG.exposure
    ),
    bloom: clampConfigValue("bloom", config.bloom ?? DEFAULT_CONFIG.bloom),
    glow: clampConfigValue("glow", config.glow ?? DEFAULT_CONFIG.glow),
    motion: clampConfigValue("motion", config.motion ?? DEFAULT_CONFIG.motion),
    reflections: clampConfigValue(
      "reflections",
      config.reflections ?? DEFAULT_CONFIG.reflections
    ),
    particles: clampConfigValue(
      "particles",
      config.particles ?? DEFAULT_CONFIG.particles
    ),
    hover: clampConfigValue("hover", config.hover ?? DEFAULT_CONFIG.hover),
    look: clampConfigValue("look", config.look ?? DEFAULT_CONFIG.look),
    spinX: clampConfigValue("spinX", config.spinX ?? DEFAULT_CONFIG.spinX),
    spinY: clampConfigValue("spinY", config.spinY ?? DEFAULT_CONFIG.spinY),
    spinZ: clampConfigValue("spinZ", config.spinZ ?? DEFAULT_CONFIG.spinZ),
    zoom: clampConfigValue("zoom", config.zoom ?? DEFAULT_CONFIG.zoom),
    speed: clampConfigValue("speed", config.speed ?? DEFAULT_CONFIG.speed),
    tilt: clampConfigValue("tilt", config.tilt ?? DEFAULT_CONFIG.tilt),
  };
}

function setFxaaResolution(pass, width, height, dpr) {
  if (!pass?.material?.uniforms?.resolution?.value) return;
  pass.material.uniforms.resolution.value.x = 1 / (width * dpr);
  pass.material.uniforms.resolution.value.y = 1 / (height * dpr);
}

function smoothLerp(alphaPerSecond, delta) {
  return 1 - Math.exp(-alphaPerSecond * delta);
}

function createParticleField({ count, coarsePointer, radiusMin, radiusMax }) {
  const geometry = new BufferGeometry();
  const positions = new Float32Array(count * 3);
  const basePositions = new Float32Array(count * 3);
  const drift = new Float32Array(count);
  const phase = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3;
    const radius = Math.random() * (radiusMax - radiusMin) + radiusMin;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(MathUtils.randFloatSpread(2));

    const x = radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.cos(phi) * 0.72;
    const z = radius * Math.sin(phi) * Math.sin(theta);

    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;

    basePositions[i3] = x;
    basePositions[i3 + 1] = y;
    basePositions[i3 + 2] = z;

    drift[i] = Math.random() * 0.38 + 0.12;
    phase[i] = Math.random() * Math.PI * 2;
  }

  geometry.setAttribute("position", new BufferAttribute(positions, 3));

  const material = new PointsMaterial({
    color: new Color(COLORS.goldSoft),
    size: coarsePointer ? 0.028 : 0.022,
    transparent: true,
    opacity: coarsePointer ? 0.22 : 0.28,
    blending: AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const points = new Points(geometry, material);
  return {
    geometry,
    material,
    points,
    positions,
    basePositions,
    drift,
    phase,
  };
}

function createFloorRings() {
  const configs = [
    { inner: 1.24, outer: 1.34, opacity: 0.24 },
    { inner: 1.62, outer: 1.7, opacity: 0.16 },
    { inner: 1.94, outer: 2.0, opacity: 0.1 },
  ];

  return configs.map((config) => {
    const material = new MeshBasicMaterial({
      color: new Color(COLORS.gold),
      transparent: true,
      opacity: config.opacity,
      blending: AdditiveBlending,
      side: DoubleSide,
      depthWrite: false,
    });
    const mesh = new Mesh(
      new RingGeometry(config.inner, config.outer, 96),
      material
    );
    mesh.rotation.x = -Math.PI / 2;
    return { mesh, material, baseOpacity: config.opacity };
  });
}

function createResponseRings() {
  const rings = [
    { inner: 1.38, outer: 1.44, baseScale: 1, baseOpacity: 0.22 },
    { inner: 1.62, outer: 1.67, baseScale: 1.06, baseOpacity: 0.16 },
    { inner: 1.88, outer: 1.92, baseScale: 1.12, baseOpacity: 0.12 },
  ];

  return rings.map((ring) => {
    const material = new MeshBasicMaterial({
      color: new Color(COLORS.gold),
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      side: DoubleSide,
      depthWrite: false,
    });
    const mesh = new Mesh(
      new RingGeometry(ring.inner, ring.outer, 96),
      material
    );
    mesh.position.set(0, 0.18, -0.96);
    mesh.visible = false;
    return { mesh, material, ...ring };
  });
}

function createBeam({
  color,
  radiusTop,
  radiusBottom,
  height,
  position,
  rotation,
  opacity,
}) {
  const material = new MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: AdditiveBlending,
    side: DoubleSide,
    depthWrite: false,
  });

  const mesh = new Mesh(
    new CylinderGeometry(radiusTop, radiusBottom, height, 32, 1, true),
    material
  );
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  return { mesh, material };
}

export default function createPrismHeroScene(canvas, options = {}) {
  const {
    reducedMotion = false,
    mode = "idle",
    enableScroll = true,
    enablePointer = true,
    enableClickCycle = false,
    stageStyle = "hero",
    initialConfig = {},
    onModeChange,
    onReady,
    onError,
  } = options;

  const fallbackController = {
    destroy() {},
    setMode() {},
    setConfig() {},
  };

  if (!canvas) {
    return fallbackController;
  }

  try {
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const minimalStage = stageStyle === "minimal";
    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight,
      dpr: Math.min(window.devicePixelRatio || 1, coarsePointer ? 1.2 : 1.5),
    };

    const configTarget = normalizeConfig(initialConfig);
    const configCurrent = { ...configTarget };

    const renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: "high-performance",
      stencil: false,
      depth: false,
    });
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.setPixelRatio(viewport.dpr);
    renderer.setSize(viewport.width, viewport.height, false);
    renderer.setClearColor(new Color(COLORS.background), 1);

    const scene = new Scene();
    scene.background = new Color(COLORS.background);
    scene.fog = new FogExp2(
      COLORS.background,
      minimalStage
        ? coarsePointer
          ? 0.018
          : 0.013
        : coarsePointer
          ? 0.062
          : 0.048
    );

    const camera = new PerspectiveCamera(
      coarsePointer ? 46 : 40,
      viewport.width / viewport.height,
      0.1,
      100
    );
    camera.position.set(
      0,
      minimalStage ? 0.08 : 0.12,
      enableScroll ? 6.5 : 5.1
    );

    const pmremGenerator = new PMREMGenerator(renderer);
    const roomEnvironment = new RoomEnvironment();
    const environment = pmremGenerator.fromScene(
      roomEnvironment,
      minimalStage ? 0.018 : 0.035
    );
    scene.environment = environment.texture;

    const stageGroup = new Group();
    scene.add(stageGroup);

    const shadowMaterial = new MeshBasicMaterial({
      color: new Color("#000000"),
      transparent: true,
      opacity: minimalStage ? 0.22 : 0.16,
      side: DoubleSide,
      depthWrite: false,
    });
    const shadowMesh = new Mesh(new CircleGeometry(1.45, 96), shadowMaterial);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, -1.53, 0);
    shadowMesh.scale.set(1.25, 0.68, 1);
    stageGroup.add(shadowMesh);

    const pedestalMaterial = new MeshPhysicalMaterial({
      color: new Color("#161616"),
      roughness: 0.54,
      metalness: 0.18,
      clearcoat: 0.2,
      clearcoatRoughness: 0.44,
    });
    const pedestal = new Mesh(
      new CylinderGeometry(1.08, 1.28, 0.34, 64),
      pedestalMaterial
    );
    pedestal.position.set(0, -1.78, 0);
    pedestal.visible = minimalStage;
    stageGroup.add(pedestal);

    const stageDiscMaterial = new MeshBasicMaterial({
      color: new Color("#241D08"),
      transparent: true,
      opacity: minimalStage ? 0.08 : 0.22,
      side: DoubleSide,
      depthWrite: false,
    });
    const stageDisc = new Mesh(new CircleGeometry(4.9, 96), stageDiscMaterial);
    stageDisc.rotation.x = -Math.PI / 2;
    stageDisc.position.set(0, -2.12, 0);
    stageDisc.visible = !minimalStage;
    stageGroup.add(stageDisc);

    const floorGlowMaterial = new MeshBasicMaterial({
      color: new Color(COLORS.gold),
      transparent: true,
      opacity: minimalStage ? 0.006 : 0.03,
      blending: AdditiveBlending,
      side: DoubleSide,
      depthWrite: false,
    });
    const floorGlow = new Mesh(new CircleGeometry(2.0, 96), floorGlowMaterial);
    floorGlow.rotation.x = -Math.PI / 2;
    floorGlow.position.set(0, minimalStage ? -1.61 : -2.11, 0);
    floorGlow.scale.set(minimalStage ? 0.86 : 1, minimalStage ? 0.56 : 1, 1);
    stageGroup.add(floorGlow);

    const floorRings = createFloorRings();
    floorRings.forEach(({ mesh }) => {
      mesh.position.y = -2.1;
      mesh.visible = !minimalStage;
      stageGroup.add(mesh);
    });

    const rearHaloMaterial = new MeshBasicMaterial({
      color: new Color(COLORS.gold),
      transparent: true,
      opacity: 0.045,
      blending: AdditiveBlending,
      side: DoubleSide,
      depthWrite: false,
    });
    const rearHalo = new Mesh(
      new RingGeometry(1.48, 1.72, 80),
      rearHaloMaterial
    );
    rearHalo.position.set(0, 0.16, -0.92);
    rearHalo.visible = !minimalStage;
    scene.add(rearHalo);

    const responseRings = createResponseRings();
    responseRings.forEach(({ mesh }) => scene.add(mesh));

    const beamDefinitions = [
      {
        color: new Color(COLORS.goldSoft),
        radiusTop: 0.06,
        radiusBottom: 1.65,
        height: 6.4,
        position: [0, 3.15, 0],
        rotation: [0, 0, 0],
        opacity: 0.04,
      },
      {
        color: new Color(COLORS.goldSoft),
        radiusTop: 0.045,
        radiusBottom: 1.18,
        height: 6.0,
        position: [-2.12, 2.38, 0],
        rotation: [0, 0, 0.38],
        opacity: 0.032,
      },
      {
        color: new Color(COLORS.goldSoft),
        radiusTop: 0.045,
        radiusBottom: 1.18,
        height: 6.0,
        position: [2.12, 2.38, 0],
        rotation: [0, 0, -0.38],
        opacity: 0.032,
      },
    ];

    const beams = beamDefinitions.map((definition) => createBeam(definition));
    beams.forEach(({ mesh }) => {
      mesh.visible = !minimalStage;
      scene.add(mesh);
    });

    const prismAnchor = new Group();
    prismAnchor.position.set(0, minimalStage ? -0.08 : 0.16, 0);
    scene.add(prismAnchor);

    const prismGeometry = new DodecahedronGeometry(1.22, 0);

    const prismMaterial = new MeshPhysicalMaterial({
      color: new Color("#FAFAFA"),
      roughness: 0.035,
      metalness: 0,
      transmission: 1,
      thickness: 2.2,
      ior: 1.45,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      specularIntensity: 1,
      attenuationDistance: 2.8,
      attenuationColor: new Color("#FFF2BA"),
      emissive: new Color(COLORS.gold),
      emissiveIntensity: 0.2,
      envMapIntensity: 1.25,
    });

    const innerShellMaterial = new MeshPhysicalMaterial({
      color: new Color("#FFFFFF"),
      roughness: 0.018,
      metalness: 0,
      transmission: 1,
      thickness: 0.9,
      ior: 1.1,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      specularIntensity: 0.9,
      transparent: true,
      opacity: 0.42,
      side: BackSide,
      envMapIntensity: 0.9,
      attenuationDistance: 1.4,
      attenuationColor: new Color("#FFF4D2"),
    });

    const prismBody = new Mesh(prismGeometry, prismMaterial);
    prismAnchor.add(prismBody);

    const prismInnerShell = new Mesh(prismGeometry, innerShellMaterial);
    prismInnerShell.scale.setScalar(0.965);
    prismAnchor.add(prismInnerShell);

    const wireframeGeometry = new EdgesGeometry(prismGeometry, 1);
    const wireframeMaterial = new LineBasicMaterial({
      color: new Color(COLORS.gold),
      transparent: true,
      opacity: 0.56,
    });
    const prismWireframe = new LineSegments(
      wireframeGeometry,
      wireframeMaterial
    );
    prismWireframe.scale.setScalar(1.0015);
    prismAnchor.add(prismWireframe);

    const coreGeometry = new DodecahedronGeometry(0.33, 0);
    const coreMaterial = new MeshBasicMaterial({
      color: new Color(COLORS.gold),
      transparent: true,
      opacity: 0.24,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const coreMesh = new Mesh(coreGeometry, coreMaterial);
    prismAnchor.add(coreMesh);

    const coreAuraMaterial = new MeshBasicMaterial({
      color: new Color(COLORS.goldSoft),
      transparent: true,
      opacity: 0.1,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    const coreAura = new Mesh(
      new DodecahedronGeometry(0.6, 0),
      coreAuraMaterial
    );
    prismAnchor.add(coreAura);

    scene.add(
      new AmbientLight(new Color("#FFF8E8"), minimalStage ? 0.1 : 0.14)
    );
    scene.add(
      new HemisphereLight(
        new Color("#FFF4CF"),
        new Color("#0E0E0E"),
        minimalStage ? 0.18 : 0.28
      )
    );

    const keyLight = new PointLight(new Color(COLORS.gold), 4.8, 16, 1.8);
    keyLight.position.set(0, 0.02, 0.18);
    prismAnchor.add(keyLight);

    const fillLight = new PointLight(
      new Color("#78B5C5"),
      minimalStage ? 0.72 : 1.1,
      18,
      2
    );
    fillLight.position.set(-3.6, -1.4, 3.4);
    scene.add(fillLight);

    const rimLight = new PointLight(
      new Color("#FFF6D8"),
      minimalStage ? 1.08 : 1.9,
      22,
      2
    );
    rimLight.position.set(3.4, 2.8, 4.4);
    scene.add(rimLight);

    const topSpot = new SpotLight(
      new Color("#FFF4D2"),
      minimalStage ? 0.14 : 0.42,
      18,
      0.42,
      0.85,
      1
    );
    topSpot.position.set(0, 6.2, 1.2);
    topSpot.target.position.set(0, 0, 0);
    scene.add(topSpot);
    scene.add(topSpot.target);

    const sideSpot = new SpotLight(
      new Color("#FFE7A3"),
      minimalStage ? 0.08 : 0.22,
      18,
      0.35,
      0.9,
      1
    );
    sideSpot.position.set(-4.2, 4.1, 2.3);
    sideSpot.target.position.set(0, -0.3, 0);
    scene.add(sideSpot);
    scene.add(sideSpot.target);

    const particleField = createParticleField({
      count: reducedMotion
        ? 220
        : coarsePointer
          ? 320
          : minimalStage
            ? 460
            : 720,
      coarsePointer,
      radiusMin: minimalStage ? 1.8 : 2.2,
      radiusMax: minimalStage ? 3.6 : 5.4,
    });
    particleField.points.position.set(0, 0.1, 0);
    scene.add(particleField.points);

    const renderTarget = new WebGLRenderTarget(
      Math.max(1, Math.floor(viewport.width * viewport.dpr)),
      Math.max(1, Math.floor(viewport.height * viewport.dpr)),
      { type: HalfFloatType }
    );

    const composer = new EffectComposer(renderer, renderTarget);
    composer.setPixelRatio(viewport.dpr);
    composer.setSize(viewport.width, viewport.height);

    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new Vector2(viewport.width, viewport.height),
      reducedMotion ? 0.52 : coarsePointer ? 0.58 : 0.62,
      0.95,
      0.28
    );
    composer.addPass(bloomPass);

    const fxaaPass = new ShaderPass(FXAAShader);
    setFxaaResolution(fxaaPass, viewport.width, viewport.height, viewport.dpr);
    composer.addPass(fxaaPass);

    const raycaster = new Raycaster();
    const pointer = new Vector2(0, 0);
    const pointerTarget = new Vector2(0, 0);
    const pointerNdc = new Vector2(2, 2);
    const cameraLookAt = new Vector2(0, 0);
    const clock = new Clock();
    const basePrismPosition = {
      x: 0,
      y: minimalStage ? -0.08 : 0.16,
    };

    const currentMode = {
      value: MODE_PRESETS[mode] ? mode : "idle",
    };

    const runtime = {
      stateColor: MODE_PRESETS.idle.color.clone(),
      accentColor: MODE_PRESETS.idle.accent.clone(),
      bloomStrength: MODE_PRESETS.idle.bloom,
      coreOpacity: MODE_PRESETS.idle.coreOpacity,
      beamOpacity: MODE_PRESETS.idle.beamOpacity,
      floorOpacity: MODE_PRESETS.idle.floorOpacity,
      haloOpacity: MODE_PRESETS.idle.haloOpacity,
      pointIntensity: MODE_PRESETS.idle.pointIntensity,
      spotIntensity: MODE_PRESETS.idle.spotIntensity,
      particleOpacity: MODE_PRESETS.idle.particleOpacity,
      responseMix: 0,
      hoverMix: 0,
    };
    const tempColors = {
      glass: new Color(),
      glassAttenuation: new Color(),
      inner: new Color(),
      innerAttenuation: new Color(),
      wire: new Color(),
      core: new Color(),
      aura: new Color(),
      fill: new Color(),
      rim: new Color(),
      top: new Color(),
      side: new Color(),
      floor: new Color(),
      stageDisc: new Color(),
      pedestal: new Color(),
      particle: new Color(),
    };

    let frameId = 0;
    let scrollProgress = 0;
    let isHoveringPrism = false;
    let pointerInsideViewport = false;

    const onPointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointerTarget.x = (event.clientX / viewport.width) * 2 - 1;
      pointerTarget.y = -((event.clientY / viewport.height) * 2 - 1);
      pointerInsideViewport =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerLeave = () => {
      pointerInsideViewport = false;
      pointerNdc.set(2, 2);
    };

    const setModeInternal = (nextMode, emit = false) => {
      if (!MODE_PRESETS[nextMode] || currentMode.value === nextMode) return;
      currentMode.value = nextMode;
      if (emit && typeof onModeChange === "function") {
        onModeChange(nextMode);
      }
    };

    const onCanvasClick = () => {
      if (!enableClickCycle || !isHoveringPrism) return;
      const currentIndex = MODE_SEQUENCE.indexOf(currentMode.value);
      const nextMode = MODE_SEQUENCE[(currentIndex + 1) % MODE_SEQUENCE.length];
      setModeInternal(nextMode, true);
    };

    const onResize = () => {
      viewport.width = window.innerWidth;
      viewport.height = window.innerHeight;
      viewport.dpr = Math.min(
        window.devicePixelRatio || 1,
        coarsePointer ? 1.2 : 1.5
      );

      renderer.setPixelRatio(viewport.dpr);
      renderer.setSize(viewport.width, viewport.height, false);

      camera.aspect = viewport.width / viewport.height;
      camera.updateProjectionMatrix();

      composer.setPixelRatio(viewport.dpr);
      composer.setSize(viewport.width, viewport.height);
      bloomPass.setSize(viewport.width, viewport.height);
      renderTarget.setSize(
        Math.max(1, Math.floor(viewport.width * viewport.dpr)),
        Math.max(1, Math.floor(viewport.height * viewport.dpr))
      );
      setFxaaResolution(
        fxaaPass,
        viewport.width,
        viewport.height,
        viewport.dpr
      );
    };

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const elapsed = clock.elapsedTime;
      const preset = MODE_PRESETS[currentMode.value] ?? MODE_PRESETS.idle;
      const colorAlpha = smoothLerp(4.5, delta);

      for (const key of Object.keys(configCurrent)) {
        configCurrent[key] = MathUtils.damp(
          configCurrent[key],
          configTarget[key],
          6,
          delta
        );
      }

      runtime.stateColor.lerp(preset.color, colorAlpha);
      runtime.accentColor.lerp(preset.accent, colorAlpha);
      runtime.bloomStrength = MathUtils.damp(
        runtime.bloomStrength,
        preset.bloom,
        4,
        delta
      );
      runtime.coreOpacity = MathUtils.damp(
        runtime.coreOpacity,
        preset.coreOpacity,
        4,
        delta
      );
      runtime.beamOpacity = MathUtils.damp(
        runtime.beamOpacity,
        preset.beamOpacity,
        4,
        delta
      );
      runtime.floorOpacity = MathUtils.damp(
        runtime.floorOpacity,
        preset.floorOpacity,
        4,
        delta
      );
      runtime.haloOpacity = MathUtils.damp(
        runtime.haloOpacity,
        preset.haloOpacity,
        4,
        delta
      );
      runtime.pointIntensity = MathUtils.damp(
        runtime.pointIntensity,
        preset.pointIntensity,
        4,
        delta
      );
      runtime.spotIntensity = MathUtils.damp(
        runtime.spotIntensity,
        preset.spotIntensity,
        4,
        delta
      );
      runtime.particleOpacity = MathUtils.damp(
        runtime.particleOpacity,
        preset.particleOpacity,
        4,
        delta
      );
      runtime.responseMix = MathUtils.damp(
        runtime.responseMix,
        currentMode.value === "response" ? 1 : 0,
        6,
        delta
      );

      const rawScroll = enableScroll
        ? window.scrollY /
          Math.max(
            document.documentElement.scrollHeight - window.innerHeight,
            1
          )
        : 0;
      scrollProgress = MathUtils.damp(
        scrollProgress,
        reducedMotion ? rawScroll * 0.3 : rawScroll,
        4,
        delta
      );

      pointer.x = MathUtils.damp(pointer.x, pointerTarget.x, 4, delta);
      pointer.y = MathUtils.damp(pointer.y, pointerTarget.y, 4, delta);

      raycaster.setFromCamera(pointerNdc, camera);
      isHoveringPrism =
        enablePointer &&
        pointerInsideViewport &&
        raycaster.intersectObject(prismBody, false).length > 0;
      runtime.hoverMix = MathUtils.damp(
        runtime.hoverMix,
        isHoveringPrism ? 1 : 0,
        7,
        delta
      );

      canvas.style.cursor =
        enableClickCycle && isHoveringPrism ? "pointer" : "default";

      const glowFactor = configCurrent.glow;
      const motionFactor = configCurrent.motion;
      const reflectionFactor = MathUtils.clamp(
        configCurrent.reflections,
        0.2,
        1.8
      );
      const particleFactor = configCurrent.particles;
      const hoverFactor = configCurrent.hover;
      const hoverMix = runtime.hoverMix * hoverFactor;
      const manualSpinX = configCurrent.spinX;
      const manualSpinY = configCurrent.spinY;
      const manualSpinZ = configCurrent.spinZ;
      const zoomFactor = configCurrent.zoom;
      const speedFactor = configCurrent.speed;
      const tiltFactor = configCurrent.tilt;
      const lookMix = MathUtils.clamp(configCurrent.look, 0, 1);
      const reflectionMix = reflectionFactor / 2;
      const motionStyle = MathUtils.lerp(
        LOOK_STYLES.studio.motionSpeed,
        LOOK_STYLES.artifact.motionSpeed,
        lookMix
      );
      const hoverLift = MathUtils.lerp(
        LOOK_STYLES.studio.hoverLift,
        LOOK_STYLES.artifact.hoverLift,
        lookMix
      );
      const beamBoost = MathUtils.lerp(
        LOOK_STYLES.studio.beamBoost,
        LOOK_STYLES.artifact.beamBoost,
        lookMix
      );
      const haloBoost = MathUtils.lerp(
        LOOK_STYLES.studio.haloBoost,
        LOOK_STYLES.artifact.haloBoost,
        lookMix
      );
      const floorBoost = MathUtils.lerp(
        LOOK_STYLES.studio.floorBoost,
        LOOK_STYLES.artifact.floorBoost,
        lookMix
      );
      const particleBoost = MathUtils.lerp(
        LOOK_STYLES.studio.particleBoost,
        LOOK_STYLES.artifact.particleBoost,
        lookMix
      );

      renderer.toneMappingExposure =
        (minimalStage ? 0.92 : 1) *
        MathUtils.lerp(0.98, 1.02, lookMix) *
        configCurrent.exposure;

      tempColors.glass.lerpColors(
        LOOK_STYLES.studio.glassColor,
        LOOK_STYLES.artifact.glassColor,
        lookMix
      );
      tempColors.glassAttenuation.lerpColors(
        LOOK_STYLES.studio.glassAttenuation,
        LOOK_STYLES.artifact.glassAttenuation,
        lookMix
      );
      tempColors.inner.lerpColors(
        LOOK_STYLES.studio.innerColor,
        LOOK_STYLES.artifact.innerColor,
        lookMix
      );
      tempColors.innerAttenuation.lerpColors(
        LOOK_STYLES.studio.innerAttenuation,
        LOOK_STYLES.artifact.innerAttenuation,
        lookMix
      );
      tempColors.wire.lerpColors(
        runtime.accentColor,
        runtime.stateColor,
        0.3 + lookMix * 0.45
      );
      tempColors.core.lerpColors(
        LOOK_STYLES.studio.coreColor,
        LOOK_STYLES.artifact.coreColor,
        lookMix
      );
      tempColors.core.lerp(runtime.accentColor, 0.3 + lookMix * 0.38);
      tempColors.aura.lerpColors(
        LOOK_STYLES.studio.auraColor,
        LOOK_STYLES.artifact.auraColor,
        lookMix
      );
      tempColors.aura.lerp(runtime.stateColor, 0.24 + lookMix * 0.4);
      tempColors.fill.lerpColors(
        LOOK_STYLES.studio.fillColor,
        LOOK_STYLES.artifact.fillColor,
        lookMix
      );
      tempColors.fill.lerp(runtime.stateColor, 0.18 + lookMix * 0.34);
      tempColors.rim.lerpColors(
        LOOK_STYLES.studio.rimColor,
        LOOK_STYLES.artifact.rimColor,
        lookMix
      );
      tempColors.rim.lerp(runtime.accentColor, 0.24 + lookMix * 0.38);
      tempColors.top.lerpColors(
        LOOK_STYLES.studio.topColor,
        LOOK_STYLES.artifact.topColor,
        lookMix
      );
      tempColors.top.lerp(runtime.accentColor, 0.14 + lookMix * 0.3);
      tempColors.side.lerpColors(
        LOOK_STYLES.studio.sideColor,
        LOOK_STYLES.artifact.sideColor,
        lookMix
      );
      tempColors.side.lerp(runtime.stateColor, 0.16 + lookMix * 0.42);
      tempColors.floor.lerpColors(
        LOOK_STYLES.studio.floorColor,
        LOOK_STYLES.artifact.floorColor,
        lookMix
      );
      tempColors.floor.lerp(runtime.stateColor, 0.08 + lookMix * 0.22);
      tempColors.stageDisc.lerpColors(
        LOOK_STYLES.studio.stageDiscColor,
        LOOK_STYLES.artifact.stageDiscColor,
        lookMix
      );
      tempColors.pedestal.lerpColors(
        LOOK_STYLES.studio.pedestalColor,
        LOOK_STYLES.artifact.pedestalColor,
        lookMix
      );
      tempColors.particle.lerpColors(
        LOOK_STYLES.studio.particleColor,
        LOOK_STYLES.artifact.particleColor,
        lookMix
      );
      tempColors.particle.lerp(runtime.accentColor, 0.18 + lookMix * 0.26);

      prismMaterial.color.copy(tempColors.glass);
      prismMaterial.attenuationColor.copy(tempColors.glassAttenuation);
      prismMaterial.thickness = MathUtils.lerp(
        LOOK_STYLES.studio.thickness,
        LOOK_STYLES.artifact.thickness,
        lookMix
      );
      prismMaterial.ior = MathUtils.lerp(
        LOOK_STYLES.studio.ior,
        LOOK_STYLES.artifact.ior,
        lookMix
      );
      prismMaterial.attenuationDistance = MathUtils.lerp(
        LOOK_STYLES.studio.attenuationDistance,
        LOOK_STYLES.artifact.attenuationDistance,
        lookMix
      );
      prismMaterial.specularIntensity =
        MathUtils.lerp(0.94, 1.22, lookMix) + hoverMix * 0.08;

      prismMaterial.roughness = MathUtils.lerp(
        MathUtils.lerp(
          LOOK_STYLES.studio.prismRoughnessMax,
          LOOK_STYLES.artifact.prismRoughnessMax,
          lookMix
        ),
        MathUtils.lerp(
          LOOK_STYLES.studio.prismRoughnessMin,
          LOOK_STYLES.artifact.prismRoughnessMin,
          lookMix
        ),
        reflectionMix
      );
      prismMaterial.envMapIntensity = MathUtils.lerp(
        MathUtils.lerp(
          LOOK_STYLES.studio.envMapMin,
          LOOK_STYLES.artifact.envMapMin,
          lookMix
        ) * (minimalStage ? 0.95 : 1),
        MathUtils.lerp(
          LOOK_STYLES.studio.envMapMax,
          LOOK_STYLES.artifact.envMapMax,
          lookMix
        ) * (minimalStage ? 0.92 : 0.82),
        reflectionMix
      );
      prismMaterial.clearcoatRoughness = MathUtils.lerp(
        MathUtils.lerp(
          LOOK_STYLES.studio.clearcoatRoughnessMax,
          LOOK_STYLES.artifact.clearcoatRoughnessMax,
          lookMix
        ),
        MathUtils.lerp(
          LOOK_STYLES.studio.clearcoatRoughnessMin,
          LOOK_STYLES.artifact.clearcoatRoughnessMin,
          lookMix
        ),
        reflectionMix
      );
      prismMaterial.emissive.copy(runtime.stateColor);

      innerShellMaterial.color.copy(tempColors.inner);
      innerShellMaterial.attenuationColor.copy(tempColors.innerAttenuation);
      innerShellMaterial.thickness = MathUtils.lerp(0.7, 1.08, lookMix);
      innerShellMaterial.roughness = MathUtils.lerp(0.008, 0.024, lookMix);
      innerShellMaterial.ior = MathUtils.lerp(1.08, 1.16, lookMix);
      innerShellMaterial.envMapIntensity = MathUtils.lerp(
        MathUtils.lerp(
          LOOK_STYLES.studio.innerEnvMapMin,
          LOOK_STYLES.artifact.innerEnvMapMin,
          lookMix
        ),
        MathUtils.lerp(
          LOOK_STYLES.studio.innerEnvMapMax,
          LOOK_STYLES.artifact.innerEnvMapMax,
          lookMix
        ),
        reflectionMix
      );
      innerShellMaterial.opacity =
        MathUtils.lerp(
          LOOK_STYLES.studio.innerOpacityBase,
          LOOK_STYLES.artifact.innerOpacityBase,
          lookMix
        ) +
        reflectionFactor *
          MathUtils.lerp(
            LOOK_STYLES.studio.innerOpacityReflection,
            LOOK_STYLES.artifact.innerOpacityReflection,
            lookMix
          ) +
        hoverMix * 0.04;

      wireframeMaterial.color.copy(tempColors.wire);
      wireframeMaterial.opacity =
        MathUtils.lerp(
          LOOK_STYLES.studio.wireOpacityBase,
          LOOK_STYLES.artifact.wireOpacityBase,
          lookMix
        ) +
        glowFactor *
          MathUtils.lerp(
            LOOK_STYLES.studio.wireOpacityGlow,
            LOOK_STYLES.artifact.wireOpacityGlow,
            lookMix
          ) +
        hoverMix * 0.12;

      coreMaterial.color.copy(tempColors.core);
      coreAuraMaterial.color.copy(tempColors.aura);
      keyLight.color.copy(tempColors.wire);
      fillLight.color.copy(tempColors.fill);
      rimLight.color.copy(tempColors.rim);
      topSpot.color.copy(tempColors.top);
      sideSpot.color.copy(tempColors.side);
      rearHaloMaterial.color.copy(tempColors.aura);
      floorGlowMaterial.color.copy(tempColors.floor);
      stageDiscMaterial.color.copy(tempColors.stageDisc);
      pedestalMaterial.color.copy(tempColors.pedestal);
      pedestalMaterial.roughness = MathUtils.lerp(
        LOOK_STYLES.studio.pedestalRoughness,
        LOOK_STYLES.artifact.pedestalRoughness,
        lookMix
      );
      pedestalMaterial.metalness = MathUtils.lerp(
        LOOK_STYLES.studio.pedestalMetalness,
        LOOK_STYLES.artifact.pedestalMetalness,
        lookMix
      );
      pedestalMaterial.clearcoat = MathUtils.lerp(
        LOOK_STYLES.studio.pedestalClearcoat,
        LOOK_STYLES.artifact.pedestalClearcoat,
        lookMix
      );
      particleField.material.color.copy(tempColors.particle);
      particleField.material.opacity =
        runtime.particleOpacity * particleFactor * particleBoost;
      particleField.material.size =
        (coarsePointer ? 0.028 : 0.022) *
        (0.84 + particleFactor * 0.28) *
        MathUtils.lerp(
          LOOK_STYLES.studio.particleSizeBoost,
          LOOK_STYLES.artifact.particleSizeBoost,
          lookMix
        );

      beams.forEach(({ material }, index) => {
        material.color.copy(index === 0 ? tempColors.aura : tempColors.wire);
        material.opacity =
          runtime.beamOpacity *
          (index === 0 ? 1 : 0.72) *
          (1 + runtime.responseMix * 0.16) *
          glowFactor *
          beamBoost;
      });

      rearHaloMaterial.opacity = minimalStage
        ? 0
        : runtime.haloOpacity *
          (1 + runtime.responseMix * 0.28) *
          glowFactor *
          haloBoost;
      floorGlowMaterial.opacity = minimalStage
        ? MathUtils.lerp(
            LOOK_STYLES.studio.floorMinimalOpacity,
            LOOK_STYLES.artifact.floorMinimalOpacity,
            lookMix
          ) *
          glowFactor *
          floorBoost
        : runtime.floorOpacity *
          MathUtils.lerp(
            LOOK_STYLES.studio.floorHeroOpacity,
            LOOK_STYLES.artifact.floorHeroOpacity,
            lookMix
          ) *
          (1 + runtime.responseMix * 0.36) *
          glowFactor *
          floorBoost;
      stageDiscMaterial.opacity = minimalStage
        ? 0.06
        : MathUtils.lerp(
            LOOK_STYLES.studio.stageDiscOpacity,
            LOOK_STYLES.artifact.stageDiscOpacity,
            lookMix
          ) +
          runtime.floorOpacity * 0.06;
      shadowMaterial.opacity =
        MathUtils.lerp(
          minimalStage
            ? LOOK_STYLES.studio.shadowBaseMinimal
            : LOOK_STYLES.studio.shadowBaseHero,
          minimalStage
            ? LOOK_STYLES.artifact.shadowBaseMinimal
            : LOOK_STYLES.artifact.shadowBaseHero,
          lookMix
        ) +
        hoverMix * 0.04;

      floorRings.forEach(({ material, mesh, baseOpacity }, index) => {
        material.color.copy(tempColors.wire);
        material.opacity = mesh.visible
          ? baseOpacity *
            runtime.floorOpacity *
            (1 + runtime.responseMix * (0.5 - index * 0.08)) *
            glowFactor *
            floorBoost
          : 0;
        const ringScale = 1 + runtime.responseMix * (0.08 + index * 0.04);
        mesh.scale.setScalar(ringScale);
      });

      responseRings.forEach(
        ({ mesh, material, baseScale, baseOpacity }, index) => {
          const ringPulse = (Math.sin(elapsed * 3.1 - index * 0.65) + 1) * 0.5;
          mesh.visible = runtime.responseMix > 0.02;
          mesh.quaternion.copy(camera.quaternion);
          mesh.scale.setScalar(
            baseScale + runtime.responseMix * (ringPulse * 0.44 + index * 0.06)
          );
          material.color.copy(tempColors.aura);
          material.opacity =
            runtime.responseMix *
            baseOpacity *
            (1 - ringPulse * 0.55) *
            glowFactor *
            MathUtils.lerp(0.78, 1.18, lookMix);
        }
      );

      const breathCycle =
        (Math.sin((elapsed / 10) * Math.PI * 2 - Math.PI / 2) + 1) * 0.5;
      const pulse = breathCycle * preset.pulseAmplitude;
      const elegance = reducedMotion ? 0.004 : 0.009;
      const breathScale = 1 + elegance * pulse + hoverMix * 0.024;

      prismAnchor.scale.setScalar(breathScale);
      prismMaterial.emissiveIntensity =
        0.08 +
        lookMix * 0.02 +
        pulse *
          0.42 *
          glowFactor *
          MathUtils.lerp(
            LOOK_STYLES.studio.emissiveBoost,
            LOOK_STYLES.artifact.emissiveBoost,
            lookMix
          ) +
        runtime.responseMix * 0.12 * glowFactor +
        hoverMix * 0.08;
      coreMaterial.opacity =
        runtime.coreOpacity *
          glowFactor *
          MathUtils.lerp(
            LOOK_STYLES.studio.coreOpacityBoost,
            LOOK_STYLES.artifact.coreOpacityBoost,
            lookMix
          ) +
        runtime.responseMix * 0.06 +
        hoverMix * 0.06;
      coreAuraMaterial.opacity =
        0.05 * glowFactor +
        pulse *
          0.14 *
          glowFactor *
          MathUtils.lerp(
            LOOK_STYLES.studio.auraOpacityBoost,
            LOOK_STYLES.artifact.auraOpacityBoost,
            lookMix
          ) +
        runtime.responseMix * 0.08 +
        hoverMix * 0.06;
      coreMesh.scale.setScalar(
        MathUtils.lerp(0.94, 1.16, lookMix) +
          pulse * 0.1 +
          runtime.responseMix * 0.12 +
          hoverMix * 0.04
      );
      coreAura.scale.setScalar(
        MathUtils.lerp(0.96, 1.22, lookMix) +
          pulse * 0.18 +
          runtime.responseMix * 0.16 +
          hoverMix * 0.06
      );
      keyLight.intensity =
        (runtime.pointIntensity + pulse * 1.8 * glowFactor + hoverMix * 0.8) *
        MathUtils.lerp(0.9, 1.1, lookMix);
      fillLight.intensity =
        MathUtils.lerp(
          minimalStage
            ? LOOK_STYLES.studio.fillIntensityMinimal
            : LOOK_STYLES.studio.fillIntensityHero,
          minimalStage
            ? LOOK_STYLES.artifact.fillIntensityMinimal
            : LOOK_STYLES.artifact.fillIntensityHero,
          lookMix
        ) +
        runtime.responseMix * 0.18 +
        hoverMix * 0.12;
      rimLight.intensity =
        MathUtils.lerp(
          minimalStage
            ? LOOK_STYLES.studio.rimIntensityMinimal
            : LOOK_STYLES.studio.rimIntensityHero,
          minimalStage
            ? LOOK_STYLES.artifact.rimIntensityMinimal
            : LOOK_STYLES.artifact.rimIntensityHero,
          lookMix
        ) +
        runtime.responseMix * 0.24 +
        hoverMix * 0.16;
      topSpot.intensity =
        runtime.spotIntensity *
        glowFactor *
        MathUtils.lerp(
          LOOK_STYLES.studio.topSpotBoost,
          LOOK_STYLES.artifact.topSpotBoost,
          lookMix
        );
      sideSpot.intensity =
        runtime.spotIntensity *
        glowFactor *
        MathUtils.lerp(
          LOOK_STYLES.studio.sideSpotBoost,
          LOOK_STYLES.artifact.sideSpotBoost,
          lookMix
        );
      bloomPass.strength =
        runtime.bloomStrength *
          configCurrent.bloom *
          MathUtils.lerp(0.88, 1.06, lookMix) +
        pulse * 0.08 * glowFactor +
        runtime.responseMix * 0.12 * glowFactor;

      const spin = elapsed * preset.rotationSpeed * motionFactor * motionStyle;
      const manualSpinScale = reducedMotion ? 0.24 : 0.42;
      const spinXOffset =
        elapsed * manualSpinX * manualSpinScale * motionFactor * speedFactor;
      const spinYOffset =
        elapsed *
        manualSpinY *
        (manualSpinScale + 0.06) *
        motionFactor *
        speedFactor;
      const spinZOffset =
        elapsed *
        manualSpinZ *
        (manualSpinScale - 0.04) *
        motionFactor *
        speedFactor;
      prismAnchor.rotation.x =
        -0.16 +
        spinXOffset +
        pointer.y * MathUtils.lerp(0.06, 0.09, lookMix) * tiltFactor +
        scrollProgress * 0.18 +
        hoverMix * 0.06 * tiltFactor;
      prismAnchor.rotation.y =
        spin * speedFactor +
        spinYOffset +
        pointer.x * MathUtils.lerp(0.1, 0.16, lookMix) * tiltFactor +
        scrollProgress * 0.42 +
        hoverMix * 0.12 * tiltFactor;
      prismAnchor.rotation.z =
        0.08 +
        spinZOffset +
        Math.sin(elapsed * 0.16) * MathUtils.lerp(0.014, 0.024, lookMix) +
        pointer.x * -0.03 * tiltFactor +
        runtime.responseMix * 0.015;

      const jitterX =
        currentMode.value === "error"
          ? Math.sin(elapsed * 11) * preset.jitter
          : 0;
      const jitterY =
        currentMode.value === "error"
          ? Math.cos(elapsed * 8.2) * preset.jitter * 0.6
          : 0;
      prismAnchor.position.set(
        basePrismPosition.x + jitterX,
        basePrismPosition.y + jitterY + hoverMix * hoverLift,
        0
      );

      camera.position.x =
        MathUtils.lerp(0, 0.28, scrollProgress) +
        pointer.x * (enableScroll ? 0.18 : 0.08) * Math.max(0.35, tiltFactor);
      camera.position.y =
        MathUtils.lerp(minimalStage ? 0.08 : 0.12, -0.06, scrollProgress) +
        pointer.y * (enableScroll ? 0.1 : 0.06) * Math.max(0.35, tiltFactor);
      const baseCameraZ = MathUtils.lerp(
        enableScroll ? 6.5 : 5.1,
        2.45,
        scrollProgress
      );
      camera.position.z = baseCameraZ / zoomFactor;

      cameraLookAt.x = MathUtils.damp(
        cameraLookAt.x,
        pointer.x * 0.12 * tiltFactor + scrollProgress * 0.08,
        4,
        delta
      );
      cameraLookAt.y = MathUtils.damp(
        cameraLookAt.y,
        pointer.y * 0.04 * tiltFactor - scrollProgress * 0.05,
        4,
        delta
      );
      camera.lookAt(cameraLookAt.x, cameraLookAt.y, 0);

      const positions = particleField.geometry.attributes.position.array;
      for (let i = 0; i < particleField.drift.length; i += 1) {
        const i3 = i * 3;
        const drift = particleField.drift[i];
        const phase = particleField.phase[i];
        const amplitude =
          (0.08 + particleFactor * 0.04) * MathUtils.lerp(0.9, 1.08, lookMix);

        positions[i3] =
          particleField.basePositions[i3] +
          Math.cos(elapsed * drift + phase) * amplitude;
        positions[i3 + 1] =
          particleField.basePositions[i3 + 1] +
          Math.sin(elapsed * drift * 1.2 + phase) * (amplitude * 1.4);
        positions[i3 + 2] =
          particleField.basePositions[i3 + 2] +
          Math.sin(elapsed * drift * 0.7 + phase) * amplitude;
      }
      particleField.geometry.attributes.position.needsUpdate = true;
      particleField.points.rotation.y =
        elapsed * 0.01 * motionFactor * motionStyle * speedFactor;

      composer.render();
    };

    window.addEventListener("resize", onResize);
    if (enablePointer) {
      window.addEventListener("pointermove", onPointerMove);
      canvas.addEventListener("pointerleave", onPointerLeave);
      if (enableClickCycle) {
        canvas.addEventListener("click", onCanvasClick);
      }
    }

    animate();
    if (typeof onReady === "function") onReady();

    const destroy = () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      if (enablePointer) {
        window.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerleave", onPointerLeave);
        if (enableClickCycle) {
          canvas.removeEventListener("click", onCanvasClick);
        }
      }
      canvas.style.cursor = "default";

      composer.dispose();
      renderTarget.dispose();
      pmremGenerator.dispose();
      environment.dispose();
      roomEnvironment.dispose?.();
      prismGeometry.dispose();
      wireframeGeometry.dispose();
      coreGeometry.dispose();
      prismMaterial.dispose();
      innerShellMaterial.dispose();
      wireframeMaterial.dispose();
      coreMaterial.dispose();
      coreAura.geometry.dispose();
      coreAuraMaterial.dispose();
      shadowMesh.geometry.dispose();
      shadowMaterial.dispose();
      pedestal.geometry.dispose();
      pedestalMaterial.dispose();
      stageDisc.geometry.dispose();
      stageDiscMaterial.dispose();
      floorGlow.geometry.dispose();
      floorGlowMaterial.dispose();
      rearHalo.geometry.dispose();
      rearHaloMaterial.dispose();
      floorRings.forEach(({ mesh, material }) => {
        mesh.geometry.dispose();
        material.dispose();
      });
      responseRings.forEach(({ mesh, material }) => {
        mesh.geometry.dispose();
        material.dispose();
      });
      beams.forEach(({ mesh, material }) => {
        mesh.geometry.dispose();
        material.dispose();
      });
      particleField.geometry.dispose();
      particleField.material.dispose();
      renderer.dispose();
    };

    return {
      destroy,
      setMode(nextMode) {
        setModeInternal(nextMode, false);
      },
      setConfig(nextConfig) {
        const merged = normalizeConfig({ ...configTarget, ...nextConfig });
        for (const [key, value] of Object.entries(merged)) {
          configTarget[key] = value;
        }
      },
    };
  } catch (error) {
    if (typeof onError === "function") onError(error);
    return fallbackController;
  }
}
