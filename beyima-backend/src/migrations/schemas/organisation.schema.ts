import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type OrganisationDocument = Organisation & Document;

@Schema({ timestamps: true })
export class Organisation {
  @Prop({ required: true, trim: true })
  nom: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ trim: true })
  telephone?: string;

  @Prop({ trim: true })
  adresse?: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export const OrganisationSchema = SchemaFactory.createForClass(Organisation);

// Index pour améliorer les performances de recherche
OrganisationSchema.index({ email: 1 });
OrganisationSchema.index({ nom: 1 });

