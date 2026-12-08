-- AlterTable
ALTER TABLE `coleta_materiais` MODIFY `peso_kg` DECIMAL(10, 2) NULL;

-- AlterTable
ALTER TABLE `usuarios` ADD COLUMN `contribuicao` DECIMAL(10, 2) NULL;
