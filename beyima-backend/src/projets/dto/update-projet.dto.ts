import { IsString, IsOptional, IsEnum } from 'class-validator';

export class UpdateProjetDto {
    @IsOptional()
    @IsString()
    nom?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsEnum(['en_attente', 'en_cours', 'termine', 'annule'], {
        message: 'Le statut doit être en_attente, en_cours, termine ou annule',
    })
    statut?: string;
}
