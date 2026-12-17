import mongoose from 'mongoose';
import Issue from '../models/Issue.js';
import Project from '../models/Project.js';

async function ownedProject(projectId, owner) {
  return mongoose.isValidObjectId(projectId) && Project.exists({ _id: projectId, owner });
}

export async function listIssues(req, res) {
  const allowed = {
    status: ['open', 'in-progress', 'resolved'],
    priority: ['critical', 'high', 'medium', 'low'],
    type: ['bug', 'feature', 'task', 'improvement']
  };
  for (const [key, values] of Object.entries(allowed)) {
    if (req.query[key] && !values.includes(req.query[key])) return res.status(400).json({ message: `Invalid ${key} filter.` });
  }
  if (req.query.project && !mongoose.isValidObjectId(req.query.project)) return res.status(400).json({ message: 'Invalid project filter.' });
  if (req.query.assignee && !mongoose.isValidObjectId(req.query.assignee)) return res.status(400).json({ message: 'Invalid assignee filter.' });
  if (req.query.search && (typeof req.query.search !== 'string' || req.query.search.length > 100)) return res.status(400).json({ message: 'Search must be 100 characters or fewer.' });
  const projectIds = (await Project.find({ owner: req.user.id }).select('_id')).map((p) => p._id);
  const filter = { project: { $in: projectIds } };
  for (const key of ['status', 'priority', 'type', 'project', 'assignee']) {
    const value = req.query[key];
    if (value) filter[key] = value;
  }
  if (req.query.search) {
    const escaped = String(req.query.search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [{ title: { $regex: escaped, $options: 'i' } }, { description: { $regex: escaped, $options: 'i' } }];
  }
  const issues = await Issue.find(filter).populate('project', 'name key').populate('assignee', 'name email').sort({ updatedAt: -1 }).limit(250);
  res.json({ issues });
}

export async function createIssue(req, res) {
  if (!(await ownedProject(req.body.project, req.user.id))) return res.status(404).json({ message: 'Project not found.' });
  if (req.body.assignee && String(req.body.assignee) !== String(req.user.id)) return res.status(403).json({ message: 'You can only assign issues to yourself in this workspace.' });
  const issue = await Issue.create({ ...req.body, reporter: req.user.id });
  await issue.populate([{ path: 'project', select: 'name key' }, { path: 'assignee', select: 'name email' }]);
  res.status(201).json({ issue });
}

export async function updateIssue(req, res) {
  const current = await Issue.findById(req.params.id).populate('project');
  if (!current || String(current.project.owner) !== String(req.user.id)) return res.status(404).json({ message: 'Issue not found.' });
  if (req.body.project && !(await ownedProject(req.body.project, req.user.id))) return res.status(404).json({ message: 'Project not found.' });
  if (req.body.assignee && String(req.body.assignee) !== String(req.user.id)) return res.status(403).json({ message: 'You can only assign issues to yourself in this workspace.' });
  Object.assign(current, req.body);
  await current.save();
  await current.populate([{ path: 'project', select: 'name key' }, { path: 'assignee', select: 'name email' }]);
  res.json({ issue: current });
}

export async function deleteIssue(req, res) {
  const issue = await Issue.findById(req.params.id).populate('project');
  if (!issue || String(issue.project.owner) !== String(req.user.id)) return res.status(404).json({ message: 'Issue not found.' });
  await issue.deleteOne();
  res.json({ message: 'Issue deleted.' });
}
