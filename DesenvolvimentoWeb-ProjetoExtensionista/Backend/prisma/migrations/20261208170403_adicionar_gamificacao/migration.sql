/*
  Warnings:

  - You are about to drop the column `contribuicao` on the `usuarios` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `coleta_materiais` ADD COLUMN `pontos` INTEGER NOT NULL DEFAULT 10;

-- AlterTable
ALTER TABLE `usuarios` DROP COLUMN `contribuicao`;
