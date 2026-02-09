/**
 * GET /api/dashboard/stats - Get dashboard statistics
 */

import { NextRequest } from 'next/server';
import { TaskService } from '@/lib/services/task.service';
import { ProjectRepository } from '@/lib/repositories/project.repository';
import { getUserFromRequest } from '@/lib/middleware/auth.middleware';
import { successResponse } from '@/lib/utils/api-response';
import { withErrorHandler } from '@/lib/middleware/error.middleware';

async function getHandler(req: NextRequest) {
  const user = await getUserFromRequest(req);

  // Get user's projects and task stats in parallel
  const [projects, taskStats, myTasks, allTasks] = await Promise.all([
    ProjectRepository.findByUser(user.id),
    TaskService.getMyTaskStats(user),
    TaskService.getMyTasks(user),
    TaskService.getTasks(user, {}),
  ]);

  // Calculate stats
  const activeProjects = projects.filter((p: any) => p.status === 'ACTIVE').length;
  const completedProjects = projects.filter((p: any) => p.status === 'COMPLETED').length;
  
  // Calculate task counts from all accessible tasks
  const completedTasks = allTasks.filter((t: any) => t.status === 'DONE').length;
  const pendingTasks = allTasks.filter((t: any) => t.status === 'TODO' || t.status === 'IN_PROGRESS').length;

  const stats = {
    totalProjects: projects.length,
    activeProjects: activeProjects,
    completedProjects: completedProjects,
    totalTasks: allTasks.length,
    completedTasks: completedTasks,
    pendingTasks: pendingTasks,
    myTasks: myTasks.length,
    overdueTasks: myTasks.filter((t: any) => 
      t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'DONE'
    ).length,
  };

  return successResponse(stats);
}

export const GET = withErrorHandler(getHandler);
