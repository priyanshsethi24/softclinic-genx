export class AadhaarDataModel {
  uid: string = '';
  name: string = '';
  dob: string = '';
  gender: string = '';
  co: string = '';
  house: string = '';
  street: string = '';
  loc: string = '';
  state: string = '';
  pc: string = '';
  
  get fullAddress(): string {
    return [this.house, this.street, this.loc, this.state, this.pc]
      .filter(x => x)
      .join(', ');
  }
}
