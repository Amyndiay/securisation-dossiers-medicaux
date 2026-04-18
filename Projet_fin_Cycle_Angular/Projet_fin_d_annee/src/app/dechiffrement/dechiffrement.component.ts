import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { FlaskApiService } from '../flask-api.service';

@Component({
  selector: 'app-dechiffrement',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dechiffrement.component.html',
  styleUrls: ['./dechiffrement.component.scss'],
})
export class DechiffrementComponent {
  decryptionForm: FormGroup;
  fileToDecrypt: File | null = null;
  privateKeyFile: File | null = null;
  fileToDecryptError: string | null = null;
  privateKeyError: string | null = null;

  decryptionMessage: string | null = null;
  decryptionSuccess: boolean | null = null;

  constructor(private flaskService: FlaskApiService) {
    this.decryptionForm = new FormGroup({
      fileToDecrypt: new FormControl(null, Validators.required),
      privateKey: new FormControl(null, Validators.required),
    });
  }

  /**
   * Gestion des fichiers sélectionnés
   */
  onFileSelect(event: any, type: 'fileToDecrypt' | 'privateKeyFile') {
    const file = event.target.files[0];

    if (type === 'fileToDecrypt') {
      if (file) {
        this.fileToDecrypt = file;
        this.fileToDecryptError = null;
        this.decryptionForm.patchValue({ fileToDecrypt: file });
      } else {
        this.fileToDecrypt = null;
        this.fileToDecryptError = 'Veuillez sélectionner un fichier à déchiffrer.';
        this.decryptionForm.patchValue({ fileToDecrypt: null });
      }
    } else if (type === 'privateKeyFile') {
      if (file && file.name.endsWith('.pem')) {
        this.privateKeyFile = file;
        this.privateKeyError = null;
        this.decryptionForm.patchValue({ privateKey: file });
      } else {
        this.privateKeyFile = null;
        this.privateKeyError = 'Veuillez sélectionner un fichier clé privée valide (.pem).';
        this.decryptionForm.patchValue({ privateKey: null });
      }
    }
  }

  /**
   * Méthode pour lancer le déchiffrement
   */
  decryptFile() {
    // Vérifiez que les fichiers sont sélectionnés
    if (this.decryptionForm.invalid || !this.fileToDecrypt || !this.privateKeyFile) {
      this.decryptionMessage = '⚠️ Veuillez sélectionner un fichier à déchiffrer et une clé privée.';
      this.decryptionSuccess = false;
      return;
    }

    console.log('Fichier à déchiffrer:', this.fileToDecrypt);
    console.log('Clé privée:', this.privateKeyFile);

    // Appel au backend Flask via FlaskApiService
    this.flaskService.decryptFile(this.fileToDecrypt, this.privateKeyFile).subscribe({
      next: (response) => {
        console.log('✅ Réponse du serveur (déchiffrement) :', response);
        this.decryptionMessage = '✅ Fichier déchiffré avec succès !';
        this.decryptionSuccess = true;
      },
      error: (err) => {
        console.error('❌ Erreur lors du déchiffrement :', err);
        this.decryptionMessage = '❌ Une erreur est survenue lors du déchiffrement.';
        this.decryptionSuccess = false;
      },
    });
  }
}
