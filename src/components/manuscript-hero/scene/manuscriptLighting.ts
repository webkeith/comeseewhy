import { DirectionalLight, Group, HemisphereLight, SpotLight, Vector3 } from "three";

export const KEY_LIGHT = { origin: new Vector3(-3.5, 3.1, -0.5), target: new Vector3(0.15, 0, 0.15) };

const KEY_INTENSITY = 34;

export function createManuscriptLighting(shadowSize: number) {
  const group = new Group();
  group.name = "ManuscriptLighting";

  const fill = new HemisphereLight("#1c3352", "#0e1b2b", 2.6);
  fill.name = "NavyHemisphereFill";

  const key = new SpotLight("#ffe0a3", KEY_INTENSITY, 13, 0.66, 0.85, 1.5);
  key.name = "GoldenKeyLight";
  key.position.copy(KEY_LIGHT.origin);
  key.target.position.copy(KEY_LIGHT.target);
  key.castShadow = true;
  key.shadow.mapSize.set(shadowSize, shadowSize);
  key.shadow.camera.near = 1.4;
  key.shadow.camera.far = 9;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.014;
  key.shadow.radius = 6;

  const read = new DirectionalLight("#ffe9c4", 0.5);
  read.name = "ReadingBounce";
  read.position.set(0.5, 2.4, 2.2);

  group.add(fill, key, key.target, read);

  return {
    group,
    setKeyLevel(level: number) {
      key.intensity = KEY_INTENSITY * level;
    },
    dispose() {
      key.shadow.map?.dispose();
      key.dispose();
      read.dispose();
      fill.dispose();
    },
  };
}
