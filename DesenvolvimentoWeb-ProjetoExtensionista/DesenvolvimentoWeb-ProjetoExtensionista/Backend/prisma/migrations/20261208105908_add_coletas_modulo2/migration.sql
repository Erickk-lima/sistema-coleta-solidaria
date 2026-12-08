-- CreateTable
CREATE TABLE `coletas` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `morador_id` INTEGER NOT NULL,
    `endereco` VARCHAR(255) NOT NULL,
    `bairro` VARCHAR(100) NOT NULL,
    `data_preferida` DATE NOT NULL,
    `horario_preferido` VARCHAR(40) NOT NULL,
    `status` ENUM('PENDENTE', 'ACEITA', 'CONCLUIDA', 'CANCELADA') NOT NULL DEFAULT 'PENDENTE',
    `criado_em` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `atualizado_em` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `coleta_materiais` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `coleta_id` INTEGER NOT NULL,
    `material` ENUM('PLASTICO', 'PAPEL', 'VIDRO', 'METAL', 'ELETRONICO') NOT NULL,

    UNIQUE INDEX `coleta_materiais_coleta_id_material_key`(`coleta_id`, `material`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `coletas` ADD CONSTRAINT `coletas_morador_id_fkey` FOREIGN KEY (`morador_id`) REFERENCES `usuarios`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `coleta_materiais` ADD CONSTRAINT `coleta_materiais_coleta_id_fkey` FOREIGN KEY (`coleta_id`) REFERENCES `coletas`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
