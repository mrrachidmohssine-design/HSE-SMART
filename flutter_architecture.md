
# HSE Smart Audit - Architecture Flutter Mobile

## 1. Arborescence du Projet
```
lib/
├── core/
│   ├── api/             # Clients REST & Firebase
│   ├── database/        # SQLite OpenHelper & Migration logic
│   ├── errors/          # Custom exceptions
│   ├── themes/          # Styles HSE & Dark Mode
│   └── utils/           # PDF Generator, Image Compression
├── data/
│   ├── models/          # DTOs (Data Transfer Objects) mapping JSON/SQLite
│   ├── repositories/    # Implementation des interfaces de domaine
│   └── sources/         # Local (SQLite) vs Remote (Firebase) data sources
├── domain/
│   ├── entities/        # Business models (Audit, Item, User)
│   ├── repositories/    # Interfaces contractuelles
│   └── usecases/        # Logique métier pure (SaveAudit, SyncAudits)
├── presentation/
│   ├── blocs/           # Gestion d'état (Bloc/Riverpod)
│   ├── pages/           # Vues UI (Home, AuditEditor, Profile)
│   └── widgets/         # Composants réutilisables (PhotoPicker, HSECard)
└── main.dart            # Point d'entrée & Initialisation services
```

## 2. Schéma Base de Données SQLite
```sql
CREATE TABLE audits (
    id TEXT PRIMARY KEY,
    template_id TEXT,
    title TEXT,
    site TEXT,
    auditor TEXT,
    date TEXT,
    status TEXT, -- DRAFT, COMPLETED, SYNCED
    score REAL
);

CREATE TABLE audit_items (
    id TEXT PRIMARY KEY,
    audit_id TEXT,
    category TEXT,
    label TEXT,
    compliance TEXT, -- OK, NC, NA
    severity TEXT,
    observation TEXT,
    corrective_action TEXT,
    FOREIGN KEY(audit_id) REFERENCES audits(id)
);

CREATE TABLE photos (
    id TEXT PRIMARY KEY,
    item_id TEXT,
    local_path TEXT,
    cloud_url TEXT,
    FOREIGN KEY(item_id) REFERENCES audit_items(id)
);
```

## 3. Stratégie Offline-First & Sync
1. **Écriture Locale** : Toutes les modifications sont d'abord enregistrées dans SQLite.
2. **File d'Attente (Sync Queue)** : Une table `sync_queue` stocke les actions à rejouer vers le backend.
3. **Background Sync** : Utilisation de `workmanager` sous Flutter pour tenter une synchronisation automatique toutes les 15 minutes si le réseau est disponible.
4. **Conflits** : En cas de conflit de version, la règle "Dernière modification locale gagne" est appliquée par défaut pour garantir que les données terrain ne sont pas perdues.

## 4. Sécurité
- **Chiffrement SQLite** : Utilisation de `sqflite_sqlcipher`.
- **Firebase Auth** : Tokens JWT avec expiration courte.
- **Storage Rules** : Accès aux photos restreint par `request.auth.uid`.

## 5. Génération PDF
- Bibliothèque `pdf` (pub.dev) utilisée pour générer le rapport directement sur le téléphone.
- Insertion des photos compressées (JPG, qualité 60%) pour limiter la taille du fichier.
- Partage via `share_plus` pour WhatsApp/Email.
