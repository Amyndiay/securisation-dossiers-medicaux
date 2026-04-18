import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { FlaskApiService } from '../flask-api.service';

@Component({
  selector: 'app-generate-key',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './generate-key.component.html',
  styleUrls: ['./generate-key.component.scss'],
})
export class GenerateKeyComponent {
  keyForm: FormGroup;
  isLoading: boolean = false; // Indique si la génération est en cours
  message: string | null = null; // Message de succès ou d'erreur
  isSuccess: boolean = false; // Détermine le type de message (succès ou erreur)

  constructor(private flaskService: FlaskApiService) {
    this.keyForm = new FormGroup({
      keySize: new FormControl('1024', Validators.required), // Taille des clés
    });
  }

  generateKeys() {
    if (this.keyForm.valid) {
      this.isLoading = true; // Affiche "Génération en cours..."
      this.message = 'Génération des clés en cours...';
      this.isSuccess = false;

      this.flaskService.generateKeys().subscribe({
        next: () => {
          this.isLoading = false;
          this.message = 'Clés générées avec succès !';
          this.isSuccess = true;
        },
        error: (error) => {
          console.error('Erreur lors de la génération des clés:', error);
          this.isLoading = false;
          this.message = 'Erreur : Impossible de générer les clés. Veuillez réessayer.';
          this.isSuccess = false;
        },
      });
    } else {
      this.message = 'Le formulaire est invalide. Veuillez corriger les erreurs avant de continuer.';
      this.isSuccess = false;
    }
  }
}