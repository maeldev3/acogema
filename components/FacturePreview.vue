<template>
  <div class="p-6">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-bold text-slate-800">Aperçu facture</h2>
      <div class="flex gap-2">
        <button @click="$emit('pdf')" class="btn-primary text-sm flex items-center gap-2"><svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>Télécharger PDF</button>
        <button @click="$emit('close')" class="btn-secondary text-sm">Fermer</button>
      </div>
    </div>

    <div class="border border-slate-200 rounded-xl p-6 text-sm space-y-4">
      <!-- En-tête -->
      <div class="flex justify-between">
        <div>
          <p class="font-bold text-lg text-slate-800">ACOGEMA</p>
          <p class="text-xs text-slate-500">AGENCE : {{ facture.lieux?.agence || facture.lieux?.nom }}</p>
          <p class="text-xs text-slate-500">Tel : {{ facture.lieux?.telephone || facture.lieux?.siege || '034 38 980 01' }}</p>
          <p class="text-xs text-slate-500">Email : {{ facture.lieux?.email || 'rehasajp@yahoo.com' }}</p>
          <p class="text-xs text-slate-500">Siège : 034 38 980 01</p>
        </div>
        <div class="text-right">
          <p class="font-bold text-water text-base">FACTURE N° {{ facture.numero_facture }}</p>
          <p class="text-xs text-slate-500">Date : {{ fmtDate(facture.date_emission) }}</p>
          <p class="text-xs text-slate-500">Délai paiement : {{ facture.date_limite_paiement ? fmtDate(facture.date_limite_paiement) : '—' }}</p>
        </div>
      </div>

      <hr class="border-sky-200" />

      <!-- Client -->
      <div>
        <p class="text-xs font-bold text-slate-600 uppercase mb-2">Renseignements branchement</p>
        <div class="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <p><span class="text-slate-400">Nom & Prénom :</span> <strong>{{ facture.clients?.nom }} {{ facture.clients?.prenom }}</strong></p>
          <p><span class="text-slate-400">Catégorie :</span> <span :class="facture.categorie==='BP'?'badge-bp':'badge-bs'">{{ facture.categorie }}</span></p>
          <p><span class="text-slate-400">Adresse :</span> {{ facture.clients?.adresse||'—' }}</p>
          <p><span class="text-slate-400">Réf Client :</span> {{ facture.clients?.ref_client }}</p>
          <p><span class="text-slate-400">Fokontany :</span> {{ facture.clients?.fokontany||'—' }}</p>
          <p><span class="text-slate-400">Code client :</span> {{ facture.clients?.code_client||'—' }}</p>
          <p><span class="text-slate-400">Réf Compteur :</span> {{ facture.clients?.ref_compteur||'—' }}</p>
        </div>
      </div>

      <!-- Index -->
      <div class="grid grid-cols-3 gap-3 text-center">
        <div class="bg-slate-50 rounded-lg p-3"><p class="text-xs text-slate-400 mb-1">Ancien Index</p><p class="font-bold text-slate-800">{{ facture.ancien_index }}</p></div>
        <div class="bg-slate-50 rounded-lg p-3"><p class="text-xs text-slate-400 mb-1">Nouvel Index</p><p class="font-bold text-slate-800">{{ facture.nouvel_index }}</p></div>
        <div class="bg-sky-50 rounded-lg p-3"><p class="text-xs text-sky-400 mb-1">Consommation</p><p class="font-bold text-water">{{ facture.consommation }} m³</p></div>
      </div>

      <!-- Tableau détails -->
      <div>
        <p class="text-xs font-bold text-slate-600 uppercase mb-2">Détails de la facture</p>
        <table class="w-full text-xs">
          <thead><tr class="bg-sky-500 text-white"><th class="py-2 px-3 text-left">Désignation</th><th class="py-2 px-3 text-left">Qté</th><th class="py-2 px-3 text-left">Taxes</th><th class="py-2 px-3 text-right">P.U. (Ar)</th><th class="py-2 px-3 text-right">Montant (Ar)</th></tr></thead>
          <tbody class="divide-y divide-slate-100">
            <tr class="hover:bg-slate-50"><td class="py-2 px-3">Consommation hors taxe</td><td class="py-2 px-3">{{ facture.consommation }}</td><td></td><td class="py-2 px-3 text-right font-mono">{{ fmt(facture.prix_unitaire) }}</td><td class="py-2 px-3 text-right font-mono">{{ fmt(facture.consommation_ht) }}</td></tr>
            <tr class="hover:bg-slate-50"><td class="py-2 px-3 text-slate-500">Redevance fond de renouvellement</td><td></td><td class="py-2 px-3 text-slate-400">2%</td><td></td><td class="py-2 px-3 text-right font-mono text-slate-600">{{ fmt(facture.redevance_renouvellement) }}</td></tr>
            <tr class="hover:bg-slate-50"><td class="py-2 px-3 text-slate-500">Redevance assainissement des eaux usées</td><td></td><td class="py-2 px-3 text-slate-400">2%</td><td></td><td class="py-2 px-3 text-right font-mono text-slate-600">{{ fmt(facture.redevance_assainissement) }}</td></tr>
            <tr class="hover:bg-slate-50"><td class="py-2 px-3 text-slate-500">Redevance branchement social</td><td></td><td class="py-2 px-3 text-slate-400">2%</td><td></td><td class="py-2 px-3 text-right font-mono text-slate-600">{{ fmt(facture.redevance_branchement_social) }}</td></tr>
            <tr class="hover:bg-slate-50"><td class="py-2 px-3 text-slate-500">Taxe communale</td><td></td><td class="py-2 px-3 text-slate-400">6%</td><td></td><td class="py-2 px-3 text-right font-mono text-slate-600">{{ fmt(facture.taxe_communale) }}</td></tr>
            <tr class="hover:bg-slate-50"><td class="py-2 px-3 text-slate-500">Compte commun (extension)</td><td></td><td class="py-2 px-3 text-slate-400">2%</td><td></td><td class="py-2 px-3 text-right font-mono text-slate-600">{{ fmt(facture.compte_commun) }}</td></tr>
            <tr class="hover:bg-slate-50"><td class="py-2 px-3 text-slate-500">Location compteur</td><td></td><td></td><td></td><td class="py-2 px-3 text-right font-mono text-slate-600">{{ fmt(facture.location_compteur) }}</td></tr>
            <tr class="hover:bg-slate-50"><td class="py-2 px-3 text-slate-500">Sur consommation</td><td class="py-2 px-3">{{ facture.sur_consommation_base>0 ? (facture.consommation-10).toFixed(2) : 0 }}</td><td class="py-2 px-3 text-slate-400">{{ facture.categorie==='BP'?'20%':'0%' }}</td><td></td><td class="py-2 px-3 text-right font-mono text-slate-600">{{ fmt(facture.sur_consommation_montant) }}</td></tr>
            <tr class="bg-sky-50 font-bold"><td class="py-3 px-3 text-slate-800" colspan="4">TOTAL TTC</td><td class="py-3 px-3 text-right text-water text-sm">{{ fmt(facture.total_ttc) }} Ar</td></tr>
          </tbody>
        </table>
      </div>

      <!-- Récépissé -->
      <div>
        <p class="text-xs font-bold text-slate-600 uppercase mb-2">Récépissé</p>
        <div class="grid grid-cols-2 gap-3">
          <div v-for="i in 2" :key="i" class="border border-slate-200 rounded-lg overflow-hidden text-xs">
            <div class="bg-sky-500 text-white px-3 py-1.5 font-bold">{{ facture.numero_facture }} — {{ facture.lieux?.nom }}</div>
            <div class="p-3 space-y-1">
              <p><span class="text-slate-400">Client :</span> {{ facture.clients?.nom }} {{ facture.clients?.prenom }}</p>
              <p><span class="text-slate-400">Conso (m³) — {{ MOIS[facture.mois] }} {{ facture.annee }} :</span> <strong>{{ facture.consommation }}</strong></p>
              <p><span class="text-slate-400">Montant (Ar) :</span> <strong class="text-water">{{ fmt(facture.total_ttc) }} Ar</strong></p>
              <p><span class="text-slate-400">Date :</span> {{ fmtDate(facture.date_emission) }}</p>
              <p class="mt-3 pt-2 border-t border-slate-100 text-slate-400">Signature :</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
const MOIS=['','Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre']
defineProps({ facture: Object })
defineEmits(['close','pdf'])
const fmt = (v) => new Intl.NumberFormat('fr-MG').format(Math.round(v||0))
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR') : '—'
</script>
