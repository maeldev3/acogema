// ============================================================
// useExport — Export Excel et PDF pour ACOGEMA
// ============================================================
import { MOIS } from './useFacture'

const fmt = (v: number) => new Intl.NumberFormat('fr-MG').format(Math.round(v || 0))

// ── EXCEL ────────────────────────────────────────────────────
export const exportToExcel = async (rows: any[], filename: string, sheetName = 'Données') => {
  const { utils, writeFile } = await import('xlsx')
  const ws = utils.json_to_sheet(rows)
  // Auto largeur colonnes
  const cols = Object.keys(rows[0] || {}).map(k => ({ wch: Math.max(k.length + 2, 12) }))
  ws['!cols'] = cols
  const wb = utils.book_new()
  utils.book_append_sheet(wb, ws, sheetName)
  writeFile(wb, `${filename}.xlsx`)
}

// ── PDF FACTURE ───────────────────────────────────────────────
export const exportFacturePDF = async (facture: any) => {
  const { default: jsPDF } = await import('jspdf')
  const { default: autoTable } = await import('jspdf-autotable')
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  renderFacturePage(doc, facture)
  doc.save(`facture_${facture.numero_facture}.pdf`)
}

export const exportFacturesPDF = async (factures: any[]) => {
  const { default: jsPDF } = await import('jspdf')
  const { default: autoTable } = await import('jspdf-autotable')
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  factures.forEach((f, i) => {
    if (i > 0) doc.addPage()
    renderFacturePage(doc, f)
  })
  doc.save(`factures_acogema_${Date.now()}.pdf`)
}

// ── Rendu d'une page de facture ───────────────────────────────
function renderFacturePage(doc: any, f: any) {
  const autoTable = (doc as any).autoTable?.bind(doc) || ((opts: any) => {
    // fallback — sera remplacé après import dynamique
    import('jspdf-autotable').then(({ default: at }) => at(doc, opts))
  })

  const cl = f.clients || {}
  const li = f.lieux   || {}
  const W  = doc.internal.pageSize.width   // 210 mm
  const moisNom = MOIS[f.mois] || ''

  // ── Bande en-tête bleue ─────────────────────────────────
  doc.setFillColor(14, 165, 233)
  doc.rect(0, 0, W, 24, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(15); doc.setFont('helvetica', 'bold')
  doc.text('ACOGEMA', 14, 10)

  doc.setFontSize(8); doc.setFont('helvetica', 'normal')
  doc.text(`AGENCE : ${li.agence || li.nom || ''}`, 14, 16)
  doc.text(`Tél : ${li.telephone || li.siege || '034 38 980 01'}   Email : ${li.email || 'rehasajp@yahoo.com'}   Siège : 034 38 980 01`, 14, 21)

  // Numéro facture (droite)
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(10); doc.setFont('helvetica', 'bold')
  doc.text(`N° ${f.numero_facture}`, W - 14, 10, { align: 'right' })
  doc.setFontSize(7.5); doc.setFont('helvetica', 'normal')
  doc.text(`${moisNom} ${f.annee}`, W - 14, 16, { align: 'right' })
  doc.text(`Émise le : ${f.date_emission ? new Date(f.date_emission).toLocaleDateString('fr-FR') : ''}`, W - 14, 21, { align: 'right' })

  // ── Renseignements client ──────────────────────────────
  doc.setTextColor(15, 23, 42)
  doc.setFontSize(8); doc.setFont('helvetica', 'bold')
  doc.text('RENSEIGNEMENTS BRANCHEMENT', 14, 32)

  ;(doc as any).autoTable({
    startY: 34,
    body: [
      ['Nom & Prénoms', `${cl.nom || ''} ${cl.prenom || ''}`,  'Catégorie', f.categorie],
      ['Adresse',       cl.adresse   || '—',                    'Réf Client',    cl.ref_client   || '—'],
      ['Fokontany',     cl.fokontany || '—',                    'Code Client',   cl.code_client  || '—'],
      ['Réf Compteur',  cl.ref_compteur || '—',                 'Lieu',          li.nom          || '—'],
    ],
    theme: 'plain',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    columnStyles: {
      0: { fontStyle: 'bold', textColor: [100,116,139], cellWidth: 35 },
      2: { fontStyle: 'bold', textColor: [100,116,139], cellWidth: 35 },
    },
    margin: { left: 14, right: 14 },
  })

  // ── Index ──────────────────────────────────────────────
  const y1 = (doc as any).lastAutoTable.finalY + 4
  ;(doc as any).autoTable({
    startY: y1,
    head: [['Ancien Index', 'Nouvel Index', 'Consommation (m³)']],
    body:  [[f.ancien_index, f.nouvel_index, f.consommation]],
    theme: 'striped',
    headStyles: { fillColor: [14, 165, 233], fontSize: 8, fontStyle: 'bold' },
    styles: { fontSize: 9, halign: 'center' },
    margin: { left: 14, right: 14 },
  })

  // ── Détails facture ────────────────────────────────────
  const y2 = (doc as any).lastAutoTable.finalY + 5
  doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(15, 23, 42)
  doc.text('DÉTAILS DE LA FACTURE', 14, y2)

  ;(doc as any).autoTable({
    startY: y2 + 2,
    head: [['Désignation', 'Quantité', 'Taxes', 'P.U. (Ar)', 'Montant (Ar)']],
    body: [
      ['Consommation hors taxe',                      f.consommation,   '',    fmt(f.prix_unitaire),         fmt(f.consommation_ht)],
      ['Redevance fond de renouvellement',             '',               '2%',  '',                           fmt(f.redevance_renouvellement)],
      ["Redevance d'assainissement des eaux usées",   '',               '2%',  '',                           fmt(f.redevance_assainissement)],
      ['Redevance de branchement social',              '',               '2%',  '',                           fmt(f.redevance_branchement_social)],
      ['Taxe communale',                               '',               '6%',  '',                           fmt(f.taxe_communale)],
      ['Compte commun (extension réseau)',             '',               '2%',  '',                           fmt(f.compte_commun)],
      ['Location compteur',                            '',               '',    '',                           fmt(f.location_compteur)],
      [
        'Sur-consommation',
        f.sur_consommation_base > 0 ? `${(f.consommation - 10).toFixed(2)} m³ surplus` : '—',
        f.categorie === 'BP' && f.consommation > 10 ? '20%' : '0%',
        '',
        fmt(f.sur_consommation_montant),
      ],
    ],
    foot: [['TOTAL TTC', '', '', '', `${fmt(f.total_ttc)} Ar`]],
    theme: 'striped',
    headStyles: { fillColor: [30, 41, 59], textColor: 255, fontSize: 7.5 },
    footStyles: { fillColor: [14, 165, 233], textColor: 255, fontStyle: 'bold', fontSize: 9 },
    styles: { fontSize: 7.5 },
    columnStyles: {
      0: { cellWidth: 75 },
      4: { halign: 'right', fontStyle: 'bold' },
    },
    margin: { left: 14, right: 14 },
  })

  // ── Date limite de paiement ────────────────────────────
  const y3 = (doc as any).lastAutoTable.finalY + 5
  doc.setFontSize(8); doc.setFont('helvetica', 'bold'); doc.setTextColor(15, 23, 42)
  const dlp = f.date_limite_paiement ? new Date(f.date_limite_paiement).toLocaleDateString('fr-FR') : '—'
  doc.text(`Date limite de paiement : ${dlp}`, 14, y3)

  // ── Récépissé double ──────────────────────────────────
  const y4 = y3 + 8
  doc.setDrawColor(14, 165, 233); doc.setLineWidth(0.4)
  doc.line(14, y4 - 2, W - 14, y4 - 2)

  doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.setTextColor(14, 165, 233)
  doc.text('RÉCÉPISSÉ', W / 2, y4 + 4, { align: 'center' })

  const nomCl  = `${cl.nom || ''} ${cl.prenom || ''}`
  const montant = `${fmt(f.total_ttc)} Ar`
  const dateEm = f.date_emission ? new Date(f.date_emission).toLocaleDateString('fr-FR') : ''
  const halfW  = (W - 28) / 2

  // Côté gauche
  const drawRecu = (xStart: number) => {
    doc.setFontSize(7); doc.setFont('helvetica', 'normal'); doc.setTextColor(100, 116, 139)
    doc.text(`${f.numero_facture} — ${li.nom || ''}`, xStart, y4 + 11)
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(15, 23, 42)
    doc.text(nomCl, xStart, y4 + 17)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5)
    doc.text(`Conso. (m³) — ${moisNom} ${f.annee} :`, xStart, y4 + 23)
    doc.setFont('helvetica', 'bold')
    doc.text(`${f.consommation} m³`, xStart + 55, y4 + 23)
    doc.setFont('helvetica', 'normal')
    doc.text('Montant (Ar) :', xStart, y4 + 29)
    doc.setFont('helvetica', 'bold'); doc.setTextColor(14, 165, 233)
    doc.text(montant, xStart + 55, y4 + 29)
    doc.setTextColor(15, 23, 42); doc.setFont('helvetica', 'normal')
    doc.text(`Date : ${dateEm}`, xStart, y4 + 35)
    doc.text('Signature : _____________________', xStart, y4 + 44)
  }

  drawRecu(14)

  // Ligne pointillée séparatrice
  doc.setLineDash([1.5, 1.5]); doc.setDrawColor(200, 200, 200)
  doc.line(14 + halfW + 4, y4, 14 + halfW + 4, y4 + 50)
  doc.setLineDash([])

  drawRecu(14 + halfW + 10)
}

export const useExport = () => ({ exportToExcel, exportFacturePDF, exportFacturesPDF })
