import Project from '../models/Project.js';
import Issue from '../models/Issue.js';

export async function listProjects(req, res) {
  const projects = await Project.find({ owner: req.user.id }).sort({ updatedAt: -1 }).lean();
  const counts = await Issue.aggregate([
    { $match: { project: { $in: projects.map((p) => p._id) } } },
    { $group: { _id: '$project', count: { $sum: 1 } } }
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c.count]));
  res.json({ projects: projects.map((p) => ({ ...p, issueCount: map.get(String(p._id)) || 0 })) });
}

export async function createProject(req, res) {
  const project = await Project.create({ ...req.body, owner: req.user.id });
  res.status(201).json({ project });
}

export async function getProject(req, res) {
  const project = await Project.findOne({ _id: req.params.id, owner: req.user.id });
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  res.json({ project });
}

export async function updateProject(req, res) {
  const project = await Project.findOneAndUpdate({ _id: req.params.id, owner: req.user.id }, req.body, { returnDocument: 'after', runValidators: true });
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  res.json({ project });
}

export async function deleteProject(req, res) {
  const project = await Project.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
  if (!project) return res.status(404).json({ message: 'Project not found.' });
  await Issue.deleteMany({ project: project.id });
  res.json({ message: 'Project and its issues deleted.' });
}
