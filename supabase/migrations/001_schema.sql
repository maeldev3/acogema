-- ============================================================
-- ACOGEMA – Schéma Supabase complet
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── LIEUX ───────────────────────────────────────────────────
CREATE TABLE lieux (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  nom         VARCHAR(100) NOT NULL,
  agence      VARCHAR(100),
  telephone   VARCHAR(50),
  email       VARCHAR(100) DEFAULT 'rehasajp@yahoo.com',
  siege       VARCHAR(50)  DEFAULT '034 38 980 01',
  tarif_bp    DECIMAL(10,2) NOT NULL,
  tarif_bs    DECIMAL(10,2) NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO lieux (nom,agence,tarif_bp,tarif_bs) VALUES
  ('BEFORONA',        'Agence Beforona',        1400, 1000),
  ('AMBOHITSIMANOVA', 'Agence Ambohitsimanova',  1500, 1200),
  ('AMBOHIMANAMBOLA', 'Agence Ambohimanambola',  1700, 1500),
  ('AMBATOMARINA',    'Agence Ambatomarina',     1500, 1200);

-- ── PROFILS UTILISATEURS ────────────────────────────────────
CREATE TABLE profils (
  id        UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  nom       VARCHAR(100),
  prenom    VARCHAR(100),
  role      VARCHAR(20) DEFAULT 'agent' CHECK (role IN ('admin','agent','superviseur')),
  lieu_id   UUID REFERENCES lieux(id),
  actif     BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── CLIENTS ─────────────────────────────────────────────────
CREATE TABLE clients (
  id            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  lieu_id       UUID REFERENCES lieux(id) ON DELETE SET NULL,
  ref_client    VARCHAR(50) UNIQUE NOT NULL,
  code_client   VARCHAR(50),
  nom           VARCHAR(100) NOT NULL,
  prenom        VARCHAR(100),
  adresse       TEXT,
  fokontany     VARCHAR(100),
  categorie     VARCHAR(10) NOT NULL CHECK (categorie IN ('BP','BS')),
  ref_compteur  VARCHAR(100),
  solvable      BOOLEAN DEFAULT TRUE,
  actif         BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── RELEVÉS ─────────────────────────────────────────────────
CREATE TABLE releves (
  id            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  client_id     UUID REFERENCES clients(id) ON DELETE CASCADE,
  lieu_id       UUID REFERENCES lieux(id),
  mois          INTEGER NOT NULL CHECK (mois BETWEEN 1 AND 12),
  annee         INTEGER NOT NULL,
  ancien_index  DECIMAL(12,3) DEFAULT 0,
  nouvel_index  DECIMAL(12,3) NOT NULL,
  consommation  DECIMAL(12,3) GENERATED ALWAYS AS (nouvel_index - ancien_index) STORED,
  saisi_par     UUID REFERENCES auth.users(id),
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(client_id, mois, annee)
);

-- ── FACTURES ────────────────────────────────────────────────
CREATE TABLE factures (
  id                          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  numero_facture              VARCHAR(50) UNIQUE NOT NULL,
  releve_id                   UUID REFERENCES releves(id),
  client_id                   UUID REFERENCES clients(id) ON DELETE CASCADE,
  lieu_id                     UUID REFERENCES lieux(id),
  mois                        INTEGER NOT NULL,
  annee                       INTEGER NOT NULL,
  ancien_index                DECIMAL(12,3) DEFAULT 0,
  nouvel_index                DECIMAL(12,3) NOT NULL,
  consommation                DECIMAL(12,3) NOT NULL,
  categorie                   VARCHAR(10) NOT NULL,
  prix_unitaire               DECIMAL(10,2) NOT NULL,
  consommation_ht             DECIMAL(12,2) NOT NULL,
  redevance_renouvellement    DECIMAL(12,2) DEFAULT 0,
  redevance_assainissement    DECIMAL(12,2) DEFAULT 0,
  redevance_branchement_social DECIMAL(12,2) DEFAULT 0,
  taxe_communale              DECIMAL(12,2) DEFAULT 0,  -- 6%
  compte_commun               DECIMAL(12,2) DEFAULT 0,  -- 2%
  location_compteur           DECIMAL(10,2) DEFAULT 2500,
  sur_consommation_base       DECIMAL(12,2) DEFAULT 0,
  sur_consommation_montant    DECIMAL(12,2) DEFAULT 0,
  total_ttc                   DECIMAL(12,2) NOT NULL,
  date_emission               DATE NOT NULL DEFAULT CURRENT_DATE,
  date_limite_paiement        DATE,
  statut                      VARCHAR(20) DEFAULT 'émis' CHECK (statut IN ('émis','payé','en_retard','annulé')),
  saisi_par                   UUID REFERENCES auth.users(id),
  created_at                  TIMESTAMPTZ DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ DEFAULT NOW()
);

-- ── TRIGGERS ────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = NOW(); RETURN NEW; END; $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_lieux_upd    BEFORE UPDATE ON lieux    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_clients_upd  BEFORE UPDATE ON clients  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_factures_upd BEFORE UPDATE ON factures FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Report automatique nouvel index → ancien index mois suivant
CREATE OR REPLACE FUNCTION reporter_index_suivant()
RETURNS TRIGGER AS $$
DECLARE pm INTEGER; pa INTEGER;
BEGIN
  IF NEW.mois = 12 THEN pm := 1; pa := NEW.annee + 1;
  ELSE pm := NEW.mois + 1; pa := NEW.annee; END IF;

  INSERT INTO releves (client_id, lieu_id, mois, annee, ancien_index, nouvel_index)
  VALUES (NEW.client_id, NEW.lieu_id, pm, pa, NEW.nouvel_index, NEW.nouvel_index)
  ON CONFLICT (client_id, mois, annee)
  DO UPDATE SET ancien_index = NEW.nouvel_index;
  RETURN NEW;
END; $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_reporter_index
  AFTER INSERT OR UPDATE ON releves
  FOR EACH ROW EXECUTE FUNCTION reporter_index_suivant();

-- Génération numéro facture
CREATE OR REPLACE FUNCTION generer_numero_facture(p_annee INTEGER)
RETURNS TEXT AS $$
DECLARE seq INTEGER;
BEGIN
  SELECT COALESCE(MAX(CAST(SPLIT_PART(numero_facture,'-',3) AS INTEGER)),0)+1
    INTO seq FROM factures WHERE annee = p_annee;
  RETURN 'FAC-' || p_annee || '-' || LPAD(seq::TEXT,5,'0');
END; $$ LANGUAGE plpgsql;

-- ── RLS ─────────────────────────────────────────────────────
ALTER TABLE lieux     ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients   ENABLE ROW LEVEL SECURITY;
ALTER TABLE releves   ENABLE ROW LEVEL SECURITY;
ALTER TABLE factures  ENABLE ROW LEVEL SECURITY;
ALTER TABLE profils   ENABLE ROW LEVEL SECURITY;

-- Lieux: lecture pour tous les authentifiés
CREATE POLICY "lieux_read"   ON lieux FOR SELECT TO authenticated USING (true);
CREATE POLICY "lieux_write"  ON lieux FOR ALL    TO authenticated
  USING (EXISTS (SELECT 1 FROM profils WHERE id=auth.uid() AND role='admin'));

-- Profils: chacun voit/modifie le sien; admin voit tout
CREATE POLICY "profil_own"   ON profils FOR ALL TO authenticated USING (id=auth.uid());
CREATE POLICY "profil_admin" ON profils FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM profils p WHERE p.id=auth.uid() AND p.role='admin'));

-- Helper: lieu de l'utilisateur courant
CREATE OR REPLACE FUNCTION my_lieu_id() RETURNS UUID AS $$
  SELECT lieu_id FROM profils WHERE id=auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION is_admin_or_supervisor() RETURNS BOOLEAN AS $$
  SELECT EXISTS (SELECT 1 FROM profils WHERE id=auth.uid() AND role IN ('admin','superviseur'));
$$ LANGUAGE sql SECURITY DEFINER;

-- Clients: agent voit son lieu, admin/superviseur voient tout
CREATE POLICY "clients_policy" ON clients FOR ALL TO authenticated
  USING (lieu_id = my_lieu_id() OR is_admin_or_supervisor());

CREATE POLICY "releves_policy" ON releves FOR ALL TO authenticated
  USING (lieu_id = my_lieu_id() OR is_admin_or_supervisor());

CREATE POLICY "factures_policy" ON factures FOR ALL TO authenticated
  USING (lieu_id = my_lieu_id() OR is_admin_or_supervisor());

-- ── INDEX ───────────────────────────────────────────────────
CREATE INDEX idx_clients_lieu      ON clients(lieu_id);
CREATE INDEX idx_releves_client    ON releves(client_id);
CREATE INDEX idx_releves_periode   ON releves(mois,annee);
CREATE INDEX idx_factures_client   ON factures(client_id);
CREATE INDEX idx_factures_periode  ON factures(mois,annee);
CREATE INDEX idx_factures_numero   ON factures(numero_facture);
