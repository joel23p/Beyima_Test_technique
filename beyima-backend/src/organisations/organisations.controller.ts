import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { OrganisationsService } from './organisations.service';
import { CreateOrganisationDto } from './dto/create-organisation.dto';
import { UpdateOrganisationDto } from './dto/update-organisation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('organisations')
@UseGuards(JwtAuthGuard) // Toutes les routes sont protégées par JWT
export class OrganisationsController {
    constructor(private readonly organisationsService: OrganisationsService) { }

    /**
     * POST /organisations
     * Créer une nouvelle organisation
     */
    @Post()
    create(@Body() createOrganisationDto: CreateOrganisationDto) {
        return this.organisationsService.create(createOrganisationDto);
    }

    /**
     * GET /organisations
     * Lister toutes les organisations
     */
    @Get()
    findAll() {
        return this.organisationsService.findAll();
    }

    /**
     * GET /organisations/:id
     * Récupérer une organisation par ID
     */
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.organisationsService.findOne(id);
    }

    /**
     * PATCH /organisations/:id
     * Mettre à jour une organisation
     */
    @Patch(':id')
    update(@Param('id') id: string, @Body() updateOrganisationDto: UpdateOrganisationDto) {
        return this.organisationsService.update(id, updateOrganisationDto);
    }

    /**
     * DELETE /organisations/:id
     * Supprimer une organisation
     */
    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.organisationsService.remove(id);
    }
}
