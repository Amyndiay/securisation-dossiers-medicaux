import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { FlaskApiService } from '../flask-api.service';

@Component({
  selector: 'app-chiffrement',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './chiffrement.component.html',
  styleUrls: ['./chiffrement.component.scss'],
})
export class ChiffrementComponent {
  encryptionForm: FormGroup;
  fileToEncrypt: File | null = null;
  publicKeyFile: File | null = null;

  fileToEncryptError: string | null = null;
  publicKeyError: string | null = null;
  encryptionMessage: string | null = null;
  encryptionSuccess: boolean | null = null;

  constructor(private flaskService: FlaskApiService) {
    this.encryptionForm = new FormGroup({
      fileToEncrypt: new FormControl(null, Validators.required),
      publicKey: new FormControl(null, Validators.required),
    });
  }

  /**
   * Méthode pour gérer la sélection des fichiers
   */
  onFileSelect(event: any, type: 'fileToEncrypt' | 'publicKeyFile') {
    const file = event.target.files[0];

    if (type === 'fileToEncrypt') {
      if (!file) {
        this.fileToEncryptError = '❌ Veuillez sélectionner un fichier à chiffrer.';
        this.fileToEncrypt = null;
      } else {
        this.fileToEncryptError = null;
        this.fileToEncrypt = file;
        this.encryptionForm.get('fileToEncrypt')?.setValue(file);
      }
    } 
    
    else if (type === 'publicKeyFile') {
      if (!file || !file.name.endsWith('.pem')) {
        this.publicKeyError = '⚠️ Le fichier clé publique doit être au format .pem.';
        this.publicKeyFile = null;
      } else {
        this.publicKeyError = null;
        this.publicKeyFile = file;
        this.encryptionForm.get('publicKey')?.setValue(file);
      }
    }

    // Mise à jour de la validité du formulaire
    this.encryptionForm.updateValueAndValidity();
  }

  /**
   * Fonction appelée lors de la soumission du formulaire
   */
  encryptFile() {
    if (!this.fileToEncrypt || !this.publicKeyFile) {
      this.encryptionMessage = '⚠️ Veuillez sélectionner un fichier et une clé publique.';
      this.encryptionSuccess = false;
      return;
    }

    console.log('🔒 Fichier à chiffrer:', this.fileToEncrypt.name);
    console.log('🔑 Clé publique:', this.publicKeyFile.name);

    this.flaskService.encryptFile(this.fileToEncrypt, this.publicKeyFile).subscribe({
      next: (response) => {
        console.log('✅ Réponse du serveur :', response);
        this.encryptionMessage = '✅ Fichier chiffré avec succès !';
        this.encryptionSuccess = true;
      },
      error: (err) => {
        console.error('❌ Erreur lors du chiffrement :', err);
        this.encryptionMessage = '❌ Une erreur est survenue lors du chiffrement.';
        this.encryptionSuccess = false;
      },
    });
  }
}
