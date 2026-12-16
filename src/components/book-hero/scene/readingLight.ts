import { DirectionalLight, Group, HemisphereLight, SpotLight } from "three";

export function createReadingLight(shadowSize: number): { group: Group; dispose: () => void } {
  const group = new Group();
  group.name = "ReadingLight";
  const sky = new HemisphereLight("#f4efe6", "#142238", 0.7);
  const lamp = new SpotLight("#fff2de", 40, 10, 0.6, 0.9, 1.5);
  lamp.position.set(0.85, 3.5, -0.8);
  lamp.target.position.set(0.12, 0, 0.05);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(shadowSize, shadowSize);
  lamp.shadow.camera.near = 1.5;
  lamp.shadow.camera.far = 6;
  lamp.shadow.bias = -0.0006;
  lamp.shadow.normalBias = 0.012;
  lamp.shadow.radius = 5;
  const fill = new DirectionalLight("#8fa3c8", 0.35);
  fill.position.set(-2, 2, 2);
  group.add(sky, lamp, lamp.target, fill);

  return {
    group,
    dispose() {
      lamp.shadow.map?.dispose();
      lamp.dispose();
      fill.dispose();
      sky.dispose();
    },
  };
}
