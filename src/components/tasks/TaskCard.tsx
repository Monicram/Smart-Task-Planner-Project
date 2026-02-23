import { useState } from 'react';
import { Clock, AlertCircle, Trash2, Check } from 'lucide-react';
import type { Task } from '../../types/database';
import { supabase } from '../../lib/supabase';
import { useTaskStore } from '../../store/taskStore';
import { calculateTaskAging } from '../../utils/nlp';

interface TaskCardProps {
  task: Task;
}

export const TaskCard = ({ task }: TaskCardProps) => {
  const [loading, setLoading] = useState(false);
  const { updateTask, deleteTask } = useTaskStore();

  const adjustedPriority = calculateTaskAging(task.created_at, task.priority_score);

  const getPriorityColor = (score: number) => {
    if (score >= 80) return 'bg-red-100 text-red-700 border-red-200';
    if (score >= 60) return 'bg-orange-100 text-orange-700 border-orange-200';
    if (score >= 40) return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    return 'bg-green-100 text-green-700 border-green-200';
  };

  const getPriorityLabel = (score: number) => {
    if (score >= 80) return 'Critical';
    if (score >= 60) return 'High';
    if (score >= 40) return 'Medium';
    return 'Low';
  };

  const formatDate = (date: string | null) => {
    if (!date) return null;
    const d = new Date(date);
    const now = new Date();
    const diffTime = d.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays <= 7) return `In ${diffDays} days`;
    return d.toLocaleDateString();
  };

  const handleStatusChange = async (newStatus: Task['status']) => {
    setLoading(true);
    const updates: Partial<Task> = {
      status: newStatus,
      completed_at: newStatus === 'done' ? new Date().toISOString() : null,
    };

    const { error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', task.id);

    if (!error) {
      updateTask(task.id, updates);
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    setLoading(true);
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', task.id);

    if (!error) {
      deleteTask(task.id);
    }
    setLoading(false);
  };

  const dueDate = formatDate(task.due_date);
  const isOverdue = dueDate === 'Overdue';

  return (
    <div className={`bg-white rounded-lg shadow-md p-4 border-l-4 transition-all hover:shadow-lg ${
      task.status === 'done' ? 'opacity-75 border-green-500' :
      task.is_urgent ? 'border-red-500' : 'border-blue-500'
    }`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(adjustedPriority)}`}>
              {getPriorityLabel(adjustedPriority)}
            </span>
            {task.is_urgent && (
              <span className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                <AlertCircle className="w-3 h-3" />
                Urgent
              </span>
            )}
          </div>

          <h3 className={`text-base font-medium text-gray-900 mb-2 ${
            task.status === 'done' ? 'line-through text-gray-500' : ''
          }`}>
            {task.title}
          </h3>

          {dueDate && (
            <div className={`flex items-center gap-1 text-sm ${
              isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'
            }`}>
              <Clock className="w-4 h-4" />
              {dueDate}
            </div>
          )}

          {task.keywords && task.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {task.keywords.slice(0, 3).map((keyword, idx) => (
                <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                  {keyword}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {task.status !== 'done' && (
            <button
              onClick={() => handleStatusChange('done')}
              disabled={loading}
              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
              title="Mark as complete"
            >
              <Check className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={handleDelete}
            disabled={loading}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
            title="Delete task"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        {['todo', 'doing', 'done'].map((status) => (
          <button
            key={status}
            onClick={() => handleStatusChange(status as Task['status'])}
            disabled={loading || task.status === status}
            className={`px-3 py-1 text-xs rounded-lg transition ${
              task.status === status
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            } disabled:cursor-not-allowed`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
};
