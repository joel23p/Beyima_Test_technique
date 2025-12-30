import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { Utilisateur, UtilisateurDocument } from '../migrations/schemas/utilisateur.schema';
import { Organisation, OrganisationDocument } from '../migrations/schemas/organisation.schema';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
    constructor(
        @InjectModel(Utilisateur.name) private utilisateurModel: Model<UtilisateurDocument>,
        @InjectModel(Organisation.name) private organisationModel: Model<OrganisationDocument>,
        private jwtService: JwtService,
    ) { }

    /**
     * Connexion d'un utilisateur
     */
    async login(loginDto: LoginDto): Promise<{ access_token: string; user: any }> {
        const { email, password } = loginDto;

        // Chercher l'utilisateur par email
        const utilisateur = await this.utilisateurModel.findOne({ email: email.toLowerCase() }).exec();

        if (!utilisateur) {
            throw new UnauthorizedException('Email ou mot de passe incorrect');
        }

        // Vérifier le mot de passe
        const isPasswordValid = await bcrypt.compare(password, utilisateur.password);

        if (!isPasswordValid) {
            throw new UnauthorizedException('Email ou mot de passe incorrect');
        }

        // Générer le token JWT
        const payload: JwtPayload = {
            sub: utilisateur._id.toString(),
            email: utilisateur.email,
            organisationId: utilisateur.organisationId.toString(),
            role: utilisateur.role,
        };

        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: utilisateur._id,
                email: utilisateur.email,
                nom: utilisateur.nom,
                prenom: utilisateur.prenom,
                role: utilisateur.role,
                organisationId: utilisateur.organisationId,
            },
        };
    }

    /**
     * Inscription d'un nouvel utilisateur
     */
    async register(registerDto: RegisterDto): Promise<{ access_token: string; user: any }> {
        const { email, password, nom, prenom, organisationId, organisationNom, role } = registerDto;

        // Vérifier si l'email existe déjà
        const existingUser = await this.utilisateurModel.findOne({ email: email.toLowerCase() }).exec();

        if (existingUser) {
            throw new ConflictException('Cet email est déjà utilisé');
        }

        let orgId: Types.ObjectId;

        // Soit on rejoint une organisation existante, soit on en crée une nouvelle
        if (organisationId) {
            // Vérifier que l'organisation existe
            const organisation = await this.organisationModel.findById(organisationId).exec();
            if (!organisation) {
                throw new BadRequestException('Organisation introuvable');
            }
            orgId = new Types.ObjectId(organisationId);
        } else if (organisationNom) {
            // Créer une nouvelle organisation
            const newOrganisation = new this.organisationModel({
                nom: organisationNom,
                email: email.toLowerCase(),
            });
            const savedOrg = await newOrganisation.save();
            orgId = savedOrg._id as Types.ObjectId;
        } else {
            throw new BadRequestException('Vous devez fournir un organisationId ou un organisationNom');
        }

        // Hasher le mot de passe
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Créer l'utilisateur
        const newUtilisateur = new this.utilisateurModel({
            email: email.toLowerCase(),
            password: hashedPassword,
            nom,
            prenom,
            organisationId: orgId,
            role: role || 'user',
        });

        const savedUser = await newUtilisateur.save();

        // Générer le token JWT
        const payload: JwtPayload = {
            sub: savedUser._id.toString(),
            email: savedUser.email,
            organisationId: savedUser.organisationId.toString(),
            role: savedUser.role,
        };

        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: savedUser._id,
                email: savedUser.email,
                nom: savedUser.nom,
                prenom: savedUser.prenom,
                role: savedUser.role,
                organisationId: savedUser.organisationId,
            },
        };
    }

    /**
     * Récupérer le profil de l'utilisateur connecté
     */
    async getProfile(userId: string): Promise<any> {
        const utilisateur = await this.utilisateurModel
            .findById(userId)
            .select('-password')
            .populate('organisationId', 'nom email')
            .exec();

        if (!utilisateur) {
            throw new UnauthorizedException('Utilisateur non trouvé');
        }

        return utilisateur;
    }
}
