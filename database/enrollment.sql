-- SQL schema for `ClassEnrollment` table
CREATE TABLE IF NOT EXISTS `ClassEnrollments` (
  `id` TEXT PRIMARY KEY,
  `enrollmentDate` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `status` TEXT DEFAULT 'active',
  `studentId` TEXT,
  `classId` TEXT,
  `createdAt` DATETIME,
  `updatedAt` DATETIME
);
