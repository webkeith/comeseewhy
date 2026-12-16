import { Color, HalfFloatType, LinearFilter, Mesh, OrthographicCamera, type PerspectiveCamera, PlaneGeometry, type Scene as ThreeScene, Scene, ShaderMaterial, WebGLRenderTarget, type WebGLRenderer } from "three";

const RIM = 0.016;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D tMap;
  uniform vec3 uRim;
  uniform float uRimWidth;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float d = length(p);
    float aa = fwidth(d) * 1.2;
    float disc = 1.0 - smoothstep(1.0 - aa, 1.0, d);
    float inner = 1.0 - uRimWidth;
    vec2 q = p / inner;
    float r2 = dot(q, q);
    vec2 uv = q * (0.965 + 0.035 * r2) * 0.5 + 0.5;
    vec4 s = texture2D(tMap, uv);
    vec3 col = s.rgb * (1.0 - 0.14 * smoothstep(0.72, 1.0, sqrt(r2)));
    float alpha = s.a;
    float glint = smoothstep(0.62, 0.98, sqrt(r2)) * pow(max(dot(normalize(p + 1e-5), normalize(vec2(-0.55, 0.8))), 0.0), 6.0);
    col += vec3(0.9, 0.85, 0.75) * glint * 0.22;
    alpha = max(alpha, glint * 0.35 + 0.035);
    float rim = smoothstep(inner - aa, inner, d);
    col = mix(col, uRim, rim);
    alpha = mix(alpha, 1.0, rim);
    gl_FragColor = vec4(col, alpha * disc);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export type MagnifierLens = {
  resize: (width: number, height: number, radius: number, pixelRatio: number) => void;
  render: (renderer: WebGLRenderer, scene: ThreeScene, camera: PerspectiveCamera, x: number, y: number) => void;
  dispose: () => void;
};

export function createMagnifierLens(zoom: number): MagnifierLens {
  const target = new WebGLRenderTarget(4, 4, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: true, samples: 4 });
  const overlay = new Scene();
  const ortho = new OrthographicCamera(0, 1, 1, 0, -1, 1);
  const geometry = new PlaneGeometry(1, 1);
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: { tMap: { value: target.texture }, uRim: { value: new Color("#c99a45") }, uRimWidth: { value: RIM } },
  });
  const disc = new Mesh(geometry, material);
  disc.name = "MagnifierLens";
  disc.frustumCulled = false;
  overlay.add(disc);

  let width = 1;
  let height = 1;
  let radius = 1;

  return {
    resize(w, h, r, pixelRatio) {
      width = w;
      height = h;
      radius = r;
      const size = Math.max(Math.ceil(r * 2 * pixelRatio), 4);
      target.setSize(size, size);
      ortho.right = w;
      ortho.top = h;
      ortho.updateProjectionMatrix();
      disc.scale.set(r * 2, r * 2, 1);
    },
    render(renderer, scene, camera, x, y) {
      const view = (radius * (1 - RIM) * 2) / zoom;
      camera.setViewOffset(width, height, x - view / 2, y - view / 2, view, view);
      renderer.setRenderTarget(target);
      renderer.setClearColor(0x000000, 0);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      camera.clearViewOffset();

      renderer.render(scene, camera);
      disc.position.set(x, height - y, 0);
      const autoClear = renderer.autoClear;
      renderer.autoClear = false;
      renderer.render(overlay, ortho);
      renderer.autoClear = autoClear;
    },
    dispose() {
      target.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
