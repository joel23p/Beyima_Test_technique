import { IsEmail, IsOptional, IsString, IsEnum } from 'class-validator';

// DTO pour mise à jour - permet email, nom, prenom, role mais pas password ni organisationId
export class UpdateUtilisateurDto {
    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsString()
    nom?: string;

    @IsOptional()
    @IsString()
    prenom?: string;

    @IsOptional()
    @IsEnum(['admin', 'user', 'manager'], { message: 'Le rôle doit être admin, user ou manager' })
    role?: string;
}
