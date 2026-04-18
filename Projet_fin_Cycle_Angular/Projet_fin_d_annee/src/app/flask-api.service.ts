import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FlaskApiService {
  private baseUrl = 'http://127.0.0.1:5000'; // URL de votre backend Flask

  constructor(private http: HttpClient) {}

  // 1. Appel de l'endpoint pour générer les clés
  generateKeys(): Observable<any> {
    return this.http.get(`${this.baseUrl}/generate-keys`);
  }

  // 2. Chiffrement d'un fichier
  encryptFile(file: File, publicKey: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('public_key', publicKey);
    return this.http.post(`${this.baseUrl}/encrypt`, formData);
  }

  // 3. Déchiffrement d'un fichier
  decryptFile(file: File, privateKey: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('private_key', privateKey);
    return this.http.post(`${this.baseUrl}/decrypt`, formData);
  }

  // 4. Signature numérique
  signFile(file: File, privateKey: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('private_key', privateKey);
    return this.http.post(`${this.baseUrl}/sign`, formData);
  }

  // 5. Validation de la signature
  verifierSignature(file: File, publicKey: File, signature: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('signature', signature);
    formData.append('public_key', publicKey);
    return this.http.post(`${this.baseUrl}/verify`, formData);
  }

  // 6. Envoi d'un fichier au serveur
  uploadFile(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post(`${this.baseUrl}/upload-file`, formData);
  }

  // 7. Envoi d'une clé publique au serveur
 
  // 7. Envoi d'une clé publique au serveur
uploadPublicKey(publicKeyFile: File): Observable<any> {
  const formData = new FormData();
  formData.append('public_key', publicKeyFile, publicKeyFile.name);  // Ajout du fichier dans FormData
  return this.http.post(`${this.baseUrl}/upload-public-key`, formData);
}

}
