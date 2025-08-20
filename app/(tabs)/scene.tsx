import { View } from "react-native";
import { Canvas, useCanvasEffect } from "react-native-wgpu";

import { runOnUI } from "react-native-reanimated";
import {
  enableGPUForWorklets,
  makeWebGPURenderer,
  requireUI,
} from "react-native-webgpu-worklets";

export default function Cube() {
  const ref = useCanvasEffect(async () => {
    enableGPUForWorklets();

    const context = ref.current!.getContext("webgpu")!;
    const { width, height } = context.canvas;

    const adapter = await navigator.gpu.requestAdapter();
    const device = await adapter?.requestDevice();

    runOnUI(async () => {
      "worklet";
      const THREE = requireUI("threejs");

      const camera = new THREE.PerspectiveCamera(70, width / height, 0.01, 10);
      camera.position.z = 1;

      const scene = new THREE.Scene();

      const geometry = new THREE.BoxGeometry(0.2, 0.2, 0.2);
      const material = new THREE.MeshNormalMaterial();

      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      const renderer = makeWebGPURenderer(context, device);
      await renderer.init();

      renderer.render(scene, camera);
      context.present();

      function render() {
        mesh.rotation.x += 0.01;
        mesh.rotation.y += 0.01;
        mesh.rotation.z += 0.01;

        renderer.render(scene, camera);
        context.present();
      }

      renderer.setAnimationLoop(render);
      return () => {
        renderer.setAnimationLoop(null);
      };
    })();
  });

  return (
    <View style={{ flex: 1 }}>
      <Canvas ref={ref} style={{ flex: 1 }} />
    </View>
  );
}
