import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  const [messages, setMessages] = useState<string[]>(["hi there", "hello"]);
  const wsRef = useRef<WebSocket | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080");

    ws.onmessage = (event) => {
      setMessages((m) => [...m, event.data]);
    };

    ws.onopen = () => {
      ws.send(
        JSON.stringify({
          type: "join",
          payload: {
            roomId: "red",
          },
        })
      );
    };

    wsRef.current = ws;
    return () => ws.close();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    const message = inputRef.current?.value.trim();
    if (!message) return;

    wsRef.current?.send(
      JSON.stringify({
        type: "chat",
        payload: {
          message,
        },
      })
    );
    // @ts-ignore
    inputRef.current.value = "";
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-900 via-purple-900 to-black text-white">
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((message, index) => {
          const isMine = index % 2 === 0; 
          return (
            <div
              key={index}
              className={`flex ${isMine ? "justify-start" : "justify-end"}`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-2xl shadow-lg break-words ${
                  isMine
                    ? "bg-purple-600 text-white rounded-bl-none"
                    : "bg-gray-200 text-black rounded-br-none"
                }`}
              >
                {message}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex p-4 border-t border-purple-700 bg-black bg-opacity-40">
        <input
          ref={inputRef}
          placeholder="Type your message..."
          className="flex-1 p-3 rounded-xl bg-gray-800 text-white border border-purple-500 focus:outline-none focus:border-purple-300"
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button
          onClick={sendMessage}
          className="ml-3 px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold shadow-lg transition-all"
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;
