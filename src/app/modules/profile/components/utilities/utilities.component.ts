import { Component } from '@angular/core';

@Component({
  selector: 'app-profile-utilities',
  templateUrl: './utilities.component.html',
  styleUrls: ['./utilities.component.scss']
})
export class UtilitiesComponent {
  // Simple list of quick actions to make sense for the profile area
  shortcuts = [
    { icon: 'edit', label: 'Edit profile', hint: 'Update your name and avatar', route: '/settings' },
    { icon: 'lock', label: 'Change password', hint: 'Keep your account secure', route: '/auth/forgot-password' },
    { icon: 'notifications', label: 'Notifications', hint: 'Manage alerts and emails', route: '/settings' },
    { icon: 'credit_card', label: 'Payment methods', hint: 'Manage your cards', route: '/settings' },
  ];
}
