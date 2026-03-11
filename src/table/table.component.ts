import { Component, SimpleChanges, OnChanges, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { MultiSelectComponent } from '../multi-select/multi-select.component';
import { Widget } from '../widget';
import * as _ from 'lodash';
import * as d3 from 'd3';
import '@uiux/cc-web/bundle.js';
import { DdlComponent } from '../ddl/ddl.component';

@Component({
  selector: 'cva-table',
  imports: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './table.component.html',
  styleUrl: './table.component.css'
})
export class TableComponent extends Widget implements OnChanges {
  tableData = `{}`;
  tableConfig=`[]`;
  rowStart = 0;
  rowEnd = 20;
  rowIncrement = 20;
  pageList = ``;
  paginationPage = 0;
  paginationTotalRecords = 0;
  multiSelectInstructions = 'Please select a column from this table';
  columnNames: string[] = [];
  // For an unknown reason, Angular was not updating the DOM when the bound properties for the cc-table were changing.
  // So we use this changeDetectorArr and track it in a @for directive in the component's template markup.
  changeDetectorArr: number[] = [0];

  override ngOnChanges(changes: SimpleChanges): void {
    if (this.checkFirstChange(changes)) return;
    this.paginationPage = 1;
    this.setPaginationTotalRecords();
    this.writeConfig();
    this.readData();
  }

  private setPaginationTotalRecords(){
    d3.csv(`CVATables/${this.sourceTable}.csv`).then( (rowArray) => {
      this.paginationTotalRecords = rowArray.length;
    } );
  }

  handleDatatablePagination(event: any){
    let pg = event.detail.page;
    this.paginationPage = pg;
    this.rowIncrement = event.detail.take;
    if (this.tableConfig.length > 0){
      let headers = this.getColumnNamesFromHeaders();
      this.rowStart = (pg-1) * this.rowIncrement;
      this.rowEnd = pg * this.rowIncrement;
      this.readData(headers);
    }
  }

  async writeConfig(columnNames: string[] = []){
    await d3.csv(`CVATables/${this.sourceTable}.csv`).then( (rowArray) => {
      if (columnNames.length == 0 && rowArray.length > 0){
        columnNames = Object.getOwnPropertyNames(rowArray[0]);
      }
    } );

    console.log(`diags: table component received string[] from its child component.`);
    var cnt = columnNames.length;
    this.tableConfig = `[`;
    for (let name of columnNames){
      this.tableConfig += `{"property": "${name}", "header": "${name}", "sortable": true}`
      if (--cnt > 0){
        this.tableConfig += `,`;
      }
    }
    this.tableConfig += `]`;
  }

  async readData(columnNames: string[] = []){
    await d3.csv(`CVATables/${this.sourceTable}.csv`).then( (rowArray) => {
      let end = Math.min(rowArray.length, this.rowEnd);
      this.tableData = `[`;
      if (columnNames.length == 0 && rowArray.length > 0){
        columnNames = Object.getOwnPropertyNames(rowArray[0]);
      }
      for (let row of _.slice(rowArray, this.rowStart, end)){
        var columnCnt = columnNames.length;
        this.tableData += `{`;
        for (let cn of columnNames){
          this.tableData += `"${cn}": "${row[cn].trim()}"`;

          if (--columnCnt > 0){
            this.tableData += `,`;
          }
        }
        this.tableData += `}`;

        if (--end > this.rowStart){
          this.tableData += `,`;
        }
      }
      this.tableData += `]`;
    });
  }

  private getColumnNamesFromHeaders(): string[] {
    let strArr: string[] = [];
    var objArr = JSON.parse(this.tableConfig);
    for (let obj of objArr){
      strArr.push(obj.header);
    }
    return strArr;
  }

  override graphicalPart(): void {
    // needed to inherit other things from Widget.ts but not this method.
  }
}
