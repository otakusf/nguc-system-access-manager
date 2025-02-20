import { Injectable, signal} from '@angular/core';
import { NaturalPersonDTO } from "nguc-person-domain"

@Injectable({
  providedIn: 'root'
})
export class UserInfoService {

  naturalPerson = signal<NaturalPersonDTO | undefined >(undefined);

  constructor() {}

  setNaturalPerson(naturalPerson: NaturalPersonDTO){
    this.naturalPerson.set(naturalPerson);
  }

}