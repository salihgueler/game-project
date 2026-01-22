import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import "./App.css";

function App() {
  const [targetNumber] = useState(() => Math.floor(Math.random() * 100) + 1);
  const [guess, setGuess] = useState<string>("");
  const [message, setMessage] = useState<string>(
    "Guess a number between 1 and 100!",
  );
  const [attempts, setAttempts] = useState<number>(0);
  const [gameWon, setGameWon] = useState<boolean>(false);

  const handleGuess = () => {
    const numGuess = parseInt(guess);

    if (isNaN(numGuess) || numGuess < 1 || numGuess > 100) {
      setMessage("Please enter a valid number between 1 and 100");
      return;
    }

    setAttempts(attempts + 1);

    if (numGuess === targetNumber) {
      setMessage(
        `🎉 Congratulations! You guessed it in ${attempts + 1} attempts!`,
      );
      setGameWon(true);
    } else if (numGuess < targetNumber) {
      setMessage("📈 Too low! Try a higher number.");
    } else {
      setMessage("📉 Too high! Try a lower number.");
    }

    setGuess("");
  };

  const handleReset = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">
            Number Guessing Game
          </CardTitle>
          <CardDescription className="text-center">
            Can you guess the secret number?
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <p className="text-lg font-medium mb-2">{message}</p>
            <p className="text-sm text-muted-foreground">
              Attempts: {attempts}
            </p>
          </div>

          {!gameWon && (
            <div className="flex gap-2">
              <input
                type="number"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleGuess()}
                placeholder="Enter your guess"
                className="flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="1"
                max="100"
              />
              <Button onClick={handleGuess}>Guess</Button>
            </div>
          )}

          {gameWon && (
            <Button onClick={handleReset} className="w-full">
              Play Again
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default App;
