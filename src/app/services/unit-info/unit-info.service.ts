import { Injectable, signal } from '@angular/core';
import { UnitDTO } from '../../declarations/dto/UnitDTO';

@Injectable({
  providedIn: 'root'
})
export class UnitInfoService {

  currentUnit = signal<UnitDTO | undefined>(undefined);
  lockUnit = signal<boolean>(false);

  unitList = signal<UnitDTO[]>([]);

  setCurrentUnit(newUnit: UnitDTO | undefined): void {
    this.currentUnit.set(newUnit);
    console.log('change')
  }

  setUnitList(newUnitList: UnitDTO[]): void {
    this.unitList.set(newUnitList);

    // TODO: ask if is better to set it as undefined or to set a default
    // this.currentUnit.set(this.unitList()[0]);
    this.currentUnit.set(undefined);
    console.log("change units")
  }

  setLockUnit(lock: boolean) {
    this.lockUnit.set(lock)
  }
}
