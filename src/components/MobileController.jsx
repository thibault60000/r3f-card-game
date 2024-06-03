import { myPlayer, usePlayersList } from "playroomkit";
import { useGameEngine } from "../hooks/useGameEngine";
import { Card } from "./Card";
import { Center, ContactShadows, Gltf } from "@react-three/drei";
import { motion } from "framer-motion-3d";
import { degToRad } from "three/src/math/MathUtils";
import { Character } from "./Character";
import { PlayerName } from "./PlayerName";
import { useThree } from "@react-three/fiber";

export const MobileController = () => {
  const me = myPlayer();
  const { players, phase, playerTurn } = useGameEngine();
  const myIndex = players.findIndex((player) => player.id === me.id);
  const cards = me.getState("cards") || [];
  const cardValues = generateCardValues(cards.length);
  usePlayersList(true); // forcer le render quand le player change

  const viewport = useThree((state) => state.viewport);
  const scalingRatio = Math.min(1, viewport.width / 3);

  let playerIndex = 0;

  function generateCardValues(n) {
    const cardValues = [];
    const middleIndex = Math.floor(n / 2);
    const maxPoint = 3; // La valeur du point max (au milieu)

    for (let i = 0; i < n; i++) {
      const distanceFromMiddle = Math.abs(i - middleIndex);
      const valueY = maxPoint - distanceFromMiddle;
      cardValues.push({
        y: valueY,
        rotateZ: i === middleIndex ? 0 : i <= middleIndex ? -valueY : valueY,
      });
    }

    return cardValues;
  }

  return (
    <group position-y={-1}>
      {/* Ombres */}
      <ContactShadows
        opacity={0.12}
        scale={10}
        blur={1}
        far={10}
        resolution={256}
        color="#000000"
      />
      <group scale={scalingRatio} position-z={3.5} position-x={-0.6}>
        {/* Nom du joueur */}
        <PlayerName
          name={me.state.profile.name}
          position-y={0.8}
          fontSize={0.14}
          color={me.state.profile.color}
        />

        {/* Personnage */}
        <Character character={myIndex} scale={0.23} rotation-y={degToRad(25)} />
        {[
          // Golds
          ...Array(me.getState("gold") || 0).map((_, index) => (
            <Gltf
              key={index}
              src="/models/coin.glb"
              position-x={0}
              position-y={0}
              scale={40}
            />
          )),
        ]}
      </group>
      {/* Parcourir les cartes du joueur */}
      <group position-y={1}>
        {cards.map((card, index) => {
          let cardAnimState = "";
          const selected = index === me.getState("selectedCard");

          //  Gerer l'animation des cartes
          if (phase === "cards") {
            cardAnimState = "cardSelection";
            if (selected) {
              cardAnimState = "cardSelectionSelected";
            }
          } else {
            if (selected) {
              cardAnimState = "cardSelected";
            }
          }

          return (
            <motion.group
              key={index}
              position-x={index * 0.1}
              position-y={-index * 0.1}
              position-z={-index * 0.1}
              animate={cardAnimState}
              variants={{
                /* La carte selectionné / Mais pas notre tour */
                cardSelected: {
                  x: -0.1,
                  y: 0,
                  z: index * 0.2,
                  rotateZ: cardValues[index].rotateZ * degToRad(index * -1),
                },

                /* Quand on doit choisir une carte et que c'est notre tour */
                cardSelection: {
                  x: (index - Math.floor(cards.length / 2)) * 0.8,
                  y: cardValues[index].y * 0.2,
                  z: index * 0.2,
                  rotateZ: cardValues[index].rotateZ * degToRad(index * -1),
                },

                /* Quand on selectionne la carte et que c'est notre tour */
                cardSelectionSelected: {
                  x: (index - Math.floor(cards.length / 2)) * 0.8,
                  y: cardValues[index].y * 0.2,
                  //z: index * 0.2,
                  rotateZ: cardValues[index].rotateZ * degToRad(-5),
                  z: cards.length * 0.2,
                  scale: 1.1,
                },
              }}
              onClick={() => {
                if (phase === "cards") {
                  me.setState("selectedCard", index, true);
                }
              }}
            >
              <Card type={card} />
            </motion.group>
          );
        })}
      </group>

      {/* A mon tour de jouer et je dois choisir un joueur */}
      {phase === "playerChoice" && players[playerTurn].id === me.id && (
        <Center disableY disableZ>
          {players.map(
            (player, index) =>
              player.id !== me.id && (
                <motion.group
                  key={player.id}
                  position-x={playerIndex++ * 0.8}
                  position-z={1}
                  animate={
                    index === me.getState("playerTarget") ? "selected" : ""
                  }
                  scale={0.2}
                  variants={{
                    selected: {
                      z: 0,
                      scale: 0.4,
                    },
                  }}
                >
                  {/* Le mesh sert de fake hitbox pour pouvoir cliquer sur le player et un peu autour */}
                  <mesh
                    onClick={() => me.setState("playerTarget", index, true)}
                    position-y={1}
                    visible={false} // invisible
                  >
                    <boxGeometry args={[1.2, 2, 0.5]} />
                    <meshStandardMaterial color="hotpink" />
                  </mesh>
                  <PlayerName
                    name={player.state.profile.name}
                    fontSize={0.3}
                    position-y={1.6}
                    color={player.state.profile.color}
                  />
                  <Character
                    character={index}
                    animation={
                      index === me.getState("playerTarget") ? "No" : "Idle"
                    }
                    name={player.state.profile.name}
                  />
                </motion.group>
              )
          )}
        </Center>
      )}
    </group>
  );
};
