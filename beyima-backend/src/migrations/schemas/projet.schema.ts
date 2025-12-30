import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProjetDocument = Projet & Document;

@Schema({ timestamps: true })
export class Projet {
  @Prop({ required: true, trim: true })
  nom: string;

  @Prop({ trim: true })
  description?: string;

  @Prop({ 
    type: Types.ObjectId, 
    ref: 'Organisation', 
    required: true,
    index: true 
  })
  organisationId: Types.ObjectId;

  @Prop({ 
    type: String, 
    enum: ['en_attente', 'en_cours', 'termine', 'annule'], 
    default: 'en_attente' 
  })
  statut: string;

  @Prop({ 
    type: Types.ObjectId, 
    ref: 'Utilisateur', 
    required: true 
  })
  createdBy: Types.ObjectId;

  createdAt?: Date;
  updatedAt?: Date;
}

export const ProjetSchema = SchemaFactory.createForClass(Projet);

// Index critiques pour l'isolation multi-tenant
ProjetSchema.index({ organisationId: 1 }); // Index principal pour le filtrage multi-tenant
ProjetSchema.index({ organisationId: 1, statut: 1 }); // Index composé pour les requêtes filtrées
ProjetSchema.index({ organisationId: 1, createdAt: -1 }); // Pour trier par date

