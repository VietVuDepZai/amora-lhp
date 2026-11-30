const crypto = require('crypto');

const sessions = new Map();

function createSession(user) {
  const token = `demo_${crypto.randomBytes(24).toString('hex')}`;
  sessions.set(token, { ...user, token });
  return token;
}

function getSession(token) {
  const session = sessions.get(token);
  if (!session) return null;
  return session;
}

function deleteSession(token) {
  sessions.delete(token);
}

module.exports = { createSession, getSession, deleteSession };
