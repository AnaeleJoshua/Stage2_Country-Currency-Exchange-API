/*
  Warnings:

  - You are about to alter the column `estimated_gdp` on the `Country` table. The data in that column could be lost. The data in that column will be cast from `Int` to `Double`.
  - You are about to alter the column `exchange_rate` on the `Country` table. The data in that column could be lost. The data in that column will be cast from `Int` to `Double`.

*/
-- AlterTable
ALTER TABLE `Country` MODIFY `estimated_gdp` DOUBLE NULL,
    MODIFY `exchange_rate` DOUBLE NULL;
