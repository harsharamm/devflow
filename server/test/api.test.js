import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Project from '../src/models/Project.js';
import Issue from '../src/models/Issue.js';

let mongo;
process.env.JWT_SECRET = 'devflow-test-only-secret-that-is-long-enough';

before(async () => {
  mongo = await MongoMemoryServer.create({ binary: { version: '7.0.14', downloadDir: path.resolve(process.cwd(), '../work/mongodb-binaries') } });
  await mongoose.connect(mongo.getUri('devflow-test'));
  await Promise.all([User.init(), Project.init(), Issue.init()]);
});

after(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

async function register(email = `dev-${Date.now()}-${Math.random()}@example.com`) {
  const response = await request(app).post('/api/auth/register').send({ name: 'Dev Flow', email, password: 'correct-horse-battery' });
  assert.equal(response.status, 201, response.text);
  return response.body;
}

test('registration hashes passwords, login issues a JWT, and /me returns the safe profile', async () => {
  const credentials = await register();
  const stored = await User.findById(credentials.user.id).select('+password');
  assert.notEqual(stored.password, 'correct-horse-battery');
  assert.match(stored.password, /^\$2[ab]?\$/);
  const loggedIn = await request(app).post('/api/auth/login').send({ email: credentials.user.email, password: 'correct-horse-battery' });
  assert.equal(loggedIn.status, 200);
  assert.ok(loggedIn.body.token);
  const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${loggedIn.body.token}`);
  assert.equal(me.status, 200);
  assert.equal(me.body.user.email, credentials.user.email);
  assert.equal('password' in me.body.user, false);
  const badPassword = await request(app).post('/api/auth/login').send({ email: credentials.user.email, password: 'wrong-password' });
  assert.equal(badPassword.status, 401);
});

test('health, JWT rejection, and request validation work', async () => {
  const health = await request(app).get('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.body.status, 'ok');
  for (const url of ['/api/projects', '/api/dashboard', '/api/issues']) {
    const response = await request(app).get(url);
    assert.equal(response.status, 401, `${url} should require a JWT`);
  }
  const malformedToken = await request(app).get('/api/projects').set('Authorization', 'Bearer not-a-jwt');
  assert.equal(malformedToken.status, 401);
  const invalidId = await request(app).get('/api/projects/not-an-object-id').set('Authorization', 'Bearer not-a-jwt');
  assert.equal(invalidId.status, 401);
  const invalidRegistration = await request(app).post('/api/auth/register').send({ name: 'A', email: 'not-an-email', password: 'short' });
  assert.equal(invalidRegistration.status, 400);
  assert.ok(invalidRegistration.body.errors.email);
  assert.ok(invalidRegistration.body.errors.password);
  const unknown = await request(app).get('/api/no-such-route');
  assert.equal(unknown.status, 404);
});

test('project and issue CRUD, filtering, dashboard aggregation, and project cascade work', async () => {
  const credentials = await register();
  const auth = { Authorization: `Bearer ${credentials.token}` };
  const created = await request(app).post('/api/projects').set(auth).send({ name: 'Developer Platform', key: 'plat', description: 'Internal tooling', status: 'active', deadline: '2027-03-01T00:00:00.000Z' });
  assert.equal(created.status, 201, created.text);
  assert.equal(created.body.project.key, 'PLAT');
  const projectId = created.body.project._id;
  const updateProject = await request(app).put(`/api/projects/${projectId}`).set(auth).send({ name: 'Engineering Platform', status: 'on-hold' });
  assert.equal(updateProject.status, 200);
  assert.equal(updateProject.body.project.status, 'on-hold');
  const listed = await request(app).get('/api/projects').set(auth);
  assert.equal(listed.status, 200);
  assert.equal(listed.body.projects.length, 1);
  assert.equal(listed.body.projects[0].issueCount, 0);

  const issues = [];
  for (const data of [
    { title: 'Investigate database timeout', status: 'open', priority: 'critical', type: 'bug' },
    { title: 'Build project onboarding', status: 'in-progress', priority: 'high', type: 'feature' },
    { title: 'Document setup', status: 'resolved', priority: 'low', type: 'task' }
  ]) {
    const response = await request(app).post('/api/issues').set(auth).send({ ...data, project: projectId, assignee: credentials.user.id });
    assert.equal(response.status, 201, response.text);
    issues.push(response.body.issue);
  }

  const updatedIssue = await request(app).put(`/api/issues/${issues[0]._id}`).set(auth).send({ title: 'Investigate MongoDB timeout', priority: 'high' });
  assert.equal(updatedIssue.status, 200);
  assert.equal(updatedIssue.body.issue.priority, 'high');
  const filtered = await request(app).get('/api/issues').query({ status: 'in-progress', search: 'onboarding' }).set(auth);
  assert.equal(filtered.status, 200);
  assert.equal(filtered.body.issues.length, 1);
  assert.equal(filtered.body.issues[0].title, 'Build project onboarding');
  assert.equal((await request(app).get('/api/issues').query({ project: 'bad-id' }).set(auth)).status, 400);
  assert.equal((await request(app).get('/api/issues').query({ status: 'blocked' }).set(auth)).status, 400);
  assert.equal((await request(app).get('/api/projects/not-an-object-id').set(auth)).status, 404);
  const assignedElsewhere = await request(app).post('/api/issues').set(auth).send({ title: 'Forbidden assignment', project: projectId, assignee: '507f1f77bcf86cd799439011' });
  assert.equal(assignedElsewhere.status, 403);

  const dashboard = await request(app).get('/api/dashboard').set(auth);
  assert.equal(dashboard.status, 200);
  assert.deepEqual(dashboard.body.stats, { totalProjects: 1, totalIssues: 3, open: 1, inProgress: 1, resolved: 1, critical: 0 });
  const deleteIssue = await request(app).delete(`/api/issues/${issues[2]._id}`).set(auth);
  assert.equal(deleteIssue.status, 200);
  const deleteProject = await request(app).delete(`/api/projects/${projectId}`).set(auth);
  assert.equal(deleteProject.status, 200);
  assert.equal(await Issue.countDocuments(), 0);
});

test('another account cannot view, edit, or delete a project', async () => {
  const owner = await register();
  const visitor = await register();
  const project = await request(app).post('/api/projects').set({ Authorization: `Bearer ${owner.token}` }).send({ name: 'Private project', key: 'priv' });
  const projectId = project.body.project._id;
  const visitorAuth = { Authorization: `Bearer ${visitor.token}` };
  assert.equal((await request(app).get(`/api/projects/${projectId}`).set(visitorAuth)).status, 404);
  assert.equal((await request(app).put(`/api/projects/${projectId}`).set(visitorAuth).send({ name: 'Stolen' })).status, 404);
  assert.equal((await request(app).delete(`/api/projects/${projectId}`).set(visitorAuth)).status, 404);
  assert.equal(await Project.countDocuments({ _id: projectId }), 1);
});
