const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const structureRoutes = require('./routes/structureRoutes');
const buildingRoutes = require('./routes/buildingRoutes');
const userRoutes = require('./routes/userRoutes');
const eventRoutes = require('./routes/eventRoutes');


const app = express();

app.use(cors());
app.use(express.json());

// frontend
app.use(express.static('public'));

// auth
app.use('/api/auth', authRoutes);

// users (ADMIN)
app.use('/api/users', userRoutes);

// buildings (ADMIN / MANAGER)
app.use('/api/buildings', buildingRoutes);

// structure (floors / rooms)
app.use('/api', structureRoutes);

// events (external system)
app.use(eventRoutes);

module.exports = app;

