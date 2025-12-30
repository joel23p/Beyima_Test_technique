import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Organisation, OrganisationDocument } from '../migrations/schemas/organisation.schema';
import { CreateOrganisationDto } from './dto/create-organisation.dto';
import { UpdateOrganisationDto } from './dto/update-organisation.dto';

@Injectable()
export class OrganisationsService {
    constructor(
        @InjectModel(Organisation.name) private organisationModel: Model<OrganisationDocument>,
    ) { }

    /**
     * Créer une nouvelle organisation
     */
    async create(createOrganisationDto: CreateOrganisationDto): Promise<Organisation> {
        // Vérifier si l'email existe déjà
        const existing = await this.organisationModel.findOne({
            email: createOrganisationDto.email.toLowerCase()
        }).exec();

        if (existing) {
            throw new ConflictException('Une organisation avec cet email existe déjà');
        }

        const newOrganisation = new this.organisationModel({
            ...createOrganisationDto,
            email: createOrganisationDto.email.toLowerCase(),
        });

        return newOrganisation.save();
    }

    /**
     * Lister toutes les organisations
     */
    async findAll(): Promise<Organisation[]> {
        return this.organisationModel.find().sort({ createdAt: -1 }).exec();
    }

    /**
     * Trouver une organisation par ID
     */
    async findOne(id: string): Promise<Organisation> {
        const organisation = await this.organisationModel.findById(id).exec();

        if (!organisation) {
            throw new NotFoundException(`Organisation avec l'ID ${id} introuvable`);
        }

        return organisation;
    }

    /**
     * Mettre à jour une organisation
     */
    async update(id: string, updateOrganisationDto: UpdateOrganisationDto): Promise<Organisation> {
        // Si l'email est mis à jour, vérifier qu'il n'existe pas déjà
        if (updateOrganisationDto.email) {
            const existing = await this.organisationModel.findOne({
                email: updateOrganisationDto.email.toLowerCase(),
                _id: { $ne: id }
            }).exec();

            if (existing) {
                throw new ConflictException('Cet email est déjà utilisé par une autre organisation');
            }

            updateOrganisationDto.email = updateOrganisationDto.email.toLowerCase();
        }

        const updated = await this.organisationModel.findByIdAndUpdate(
            id,
            { $set: updateOrganisationDto },
            { new: true, runValidators: true }
        ).exec();

        if (!updated) {
            throw new NotFoundException(`Organisation avec l'ID ${id} introuvable`);
        }

        return updated;
    }

    /**
     * Supprimer une organisation
     */
    async remove(id: string): Promise<{ message: string }> {
        const result = await this.organisationModel.findByIdAndDelete(id).exec();

        if (!result) {
            throw new NotFoundException(`Organisation avec l'ID ${id} introuvable`);
        }

        return { message: 'Organisation supprimée avec succès' };
    }
}
