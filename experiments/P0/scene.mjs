import * as THREE from "three";
import { evaluateAt } from "./evaluator.mjs";

export function createScene() {
  if (THREE.REVISION !== "180") throw new Error("Expected Three.js r180");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf6f2e7);
  const actor = new THREE.Mesh(new THREE.BoxGeometry(1,1,1),
    new THREE.MeshStandardMaterial({color:0x91abc2, roughness:1, metalness:0}));
  actor.position.set(0,0.5,0);
  scene.add(actor);
  const stage = new THREE.Mesh(new THREE.PlaneGeometry(14,6),
    new THREE.MeshStandardMaterial({color:0xd9d3c4, roughness:1, metalness:0}));
  stage.rotation.x = -Math.PI / 2;
  stage.position.set(5,0,0);
  scene.add(stage);
  const lamp = new THREE.PointLight(0xffffff,0,0,2);
  lamp.position.set(5,3,0);
  scene.add(lamp);
  scene.add(new THREE.AmbientLight(0xffffff,0.6));
  const camera = new THREE.PerspectiveCamera(45,960/540,0.1,100);
  camera.position.set(5,8,14);
  camera.lookAt(5,0.5,0);
  const world = new THREE.Vector3();
  function seek(t) {
    const requested = evaluateAt(t);
    actor.position.x = requested.x;
    lamp.intensity = requested.intensity;
    scene.updateMatrixWorld(true);
    // Observe actual Three.js objects, not the evaluator's requested state.
    actor.getWorldPosition(world);
    return {x:world.x, intensity:lamp.intensity};
  }
  seek(0);
  return {scene,actor,lamp,camera,seek};
}

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({canvas,antialias:false,alpha:false});
  renderer.setPixelRatio(1);
  renderer.setSize(960,540,false);
  renderer.shadowMap.enabled = false;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  return renderer;
}
