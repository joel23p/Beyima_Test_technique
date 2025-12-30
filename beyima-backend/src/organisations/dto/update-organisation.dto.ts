import { IsString, IsEmail, IsOptional } from 'class-validator';

export class UpdateOrganisationDto {
    @IsOptional()
    @IsString()
    nom?: string;

    @IsOptional()
    @IsEmail()
    email?: string;

    @IsOptional()
    @IsString()
    telephone?: string;

    @IsOptional()
    @IsString()
    adresse?: string;
}
