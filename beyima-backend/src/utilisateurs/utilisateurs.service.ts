import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { Utilisateur, UtilisateurDocument } from '../migrations/schemas/utilisateur.schema';
import { CreateUtilisateurDto } from './dto/create-utilisateur.dto';
import { UpdateUtilisateurDto } from './dto/update-utilisateur.dto';

@Injectable()
export class UtilisateursService {
    constructor(
        @InjectModel(Utilisateur.name) private utilisateurModel: Model<UtilisateurDocument>,
    ) { }

    /**
     * Créer un nouvel utilisateur
     */
    async create(createUtilisateurDto: CreateUtilisateurDto): Promise<Utilisateur> {
        const { email, password, ...rest } = createUtilisateurDto;

        // Vérifier si l'email existe déjà
        const existing = await this.utilisateurModel.findOne({
            email: email.toLowerCase()
        }).exec();

        if (existing) {
            throw new ConflictException('Cet email est déjà utilisé');
        }

        // Hasher le mot de passe
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const newUtilisateur = new this.utilisateurModel({
            ...rest,
            email: email.toLowerCase(),
            password: hashedPassword,
            organisationId: new Types.ObjectId(createUtilisateurDto.organisationId),
        });

        return newUtilisateur.save();
    }

    /**
     * Lister tous les utilisateurs (admin uniquement)
     */
    async findAll(): Promise<Utilisateur[]> {
        return this.utilisateurModel
            .find()
            .select('-password')
            .populate('organisationId', 'nom email')
            .sort({ createdAt: -1 })
            .exec();
    }

    /**
     * Lister les utilisateurs d'une organisation (isolation multi-tenant)
     */
    async findByOrganisation(organisationId: string): Promise<Utilisateur[]> {
        return this.utilisateurModel
            .find({ organisationId: new Types.ObjectId(organisationId) })
            .select('-password')
            .sort({ createdAt: -1 })
            .exec();
    }

    /**
     * Trouver un utilisateur par ID
     */
    async findOne(id: string, organisationId?: string): Promise<Utilisateur> {
        const utilisateur = await this.utilisateurModel
            .findById(id)
            .select('-password')
            .populate('organisationId', 'nom email')
            .exec();

        if (!utilisateur) {
            throw new NotFoundException(`Utilisateur avec l'ID ${id} introuvable`);
        }

        // Vérification multi-tenant si organisationId fourni
        if (organisationId && utilisateur.organisationId.toString() !== organisationId) {
            throw new ForbiddenException('Accès non autorisé à cet utilisateur');
        }

        return utilisateur;
    }

    /**
     * Trouver un utilisateur par email
     */
    async findByEmail(email: string): Promise<Utilisateur | null> {
        return this.utilisateurModel
            .findOne({ email: email.toLowerCase() })
            .exec();
    }

    /**
     * Mettre à jour un utilisateur
     */
    async update(id: string, updateUtilisateurDto: UpdateUtilisateurDto, organisationId?: string): Promise<Utilisateur> {
        // Vérifier que l'utilisateur appartient à l'organisation
        const utilisateur = await this.utilisateurModel.findById(id).exec();

        if (!utilisateur) {
            throw new NotFoundException(`Utilisateur avec l'ID ${id} introuvable`);
        }

        if (organisationId && utilisateur.organisationId.toString() !== organisationId) {
            throw new ForbiddenException('Accès non autorisé à cet utilisateur');
        }

        // Si l'email est mis à jour, vérifier qu'il n'existe pas déjà
        if (updateUtilisateurDto.email) {
            const existing = await this.utilisateurModel.findOne({
                email: updateUtilisateurDto.email.toLowerCase(),
                _id: { $ne: id }
            }).exec();

            if (existing) {
                throw new ConflictException('Cet email est déjà utilisé');
            }

            updateUtilisateurDto.email = updateUtilisateurDto.email.toLowerCase();
        }

        const updated = await this.utilisateurModel.findByIdAndUpdate(
            id,
            { $set: updateUtilisateurDto },
            { new: true, runValidators: true }
        )
            .select('-password')
            .exec();

        return updated!;
    }

    /**
     * Supprimer un utilisateur
     */
    async remove(id: string, organisationId?: string): Promise<{ message: string }> {
        const utilisateur = await this.utilisateurModel.findById(id).exec();

        if (!utilisateur) {
            throw new NotFoundException(`Utilisateur avec l'ID ${id} introuvable`);
        }

        if (organisationId && utilisateur.organisationId.toString() !== organisationId) {
            throw new ForbiddenException('Accès non autorisé à cet utilisateur');
        }

        await this.utilisateurModel.findByIdAndDelete(id).exec();

        return { message: 'Utilisateur supprimé avec succès' };
    }
}
