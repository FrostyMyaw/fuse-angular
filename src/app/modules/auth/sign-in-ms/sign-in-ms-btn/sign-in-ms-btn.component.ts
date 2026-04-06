import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { Router } from '@angular/router';
import { AuthService } from 'app/core/auth/auth.service';

@Component({
    selector: 'app-sign-in-ms-btn',
    templateUrl: './sign-in-ms-btn.component.html',
    styleUrls: ['./sign-in-ms-btn.component.scss'],
    standalone: true,
    imports: [MatButtonModule, MatDividerModule],
})
export class SignInMsBtnComponent {
    loading = false;

    constructor(private _auth: AuthService, private _router: Router) {}

    signInWithMicrosoft(): void {
        if (this.loading) {
            return;
        }

        // ---------------------------------------------------------------------------------
        // REAL IMPLEMENTATION (Backend redirect to start Microsoft OAuth)
        // ---------------------------------------------------------------------------------
        // When backend is ready, uncomment the two lines below and remove the mock block.
        // This will perform a full-page redirect to your API to initiate Microsoft login.
        //
        // this._auth.beginMicrosoftOAuthRedirect();
        // return;
        // ---------------------------------------------------------------------------------

        // Current DEV mock sign-in that keeps the app usable during development
        this.loading = true;
        this._auth.signInWithMicrosoft().subscribe({
            next: () => {
                this._router.navigateByUrl('/signed-in-redirect');
            },
            error: () => {
                this.loading = false;
            },
        });
    }
}
