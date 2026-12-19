import * as T from "three";
import { MercatorCoordinate, type Map } from "maplibre-gl";
export function walker(map: Map) {
  const scene = new T.Scene(),
    camera = new T.Camera(),
    body = new T.Group();
  scene.add(body, new T.HemisphereLight(0xfff7ee, 0x71689b, 1.8));
  const light = new T.DirectionalLight(0xffffff, 2);
  light.position.set(-5, 9, 3);
  scene.add(light);
  function part(
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    round = false,
  ) {
    const mesh = new T.Mesh(
      round ? new T.DodecahedronGeometry(0.6) : new T.BoxGeometry(),
      new T.MeshStandardMaterial({ color, flatShading: true }),
    );
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y, z);
    body.add(mesh);
    return mesh;
  }
  const ink = 0x173049;
  const boots = [-1, 1].map((side) =>
    part(ink, side * 0.26, 0.27, 0, 0.4, 0.54, 0.56),
  );
  part(0xff783d, 0, 1, 0, 1.18, 1.26, 0.96, true);
  part(0xffcc45, 0, 1, 0.49, 0.81, 0.86, 0.43);
  part(ink, 0, 1.92, 0, 1.35, 1.15, 1.26, true);
  part(0x39b48a, 0, 2.3, 0, 1.52, 0.85, 1.42, true);
  for (const side of [-1, 1]) {
    part(0xffffdb, 0.25 * side, 1.9, -0.57, 0.12, 0.25, 0.1);
    part(0x92ec51, 0.25 * side, 2.88, 0, 0.7, 0.34, 0.38, true).rotation.z =
      side * 0.5;
  }
  let renderer: T.WebGLRenderer;
  let phase = 0;
  map.on("load", () =>
    map.addLayer({
      id: "courier",
      type: "custom",
      renderingMode: "3d",
      onAdd(_, gl) {
        renderer = new T.WebGLRenderer({
          canvas: map.getCanvas(),
          context: gl as WebGL2RenderingContext,
        });
        renderer.autoClear = false;
      },
      render(_, args) {
        // Build the local frame in double precision before uploading floats to the GPU.
        const p = MercatorCoordinate.fromLngLat(map.getCenter());
        const size = p.meterInMercatorCoordinateUnits() * 4.2;
        camera.projectionMatrix
          .fromArray(args.defaultProjectionData.mainMatrix)
          .multiply(new T.Matrix4().makeTranslation(p.x, p.y, 0))
          .scale(new T.Vector3(size, -size, size))
          .multiply(new T.Matrix4().makeRotationX(Math.PI / 2));
        renderer.resetState();
        renderer.clearDepth();
        renderer.render(scene, camera);
      },
    }),
  );
  return (east: number, north: number, dt: number) => {
    if (east || north) {
      body.rotation.y = Math.atan2(-east, north);
      phase += dt * 12;
    } else phase = 0;
    boots.forEach(
      (b, i) => (b.position.z = (i ? 1 : -1) * Math.sin(phase) * 0.36),
    );
    body.position.y = Math.abs(Math.sin(phase)) * 0.12;
  };
}
