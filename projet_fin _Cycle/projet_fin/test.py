from flask import Flask, request, jsonify
from werkzeug.utils import secure_filename
import os
from Crypto.PublicKey import RSA
from Crypto.Cipher import PKCS1_OAEP, AES
from Crypto.Random import get_random_bytes
from Crypto.Signature import pkcs1_15
from Crypto.Hash import SHA256
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "http://localhost:4200"}}, supports_credentials=False)

# Récupérer le chemin du Bureau
DESKTOP_PATH = os.path.expanduser("~/Desktop")

# Répertoires pour stocker les fichiers sur le Bureau
SECUREFILES_FOLDER = os.path.join(DESKTOP_PATH, "SecureFiles")
RECEIVED_FOLDER = os.path.join(SECUREFILES_FOLDER, "Received")
ENCRYPTED_FOLDER = os.path.join(SECUREFILES_FOLDER, "Encrypted")
DECRYPTED_FOLDER = os.path.join(SECUREFILES_FOLDER, "Decrypted")
SIGNED_FOLDER = os.path.join(SECUREFILES_FOLDER, "Signed")
GENERATED_KEYS_FOLDER = os.path.join(SECUREFILES_FOLDER, "GeneratedKeys")

# Création des répertoires si inexistants
for folder in [RECEIVED_FOLDER, ENCRYPTED_FOLDER, DECRYPTED_FOLDER, SIGNED_FOLDER, GENERATED_KEYS_FOLDER]:
    os.makedirs(folder, exist_ok=True)

# Configuration des dossiers
app.config['RECEIVED_FOLDER'] = RECEIVED_FOLDER
app.config['ENCRYPTED_FOLDER'] = ENCRYPTED_FOLDER
app.config['DECRYPTED_FOLDER'] = DECRYPTED_FOLDER
app.config['SIGNED_FOLDER'] = SIGNED_FOLDER
app.config['GENERATED_KEYS_FOLDER'] = GENERATED_KEYS_FOLDER

@app.route("/")
def home():
    return "Serveur Flask avec WebSocket sécurisé fonctionne."

# ------------------- Réception de fichiers -------------------

@app.route('/upload-file', methods=['POST'])
def receive_file():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'Aucun fichier trouvé dans la requête'}), 400

        file = request.files['file']
        filename = secure_filename(file.filename)
        file_path = os.path.join(RECEIVED_FOLDER, filename)

        file.save(file_path)

        return jsonify({'message': 'Fichier reçu avec succès', 'file_path': file_path}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/upload-public-key', methods=['POST'])
def receive_public_key():
    try:
        if 'public_key' not in request.files:
            return jsonify({'error': 'Aucune clé publique trouvée'}), 400

        file = request.files['public_key']
        filename = secure_filename(file.filename)

        key_path = os.path.join(app.config['RECEIVED_FOLDER'], filename)
        file.save(key_path)

        return jsonify({'message': 'Clé publique reçue avec succès', 'key_path': key_path}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ------------------- Génération des clés -------------------

@app.route('/generate-keys', methods=['GET'])
def generate_keys():
    try:
        private_key = RSA.generate(2048)
        public_key = private_key.publickey()

        # Stocker les clés dans le dossier SecureFiles/GeneratedKeys
        private_key_path = os.path.join(GENERATED_KEYS_FOLDER, 'private_key.pem')
        public_key_path = os.path.join(GENERATED_KEYS_FOLDER, 'public_key.pem')

        with open(private_key_path, 'wb') as f:
            f.write(private_key.export_key(format='PEM'))

        with open(public_key_path, 'wb') as f:
            f.write(public_key.export_key(format='PEM'))

        return jsonify({'message': 'Clés générées avec succès.', 'public_key_path': public_key_path}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ------------------- Chiffrement -------------------

@app.route('/encrypt', methods=['POST'])
def encrypt_file():
    try:
        file = request.files.get('file')
        public_key_file = request.files.get('public_key')

        if not file or not public_key_file:
            return jsonify({'error': 'Veuillez fournir un fichier et une clé publique.'}), 400

        public_key = RSA.import_key(public_key_file.read())
        aes_key = get_random_bytes(16)

        cipher_rsa = PKCS1_OAEP.new(public_key)
        encrypted_aes_key = cipher_rsa.encrypt(aes_key)

        cipher_aes = AES.new(aes_key, AES.MODE_EAX)
        ciphertext, tag = cipher_aes.encrypt_and_digest(file.read())

        encrypted_file_path = os.path.join(ENCRYPTED_FOLDER, secure_filename(file.filename) + '.enc')
        with open(encrypted_file_path, 'wb') as f:
            f.write(encrypted_aes_key + cipher_aes.nonce + tag + ciphertext)

        return jsonify({'message': 'Fichier chiffré avec succès.', 'encrypted_file_path': encrypted_file_path}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ------------------- Déchiffrement -------------------

@app.route('/decrypt', methods=['POST'])
def decrypt_file():
    try:
        file = request.files.get('file')
        private_key_file = request.files.get('private_key')

        if not file or not private_key_file:
            return jsonify({'error': 'Veuillez fournir un fichier chiffré et une clé privée.'}), 400

        private_key = RSA.import_key(private_key_file.read())
        file_data = file.read()

        encrypted_aes_key = file_data[:private_key.size_in_bytes()]
        nonce = file_data[private_key.size_in_bytes():private_key.size_in_bytes()+16]
        tag = file_data[private_key.size_in_bytes()+16:private_key.size_in_bytes()+32]
        ciphertext = file_data[private_key.size_in_bytes()+32:]

        cipher_rsa = PKCS1_OAEP.new(private_key)
        aes_key = cipher_rsa.decrypt(encrypted_aes_key)

        cipher_aes = AES.new(aes_key, AES.MODE_EAX, nonce)
        data = cipher_aes.decrypt_and_verify(ciphertext, tag)

        decrypted_file_path = os.path.join(DECRYPTED_FOLDER, secure_filename(file.filename) + '.dec')
        with open(decrypted_file_path, 'wb') as f:
            f.write(data)

        return jsonify({'message': 'Fichier déchiffré avec succès.', 'decrypted_file_path': decrypted_file_path}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ------------------- Signature -------------------

@app.route('/sign', methods=['POST'])
def sign_file():
    try:
        file = request.files.get('file')
        private_key_file = request.files.get('private_key')

        if not file or not private_key_file:
            return jsonify({'error': 'Veuillez fournir un fichier et une clé privée.'}), 400

        private_key = RSA.import_key(private_key_file.read())
        file_content = file.read()

        hash_obj = SHA256.new(file_content)
        signature = pkcs1_15.new(private_key).sign(hash_obj)

        signature_path = os.path.join(SIGNED_FOLDER, secure_filename(file.filename) + '.sig')
        with open(signature_path, 'wb') as f:
            f.write(signature)

        return jsonify({'message': 'Fichier signé avec succès.', 'signature_path': signature_path}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
   app.run(debug=True)
