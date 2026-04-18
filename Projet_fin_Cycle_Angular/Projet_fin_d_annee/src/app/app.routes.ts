import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { GenerateKeyComponent } from './generate-key/generate-key.component';
import { SignatureComponent } from './signature/signature.component';
import { ChiffrementComponent } from './chiffrement/chiffrement.component';
import { DechiffrementComponent } from './dechiffrement/dechiffrement.component';
import { VerificationComponent } from './verification/verification.component';
import { EnvoieComponent } from './envoie/envoie.component';
export const routes: Routes = [
    {path: 'home', component: HomeComponent},
    {path: 'generate', component: GenerateKeyComponent},
    {path: 'signature', component: SignatureComponent},
    {path: 'chiffrement', component: ChiffrementComponent},
    {path: 'dechiffrement', component: DechiffrementComponent},
    {path: 'verification',component: VerificationComponent},
    {path: 'envoie',component: EnvoieComponent} 
];
