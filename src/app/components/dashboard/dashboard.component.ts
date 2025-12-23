import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Activity } from '../../models/activity.model';
import { ActivityDataService } from '../../services/activity-data.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CardModule, ChartModule, ButtonModule, TableModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  activities: Activity[] = [];
  private destroy$ = new Subject<void>();

  // Chart data
  distanceData: any;
  heartRateData: any;
  aerobicTEData: any;
  cadenceData: any;
  paceData: any;
  strideLengthData: any;
  verticalRatioData: any;
  verticalOscillationData: any;
  groundContactTimeData: any;
  powerData: any;

  // Chart options
  chartOptions: any;

  // Stats
  totalDistance = 0;
  totalCalories = 0;
  avgHeartRate = 0;
  totalActivities = 0;

  constructor(
    private activityData: ActivityDataService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.activityData.activities$
      .pipe(takeUntil(this.destroy$))
      .subscribe(activities => {
        this.activities = activities;

        if (activities.length === 0) {
          this.router.navigate(['/']);
          return;
        }

        this.calculateStats();
        this.prepareCharts();
      });

    this.setupChartOptions();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  calculateStats(): void {
    this.totalActivities = this.activities.length;
    this.totalDistance = this.activities.reduce((sum, a) => sum + a.distance, 0);
    this.totalCalories = this.activities.reduce((sum, a) => sum + a.calories, 0);

    const avgHRSum = this.activities.reduce((sum, a) => sum + a.avgHR, 0);
    this.avgHeartRate = Math.round(avgHRSum / this.activities.length);
  }

  prepareCharts(): void {
    const sortedActivities = [...this.activities].sort((a, b) =>
      a.date.getTime() - b.date.getTime()
    );

    const labels = sortedActivities.map(a => a.date.toLocaleDateString());

    // Distance
    const distanceValues = sortedActivities.map(a => a.distance);
    this.distanceData = {
      labels,
      datasets: [
        {
          label: 'Distance (km)',
          data: distanceValues,
          borderColor: '#42A5F5',
          backgroundColor: 'rgba(66, 165, 245, 0.1)',
          tension: 0.1,
          fill: true
        },
        {
          label: 'Moving Average',
          data: this.calculateMovingAverage(distanceValues, 5),
          borderColor: '#1976D2',
          borderWidth: 2,
          borderDash: [5, 5],
          tension: 0.3,
          fill: false,
          pointRadius: 0
        }
      ]
    };

    // Heart Rate (Avg & Max)
    const avgHRValues = sortedActivities.map(a => a.avgHR);
    const maxHRValues = sortedActivities.map(a => a.maxHR);
    this.heartRateData = {
      labels,
      datasets: [
        {
          label: 'Avg HR',
          data: avgHRValues,
          borderColor: '#EF5350',
          backgroundColor: 'rgba(239, 83, 80, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Max HR',
          data: maxHRValues,
          borderColor: '#AB47BC',
          backgroundColor: 'rgba(171, 71, 188, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Avg HR Trend',
          data: this.calculateMovingAverage(avgHRValues, 5),
          borderColor: '#C62828',
          borderWidth: 2,
          borderDash: [5, 5],
          tension: 0.3,
          fill: false,
          pointRadius: 0
        }
      ]
    };

    // Aerobic TE
    const aerobicTEValues = sortedActivities.map(a => a.aerobicTE);
    this.aerobicTEData = {
      labels,
      datasets: [
        {
          label: 'Aerobic TE',
          data: aerobicTEValues,
          borderColor: '#66BB6A',
          backgroundColor: 'rgba(102, 187, 106, 0.1)',
          tension: 0.1,
          fill: true
        },
        {
          label: 'Moving Average',
          data: this.calculateMovingAverage(aerobicTEValues, 5),
          borderColor: '#388E3C',
          borderWidth: 2,
          borderDash: [5, 5],
          tension: 0.3,
          fill: false,
          pointRadius: 0
        }
      ]
    };

    // Cadence (Avg & Max)
    const avgCadenceValues = sortedActivities.map(a => a.avgRunCadence);
    const maxCadenceValues = sortedActivities.map(a => a.maxRunCadence);
    this.cadenceData = {
      labels,
      datasets: [
        {
          label: 'Avg Cadence',
          data: avgCadenceValues,
          borderColor: '#FFA726',
          backgroundColor: 'rgba(255, 167, 38, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Max Cadence',
          data: maxCadenceValues,
          borderColor: '#FF7043',
          backgroundColor: 'rgba(255, 112, 67, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Avg Cadence Trend',
          data: this.calculateMovingAverage(avgCadenceValues, 5),
          borderColor: '#F57C00',
          borderWidth: 2,
          borderDash: [5, 5],
          tension: 0.3,
          fill: false,
          pointRadius: 0
        }
      ]
    };

    // Pace (Avg & Best in minutes)
    const avgPaceValues = sortedActivities.map(a => this.paceToMinutes(a.avgPace));
    const bestPaceValues = sortedActivities.map(a => this.paceToMinutes(a.bestPace));
    this.paceData = {
      labels,
      datasets: [
        {
          label: 'Avg Pace (min/km)',
          data: avgPaceValues,
          borderColor: '#26C6DA',
          backgroundColor: 'rgba(38, 198, 218, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Best Pace (min/km)',
          data: bestPaceValues,
          borderColor: '#5C6BC0',
          backgroundColor: 'rgba(92, 107, 192, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Avg Pace Trend',
          data: this.calculateMovingAverage(avgPaceValues, 5),
          borderColor: '#0097A7',
          borderWidth: 2,
          borderDash: [5, 5],
          tension: 0.3,
          fill: false,
          pointRadius: 0
        }
      ]
    };

    // Stride Length
    const strideLengthValues = sortedActivities.map(a => a.avgStrideLength);
    this.strideLengthData = {
      labels,
      datasets: [
        {
          label: 'Avg Stride Length (m)',
          data: strideLengthValues,
          borderColor: '#9CCC65',
          backgroundColor: 'rgba(156, 204, 101, 0.1)',
          tension: 0.1,
          fill: true
        },
        {
          label: 'Moving Average',
          data: this.calculateMovingAverage(strideLengthValues, 5),
          borderColor: '#689F38',
          borderWidth: 2,
          borderDash: [5, 5],
          tension: 0.3,
          fill: false,
          pointRadius: 0
        }
      ]
    };

    // Vertical Ratio
    const verticalRatioValues = sortedActivities.map(a => a.avgVerticalRatio);
    this.verticalRatioData = {
      labels,
      datasets: [
        {
          label: 'Avg Vertical Ratio (%)',
          data: verticalRatioValues,
          borderColor: '#FF9800',
          backgroundColor: 'rgba(255, 152, 0, 0.1)',
          tension: 0.1,
          fill: true
        },
        {
          label: 'Moving Average',
          data: this.calculateMovingAverage(verticalRatioValues, 5),
          borderColor: '#F57C00',
          borderWidth: 2,
          borderDash: [5, 5],
          tension: 0.3,
          fill: false,
          pointRadius: 0
        }
      ]
    };

    // Vertical Oscillation
    const verticalOscillationValues = sortedActivities.map(a => a.avgVerticalOscillation);
    this.verticalOscillationData = {
      labels,
      datasets: [
        {
          label: 'Avg Vertical Oscillation (cm)',
          data: verticalOscillationValues,
          borderColor: '#EC407A',
          backgroundColor: 'rgba(236, 64, 122, 0.1)',
          tension: 0.1,
          fill: true
        },
        {
          label: 'Moving Average',
          data: this.calculateMovingAverage(verticalOscillationValues, 5),
          borderColor: '#C2185B',
          borderWidth: 2,
          borderDash: [5, 5],
          tension: 0.3,
          fill: false,
          pointRadius: 0
        }
      ]
    };

    // Ground Contact Time
    const groundContactTimeValues = sortedActivities.map(a => a.avgGroundContactTime);
    this.groundContactTimeData = {
      labels,
      datasets: [
        {
          label: 'Avg Ground Contact Time (ms)',
          data: groundContactTimeValues,
          borderColor: '#8D6E63',
          backgroundColor: 'rgba(141, 110, 99, 0.1)',
          tension: 0.1,
          fill: true
        },
        {
          label: 'Moving Average',
          data: this.calculateMovingAverage(groundContactTimeValues, 5),
          borderColor: '#5D4037',
          borderWidth: 2,
          borderDash: [5, 5],
          tension: 0.3,
          fill: false,
          pointRadius: 0
        }
      ]
    };

    // Power (Avg & Max)
    const avgPowerValues = sortedActivities.map(a => a.avgPower);
    const maxPowerValues = sortedActivities.map(a => a.maxPower);
    this.powerData = {
      labels,
      datasets: [
        {
          label: 'Avg Power (W)',
          data: avgPowerValues,
          borderColor: '#7E57C2',
          backgroundColor: 'rgba(126, 87, 194, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Max Power (W)',
          data: maxPowerValues,
          borderColor: '#5E35B1',
          backgroundColor: 'rgba(94, 53, 177, 0.1)',
          tension: 0.1,
          fill: false
        },
        {
          label: 'Avg Power Trend',
          data: this.calculateMovingAverage(avgPowerValues, 5),
          borderColor: '#4527A0',
          borderWidth: 2,
          borderDash: [5, 5],
          tension: 0.3,
          fill: false,
          pointRadius: 0
        }
      ]
    };
  }

  private calculateMovingAverage(data: number[], windowSize: number): number[] {
    const result: number[] = [];
    for (let i = 0; i < data.length; i++) {
      const start = Math.max(0, i - Math.floor(windowSize / 2));
      const end = Math.min(data.length, i + Math.floor(windowSize / 2) + 1);
      const window = data.slice(start, end);
      const average = window.reduce((sum, val) => sum + val, 0) / window.length;
      result.push(average);
    }
    return result;
  }

  private paceToMinutes(pace: string): number {
    const parts = pace.split(':');
    if (parts.length !== 2) return 0;
    return parseInt(parts[0]) + parseInt(parts[1]) / 60;
  }

  setupChartOptions(): void {
    this.chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: '#495057'
          }
        }
      },
      scales: {
        x: {
          ticks: {
            color: '#495057'
          },
          grid: {
            color: '#ebedef'
          }
        },
        y: {
          ticks: {
            color: '#495057'
          },
          grid: {
            color: '#ebedef'
          }
        }
      }
    };
  }

  uploadNewFile(): void {
    this.activityData.clearActivities();
    this.router.navigate(['/']);
  }

  getRecentActivities(): Activity[] {
    return this.activities.slice(0, 10);
  }
}
