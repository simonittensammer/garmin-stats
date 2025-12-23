import { Injectable } from '@angular/core';
import { Activity } from '../models/activity.model';

@Injectable({
  providedIn: 'root'
})
export class CsvParserService {

  parseCSV(csvText: string): Activity[] {
    const lines = csvText.split('\n');
    const headers = lines[0].split(',');
    const activities: Activity[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values = this.parseCSVLine(line);
      if (values.length < headers.length) continue;

      const activity: Activity = {
        activityType: values[0],
        date: new Date(values[1]),
        favorite: values[2] === 'true',
        title: values[3],
        distance: this.parseFloat(values[4]),
        calories: this.parseInt(values[5]),
        time: values[6],
        avgHR: this.parseInt(values[7]),
        maxHR: this.parseInt(values[8]),
        aerobicTE: this.parseFloat(values[9]),
        avgRunCadence: this.parseInt(values[10]),
        maxRunCadence: this.parseInt(values[11]),
        avgPace: values[12],
        bestPace: values[13],
        totalAscent: this.parseInt(values[14]),
        totalDescent: this.parseInt(values[15]),
        avgStrideLength: this.parseFloat(values[16]),
        avgVerticalRatio: this.parseFloat(values[17]),
        avgVerticalOscillation: this.parseFloat(values[18]),
        avgGroundContactTime: this.parseInt(values[19]),
        avgGAP: values[20],
        normalizedPower: this.parseInt(values[21]),
        trainingStressScore: this.parseFloat(values[22]),
        avgPower: this.parseInt(values[23]),
        maxPower: this.parseInt(values[24]),
        steps: this.parseInt(values[25].replace(/,/g, '')),
        bodyBatteryDrain: values[26] === '--' ? null : this.parseInt(values[26]),
        decompression: values[27],
        bestLapTime: values[28],
        numberOfLaps: this.parseInt(values[29]),
        movingTime: values[30],
        elapsedTime: values[31],
        minElevation: this.parseInt(values[32]),
        maxElevation: this.parseInt(values[33])
      };

      activities.push(activity);
    }

    return activities;
  }

  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }

    result.push(current.trim());
    return result;
  }

  private parseFloat(value: string): number {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  }

  private parseInt(value: string): number {
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? 0 : parsed;
  }
}
