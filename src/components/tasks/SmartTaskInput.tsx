import { useState } from "react";
import { PlusCircle, Sparkles, Mic } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../contexts/AuthContext";
import { useTaskStore } from "../../store/taskStore";

export const SmartTaskInput = () => {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const { user } = useAuth();
  const addTaskToStore = useTaskStore((state) => state.addTask);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user) return;

    setLoading(true);

    try {
      const { data, error } = await supabase
        .from("tasks")
        .insert([
          {
            title: input,
            status: "todo",
            user_id: user.id, // optional if you want to track the user
          },
        ])
        .select();

      if (error) {
        console.error("Insert error:", error.message);
        alert(error.message);
      } else if (data) {
        console.log("Inserted:", data);
        addTaskToStore(data[0]); // add to local Zustand store
        setInput("");
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      alert("Something went wrong while adding the task.");
    }

    setLoading(false);
  };

  const startVoiceInput = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      alert("Voice input is not supported in your browser");
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript.trim());
      setIsListening(false);
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-blue-600" />
        <h2 className="text-lg font-semibold text-gray-900">Smart Task Input</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your task here..."
            className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
          />
          <button
            type="button"
            onClick={startVoiceInput}
            disabled={isListening}
            className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg transition ${
              isListening ? "bg-red-100 text-red-600 animate-pulse" : "hover:bg-gray-100 text-gray-500"
            }`}
            title="Voice input"
          >
            <Mic className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <PlusCircle className="w-5 h-5" />
            {loading ? "Adding Task..." : "Add Task"}
          </button>
        </div>
      </form>

      <div className="mt-4 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Pro Tip:</strong> Use natural language like "urgent", "tomorrow", "next week",
          "important" to automatically set priority and due dates.
        </p>
      </div>
    </div>
  );
};
