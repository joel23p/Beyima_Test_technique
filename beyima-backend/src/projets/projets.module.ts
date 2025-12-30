import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProjetsController } from './projets.controller';
import { ProjetsService } from './projets.service';
import {Projet, ProjetSchema} from "../migrations/schemas/projet.schema";


@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Projet.name, schema: ProjetSchema }
    ])
  ],
  controllers: [ProjetsController],
  providers: [ProjetsService],
  exports: [ProjetsService, MongooseModule]
})
export class ProjetsModule {}
