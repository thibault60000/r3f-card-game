import { isHost, myPlayer } from "playroomkit";
import { NB_TURNS, useGameEngine } from "../hooks/useGameEngine";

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
    </div>
  );
};
