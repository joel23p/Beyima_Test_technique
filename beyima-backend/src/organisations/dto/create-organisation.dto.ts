import { IsString, IsEmail, IsOptional } from 'class-validator';

export class CreateOrganisationDto {
    @IsString()
    nom: string;

    @IsEmail()
    email: string;

    @IsOptional()
    @IsString()
    telephone?: string;

    @IsOptional()
    @IsString()
    adresse?: string;
}
