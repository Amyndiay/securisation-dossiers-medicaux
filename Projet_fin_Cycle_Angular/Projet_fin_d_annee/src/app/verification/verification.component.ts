import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FlaskApiService } from '../flask-api.service';

@Component({
  selector: 'app-verification',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './verification.component.html',
  styleUrls: ['./verification.component.css']
})
export class VerificationComponent {
  signatureForm: FormGroup;
  fileToSign: File | null = null;
  signedFile: File | null = null;
  publicKeyFile: File | null = null;

  fileToSignError: string | null = null;
  signedFileError: string | null = null;
  publicKeyError: string | null = null;

  verificationMessage: string | null = null;
  verificationSuccess: boolean | null = null;
  isLoading: boolean = false;  // Ajout du chargement

  constructor(private fb: FormBuilder, private flaskService: FlaskApiService) {
    this.signatureForm = this.fb.group({
      fileToSign: [null, Validators.required],
      signedFile: [null, Validators.required],
      publicKeyFile: [null, Validators.required],
    });
  }

  onFileSelect(event: Event, field: string) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];

    if (field === 'fileToSign') {
      this.fileToSignError = null;
      this.fileToSign = file;
    } else if (field === 'signedFile') {
      if (!file.name.endsWith('.sig')) {
        this.signedFileError = '❌ Le fichier de signature doit être au format .sig.';
        this.signedFile = null;
      } else {
        this.signedFileError = null;
        this.signedFile = file;
      }
    } else if (field === 'publicKeyFile') {
      if (!file.name.endsWith('.pem')) {
        this.publicKeyError = '❌ Le fichier clé publique doit être au format .pem.';
        this.publicKeyFile = null;
      } else {
        this.publicKeyError = null;
        this.publicKeyFile = file;
      }
    }
  }

  verifierSignature() {
    if (!this.fileToSign || !this.publicKeyFile || !this.signedFile) {
      this.verificationMessage = '⚠️ Veuillez sélectionner le fichier original, la clé publique et la signature.';
      this.verificationSuccess = false;
      return;
    }

    console.log('🔍 Fichier original:', this.fileToSign.name);
    console.log('🔍 Clé publique:', this.publicKeyFile.name);
    console.log('🔍 Signature:', this.signedFile.name);

    this.isLoading = true; // Début du chargement
    this.verificationMessage = null;

    this.flaskService.verifierSignature(this.fileToSign, this.publicKeyFile, this.signedFile).subscribe({
      next: (response) => {
        console.log('✅ Réponse du serveur (vérification) :', response);
        this.verificationMessage = `✅ ${response.message}`;
        this.verificationSuccess = true;
      },
      error: (err) => {
        console.error('❌ Erreur lors de la vérification de la signature :', err);
        this.verificationMessage = '❌ Signature invalide';
        this.verificationSuccess = false;
      },
      complete: () => {
        this.isLoading = false; // Fin du chargement
      }
    });
  }
}
