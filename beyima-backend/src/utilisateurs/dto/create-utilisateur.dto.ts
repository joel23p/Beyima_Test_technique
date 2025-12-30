import { IsString, IsEmail, IsOptional, IsEnum, MinLength } from 'class-validator';

export class CreateUtilisateurDto {
    @IsEmail()
    email: string;

    @IsString()
    @MinLength(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' })
    password: string;

    @IsString()
    nom: string;

    @IsString()
    prenom: string;

    @IsString()
    organisationId: string;

    @IsOptional()
    @IsEnum(['admin', 'user', 'manager'], { message: 'Le rôle doit être admin, user ou manager' })
    role?: string;
}
