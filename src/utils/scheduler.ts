import type { Task } from '../types/database';
import { calculateTaskAging } from './nlp';

export interface ScheduledTask extends Task {
  adjustedPriority: number;
}

export const scheduleTasksByPriority = (tasks: Task[]): ScheduledTask[] => {
  const scheduledTasks: ScheduledTask[] = tasks.map(task => ({
    ...task,
    adjustedPriority: calculateTaskAging(task.created_at, task.priority_score),
  }));

  scheduledTasks.sort((a, b) => {
    if (a.adjustedPriority !== b.adjustedPriority) {
      return b.adjustedPriority - a.adjustedPriority;
    }

    if (a.due_date && b.due_date) {
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    }

    if (a.due_date) return -1;
    if (b.due_date) return 1;

    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });

  return scheduledTasks;
};

export const getTopRecommendations = (tasks: Task[], count: number = 3): ScheduledTask[] => {
  const todoTasks = tasks.filter(task => task.status === 'todo');
  const scheduled = scheduleTasksByPriority(todoTasks);
  return scheduled.slice(0, count);
};

export const getProductivityStats = (tasks: Task[]) => {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const completedToday = tasks.filter(
    task => task.completed_at && new Date(task.completed_at) >= startOfDay
  ).length;

  const completedThisWeek = tasks.filter(
    task => task.completed_at && new Date(task.completed_at) >= startOfWeek
  ).length;

  const totalCompleted = tasks.filter(task => task.status === 'done').length;
  const totalPending = tasks.filter(task => task.status !== 'done').length;

  const overdueTasks = tasks.filter(
    task => task.status !== 'done' && task.due_date && new Date(task.due_date) < now
  ).length;

  return {
    completedToday,
    completedThisWeek,
    totalCompleted,
    totalPending,
    overdueTasks,
    completionRate: tasks.length > 0 ? Math.round((totalCompleted / tasks.length) * 100) : 0,
  };
};
