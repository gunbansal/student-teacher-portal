const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, '..', '..', 'database', 'portal.db');
const db = new sqlite3.Database(dbPath);

function info(table) {
  db.all(`PRAGMA table_info('${table}')`, (err, rows) => {
    if (err) return console.error('Error', table, err);
    console.log(`--- ${table} columns ---`);
    console.table(rows);
  });
}

function fk(table) {
  db.all(`PRAGMA foreign_key_list('${table}')`, (err, rows) => {
    if (err) return console.error('FK Error', table, err);
    console.log(`--- ${table} foreign keys ---`);
    console.table(rows);
  });
}

info('Classes');
info('ClassEnrollments');
info('Users');
fk('ClassEnrollments');

setTimeout(() => db.close(), 500);
