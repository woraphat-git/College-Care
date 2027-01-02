-- =============================================================================
-- College Care - Master Seed Data (Optional)
-- ข้อมูลเริ่มต้นสำหรับหมวดหมู่ปัญหา อาคาร และห้อง (ไม่มีรหัสผ่านหรือผู้ใช้จำลอง)
-- =============================================================================

USE `college_care`;

-- หมวดหมู่ปัญหา IT
INSERT INTO `categories` (`slug`, `name`, `description`, `icon`, `is_active`) VALUES
  ('computer', 'คอมพิวเตอร์', 'คอมพิวเตอร์เปิดไม่ติด หน้าจอเสีย คีย์บอร์ด/เมาส์ชำรุด', 'monitor', 1),
  ('network', 'อินเทอร์เน็ต / Wi-Fi', 'สัญญาณ Wi-Fi ขัดข้อง สาย LAN ใช้งานไม่ได้', 'wifi', 1),
  ('printer', 'เครื่องพิมพ์เอกสาร', 'เครื่องปริ้นไม่ออก หมึกหมด กระดาษติด', 'printer', 1),
  ('av', 'โปรเจกเตอร์ / อุปกรณ์โสตฯ', 'โปรเจกเตอร์ไม่ติด เครื่องเสียงหรือสาย HDMI มีปัญหา', 'projector', 1),
  ('software', 'ซอฟต์แวร์ / ระบบสารสนเทศ', 'โปรแกรมค้าง เข้าใช้งานระบบวิทยาลัยไม่ได้', 'code', 1),
  ('other', 'อื่นๆ', 'ปัญหา IT อื่นๆ ที่ไม่อยู่ในหมวดหมู่ข้างต้น', 'more', 1)
ON DUPLICATE KEY UPDATE
  `description` = VALUES(`description`),
  `icon` = VALUES(`icon`),
  `is_active` = VALUES(`is_active`);

-- อาคาร
INSERT INTO `buildings` (`name`, `description`, `is_active`) VALUES
  ('อาคาร 1', 'อาคารเรียนรวม 1', 1),
  ('อาคาร 2', 'อาคารเรียนรวม 2', 1),
  ('อาคาร 3', 'อาคารปฏิบัติการ', 1),
  ('อาคารคอมพิวเตอร์', 'ศูนย์คอมพิวเตอร์และห้องแล็บ', 1),
  ('อาคารอำนวยการ', 'สำนักงานและห้องประชุม', 1)
ON DUPLICATE KEY UPDATE
  `description` = VALUES(`description`),
  `is_active` = VALUES(`is_active`);

-- ห้อง (อ้างอิง building_id จากชื่ออาคาร)
INSERT INTO `rooms` (`building_id`, `name`, `floor`, `is_active`)
SELECT b.id, r.room_name, r.floor, 1
FROM `buildings` b
JOIN (
  SELECT 'อาคาร 1' AS building_name, '101' AS room_name, '1' AS floor UNION ALL
  SELECT 'อาคาร 1', '102', '1' UNION ALL
  SELECT 'อาคาร 1', '103', '1' UNION ALL
  SELECT 'อาคาร 1', '104', '1' UNION ALL
  SELECT 'อาคาร 1', '201', '2' UNION ALL
  SELECT 'อาคาร 1', '202', '2' UNION ALL
  SELECT 'อาคาร 2', '201', '2' UNION ALL
  SELECT 'อาคาร 2', '202', '2' UNION ALL
  SELECT 'อาคาร 2', '203', '2' UNION ALL
  SELECT 'อาคาร 2', '204', '2' UNION ALL
  SELECT 'อาคาร 2', '301', '3' UNION ALL
  SELECT 'อาคาร 3', '301', '3' UNION ALL
  SELECT 'อาคาร 3', '302', '3' UNION ALL
  SELECT 'อาคาร 3', '303', '3' UNION ALL
  SELECT 'อาคาร 3', '304', '3' UNION ALL
  SELECT 'อาคารคอมพิวเตอร์', 'COM-1', '1' UNION ALL
  SELECT 'อาคารคอมพิวเตอร์', 'COM-2', '2' UNION ALL
  SELECT 'อาคารคอมพิวเตอร์', 'COM-3', '2' UNION ALL
  SELECT 'อาคารคอมพิวเตอร์', 'Lab Network', '3' UNION ALL
  SELECT 'อาคารอำนวยการ', 'ห้องธุรการ', '1' UNION ALL
  SELECT 'อาคารอำนวยการ', 'ห้องประชุมใหญ่', '2' UNION ALL
  SELECT 'อาคารอำนวยการ', 'ห้องพักครู', '2'
) r ON b.name = r.building_name
ON DUPLICATE KEY UPDATE
  `floor` = VALUES(`floor`),
  `is_active` = VALUES(`is_active`);
