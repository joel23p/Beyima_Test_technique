import { IsEmail, IsString, MinLength, IsOptional, IsEnum } from 'class-validator';

export class RegisterDto {
    @IsEmail({}, { message: 'Email invalide' })
    email: string;

    @IsString()
    @MinLength(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' })
    password: string;

    @IsString()
    nom: string;

    @IsString()
    prenom: string;

    // Pour l'inscription, on peut soit rejoindre une organisation existante, soit en créer une nouvelle
    @IsOptional()
    @IsString()
    organisationId?: string;

    // Si pas d'organisationId, on crée une nouvelle organisation avec ce nom
    @IsOptional()
    @IsString()
    organisationNom?: string;

    @IsOptional()
    @IsEnum(['admin', 'user', 'manager'], { message: 'Le rôle doit être admin, user ou manager' })
    role?: string;
}
