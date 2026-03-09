import { useState } from "react";
import { GamePage } from "@/components/game/GamePage";
import {
  SignUpScreen,
  type PlayerSettings,
} from "@/components/game/SignUpScreen";
import { WelcomePage } from "@/components/game/WelcomePage";
import {
  loadSession,
  saveSession,
  clearSession,
} from "@/components/game/sessionStorage";
import "./App.css";

type Screen = "welcome" | "signup" | "game";

function getInitialState(): {
  screen: Screen;
  playerSettings: PlayerSettings | null;
} {
  const session = loadSession();
  if (session?.screen === "game" && session.playerSettings) {
    return { screen: "game", playerSettings: session.playerSettings };
  }
  return { screen: "welcome", playerSettings: null };
}

function App() {
  const [initial] = useState(getInitialState);
  const [currentScreen, setCurrentScreen] = useState<Screen>(initial.screen);
  const [playerSettings, setPlayerSettings] = useState<PlayerSettings | null>(
    initial.playerSettings,
  );

  const handleStartNewGame = () => {
    clearSession();
    setCurrentScreen("signup");
    saveSession({ screen: "signup", playerSettings: null });
  };

  const handlePlay = (settings: PlayerSettings) => {
    setPlayerSettings(settings);
    setCurrentScreen("game");
    saveSession({ screen: "game", playerSettings: settings });
  };

  const handleCancel = () => {
    clearSession();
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
