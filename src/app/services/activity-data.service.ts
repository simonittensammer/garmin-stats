import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Activity } from '../models/activity.model';

@Injectable({
  providedIn: 'root'
})
export class ActivityDataService {
  private activitiesSubject = new BehaviorSubject<Activity[]>([]);
  public activities$ = this.activitiesSubject.asObservable();

  setActivities(activities: Activity[]): void {
    this.activitiesSubject.next(activities);
  }

  getActivities(): Activity[] {
    return this.activitiesSubject.value;
  }

  clearActivities(): void {
    this.activitiesSubject.next([]);
  }
}
