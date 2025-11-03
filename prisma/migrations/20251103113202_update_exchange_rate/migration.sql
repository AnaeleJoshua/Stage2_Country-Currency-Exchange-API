/*
  Warnings:

  - You are about to drop the column `currencyCode` on the `Country` table. All the data in the column will be lost.
  - You are about to alter the column `exchange_rate` on the `Country` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Int`.
  - Added the required column `currency_code` to the `Country` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `Country` DROP COLUMN `currencyCode`,
    ADD COLUMN `currency_code` VARCHAR(191) NOT NULL,
    MODIFY `exchange_rate` INTEGER NOT NULL;
