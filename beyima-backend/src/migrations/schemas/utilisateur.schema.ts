import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UtilisateurDocument = Utilisateur & Document;

@Schema({ timestamps: true })
export class Utilisateur {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true })
  password: string; // Sera hashé avec bcrypt

  @Prop({ required: true, trim: true })
  nom: string;

  @Prop({ required: true, trim: true })
  prenom: string;

  @Prop({ 
    type: Types.ObjectId, 
    ref: 'Organisation', 
    required: true,
    index: true 
  })
  organisationId: Types.ObjectId;

  @Prop({ 
    type: String, 
    enum: ['admin', 'user', 'manager'], 
    default: 'user' 
  })
  role: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export const UtilisateurSchema = SchemaFactory.createForClass(Utilisateur);

// Index pour améliorer les performances
UtilisateurSchema.index({ email: 1 });
UtilisateurSchema.index({ organisationId: 1 }); // Important pour l'isolation multi-tenant
UtilisateurSchema.index({ organisationId: 1, email: 1 }); // Index composé

