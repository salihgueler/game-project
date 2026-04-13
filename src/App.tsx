import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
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
import { clearPlayerSession } from "@/components/game/api";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { CreateEvent } from "@/components/admin/CreateEvent";
import { EditEvent } from "@/components/admin/EditEvent";
import { QuestionBanks } from "@/components/admin/QuestionBanks";
import { BankDetail } from "@/components/admin/BankDetail";
import { Questions } from "@/components/admin/Questions";
import { GlobalConfig } from "@/components/admin/GlobalConfig";
import { AuditLog } from "@/components/admin/AuditLog";
import { AdminLeaderboard } from "@/components/admin/AdminLeaderboard";
import { GlobalLeaderboard } from "@/components/game/GlobalLeaderboard";
import { EventLeaderboardPage } from "@/components/game/EventLeaderboardPage";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";

function AppRoutes() {
  const navigate = useNavigate();
  const [playerSettings, setPlayerSettings] = useState<PlayerSettings | null>(
    () => loadSession()?.playerSettings ?? null,
  );

  const handleStartNewGame = () => {
    clearSession();
    clearPlayerSession();
    navigate("/signup");
  };

  const handlePlay = (settings: PlayerSettings) => {
    setPlayerSettings(settings);
    saveSession({
      screen: "game",
      playerSettings: settings,
      surveyLink: settings.surveyLink,
    });
    navigate("/game");
  };

  const handleCancel = () => {
    clearSession();
    clearPlayerSession();
    navigate("/");
  };

  return (
    <Routes>
      <Route
        path="/"
        element={<WelcomePage onStartNewGame={handleStartNewGame} />}
      />
      <Route
        path="/signup"
        element={<SignUpScreen onPlay={handlePlay} onCancel={handleCancel} />}
      />
      <Route
        path="/game"
        element={
          playerSettings || loadSession()?.playerSettings ? (
            <GamePage
              playerSettings={playerSettings ?? loadSession()?.playerSettings}
            />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route path="/global-leaderboard" element={<GlobalLeaderboard />} />
      <Route
        path="/event-leaderboard/:eventId"
        element={<EventLeaderboardPage />}
      />
      {/* Admin routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="events/new" element={<CreateEvent />} />
        <Route path="events/:id/edit" element={<EditEvent />} />
        <Route path="banks" element={<QuestionBanks />} />
        <Route path="banks/:id" element={<BankDetail />} />
        <Route path="questions" element={<Questions />} />
        <Route path="config" element={<GlobalConfig />} />
        <Route path="leaderboard" element={<AdminLeaderboard />} />
        <Route path="audit" element={<AuditLog />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
