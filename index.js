const express = require('express');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

// APIs serve JSON
app.get('/api/patients', (req, res) => res.sendFile(path.join(__dirname, 'data', 'patients.json')));
app.get('/api/doctors', (req, res) => res.sendFile(path.join(__dirname, 'data', 'doctors.json')));
app.get('/api/specialties', (req, res) => res.sendFile(path.join(__dirname, 'data', 'specialties.json')));
app.get('/api/appointments', (req, res) => res.sendFile(path.join(__dirname, 'data', 'appointments.json')));
app.get('/api/medications', (req, res) => res.sendFile(path.join(__dirname, 'data', 'medications.json')));

// serve static public files
app.use('/', express.static(path.join(__dirname, 'public')));

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => console.log(`ClinicApp FinalReady running at http://localhost:${PORT}`));
