import { useEffect, useState } from "react";
import { CheckCircle, Circle, PlayCircle } from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { Task } from "../../types/database";
import { TaskCard } from "./TaskCard";

export const KanbanBoard = () => {
  const [tasks, setTasks] = useState<Task[]>([]);

  // Fetch tasks from Supabase
  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching tasks:", error.message);
      return;
    }

    if (data) setTasks(data);
  };

  // Fetch tasks on component mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const todoTasks = tasks.filter((task) => task.status === "todo");
  const doingTasks = tasks.filter((task) => task.status === "doing");
  const doneTasks = tasks.filter((task) => task.status === "done");

  // Column component
  const Column = ({
    title,
    tasks,
    icon: Icon,
    color,
  }: {
    title: string;
    tasks: Task[];
    icon: any;
    color: string;
  }) => (
    <div className="flex-1 min-w-[300px]">
      <div className={`${color} rounded-lg p-4 mb-4`}>
        <div className="flex items-center gap-2">
          <Icon className="w-5 h-5 text-gray-700" />
          <h3 className="font-semibold text-gray-900">{title}</h3>
          <span className="ml-auto bg-white px-2 py-1 rounded-full text-sm font-medium">
            {tasks.length}
          </span>
        </div>
      </div>

      <div className="space-y-3 max-h-[calc(100vh-300px)] overflow-y-auto pr-2">
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p>No tasks here</p>
          </div>
        ) : (
          tasks.map((task) => <TaskCard key={task.id} task={task} />)
        )}
      </div>
    </div>
  );

  return (
    <div className="bg-gray-50 rounded-xl p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Task Board</h2>
      <div className="flex gap-6 overflow-x-auto">
        <Column title="To Do" tasks={todoTasks} icon={Circle} color="bg-blue-50" />
        <Column
          title="In Progress"
          tasks={doingTasks}
          icon={PlayCircle}
          color="bg-yellow-50"
        />
        <Column title="Completed" tasks={doneTasks} icon={CheckCircle} color="bg-green-50" />
      </div>
    </div>
  );
};
