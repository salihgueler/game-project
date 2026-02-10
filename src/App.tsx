import { useState } from "react";
import { GamePage } from "@/components/game/GamePage";
import {
  SignUpScreen,
  type PlayerSettings,
} from "@/components/game/SignUpScreen";
import { WelcomePage } from "@/components/game/WelcomePage";
import "./App.css";

type Screen = "welcome" | "signup" | "game";

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("welcome");
  const [playerSettings, setPlayerSettings] = useState<PlayerSettings | null>(
    null,
  );

  const handleStartNewGame = () => {
    setCurrentScreen("signup");
  };

  const handlePlay = (settings: PlayerSettings) => {
    setPlayerSettings(settings);
    setCurrentScreen("game");
  };

  const handleCancel = () => {
    setCurrentScreen("welcome");
  };

  if (currentScreen === "welcome") {
    return <WelcomePage onStartNewGame={handleStartNewGame} />;
  }

  if (currentScreen === "signup") {
    return <SignUpScreen onPlay={handlePlay} onCancel={handleCancel} />;
  }

  return <GamePage playerSettings={playerSettings} />;
}

export default App;
