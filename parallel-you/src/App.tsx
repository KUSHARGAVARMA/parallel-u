import { useEffect, useRef, useState } from "react";

type GameState = {
  coins: number;
};

type SyncMode = "none" | "local";

// 👇 NEW: function to load initial state from localStorage
const loadState = (): GameState => {
  const raw = localStorage.getItem("parallel-you");
  if (!raw) return { coins: 0 };
  return JSON.parse(raw);
};

export default function App() {
  // 👇 MODIFIED: initialize from loadState instead of hardcoded
  const [state, setState] = useState<GameState>(loadState);
  const [mode, setMode] = useState<SyncMode>("none");

  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    console.log("Initializing BroadcastChannel...");
    const channel = new BroadcastChannel("parallel-you");
    channelRef.current = channel;

    channel.onmessage = (e) => {
      console.log("📩 Received from channel:", e.data);
      setState(e.data);
    };

    return () => {
      console.log("Closing BroadcastChannel...");
      channel.close();
    };
  }, []);

  // 👇 NEW: persist state on every change
  useEffect(() => {
    console.log("💾 Saving to localStorage:", state);
    localStorage.setItem("parallel-you", JSON.stringify(state));
  }, [state]);

  const updateState = (next: GameState) => {
    console.log("➡️ Local update:", next);
    setState(next);

    if (mode === "local") {
      console.log("📤 Broadcasting:", next);
      channelRef.current?.postMessage(next);
    } else {
      console.log("🚫 Not broadcasting (sync off)");
    }
  };

  return (
    <div style={{ padding: 40 }}>
      <h1>Parallel You</h1>

      <p>Coins: {state.coins}</p>

      <button onClick={() => updateState({ coins: state.coins + 1 })}>
        Collect Coin
      </button>

      <br />
      <br />

      <label>Sync Mode: </label>
      <select
        value={mode}
        onChange={(e) => setMode(e.target.value as SyncMode)}
      >
        <option value="none">No Sync</option>
        <option value="local">Local Sync</option>
      </select>
    </div>
  );
}
