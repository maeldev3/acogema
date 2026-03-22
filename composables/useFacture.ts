// ============================================================
// Calcul des factures — ACOGEMA
// Conforme au cahier des charges
// ============================================================

export const MOIS = [
  '', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
]

export interface CalcResult {
  consommation_ht: number             // C = A × B
  redevance_renouvellement: number    // E = C × 2%
  redevance_assainissement: number    // G = C × 2%
  redevance_branchement_social: number // I = C × 2%
  taxe_communale: number              // K = C × 6%  (clients solvables)
  compte_commun: number               // = C × 2%    (extension réseau)
  location_compteur: number           // L (variable, défaut 2 500 Ar)
  sur_consommation_base: number       // N = surplus × B
  sur_consommation_montant: number    // O = M × N  (M=20% si BP & conso>10)
  total_ttc: number                   // P = C+E+G+I+K+ext+L+O
}

/**
 * Calcule tous les montants d'une facture
 * @param consommation  - m³ consommés  (A)
 * @param prix_unitaire - Ar/m³          (B)
 * @param categorie     - 'BP' | 'BS'
 * @param location_compteur - Ar (défaut 2 500)
 * @param solvable      - true = taxes appliquées
 */
export function calcFacture(
  consommation: number,
  prix_unitaire: number,
  categorie: 'BP' | 'BS',
  location_compteur = 2500,
  solvable = true
): CalcResult {
  const A = Math.max(0, consommation)
  const B = prix_unitaire
  const C = A * B                                    // HT

  const tx = solvable ? 0.02 : 0
  const E  = Math.round(C * tx)                      // renouvellement 2%
  const G  = Math.round(C * tx)                      // assainissement 2%
  const I  = Math.round(C * tx)                      // branch. social 2%
  const K  = solvable ? Math.round(C * 0.06) : 0    // taxe communale 6%
  const Ke = solvable ? Math.round(C * 0.02) : 0    // compte commun 2%

  // Sur-consommation : uniquement BP et conso > 10 m³
  const surplus = (categorie === 'BP' && A > 10) ? (A - 10) * B : 0
  const O = Math.round(surplus * 0.2)

  const P = Math.round(C) + E + G + I + K + Ke + location_compteur + O

  return {
    consommation_ht:               Math.round(C),
    redevance_renouvellement:      E,
    redevance_assainissement:      G,
    redevance_branchement_social:  I,
    taxe_communale:                K,
    compte_commun:                 Ke,
    location_compteur,
    sur_consommation_base:         Math.round(surplus),
    sur_consommation_montant:      O,
    total_ttc:                     P,
  }
}

/** Formater un montant en Ariary */
export function fmtAr(v: number | null | undefined): string {
  return new Intl.NumberFormat('fr-MG').format(Math.round(v || 0)) + ' Ar'
}

/** Formater une date au format fr-FR */
export function fmtDate(d: string | null | undefined): string {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('fr-FR')
}
