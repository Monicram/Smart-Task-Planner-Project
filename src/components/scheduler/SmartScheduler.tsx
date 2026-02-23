import { Zap, TrendingUp } from 'lucide-react';
import type { Task } from '../../types/database';
import { getTopRecommendations } from '../../utils/scheduler';

interface SmartSchedulerProps {
  tasks: Task[];
}

export const SmartScheduler = ({ tasks }: SmartSchedulerProps) => {
  const recommendations = getTopRecommendations(tasks, 3);

  return (
    <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl shadow-lg p-6 text-white">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-6 h-6" />
        <h2 className="text-xl font-bold">Recommended Tasks</h2>
      </div>

      <p className="text-blue-100 mb-6">
        Based on priority, urgency, and deadlines
      </p>

      {recommendations.length === 0 ? (
        <div className="bg-white/10 rounded-lg p-6 text-center">
          <p className="text-blue-100">
            No pending tasks. Great job!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {recommendations.map((task, index) => (
            <div
              key={task.id}
              className="bg-white/10 backdrop-blur rounded-lg p-4 hover:bg-white/20 transition"
            >
              <div className="flex items-start gap-3">
                <div className="bg-white text-blue-600 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium mb-1">{task.title}</h3>
                  <div className="flex items-center gap-3 text-sm text-blue-100">
                    <span className="flex items-center gap-1">
                      <TrendingUp className="w-4 h-4" />
                      Priority: {task.adjustedPriority}
                    </span>
                    {task.due_date && (
                      <span>
                        Due: {new Date(task.due_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
