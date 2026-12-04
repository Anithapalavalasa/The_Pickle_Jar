const readline = require('readline');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

function parseArgs() {
  const args = {};
  for (const part of process.argv.slice(2)) {
    const [key, ...rest] = part.split('=');
    if (key.startsWith('--')) {
      args[key.slice(2)] = rest.join('=');
    }
  }
  return args;
}

function askQuestion(rl, prompt) {
  return new Promise((resolve) => rl.question(prompt, resolve));
}

async function main() {
  const args = parseArgs();
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    const fullName =
      args.name || (await askQuestion(rl, 'Admin Full Name: '));
    const email =
      args.email || (await askQuestion(rl, 'Admin Email: '));
    const password =
      args.password || (await askQuestion(rl, 'Admin Password (min 8 chars): '));

    if (!fullName.trim() || !email.includes('@') || password.length < 8) {
      throw new Error('Please provide a valid name, email, and password (at least 8 characters).');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 12);

    await pool.query(
      `INSERT INTO admin_users (full_name, email, password_hash, role, is_active)
       VALUES (?, ?, ?, 'super_admin', 1)
       ON DUPLICATE KEY UPDATE
         full_name = VALUES(full_name),
         password_hash = VALUES(password_hash),
         is_active = 1`,
      [fullName.trim(), normalizedEmail, passwordHash]
    );

    console.log(`Admin account ready for ${normalizedEmail}`);
  } finally {
    rl.close();
    await pool.end();
  }
}

main().catch((err) => {
  console.error('Failed to create admin user:', err.message);
  process.exit(1);
});
