import { BarChart3, Target, TrendingUp, AlertTriangle } from 'lucide-react';
import type { Task } from '../../types/database';
import { getProductivityStats } from '../../utils/scheduler';

interface ProductivityAnalyticsProps {
  tasks: Task[];
}

export const ProductivityAnalytics = ({ tasks }: ProductivityAnalyticsProps) => {
  const stats = getProductivityStats(tasks);

  const StatCard = ({
    icon: Icon,
    label,
    value,
    color,
    subtitle
  }: {
    icon: any;
    label: string;
    value: string | number;
    color: string;
    subtitle?: string;
  }) => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-3 mb-2">
        <div className={`${color} p-2 rounded-lg`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <span className="text-gray-600 text-sm font-medium">{label}</span>
      </div>
      <div className="text-3xl font-bold text-gray-900 mb-1">{value}</div>
      {subtitle && <div className="text-sm text-gray-500">{subtitle}</div>}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">Productivity Analytics</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Target}
          label="Completed Today"
          value={stats.completedToday}
          color="bg-green-500"
        />

        <StatCard
          icon={TrendingUp}
          label="This Week"
          value={stats.completedThisWeek}
          color="bg-blue-500"
        />

        <StatCard
          icon={BarChart3}
          label="Completion Rate"
          value={`${stats.completionRate}%`}
          color="bg-cyan-500"
          subtitle={`${stats.totalCompleted} of ${stats.totalCompleted + stats.totalPending} tasks`}
        />

        <StatCard
          icon={AlertTriangle}
          label="Overdue Tasks"
          value={stats.overdueTasks}
          color={stats.overdueTasks > 0 ? 'bg-red-500' : 'bg-gray-400'}
        />
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Quick Insights</h3>
        <div className="space-y-2 text-sm text-gray-700">
          {stats.completedToday === 0 ? (
            <p>Start your day by completing a task!</p>
          ) : stats.completedToday >= 3 ? (
            <p>Great work today! You've completed {stats.completedToday} tasks.</p>
          ) : (
            <p>You're off to a good start with {stats.completedToday} task(s) completed.</p>
          )}

          {stats.overdueTasks > 0 && (
            <p className="text-red-600 font-medium">
              You have {stats.overdueTasks} overdue task(s). Consider prioritizing them.
            </p>
          )}

          {stats.completionRate >= 80 && (
            <p className="text-green-600 font-medium">
              Excellent completion rate! Keep up the momentum.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
