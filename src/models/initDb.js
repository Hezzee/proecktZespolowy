const db = require('./db');

db.serialize(() => {
  
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT,
      last_name TEXT,
      email TEXT UNIQUE,
      password_hash TEXT,
      role TEXT DEFAULT 'USER',
      status TEXT DEFAULT 'ACTIVE'
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS buildings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      address TEXT,
      description TEXT,
     alert_email TEXT
  )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS floors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      building_id INTEGER NOT NULL,
      floor_number INTEGER NOT NULL,
      description TEXT,
      barriers TEXT,
      notes TEXT,
      FOREIGN KEY (building_id) REFERENCES buildings(id)
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS rooms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      floor_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      order_index INTEGER,
      description TEXT,
      FOREIGN KEY (floor_id) REFERENCES floors(id)
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS sensors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      external_id TEXT NOT NULL,
      building_id INTEGER,
      floor_id INTEGER,
      room_id INTEGER,
      type TEXT NOT NULL,
      location_description TEXT,
      FOREIGN KEY (building_id) REFERENCES buildings(id),
      FOREIGN KEY (floor_id) REFERENCES floors(id),
      FOREIGN KEY (room_id) REFERENCES rooms(id)
    )
  `);
  db.run(`
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sensor_id INTEGER NOT NULL,
    event_type TEXT NOT NULL,
    location TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'NEW',
    email_sent INTEGER DEFAULT 0,
    FOREIGN KEY (sensor_id) REFERENCES sensors(id)
  )
`);


});

console.log('Database initialized');


// TEMP: make one user ADMIN (for development)
db.run(
  `UPDATE users SET role = 'ADMIN' WHERE email = 'test@test.com'`,
  (err) => {
    if (err) {
      console.error('Failed to set ADMIN role:', err.message);
    } else {
      console.log('Admin role ensured for test@test.com');
    }
  }
);



db.run(`
  INSERT OR IGNORE INTO sensors (external_id, type, location_description)
  VALUES ('ABC123', 'SMOKE_DETECTOR', 'Corridor near room 203')
`);
