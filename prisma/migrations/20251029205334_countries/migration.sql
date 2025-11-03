/*
  Warnings:

  - You are about to drop the column `currencyId` on the `Country` table. All the data in the column will be lost.
  - You are about to drop the column `flag` on the `Country` table. All the data in the column will be lost.
  - You are about to drop the `Currency` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ExchangeRate` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `currencyCode` to the `Country` table without a default value. This is not possible if the table is not empty.
  - Added the required column `exchange_rate` to the `Country` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `Country` DROP FOREIGN KEY `Country_currencyId_fkey`;

-- DropForeignKey
ALTER TABLE `ExchangeRate` DROP FOREIGN KEY `ExchangeRate_currencyId_fkey`;

-- DropIndex
DROP INDEX `Country_currencyId_fkey` ON `Country`;

-- AlterTable
ALTER TABLE `Country` DROP COLUMN `currencyId`,
    DROP COLUMN `flag`,
    ADD COLUMN `currencyCode` VARCHAR(191) NOT NULL,
    ADD COLUMN `estimated_gdp` INTEGER NULL,
    ADD COLUMN `exchange_rate` VARCHAR(191) NOT NULL,
    ADD COLUMN `flag_url` VARCHAR(191) NULL,
    ADD COLUMN `last_refreshed_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- DropTable
DROP TABLE `Currency`;

-- DropTable
DROP TABLE `ExchangeRate`;
