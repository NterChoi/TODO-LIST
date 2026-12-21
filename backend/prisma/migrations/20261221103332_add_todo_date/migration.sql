/*
  Warnings:

  - Added the required column `date` to the `Todo` table without a default value. This is not possible if the table is not empty.

*/
-- 1. 일단 빈칸 허용으로 추가
ALTER TABLE `Todo` ADD COLUMN `date` DATE NULL;

-- 2. 기존 행은 만든 날짜로 채우기
UPDATE `TODO` SET `date` = DATE(`createdAt`);

-- 3. 다 채웠으니 필수로 바꾸기
ALTER TABLE `TODO` MODIFY `date` DATE NOT NULL;
