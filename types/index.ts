// ============================================================
// ACOGEMA — Types TypeScript
// ============================================================

export interface Lieu {
  id: string
  nom: string
  agence: string | null
  telephone: string | null
  email: string
  siege: string
  tarif_bp: number
  tarif_bs: number
  created_at: string
  updated_at: string
}

export interface Client {
  id: string
  lieu_id: string
  ref_client: string
  code_client: string | null
  nom: string
  prenom: string | null
  adresse: string | null
  fokontany: string | null
  categorie: 'BP' | 'BS'
  ref_compteur: string | null
  solvable: boolean
  actif: boolean
  created_at: string
  updated_at: string
  // Relations
  lieux?: Lieu
}

export interface Releve {
  id: string
  client_id: string
  lieu_id: string
  mois: number
  annee: number
  ancien_index: number
  nouvel_index: number
  consommation: number
  saisi_par: string | null
  created_at: string
  // Relations
  clients?: Client
  lieux?: Lieu
}

export interface Facture {
  id: string
  numero_facture: string
  releve_id: string | null
  client_id: string
  lieu_id: string
  mois: number
  annee: number
  ancien_index: number
  nouvel_index: number
  consommation: number
  categorie: 'BP' | 'BS'
  prix_unitaire: number
  consommation_ht: number
  redevance_renouvellement: number
  redevance_assainissement: number
  redevance_branchement_social: number
  taxe_communale: number
  compte_commun: number
  location_compteur: number
  sur_consommation_base: number
  sur_consommation_montant: number
  total_ttc: number
  date_emission: string
  date_limite_paiement: string | null
  statut: 'émis' | 'payé' | 'en_retard' | 'annulé'
  saisi_par: string | null
  created_at: string
  updated_at: string
  // Relations
  clients?: Client
  lieux?: Lieu
}

export interface Profil {
  id: string
  nom: string | null
  prenom: string | null
  role: 'admin' | 'superviseur' | 'agent'
  lieu_id: string | null
  actif: boolean
  created_at: string
  // Relations
  lieux?: Lieu
}

// ── Constantes ───────────────────────────────────────────────
export const MOIS_NOMS = [
  '', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
]

export const LIEUX_DEFAUT = [
  { nom: 'BEFORONA',        tarif_bp: 1400, tarif_bs: 1000 },
  { nom: 'AMBOHITSIMANOVA', tarif_bp: 1500, tarif_bs: 1200 },
  { nom: 'AMBOHIMANAMBOLA', tarif_bp: 1700, tarif_bs: 1500 },
  { nom: 'AMBATOMARINA',    tarif_bp: 1500, tarif_bs: 1200 },
]
