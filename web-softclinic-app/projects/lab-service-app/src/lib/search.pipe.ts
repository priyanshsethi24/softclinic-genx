import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'search'
})
export class SearchPipe implements PipeTransform {

  transform(data: any[], searchTxt: string): any[] {
    if(!data || !data.length) return data;
    if(!searchTxt || !searchTxt.length) return data;
    return data.filter(item => {
		console.log(item.viewValue);
      return item.viewValue.toString().toLowerCase().indexOf(searchTxt.toLowerCase()) > -1
    });
  }

}
