import { Component, CUSTOM_ELEMENTS_SCHEMA, OnChanges, SimpleChanges, Input, EventEmitter, Output } from '@angular/core';
import '@uiux/cc-web/bundle.js';
import * as d3 from 'd3';

@Component({
  selector: 'cva-multi-select',
  imports: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './multi-select.component.html',
  styleUrl: './multi-select.component.css'
})
export class MultiSelectComponent implements OnChanges {
  @Input() tableName: any;
  @Input() labelFromParent: any;
  @Output() tableColumnsSelectionChange: EventEmitter<string[]> = new EventEmitter();
  // commented code below helps me remember the format for the multiselect's data.
  // dataFromWidget = `[{"label": "Ernst Blofeld", "value": "Ernst Blofeld"},
  //       {"label": "Hugo Drax", "value": "Hugo Drax"},
  //       {"label": "Fiona Volpe", "value": "Fiona Volpe"},
  //       {"label": "Adrian Malprave", "value": "Adrian Malprave"}]`;
  dataFromWidget = ``;
  ngOnChanges(changes: SimpleChanges): void {
    for (let c of Object.getOwnPropertyNames(changes)){
      if (changes[c].firstChange) return;// angular runs 'ngOnChanges' when it first loads
    }
    this.setColumns(changes['tableName'].currentValue as string);
  }

  setColumns(tableNameArg: string){
    d3.csv(`CVATables/${tableNameArg}.csv`).then( (rowArray) => {
      var columns: string[] = [];
      var cnt = 0;
      if (columns.length == 0){
        columns = Object.getOwnPropertyNames(rowArray[0]);
        cnt = columns.length;
      }
      this.dataFromWidget = `[`;
      for (let c of columns){
        this.dataFromWidget += `{"label": "${c}", "value": "${c}"}`;
        if (--cnt > 0)
          this.dataFromWidget += `,`;
      }
      this.dataFromWidget += `]`;
    });
  }

  multiSelectCaptured(event: any){
    console.log(`diags: dashboard comp multiselect received event: ${event.currentTarget.items}`);
    // probably emit an event that is caught by the table component who sets its data and headers accordingly
    this.tableColumnsSelectionChange.emit(event.currentTarget.items);
  }
}
