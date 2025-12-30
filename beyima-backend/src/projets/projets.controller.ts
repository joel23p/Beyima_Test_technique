import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ProjetsService } from './projets.service';
import { CreateProjetDto } from './dto/create-projet.dto';
import { UpdateProjetDto } from './dto/update-projet.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { CurrentUserData } from '../common/decorators/current-user.decorator';

@Controller('projets')
@UseGuards(JwtAuthGuard) // Toutes les routes sont protégées par JWT
export class ProjetsController {
    constructor(private readonly projetsService: ProjetsService) { }

    /**
     * POST /projets
     * Créer un nouveau projet (automatiquement lié à l'organisation de l'utilisateur)
     */
    @Post()
    create(@Body() createProjetDto: CreateProjetDto, @CurrentUser() user: CurrentUserData) {
        return this.projetsService.create(createProjetDto, user.organisationId, user.userId);
    }

    /**
     * GET /projets
     * Lister tous les projets de son organisation
     * Optionnel: ?statut=en_cours pour filtrer
     */
    @Get()
    findAll(@CurrentUser() user: CurrentUserData, @Query('statut') statut?: string) {
        if (statut) {
            return this.projetsService.findByStatut(user.organisationId, statut);
        }
        return this.projetsService.findAll(user.organisationId);
    }

    /**
     * GET /projets/stats
     * Statistiques des projets de son organisation
     */
    @Get('stats')
    getStats(@CurrentUser() user: CurrentUserData) {
        return this.projetsService.getStats(user.organisationId);
    }

    /**
     * GET /projets/:id
     * Récupérer un projet par ID (doit appartenir à la même organisation)
     */
    @Get(':id')
    findOne(@Param('id') id: string, @CurrentUser() user: CurrentUserData) {
        return this.projetsService.findOne(id, user.organisationId);
    }

    /**
     * PATCH /projets/:id
     * Mettre à jour un projet
     */
    @Patch(':id')
    update(
        @Param('id') id: string,
        @Body() updateProjetDto: UpdateProjetDto,
        @CurrentUser() user: CurrentUserData
    ) {
        return this.projetsService.update(id, updateProjetDto, user.organisationId);
    }

    /**
     * DELETE /projets/:id
     * Supprimer un projet
     */
    @Delete(':id')
    remove(@Param('id') id: string, @CurrentUser() user: CurrentUserData) {
        return this.projetsService.remove(id, user.organisationId);
    }
}
