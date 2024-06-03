import { isHost, isStreamScreen, myPlayer } from "playroomkit";
import { NB_TURNS, useGameEngine } from "../hooks/useGameEngine";
import { useEffect, useState } from "react";

const audios = {
  ambiance: new Audio("/audio/ambiance.mp3"),
  card: new Audio("/audio/card.mp3"),
  grab: new Audio("/audio/coin.mp3"),
  shield: new Audio("/audio/shield.mp3"),
  punch: new Audio("/audio/tractor.mp3"),
};

export const Interface = () => {
  const {
    phase,
    startGame,
    timer,
    playerTurn,
    players,
    turn,
    getCard,
    actionSuccess,
  } = useGameEngine();

  const currentPlayer = players[playerTurn];
  const me = myPlayer(); // playroomkit SDK function

  const currentCard = getCard();
  const target =
    phase === "playerAction" &&
    currentCard === "punch" &&
    players[currentPlayer.getState("playerTarget")];

  let label = "";

  let currentPlayerLabel = `<span style="color: ${
    currentPlayer?.state?.profile?.color || "white"
  };">${currentPlayer?.state?.profile?.name}</span>`;

  let targetPlayerLabel = `<span style="color: ${
    target?.state?.profile?.color || "white"
  };">${target?.state?.profile?.name}</span>`;

  switch (phase) {
    case "cards":
      label = "Selectionnez la carte que vous voulez jouer";
      break;
    case "playerChoice":
      label =
        currentPlayer.id === me.id
          ? "Selectionner le joueur a attaquer"
          : `${currentPlayerLabel} attaque quelqu'un`;
      break;
    case "playerAction":
      switch (currentCard) {
        case "punch":
          label = actionSuccess
            ? `${currentPlayerLabel} attaque ${targetPlayerLabel}`
            : `${currentPlayerLabel} n'a pas réussi à attaquer ${targetPlayerLabel}`;
          break;
        case "grab":
          label = actionSuccess
            ? `${currentPlayerLabel} récupère de l'or`
            : `Aucun pièce d'or disponible pour ${currentPlayerLabel}`;
          break;
        case "shield":
          label = `${currentPlayerLabel} ne pourra pas être attaquer au prochain tour`;
          break;
        default:
          break;
      }
      break;
    case "end":
      label = "Partie temrinée";
      break;
    default:
      break;
  }
  const [audioEnabled, setAudioEnabled] = useState(false);

  const toggleAudio = () => {
    setAudioEnabled((prev) => !prev);
  };

  // AUDIO AMBIANCE
  useEffect(() => {
    if (audioEnabled) {
      audios.ambiance.loop = true;
      audios.ambiance.volume = 0.3;
      audios.ambiance.play();
    } else {
      audios.ambiance.pause();
    }

    return () => {
      audios.ambiance.pause();
    };
  }, [audioEnabled]);

  // AUDIO PHASE
  useEffect(() => {
    if (!audioEnabled) return;

    let audioToPlay;

    if (actionSuccess) {
      audioToPlay = audios[getCard()];
    }

    if (audioToPlay) {
      audioToPlay.currentTime = 0;
      audioToPlay.play();
    }
  }, [phase, actionSuccess, audioEnabled]);

  return (
    <div className="text-white drop-shadow-xl fixed top-0 left-0 right-0 bottom-0 z-10 flex flex-col pointer-events-none">
      <div className="p-4 w-full flex items-center justify-between">
        <h2 className="text-2xl font-bold text-center uppercase">
          Tour {turn || 0 + 1}/{NB_TURNS}
        </h2>

        <div
          className={`flex items-center gap-1 ${
            timer <= 3 ? "!text-red-500" : ""
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
            stroke="currentColor"
            className="w-6 h-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
            />
          </svg>
          <h2
            className={`${
              timer <= 3 ? "text-4xl" : "text-2xl"
            } font-bold text-center uppercase text-inherit`}
          >
            {timer}
          </h2>
        </div>
      </div>
      <div className="flex-1" />
      <div className="p-4 w-full">
        <h1
          className="text-2xl font-bold text-center"
          dangerouslySetInnerHTML={{ __html: label }}
        ></h1>

        {phase === "end" && (
          <p className="text-center">
            Gagnant :{" "}
            {players
              .filter((player) => player.getState("winner"))
              .map((player) => player.state.profile.name)
              .join(", ")}
            !
          </p>
        )}
        {isHost() && phase === "end" && (
          <button
            onClick={startGame}
            className="mt-2 w-full bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded pointer-events-auto"
          >
            Nouvelle partie
          </button>
        )}
      </div>
      {isStreamScreen() && (
        <button
          className="fixed bottom-4 left-4 pointer-events-auto"
          onClick={toggleAudio}
        >
          {audioEnabled ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6 4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z"
              />
            </svg>
          )}
        </button>
      )}
    </div>
  );
};
