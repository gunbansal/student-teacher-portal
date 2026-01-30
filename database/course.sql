-- SQL schema for `Class` (course) table
CREATE TABLE IF NOT EXISTS `Classes` (
  `id` TEXT PRIMARY KEY,
  `name` TEXT NOT NULL,
  `description` TEXT DEFAULT '',
  `classCode` TEXT UNIQUE NOT NULL,
  `semester` TEXT NOT NULL,
  `majorSubject` TEXT DEFAULT 'General',
  `teacherId` TEXT,
  `createdAt` DATETIME,
  `updatedAt` DATETIME
);
