import { useState } from "react";
import { GamePage } from "@/components/game/GamePage";
import {
  SignUpScreen,
  type PlayerSettings,
} from "@/components/game/SignUpScreen";
import "./App.css";

type Screen = "signup" | "game";

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("signup");
  const [playerSettings, setPlayerSettings] = useState<PlayerSettings | null>(
    null,
  );

  const handlePlay = (settings: PlayerSettings) => {
    setPlayerSettings(settings);
    setCurrentScreen("game");
  };

  const handleCancel = () => {
    console.log("Player cancelled");
  };

  if (currentScreen === "signup") {
    return <SignUpScreen onPlay={handlePlay} onCancel={handleCancel} />;
  }

  return <GamePage playerSettings={playerSettings} />;
}

export default App;
