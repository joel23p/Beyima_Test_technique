export interface Utilisateur {
  _id?: string;
  email: string;
  password: string;
  nom: string;
  prenom: string;
  organisationId: string; // Référence à Organisation
  role: 'admin' | 'user' | 'manager';
  createdAt?: Date;
  updatedAt?: Date;
}

