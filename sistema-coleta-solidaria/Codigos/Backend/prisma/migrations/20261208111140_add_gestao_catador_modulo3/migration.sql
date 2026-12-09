-- AlterTable
ALTER TABLE `coleta_materiais` ADD COLUMN `peso_kg` DOUBLE NULL;

-- AlterTable
ALTER TABLE `coletas` ADD COLUMN `catador_id` INTEGER NULL,
    ADD COLUMN `concluida_em` DATETIME(3) NULL;

-- AddForeignKey
ALTER TABLE `coletas` ADD CONSTRAINT `coletas_catador_id_fkey` FOREIGN KEY (`catador_id`) REFERENCES `usuarios`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
