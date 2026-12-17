import Project from '../models/Project.js';
import Issue from '../models/Issue.js';

export async function getDashboard(req, res) {
  const projects = await Project.find({ owner: req.user.id }).select('_id name key status deadline updatedAt').sort({ updatedAt: -1 }).limit(5).lean();
  const projectIds = (await Project.find({ owner: req.user.id }).distinct('_id'));
  const grouped = await Issue.aggregate([
    { $match: { project: { $in: projectIds } } },
    { $group: { _id: '$status', count: { $sum: 1 }, critical: { $sum: { $cond: [{ $eq: ['$priority', 'critical'] }, 1, 0] } } } }
  ]);
  const stats = { totalProjects: projectIds.length, totalIssues: 0, open: 0, inProgress: 0, resolved: 0, critical: 0 };
  for (const row of grouped) {
    stats.totalIssues += row.count;
    stats.critical += row.critical;
    if (row._id === 'open') stats.open = row.count;
    if (row._id === 'in-progress') stats.inProgress = row.count;
    if (row._id === 'resolved') stats.resolved = row.count;
  }
  res.json({ stats, recentProjects: projects });
}
