import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { getConnectionToken } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT ?? 3000;

  // Configuration du ValidationPipe global
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Supprime les propriétés non définies dans les DTOs
      forbidNonWhitelisted: true, // Rejette les requêtes avec des propriétés inconnues
      transform: true, // Transforme automatiquement les types
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Configuration CORS pour le frontend
  app.enableCors({
    origin: [
      process.env.FRONTEND_URL || 'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:5175',
    ],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  // Préfixe global pour l'API (optionnel)
  app.setGlobalPrefix('api');

  // Récupérer la connexion MongoDB
  try {
    const connection = app.get<Connection>(getConnectionToken());

    connection.on('connected', () => {
      console.log('✅ MongoDB connecté avec succès!');
      console.log(`📊 Base de données: ${connection.db?.databaseName}`);
    });

    connection.on('error', (err) => {
      console.error('❌ Erreur de connexion MongoDB:', err.message);
    });

    connection.on('disconnected', () => {
      console.log('⚠️ MongoDB déconnecté');
    });

    // Vérifier l'état de la connexion
    if (connection.readyState === 1) {
      console.log('✅ MongoDB déjà connecté');
      console.log(`📊 Base de données: ${connection.db?.databaseName}`);
    }
  } catch (error) {
    console.error('❌ Erreur lors de la récupération de la connexion MongoDB:', error);
  }

  await app.listen(port);
  console.log(`🚀 Application démarrée sur http://localhost:${port}/api`);
  console.log(`📚 Endpoints disponibles:`);
  console.log(`   POST   /api/auth/register`);
  console.log(`   POST   /api/auth/login`);
  console.log(`   GET    /api/auth/profile`);
  console.log(`   CRUD   /api/organisations`);
  console.log(`   CRUD   /api/utilisateurs`);
  console.log(`   CRUD   /api/projets`);
}
bootstrap();
