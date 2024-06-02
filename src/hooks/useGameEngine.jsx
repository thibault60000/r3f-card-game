import { useControls } from "leva";
import {
  getState,
  isHost,
  onPlayerJoin,
  useMultiplayerState,
  usePlayersList,
} from "playroomkit";
import React, { useEffect, useRef } from "react";
import { randInt } from "three/src/math/MathUtils";

const GameEngineContext = React.createContext();

const TIME_CARDS = 15;
const TIME_PLAYER_CHOICE = 10;
const TIME_PLAYER_ACTION = 5;

export const NB_TURNS = 3;
const NB_GOLDS = 10;
const NN_CARDS_PER_PLAYER = 3;

export const GameEngineProvider = ({ children }) => {
  /* Global state for PlayroomKit */
  const [timer, setTimer] = useMultiplayerState("timer", 0);
  const [turn, setTurn] = useMultiplayerState("turn", 0);
  const [phase, setPhase] = useMultiplayerState("phase", 0); // piocher , action
  const [playerTurn, setPlayerTurn] = useMultiplayerState("playerTurn", 0);
  const [playerStart, setPlayerStart] = useMultiplayerState("playerStart", 0);
  const [deck, setDeck] = useMultiplayerState("deck", []);
  const [golds, setGolds] = useMultiplayerState("golds", []);
  const [actionSuccess, setActionSuccess] = useMultiplayerState(
    "actionSuccess",
    true
  );

  /* Create same list of player ordered for each client */
  const players = usePlayersList();
  players.sort((a, b) => a.id.localeCompare(b.id));

  const startDeck = [
    ...new Array(16).fill(0).map(() => "punch"),
    ...new Array(24).fill(0).map(() => "grab"),
    ...new Array(8).fill(0).map(() => "shield"),
  ];
  const gameState = {
    timer,
    turn,
    phase,
    playerTurn,
    playerStart,
    deck,
    golds,
    actionSuccess,
    players,
  };

  const distributeCards = () => {
    const newDeck = [...getState("deck")];
    players.forEach((player) => {
      const cards = player.getState("cards") || [];
      for (let i = cards.length; i < NN_CARDS_PER_PLAYER; i++) {
        /* get random card from deck */
        const randomIndex = randInt(0, newDeck.length - 1);
        cards.push(newDeck[randomIndex]); // add card to player
        newDeck.splice(randomIndex, 1); // remove card from deck
      }
      player.setState("cards", cards, true); // set new cards state for player
      player.setState("selectedCard", 0, true);
      player.setState("playerTarger", -1, true); // player to attack  = no
    });

    setDeck(newDeck, true);
  };

  const { paused } = useControls({ paused: false }); // TODO

  const timerInterval = useRef();

  const runTimer = () => {
    timerInterval.current = setInterval(() => {
      if (!isHost()) return;
      if (paused) return;

      let newTime = getState("timer") - 1;
      console.log("newTime", newTime);

      if (newTime <= 0) {
        phaseEnd();
      } else {
        setTimer(newTime, true);
      }
    }, 1000);
  };

  const phaseEnd = () => {
    let newTime = 0;
    switch (getState("phase")) {
      /* CARDS */
      case "cards":
        if (getCard() === "punch") {
          setPhase("playerChoice", true);
          newTime = TIME_PLAYER_CHOICE;
        } else {
          performPlayerAction(); // shield or grab
          setPhase("playerAction", true);
          newTime = TIME_PLAYER_ACTION;
        }
        break;
      /* PLAYER CHOICE */
      case "playerChoice":
        performPlayerAction();
        setPhase("playerAction", true);
        newTime = TIME_PLAYER_ACTION;
        break;
      /* PLAYER ACTION */
      case "playerAction":
        removePLayerCard();
        const newPlayerTurn = (getState("playerTurn") + 1) % players.length;
        if (newPlayerTurn === getState("playerStart")) {
          // ok, every player has played
          if (getState("turn") === NB_TURNS) {
            // it's the end of the game
            console.info("End of the game");
            let maxGolds = 0;
            players.forEach((player) => {
              if (player.getState("gold") > maxGolds) {
                maxGolds = player.getState("gold");
              }
            });
            players.forEach((player) => {
              player.setState(
                "winner",
                player.getState("gold") === maxGolds,
                true
              );
              player.setState("cards", [], true);
            });
            setPhase("end", true);
          } else {
            // go to next turn
            console.info("End of the turn");
            const newPlayerStart =
              (getState("playerStart") + 1) % players.length; // change player that start the turn
            setPlayerStart(newPlayerStart, true);
            setPlayerTurn(newPlayerStart, true);
            setTurn(getState("turn") + 1, true);
            distributeCards(1); // distribute one new card to each player
            setPhase("cards", true);
          }
        } else {
          // go to next player
          console.info("End of the turn");
          setPlayerTurn(newPlayerTurn, true);
          if (getCard() === "punch") {
            setPhase("playerChoice", true);
            newTime = TIME_PLAYER_CHOICE;
          } else {
            performPlayerAction();
            setPhase("playerAction", true);
            newTime = TIME_PLAYER_ACTION;
          }
        }
        break;
      default:
        break;
    }
    setTimer(newTime, true);
  };

  const performPlayerAction = () => {
    const player = players[getState("playerTurn")];
    console.info("performPlayerAction", player.id);

    const selectedCard = player.getState("selectedCard");
    const card = player.getState("cards")[selectedCard];

    let success = true;
    if (card !== "shield") {
      player.setState("shield", false, true);
    }

    switch (card) {
      /* PUNCH */
      case "punch":
        let target = players[player.getState("playerTarget")];
        if (!target) {
          // use don't choice target on time
          const targetIndex = (getState("playerTurn") + 1) % players.length; // attack next player
          player.setState("playerTarget", targetIndex, true);
          target = players[targetIndex]; // todo : add to notice
        }

        console.info("punch", target.id);

        if (target.getState("shield")) {
          console.info("target is shielded");
          success = false;
          break;
        }
        if (target.getState("golds" > 0)) {
          target.setState("golds", target.getState("golds") - 1, true); // remove 1 gold to target
          setGolds(getState("golds") + 1, true); // add 1 gold to player
          console.info("target lost 1 gold");
        }
        break;
      /* GRAB */
      case "grab":
        if (getState("golds") > 0) {
          player.setState("golds", player.getState("golds") + 1, true); // add 1 gold to player
          setGolds(getState("golds") - 1, true); // decremente 1 gold from gameboard

          console.info("player grab 1 gold");
        } else {
          console.info("no gold to grab");
          success = false;
        }
        break;

      /* SHIELD */
      case "shield":
        console.info("shield");
        player.setState("shield", true, true);
        break;

      default:
        break;
    }
    setActionSuccess(success, true);
  };
  const clearTimer = () => {
    clearInterval(timerInterval.current);
  };

  const removePLayerCard = () => {
    const player = players[getState("playerTurn")];
    if (!player) return;

    const cards = player.getState("cards");
    if (!cards) return;

    const selectedCard = player.getState("selectedCard");
    cards.splice(selectedCard, 1);
    player.setState("cards", cards, true);
  };
  const getCard = () => {
    const player = players[getState("playerTurn")];
    if (!player) return "";

    const cards = player.getState("cards");
    if (!cards) return "";

    const selectedCard = player.getState("selectedCard");
    return cards[selectedCard];
  };

  useEffect(() => {
    runTimer();
    return clearTimer;
  }, [phase, paused]);

  const startGame = () => {
    if (isHost()) {
      console.log("Start game");
      setTimer(TIME_CARDS, true);
      const randomPlayer = randInt(0, players.length - 1); // Choose the player to start
      setPlayerStart(randomPlayer);
      setPlayerTurn(randomPlayer);
      setDeck(startDeck, true);
      setGolds(NB_GOLDS, true);

      players.forEach((player) => {
        player.setState("cards", [], true);
        player.setState("gold", 4, true);
        player.setState("shield", false, true);
        player.setState("winner", false, true);
      });

      distributeCards();
      setPhase("cards", true);
    }
  };

  useEffect(() => {
    startGame();
    onPlayerJoin(startGame);
  }, []);

  return (
    <GameEngineContext.Provider
      value={{
        ...gameState,
        startGame,
        actionSuccess,
        getCard,
      }}
    >
      {children}
    </GameEngineContext.Provider>
  );
};

export const useGameEngine = () => {
  const context = React.useContext(GameEngineContext);
  if (!context) {
    throw new Error("useGameEngine must be used within a GameEngineProvider");
  }
  return context;
};
