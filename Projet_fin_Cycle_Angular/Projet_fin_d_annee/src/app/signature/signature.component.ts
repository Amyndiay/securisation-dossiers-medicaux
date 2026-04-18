import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FlaskApiService } from '../flask-api.service';

@Component({
  selector: 'app-signature',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './signature.component.html',
  styleUrls: ['./signature.component.css']
})
export class SignatureComponent {
  signatureForm: FormGroup;
  fileToSign: File | null = null;
  privateKeyFile: File | null = null;
  publicKeyFile: File | null = null;

  fileToSignError: string | null = null;
  privateKeyError: string | null = null;
  publicKeyError: string | null = null;

  signatureMessage: string | null = null;
  signatureSuccess: boolean | null = null;
  isLoading: boolean = false; // Indique si la signature est en cours

  constructor(private fb: FormBuilder, private flaskService: FlaskApiService) {
    this.signatureForm = this.fb.group({
      fileToSign: [null, Validators.required],
      privateKeyFile: [null, Validators.required],
      publicKeyFile: [null]
    });
  }

  /**
   * Gère la sélection des fichiers pour chaque champ
   */
  onFileSelect(event: Event, field: string) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];

    if (field === 'fileToSign') {
      // Autoriser tout type de fichier
      this.fileToSignError = null;
      this.fileToSign = file;
    } else if (field === 'privateKeyFile') {
      if (!file.name.endsWith('.pem')) {
        this.privateKeyError = '❌ Le fichier clé privée doit être au format .pem.';
        this.privateKeyFile = null;
      } else {
        this.privateKeyError = null;
        this.privateKeyFile = file;
      }
    } else if (field === 'publicKeyFile') {
      if (!file.name.endsWith('.pem')) {
        this.publicKeyError = '⚠️ Le fichier clé publique doit être au format .pem.';
        this.publicKeyFile = null;
      } else {
        this.publicKeyError = null;
        this.publicKeyFile = file;
      }
    }
  }

  /**
   * Méthode pour signer un fichier
   */
  signFile() {
    if (!this.fileToSign || !this.privateKeyFile) {
      this.signatureMessage = '⚠️ Veuillez sélectionner un fichier à signer et une clé privée.';
      this.signatureSuccess = false;
      return;
    }

    this.isLoading = true; // Activation du chargement
    this.signatureMessage = '⏳ Signature en cours...';
    this.signatureSuccess = null;

    console.log('🖊️ Fichier à signer:', this.fileToSign.name);
    console.log('🔑 Clé privée:', this.privateKeyFile.name);
    if (this.publicKeyFile) {
      console.log('🔓 Clé publique:', this.publicKeyFile.name);
    }

    // Appel au backend Flask via FlaskApiService
    this.flaskService.signFile(this.fileToSign, this.privateKeyFile).subscribe({
      next: (response) => {
        console.log('✅ Réponse du serveur (signature) :', response);
        this.signatureMessage = '✅ Fichier signé avec succès !';
        this.signatureSuccess = true;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('❌ Erreur lors de la signature :', err);
        this.signatureMessage = '❌ Une erreur est survenue lors de la signature.';
        this.signatureSuccess = false;
        this.isLoading = false;
      },
    });
  }
}
