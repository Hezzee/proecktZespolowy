const bcrypt = require('bcrypt');
const db = require('../models/db');

exports.register = (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password required' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);

  const query = `
    INSERT INTO users (first_name, last_name, email, password_hash)
    VALUES (?, ?, ?, ?)
  `;

  db.run(query, [firstName, lastName, email, passwordHash], function (err) {
    if (err) {
      return res.status(400).json({ message: 'User already exists' });
    }

    res.status(201).json({
      message: 'User registered',
      userId: this.lastID
    });
  });
};

const jwt = require('jsonwebtoken');

exports.login = (req, res) => {
  const { email, password } = req.body;

  // 1. Проверка входных данных
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password required' });
  }

  // 2. Ищем пользователя в БД
  const query = `SELECT * FROM users WHERE email = ?`;

  db.get(query, [email], (err, user) => {
    if (err || !user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // 3. Сравниваем пароли
    const isMatch = bcrypt.compareSync(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    // 3.1 Проверка статуса аккаунта
    console.log('LOGIN USER STATUS:', user.status);

    if (user.status !== 'ACTIVE') {
  return res.status(403).json({ message: 'Account is blocked' });
    }


    // 4. Создаём JWT
    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        email: user.email
      },
      process.env.JWT_SECRET || 'secret123',
      { expiresIn: '2h' }
    );

    // 5. Отправляем токен
    res.json({
      message: 'Login successful',
      token
    });
  });
};
