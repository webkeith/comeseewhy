import { DirectionalLight, Group, HemisphereLight, SpotLight } from "three";

export function createManuscriptLighting(shadowSize: number) {
  const group = new Group();
  group.name = "ManuscriptLighting";

  const fill = new HemisphereLight("#1c3352", "#0e1b2b", 3.2);
  fill.name = "NavyHemisphereFill";

  const key = new SpotLight("#ffe0a3", 24, 11, 0.62, 0.9, 1.5);
  key.name = "GoldenKeyLight";
  key.position.set(1.7, 2.9, -1.5);
  key.target.position.set(0, 0, 0.1);
  key.castShadow = true;
  key.shadow.mapSize.set(shadowSize, shadowSize);
  key.shadow.camera.near = 1.2;
  key.shadow.camera.far = 7;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.014;
  key.shadow.radius = 6;

  const read = new DirectionalLight("#ffe9c4", 0.7);
  read.name = "ReadingBounce";
  read.position.set(-0.6, 2.4, 2.2);

  group.add(fill, key, key.target, read);

  return {
    group,
    dispose() {
      key.shadow.map?.dispose();
      key.dispose();
      read.dispose();
      fill.dispose();
    },
  };
}
