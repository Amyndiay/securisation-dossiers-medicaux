import { Component, OnInit } from '@angular/core';
import { FlaskApiService } from '../flask-api.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-envoie',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './envoie.component.html',
  styleUrls: ['./envoie.component.css']
})
export class EnvoieComponent implements OnInit {

  fileToSend: File | null = null;
  publicKeyFile!: File;

  alertMessage: string = '';  
  alertType: string = '';  
  uploadStatus: string = '';

  constructor(private flaskApiService: FlaskApiService) { }

  ngOnInit() {}

  showAlert(message: string, type: string) {
    this.alertMessage = message;
    this.alertType = type;
    setTimeout(() => {
      this.alertMessage = ''; 
    }, 5000);
  }

  onFileSelected(event: any, type: 'file' | 'key') {
    if (event.target.files.length > 0) {
      const selectedFile = event.target.files[0];
      const fileName = selectedFile.name;

      if (type === 'file' && !fileName.endsWith(".enc")) {
        this.showAlert("❌ Seuls les fichiers chiffrés (.enc) sont autorisés !", "danger");
        event.target.value = ""; 
        return;
      }

      if (type === 'key' && !fileName.endsWith(".pem")) {
        this.showAlert("❌ Seules les clés publiques (.pem) sont autorisées !", "danger");
        event.target.value = ""; 
        return;
      }

      if (type === 'file') {
        this.fileToSend = selectedFile;
      } else {
        this.publicKeyFile = selectedFile;
      }
    }
  }

  sendFile() {
    if (!this.fileToSend) {
      this.showAlert("❗ Veuillez sélectionner un fichier chiffré avant d'envoyer !", "danger");
      return;
    }

    this.uploadStatus = "Envoi du fichier en cours...";
    this.flaskApiService.uploadFile(this.fileToSend).subscribe({
      next: (response) => {
        this.showAlert("✅ Fichier chiffré envoyé avec succès !", "success");
        this.uploadStatus = '';
      },
      error: () => {
        this.showAlert("❌ Échec de l'envoi du fichier !", "danger");
        this.uploadStatus = '';
      }
    });
  }

  sendPublicKey() {
    if (!this.publicKeyFile) {
      this.showAlert("❗ Veuillez sélectionner une clé publique avant d'envoyer !", "danger");
      return;
    }
  
    this.uploadStatus = "Envoi de la clé publique en cours...";
    this.flaskApiService.uploadPublicKey(this.publicKeyFile).subscribe({
      next: () => {
        this.showAlert("✅ Clé publique envoyée avec succès !", "success");
        this.uploadStatus = '';
      },
      error: () => {
        this.showAlert("❌ Échec de l'envoi de la clé publique !", "danger");
        this.uploadStatus = '';
      }
    });
  }
  
  
}
