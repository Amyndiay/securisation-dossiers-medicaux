# Sécurisation des Dossiers Médicaux

Application web de gestion et de sécurisation de dossiers médicaux, combinant un frontend **Angular** et un backend **Python/Flask**. Elle permet le chiffrement, le déchiffrement et la signature numérique de fichiers sensibles à l'aide de cryptographie asymétrique (RSA) et symétrique (AES).

---

## Technologies utilisées

### Backend
- **Python 3** avec **Flask**
- **PyCryptodome** — chiffrement RSA + AES, signature numérique SHA-256
- **Flask-CORS** — communication cross-origin avec Angular

### Frontend
- **Angular** (port 4200)

---

## Fonctionnalités

| Fonctionnalité | Description |
|---|---|
| Génération de clés | Génération de paires de clés RSA 2048 bits (publique/privée) |
| Upload de fichiers | Réception et stockage sécurisé de fichiers |
| Chiffrement | Chiffrement hybride RSA + AES-EAX des fichiers |
| Déchiffrement | Déchiffrement des fichiers avec la clé privée RSA |
| Signature numérique | Signature des fichiers avec RSA + SHA-256 |

---

## Architecture du chiffrement

Le projet utilise un **chiffrement hybride** :

1. Une clé **AES-128** aléatoire est générée pour chiffrer le fichier (rapide)
2. La clé AES est ensuite chiffrée avec la **clé publique RSA-2048** (sécurisé)
3. Le fichier final contient : `clé AES chiffrée + nonce + tag + contenu chiffré`

---

## Structure des dossiers générés

```
SecureFiles/
├── Received/        # Fichiers reçus
├── Encrypted/       # Fichiers chiffrés (.enc)
├── Decrypted/       # Fichiers déchiffrés (.dec)
├── Signed/          # Signatures numériques (.sig)
└── GeneratedKeys/   # Clés RSA générées (.pem)
```

---

## Installation et lancement

### Prérequis
- Python 3.x
- Node.js + Angular CLI

### Backend

```bash
# Installer les dépendances
pip install flask flask-cors pycryptodome

# Lancer le serveur
python test.py
```
Le serveur démarre sur `http://localhost:5000`

### Frontend

```bash
cd Projet_fin_Cycle_Angular
npm install
ng serve
```
L'application démarre sur `http://localhost:4200`

---

## API REST — Endpoints

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/` | Vérification du serveur |
| POST | `/upload-file` | Upload d'un fichier |
| POST | `/upload-public-key` | Upload d'une clé publique |
| GET | `/generate-keys` | Générer une paire de clés RSA |
| POST | `/encrypt` | Chiffrer un fichier |
| POST | `/decrypt` | Déchiffrer un fichier |
| POST | `/sign` | Signer numériquement un fichier |

---

## Auteure

**Amy Ndiaye**  
Étudiante en Master 2 Cybersécurité des Systèmes Embarqués — UCAD, Dakar  
 amyn48250@gmail.com
