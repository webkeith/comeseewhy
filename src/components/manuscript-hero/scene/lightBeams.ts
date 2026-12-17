import { AdditiveBlending, CanvasTexture, DoubleSide, Group, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, Vector3 } from "three";

type Beam = { offset: number; width: number; opacity: number };

const BEAMS: Beam[] = [
  { offset: -0.55, width: 1.5, opacity: 0.08 },
  { offset: 0.1, width: 2.1, opacity: 0.12 },
  { offset: 0.8, width: 1.2, opacity: 0.07 },
];

function beamGradient(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const across = ctx.createLinearGradient(0, 0, 128, 0);
  across.addColorStop(0, "rgba(255, 224, 163, 0)");
  across.addColorStop(0.5, "rgba(255, 224, 163, 1)");
  across.addColorStop(1, "rgba(255, 224, 163, 0)");
  ctx.fillStyle = across;
  ctx.fillRect(0, 0, 128, 256);
  ctx.globalCompositeOperation = "destination-in";
  const along = ctx.createLinearGradient(0, 0, 0, 256);
  along.addColorStop(0, "rgba(0, 0, 0, 0)");
  along.addColorStop(0.2, "rgba(0, 0, 0, 1)");
  along.addColorStop(0.72, "rgba(0, 0, 0, 0.55)");
  along.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = along;
  ctx.fillRect(0, 0, 128, 256);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function createLightBeams(origin: Vector3, target: Vector3, toward: Vector3) {
  const group = new Group();
  group.name = "LightBeams";
  const map = beamGradient();
  const direction = target.clone().sub(origin);
  const length = direction.length() * 1.05;
  direction.normalize();
  const side = new Vector3().crossVectors(direction, toward).normalize();
  const normal = new Vector3().crossVectors(side, direction).normalize();
  const basis = new Matrix4().makeBasis(side, direction.clone().negate(), normal);
  const middle = origin.clone().lerp(target, 0.52);

  const geometries: PlaneGeometry[] = [];
  const materials: MeshBasicMaterial[] = [];
  for (const beam of BEAMS) {
    const geometry = new PlaneGeometry(beam.width, length);
    const material = new MeshBasicMaterial({ map, transparent: true, opacity: beam.opacity, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, toneMapped: false });
    const mesh = new Mesh(geometry, material);
    mesh.name = "LightBeam";
    mesh.quaternion.setFromRotationMatrix(basis);
    mesh.position.copy(middle).addScaledVector(side, beam.offset);
    mesh.renderOrder = 5;
    geometries.push(geometry);
    materials.push(material);
    group.add(mesh);
  }

  return {
    group,
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      map.dispose();
    },
  };
}
