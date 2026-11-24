import { readFileSync } from 'node:fs';
import mysql from 'mysql2/promise';

function readEnv(path) {
  return Object.fromEntries(readFileSync(path, 'utf8').split(/\r?\n/).filter((line) => line.trim() && !line.trim().startsWith('#')).map((line) => {
    const splitAt = line.indexOf('=');
    return [line.slice(0, splitAt).trim(), line.slice(splitAt + 1).trim().replace(/^['"]|['"]$/g, '')];
  }));
}

const env = readEnv('.env.local');
if (!env.MYSQL_HOST || !env.MYSQL_USER || !env.MYSQL_PASSWORD || !env.MYSQL_DATABASE) {
  throw new Error('Set MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE in .env.local first.');
}
const local = JSON.parse(readFileSync('data/foodies.json', 'utf8'));
const connection = await mysql.createConnection({
  host: env.MYSQL_HOST,
  port: Number(env.MYSQL_PORT || 3306),
  user: env.MYSQL_USER,
  password: env.MYSQL_PASSWORD,
  database: env.MYSQL_DATABASE,
  ...(env.MYSQL_SSL === 'true' ? { ssl: env.MYSQL_SSL_CA ? { ca: env.MYSQL_SSL_CA.replace(/\\n/g, '\n') } : {} } : {}),
});

try {
  await connection.beginTransaction();
  for (const food of local.foods || []) {
    await connection.execute(
      `INSERT IGNORE INTO food_items(item_id,name,category,price,description,image_url,spicy_level,meal_type)
       VALUES(?,?,?,?,?,?,?,?)`,
      [food.id, food.name, food.category, food.price, food.description || '', food.imageURL || '', food.spicyLevel || 'Mild', food.mealType || 'Lunch'],
    );
  }

  const localUsers = local.users || [];
  for (const user of localUsers) {
    await connection.execute(
      'INSERT IGNORE INTO users(user_id,username,email,password_hash) VALUES(?,?,?,?)',
      [user.id, user.username, user.email, user.passwordHash],
    );
  }

  let favoriteCount = 0;
  for (const [userId, itemIds] of Object.entries(local.favoritesByUser || {})) {
    for (const itemId of itemIds) {
      const [result] = await connection.execute('INSERT IGNORE INTO favorites(user_id,item_id) VALUES(?,?)', [userId, itemId]);
      favoriteCount += result.affectedRows;
    }
  }

  let sessionCount = 0;
  for (const session of local.sessions || []) {
    if (!localUsers.some((user) => user.id === session.userId)) continue;
    const [result] = await connection.execute(
      'INSERT IGNORE INTO sessions(session_token,user_id,expires_at) VALUES(?,?,?)',
      [session.tokenHash, session.userId, new Date(session.expiresAt)],
    );
    sessionCount += result.affectedRows;
  }
  await connection.commit();
  console.log(`Imported local records: ${local.foods?.length || 0} foods, ${localUsers.length} users, ${favoriteCount} favorites, ${sessionCount} sessions.`);
} catch (error) {
  await connection.rollback();
  throw error;
} finally {
  await connection.end();
}
