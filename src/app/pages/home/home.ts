
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

import {
  LucideArrowUpRight,
  LucideArrowRight,
  LucideGraduationCap,
  LucideMessagesSquare,
  LucideChartNoAxesCombined,
  LucideClipboardList,
  LucideBuilding2,
  LucideShieldCheck,
  LucideCheck
} from '@lucide/angular';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterLink,

    LucideArrowUpRight,
    LucideArrowRight,
    LucideGraduationCap,
    LucideMessagesSquare,
    LucideChartNoAxesCombined,
    LucideClipboardList,
    LucideBuilding2,
    LucideShieldCheck,
    LucideCheck
  ],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  readonly authService = inject(AuthService);
}
