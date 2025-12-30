import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UtilisateursService } from './utilisateurs/utilisateurs.service';
import { OrganisationsService } from './organisations/organisations.service';
import { ProjetsService } from './projets/projets.service';
import { CreateOrganisationDto } from './organisations/dto/create-organisation.dto';
import { CreateUtilisateurDto } from './utilisateurs/dto/create-utilisateur.dto';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);

    const orgService = app.get(OrganisationsService);
    const userService = app.get(UtilisateursService); // Attention: le service a besoin de modifications pour seed car il check l'org
    // Pour faire simple et propre, on va utiliser les modèles Mongoose directement si possible, 
    // ou adapter l'appel.
    // Mais mes services ont des dépendances d'isolation.
    // Le plus simple pour un seed "propre" qui respecte ma logique est de passer par les Services 
    // mais en simulant le contexte ou en utilisant les Modeles injectés.

    // Attends, je ne peux pas accéder aux modèles facilement sans les exporter.
    // Je vais utiliser les services, mais attention : UtilisateursService.create hash le password ? OUI.
    // Mais il a besoin de DTO.

    console.log('🌱 Début du seeding...');

    try {
        // 1. Créer Organisation
        console.log('🏢 Création Organisation...');
        const orgDto: CreateOrganisationDto = {
            nom: 'Beyima Demo',
            email: 'contact@beyima-demo.com',
            telephone: '770000000',
            adresse: 'Dakar, Sénégal'
        };

        // Vérifier si existe déjà (pour éviter doublons si on relance)
        let org = (await orgService.findAll()).find(o => o.email === orgDto.email);
        if (!org) {
            org = await orgService.create(orgDto);
            console.log('✅ Organisation créée:', org.nom);
        } else {
            console.log('ℹ️ Organisation existe déjà:', org.nom);
        }

        // 2. Créer Admin
        console.log('👤 Création Admin...');
        const adminEmail = 'admin@beyima.com';
        const password = 'password123';

        // On cherche d'abord par mail
        let admin: any = await userService.findByEmail(adminEmail);

        if (!admin) {
            const adminDto: CreateUtilisateurDto = {
                nom: 'Beyima',
                prenom: 'Admin',
                email: adminEmail,
                password: password,
                role: 'admin',
                organisationId: (org as any)._id.toString()
            };

            admin = await userService.create(adminDto);
            console.log('✅ Admin créé:', adminEmail);
        } else {
            console.log('ℹ️ Admin existe déjà:', adminEmail);
        }

        // 3. Créer des Projets
        console.log('📁 Création Projets...');
        const projetsService = app.get(ProjetsService);
        const orgId = (org as any)._id.toString();
        const adminId = (admin as any)._id.toString();

        const existingProjets = await projetsService.findAll(orgId);

        if (existingProjets.length === 0) {
            const projet1 = { nom: 'Site E-commerce', description: 'Refonte du site web client', statut: 'en_cours' };
            const projet2 = { nom: 'App Mobile v2', description: 'Intégration Orange Money', statut: 'en_attente' };
            const projet3 = { nom: 'Migration Cloud', description: 'Passage sur AWS', statut: 'termine' };

            await projetsService.create(projet1, orgId, adminId);
            await projetsService.create(projet2, orgId, adminId);
            await projetsService.create(projet3, orgId, adminId);
            console.log('✅ 3 Projets de démo créés');
        } else {
            console.log('ℹ️ Projets existent déjà');
        }

        console.log('\n🎉 SEED TERMINÉ AVEC SUCCÈS !');
        console.log('-------------------------------------------');
        console.log('📧 Email    : admin@beyima.com');
        console.log('🔑 Password : password123');
        console.log('-------------------------------------------');

    } catch (error) {
        console.error('❌ Erreur seeding:', error);
    } finally {
        await app.close();
    }
}

bootstrap();
