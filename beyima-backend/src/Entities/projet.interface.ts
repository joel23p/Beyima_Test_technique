export interface Projet {
  _id?: string;
  nom: string;
  description?: string;
  organisationId: string; // Référence à Organisation (critique pour multi-tenant)
  statut: 'en_attente' | 'en_cours' | 'termine' | 'annule';
  createdBy: string; // Référence à Utilisateur
  createdAt?: Date;
  updatedAt?: Date;
}

