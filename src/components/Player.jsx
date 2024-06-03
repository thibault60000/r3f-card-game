import { Billboard, Center, Gltf, useGLTF } from "@react-three/drei";
import { motion } from "framer-motion-3d";
import { useEffect, useState } from "react";
import { degToRad } from "three/src/math/MathUtils";
import { useGameEngine } from "../hooks/useGameEngine";
import { Character } from "./Character";
import { PlayerName } from "./PlayerName";

export const Player = ({ index, player, ...props }) => {
  const { phase, playerTurn, players, getCard } = useGameEngine();
  const isPlayerTurn = phase === "playerAction" && index === playerTurn;

  const currentPLayer = players[playerTurn];
  const currentCard = getCard();
  const hasShield = player.getState("shield");
  const isPlayerPunched =
    phase === "playerAction" &&
    currentCard === "punch" &&
    index === currentPLayer.getState("playerTarget");
  const isWinner = player.getState("winner");
  const [animation, setAnimation] = useState("idle");

  useEffect(() => {
    let cardAnim = "Idle";
    if (isPlayerTurn) {
      switch (currentCard) {
        case "punch":
          cardAnim = "Bite_Front";
          break;
        case "shield":
          cardAnim = "HitRecieve";
          break;
        case "grab":
          cardAnim = "Walk";
          break;
        default:
          break;
      }
    } else {
      if (isPlayerPunched) {
        cardAnim = "Jump";
      }
    }
    if (isWinner) {
      cardAnim = "Dance";
    }
    setAnimation(cardAnim);
  }, [currentCard, playerTurn, phase, isPlayerPunched, isWinner]);

  return (
    <motion.group
      animate={animation}
      position-x={0}
      position-z={0 + index}
      scale={0.4}
      position-y={0.75}
      variants={{
        Bite_Front: {
          // punch
          z: 0.2,
          x: 1.2,
        },
        HitRecieve: {
          // shield
          scale: 1.2,
        },
        Walk: {
          // grab
          x: 0,
          z: 0.4,
        },
        Jump: {
          // punched
          z: 0,
          x: 1.5,
          rotateY: degToRad(180),
        },
      }}
    >
      <PlayerName
        color={player.state.profile.color}
        name={player.state.profile.name}
        position-y={1.5}
      />

      <Character
        rotation-y={degToRad(90)}
        scale={0.5}
        character={index}
        animation={animation}
      />
      {hasShield && <Gltf scale={0.5} src="/models/barrel.glb" />}
      {/* PLAYER GEMS */}
      <Center disableY disableZ>
        {[...Array(player.getState("gems") || 0)].map((_, index) => (
          <Gltf
            key={index}
            src="/models/coin.glb"
            position-x={index * 0.25}
            position-y={0.25}
            position-z={0.5}
            scale={0.5}
          />
        ))}
      </Center>
    </motion.group>
  );
};

useGLTF.preload("/models/barrel.glb");
useGLTF.preload("/models/coin.glb");
