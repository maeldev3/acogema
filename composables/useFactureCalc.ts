export interface FactureCalc {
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
}

export function calculerFacture(
  consommation: number,
  prix_unitaire: number,
  categorie: 'BP' | 'BS',
  location_compteur: number = 2500,
  solvable: boolean = true
): FactureCalc {
  // A = consommation, B = prix_unitaire
  const C = consommation * prix_unitaire  // Consommation HT

  // Taxes (2% chacune) - appliquées sur clients solvables
  const taux_taxe = solvable ? 0.02 : 0
  const E = C * taux_taxe   // Redevance renouvellement
  const G = C * taux_taxe   // Redevance assainissement
  const I = C * taux_taxe   // Redevance branchement social
  
  // Taxe communale = 6%, compte commun = 2% (sur clients solvables)
  const K_communale = solvable ? C * 0.06 : 0
  const K_commun = solvable ? C * 0.02 : 0

  // Sur-consommation (20% si BP et consommation > 10 m³)
  const M = (categorie === 'BP' && consommation > 10) ? 0.20 : 0
  const surplus = (categorie === 'BP' && consommation > 10) ? (consommation - 10) * prix_unitaire : 0
  const O = M * surplus

  // P = E + G + I + K + L + O
  const P = E + G + I + K_communale + K_commun + location_compteur + O + C

  return {
    consommation_ht: Math.round(C),
    redevance_renouvellement: Math.round(E),
    redevance_assainissement: Math.round(G),
    redevance_branchement_social: Math.round(I),
    taxe_communale: Math.round(K_communale + K_commun),
    compte_commun: Math.round(K_commun),
    location_compteur,
    sur_consommation_base: Math.round(surplus),
    sur_consommation_montant: Math.round(O),
    total_ttc: Math.round(P)
  }
}
