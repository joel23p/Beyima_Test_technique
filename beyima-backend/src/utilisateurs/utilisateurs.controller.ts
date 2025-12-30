import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { UtilisateursService } from './utilisateurs.service';
import { CreateUtilisateurDto } from './dto/create-utilisateur.dto';
import { UpdateUtilisateurDto } from './dto/update-utilisateur.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { CurrentUserData } from '../common/decorators/current-user.decorator';

@Controller('utilisateurs')
@UseGuards(JwtAuthGuard) // Toutes les routes sont protégées par JWT
export class UtilisateursController {
    constructor(private readonly utilisateursService: UtilisateursService) { }

    /**
     * POST /utilisateurs
     * Créer un nouvel utilisateur (admin de l'organisation)
     */
    @Post()
    create(@Body() createUtilisateurDto: CreateUtilisateurDto, @CurrentUser() user: CurrentUserData) {
        // Forcer l'organisation de l'utilisateur connecté si pas admin global
        if (user.role !== 'admin') {
            createUtilisateurDto.organisationId = user.organisationId;
        }
        return this.utilisateursService.create(createUtilisateurDto);
    }

    /**
     * GET /utilisateurs
     * Lister les utilisateurs de son organisation
     */
    @Get()
    findAll(@CurrentUser() user: CurrentUserData) {
        // Isolation multi-tenant : on ne voit que les utilisateurs de son organisation
        return this.utilisateursService.findByOrganisation(user.organisationId);
    }

    /**
     * GET /utilisateurs/:id
     * Récupérer un utilisateur par ID (doit appartenir à la même organisation)
     */
    @Get(':id')
    findOne(@Param('id') id: string, @CurrentUser() user: CurrentUserData) {
        return this.utilisateursService.findOne(id, user.organisationId);
    }

    /**
     * PATCH /utilisateurs/:id
     * Mettre à jour un utilisateur
     */
    @Patch(':id')
    update(
        @Param('id') id: string,
        @Body() updateUtilisateurDto: UpdateUtilisateurDto,
        @CurrentUser() user: CurrentUserData
    ) {
        return this.utilisateursService.update(id, updateUtilisateurDto, user.organisationId);
    }

    /**
     * DELETE /utilisateurs/:id
     * Supprimer un utilisateur
     */
    @Delete(':id')
    remove(@Param('id') id: string, @CurrentUser() user: CurrentUserData) {
        return this.utilisateursService.remove(id, user.organisationId);
    }
}
