const express = require('express');
const bodyParser = require('body-parser');
const cookieSession = require('cookie-session');
const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

const app = express();
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cookieSession({ name: 'sess', keys: ['secret1','secret2'] }));

// Simple in-memory stores
const users = {}; // username -> {password}
const notes = {}; // username -> [{id, title, body, private}]
const reports = {}; // id -> {url, fetchedHtml}
let reportCounter = 1;
let noteCounter = 1;

// Create flag and admin
const FLAG = fs.existsSync('flag.txt') ? fs.readFileSync('flag.txt','utf8').trim() : 'CTF{example_flag}';
users['admin'] = { password: 'admin' };
notes['admin'] = [{ id: noteCounter++, title: 'flag', body: FLAG, private: true }];

function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

app.get('/', (req, res) => {
  res.render('index', { user: req.session.user });
});

app.get('/register', (req, res) => res.render('register', { error: null }));
app.post('/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.render('register', { error: 'Missing fields' });
  if (users[username]) return res.render('register', { error: 'User exists' });
  users[username] = { password };
  notes[username] = [];
  req.session.user = username;
  res.redirect('/notes');
});

app.get('/login', (req, res) => res.render('login', { error: null }));
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!users[username] || users[username].password !== password) {
    return res.render('login', { error: 'Invalid credentials' });
  }
  req.session.user = username;
  res.redirect('/notes');
});

app.get('/logout', (req, res) => {
  req.session = null;
  res.redirect('/');
});

app.get('/notes', requireLogin, (req, res) => {
  const user = req.session.user;
  const userNotes = notes[user] || [];
  res.render('notes', { user, notes: userNotes });
});

app.get('/notes/new', requireLogin, (req, res) => res.render('new_note'));
app.post('/notes/new', requireLogin, (req, res) => {
  const user = req.session.user;
  const { title, body } = req.body;
  notes[user].push({ id: noteCounter++, title: title || 'untitled', body: body || '', private: false });
  res.redirect('/notes');
});

// View a specific note (accessible if owner or not private)
app.get('/note/:user/:id', (req, res) => {
  const { user, id } = req.params;
  const userNotes = notes[user] || [];
  const note = userNotes.find(n => String(n.id) === String(id));
  if (!note) return res.status(404).send('Not found');
  // IMPORTANT: intentionally render unescaped output to simulate vulnerability
  res.render('note_view', { owner: user, note, currentUser: req.session.user });
});

// Report feature (server-side fetch of a URL)
app.get('/report', requireLogin, (req, res) => {
  res.render('report', { error: null });
});

app.post('/report', requireLogin, async (req, res) => {
  const { url } = req.body;
  if (!url) return res.render('report', { error: 'Missing URL' });
  const id = reportCounter++;
  try {
    // Server-side fetch of reported URL (intentional for challenge)
    const resp = await fetch(url);
    const text = await resp.text();
    reports[id] = { url, fetchedHtml: text.substring(0, 200000) }; // truncate for safety
    res.redirect('/report/view/' + id);
  } catch (e) {
    reports[id] = { url, fetchedHtml: '<!-- fetch failed: ' + String(e) + ' -->' };
    res.redirect('/report/view/' + id);
  }
});

// Preview the fetched HTML — intentionally embedded without sandboxing
app.get('/report/view/:id', requireLogin, (req, res) => {
  const id = req.params.id;
  const rep = reports[id];
  if (!rep) return res.status(404).send('Report not found');
  res.render('report_view', { id, url: rep.url, fetchedHtml: rep.fetchedHtml });
});

app.listen(3000, () => {
  console.log('Noted-Variant CTF running on http://localhost:3000');
  console.log('Admin user: admin/admin (contains a private note with the flag).');
});
