import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FileUploadModule } from 'primeng/fileupload';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { CsvParserService } from '../../services/csv-parser.service';
import { ActivityDataService } from '../../services/activity-data.service';

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [CommonModule, FileUploadModule, ButtonModule, CardModule, MessageModule],
  templateUrl: './file-upload.component.html',
  styleUrl: './file-upload.component.css'
})
export class FileUploadComponent {
  errorMessage: string | null = null;

  constructor(
    private csvParser: CsvParserService,
    private activityData: ActivityDataService,
    private router: Router
  ) {}

  onFileSelect(event: any): void {
    const file = event.files[0];
    this.errorMessage = null;

    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        try {
          const csvText = e.target.result;
          const activities = this.csvParser.parseCSV(csvText);

          if (activities.length === 0) {
            this.errorMessage = 'No valid activities found in the CSV file.';
            return;
          }

          this.activityData.setActivities(activities);
          this.router.navigate(['/dashboard']);
        } catch (error) {
          this.errorMessage = 'Error parsing CSV file. Please check the file format.';
          console.error('CSV parsing error:', error);
        }
      };
      reader.readAsText(file);
    }
  }

  onClear(): void {
    this.errorMessage = null;
  }
}
