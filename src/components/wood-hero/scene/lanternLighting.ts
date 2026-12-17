import { Group, HemisphereLight, PointLight, Vector3 } from "three";

const KEY_INTENSITY = 13;
const AMBIENT = 0.34;

export function createLanternLighting(position: Vector3, shadowSize: number) {
  const group = new Group();
  group.name = "LanternLighting";

  const ambient = new HemisphereLight("#5a4a3a", "#0c0704", AMBIENT);
  ambient.name = "NightAmbient";

  const key = new PointLight("#ffb261", KEY_INTENSITY, 11, 1.7);
  key.name = "LanternKeyLight";
  key.position.copy(position);
  key.castShadow = true;
  key.shadow.mapSize.set(shadowSize, shadowSize);
  key.shadow.camera.near = 0.08;
  key.shadow.camera.far = 11;
  key.shadow.bias = -0.002;
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 4;

  group.add(ambient, key);

  return {
    group,
    setLevel(level: number, flicker: number) {
      key.intensity = KEY_INTENSITY * level * flicker;
      ambient.intensity = AMBIENT * (0.75 + 0.25 * level);
    },
    dispose() {
      key.shadow.map?.dispose();
      key.dispose();
      ambient.dispose();
    },
  };
}
