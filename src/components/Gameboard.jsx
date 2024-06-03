import {
  AccumulativeShadows,
  Gltf,
  RandomizedLight,
  useGLTF,
} from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useMemo } from "react";
import { degToRad } from "three/src/math/MathUtils";
import { useGameEngine } from "../hooks/useGameEngine";
import { motion } from "framer-motion-3d";
import { Card } from "./Card";
import { Player } from "./Player";

export const Gameboard = () => {
  const viewport = useThree((state) => state.viewport);
  const scalingRatio = Math.min(1, viewport.width / 2);

  const { deck, golds, players, phase, getCard } = useGameEngine();
  const shadows = useMemo(
    () => (
      <AccumulativeShadows
        temporal
        frames={35}
        alphaTest={0.75}
        scale={100}
        position={[0, 0.01, 0]}
        color="#EFBD4E"
      >
        <RandomizedLight
          amount={4}
          radius={9}
          intensity={0.55}
          ambient={0.25}
          position={[30, 5, -10]}
        />
        <RandomizedLight
          amount={1}
          radius={5}
          intensity={0.25}
          ambient={0.55}
          position={[-30, 5, -9]}
        />
      </AccumulativeShadows>
    ),
    []
  );

  return (
    <group scale={scalingRatio}>
      {/* Plateau de jeu */}
      <Gltf
        castShaddow
        src="/models/cardboard.glb"
        scale={0.8}
        position-x={0}
        position-z={0}
        position-y={0.5}
      />
      {shadows}
      {/* Pile de cartes */}
      <group
        position-x={3}
        position-z={1}
        position-y={0.8}
        rotation-y={degToRad(-90)}
      >
        {deck.map((card, index) => (
          <motion.group
            key={index}
            position-y={index * 0.015}
            rotation-y={index % 2 ? degToRad(2) : 0}
            animate={
              phase === "playerAction" && index === deck.length - 1
                ? "selected"
                : ""
            }
            variants={{
              selected: {
                x: -2,
                y: 1.5,
                z: -2,
                rotateY: degToRad(120),
                scale: 1.5,
              },
            }}
          >
            <motion.group
              rotation-x={degToRad(90)}
              variants={{
                selected: {
                  rotateX: degToRad(-45),
                },
              }}
            >
              <Card type={getCard() || undefined} />
            </motion.group>
          </motion.group>
        ))}
      </group>

      {/* Or du terrain */}
      {[...Array(golds).keys()].map((index) => (
        <Gltf
          key={index}
          src="/models/coin.glb"
          position-x={2.35 + ((index + 1) / 3) * 0.4}
          position-y={0.82}
          position-z={2 + ((index + 1) % 3) * 0.4}
          rotation-x={degToRad(-90)}
          scale={0.4}
        />
      ))}
      {/* Joueurs */}
      {players.map((player, index) => (
        <group key={player.id}>
          <Player index={index} player={player} />
        </group>
      ))}
    </group>
  );
};

useGLTF.preload("/models/cardboard.glb");
useGLTF.preload("/models/coin.glb");
