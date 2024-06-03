import { useAnimations, useGLTF } from "@react-three/drei";
import { useEffect, useRef } from "react";

const ANIMATIONS = [
  "Bite_Front",
  "Dance",
  "Death",
  "HitRecieve",
  "Idle",
  "Jump",
  "No",
  "Walk",
  "Yes",
];
const CHARACTERS = ["Alien", "Birb", "Cactoro", "Cat", "Dog"];

export const Character = ({ character = 0, animation = "Idle", ...props }) => {
  const { scene, animations } = useGLTF(
    `models/characters/${CHARACTERS[character]}.gltf`
  );

  const ref = useRef();
  const { actions } = useAnimations(animations, ref);

  useEffect(() => {
    actions[animation]?.reset().fadeIn(0.5).play();
    return () => actions[animation]?.fadeOut(0.5);
  }, [animation]);

  console.log(actions);
  return (
    <group {...props} ref={ref}>
      <primitive object={scene} />
    </group>
  );
};
