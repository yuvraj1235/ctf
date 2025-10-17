// Simple Node/Express server to serve the pages and the flag
const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;


// Serve static files from current directory
app.use(express.static(path.join(__dirname)));


// Flag endpoint
app.get('/flag', (req, res) => {
// This endpoint returns the flag to same-origin privileged frames.
// In real deployment you might restrict this better; for the CTF the privileged frame
// fetches this and then posts it back.
res.type('text/plain').send('FLAG{mirror_frames_substring_postMessage_leak}');
});


app.listen(PORT, () => console.log('Server running on http://localhost:' + PORT));