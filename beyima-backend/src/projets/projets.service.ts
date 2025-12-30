import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Projet, ProjetDocument } from '../migrations/schemas/projet.schema';
import { CreateProjetDto } from './dto/create-projet.dto';
import { UpdateProjetDto } from './dto/update-projet.dto';

@Injectable()
export class ProjetsService {
    constructor(
        @InjectModel(Projet.name) private projetModel: Model<ProjetDocument>,
    ) { }

    /**
     * Créer un nouveau projet
     * L'organisationId et createdBy sont injectés depuis le token JWT
     */
    async create(createProjetDto: CreateProjetDto, organisationId: string, userId: string): Promise<Projet> {
        const newProjet = new this.projetModel({
            ...createProjetDto,
            organisationId: new Types.ObjectId(organisationId),
            createdBy: new Types.ObjectId(userId),
        });

        return newProjet.save();
    }

    /**
     * Lister tous les projets d'une organisation (isolation multi-tenant)
     */
    async findAll(organisationId: string): Promise<Projet[]> {
        return this.projetModel
            .find({ organisationId: new Types.ObjectId(organisationId) })
            .populate('createdBy', 'nom prenom email')
            .sort({ createdAt: -1 })
            .exec();
    }

    /**
     * Lister les projets par statut (avec isolation multi-tenant)
     */
    async findByStatut(organisationId: string, statut: string): Promise<Projet[]> {
        return this.projetModel
            .find({
                organisationId: new Types.ObjectId(organisationId),
                statut
            })
            .populate('createdBy', 'nom prenom email')
            .sort({ createdAt: -1 })
            .exec();
    }

    /**
     * Trouver un projet par ID (avec vérification multi-tenant)
     */
    async findOne(id: string, organisationId: string): Promise<Projet> {
        const projet = await this.projetModel
            .findById(id)
            .populate('createdBy', 'nom prenom email')
            .populate('organisationId', 'nom email')
            .exec();

        if (!projet) {
            throw new NotFoundException(`Projet avec l'ID ${id} introuvable`);
        }

        // Vérification multi-tenant
        if (projet.organisationId.toString() !== organisationId) {
            throw new ForbiddenException('Accès non autorisé à ce projet');
        }

        return projet;
    }

    /**
     * Mettre à jour un projet (avec vérification multi-tenant)
     */
    async update(id: string, updateProjetDto: UpdateProjetDto, organisationId: string): Promise<Projet> {
        // Vérifier que le projet appartient à l'organisation
        const projet = await this.projetModel.findById(id).exec();

        if (!projet) {
            throw new NotFoundException(`Projet avec l'ID ${id} introuvable`);
        }

        if (projet.organisationId.toString() !== organisationId) {
            throw new ForbiddenException('Accès non autorisé à ce projet');
        }

        const updated = await this.projetModel.findByIdAndUpdate(
            id,
            { $set: updateProjetDto },
            { new: true, runValidators: true }
        )
            .populate('createdBy', 'nom prenom email')
            .exec();

        return updated!;
    }

    /**
     * Supprimer un projet (avec vérification multi-tenant)
     */
    async remove(id: string, organisationId: string): Promise<{ message: string }> {
        const projet = await this.projetModel.findById(id).exec();

        if (!projet) {
            throw new NotFoundException(`Projet avec l'ID ${id} introuvable`);
        }

        if (projet.organisationId.toString() !== organisationId) {
            throw new ForbiddenException('Accès non autorisé à ce projet');
        }

        await this.projetModel.findByIdAndDelete(id).exec();

        return { message: 'Projet supprimé avec succès' };
    }

    /**
     * Statistiques des projets par organisation
     */
    async getStats(organisationId: string): Promise<any> {
        const stats = await this.projetModel.aggregate([
            { $match: { organisationId: new Types.ObjectId(organisationId) } },
            {
                $group: {
                    _id: '$statut',
                    count: { $sum: 1 }
                }
            }
        ]);

        const total = await this.projetModel.countDocuments({
            organisationId: new Types.ObjectId(organisationId)
        });

        return {
            total,
            parStatut: stats.reduce((acc, curr) => {
                acc[curr._id] = curr.count;
                return acc;
            }, {} as Record<string, number>)
        };
    }
}
