import { Component, OnChanges, OnInit, ElementRef, CUSTOM_ELEMENTS_SCHEMA, ViewChild, SimpleChanges } from '@angular/core';
declare var jQuery: any; // Declare jQuery to be available globally
import { Widget } from '../widget';
import { DdlComponent } from '../ddl/ddl.component';
import * as d3 from 'd3';
import * as _ from 'lodash';
import 'jquery';
import 'jquery-ui';
import 'pivottable';
import 'pivottable/dist/pivot.min.js';
import 'pivottable/dist/pivot.min.css';

@Component({
  selector: 'cva-pivotTable',
  standalone: true,
  imports: [DdlComponent],
  schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
  templateUrl: './cva-pivot-table.component.html',
  styleUrls: ['./cva-pivot-table.component.css', './pivot.css']
})
export class PivotTableComponent extends Widget implements OnChanges {
  @ViewChild('pivotContainer', ({ read: ElementRef })) pivotContainer!: ElementRef<HTMLElement>;
  private pivotTableData: any[] = [];
  private firstColumnName = "";
  private secondColumnName = "";
  private thirdColumnName = "";
  
  override ngOnChanges(changes: SimpleChanges): void {
    if (this.checkFirstChange(changes)) return;
    this.newSourceTable();
  }
  override newSourceTable(): void {
    this.firstColumnName = this.defaultSelection;
    this.secondColumnName = this.defaultSelection;
    this.thirdColumnName = this.defaultSelection;
    this.pivotTableData = [];
    this.getColumnNames();
  }
  override getColumnNames(){
      d3.csv(`CVATables/${this.sourceTable}.csv`).then( (rowArray) => {
        if (rowArray.length > 0){
          let row1 = rowArray[0];
          for (let colName of _.sortBy(Object.getOwnPropertyNames(row1))){
            this.categories += `,${colName}`;
          }
        }
      });
    }

    private duplicatePresent(nameToCheck: string, ...preExisting: string[]): boolean {
      for (let previousName of preExisting){
        if (nameToCheck.toLowerCase() === previousName.toLowerCase()) return true;
      }
      return false;
    }

    private columnSelectionsReady(): boolean {
      if (this.columnMatchWarning) return false;
      return (this.firstColumnName.toLowerCase() !== this.defaultSelection.toLowerCase() &&
              this.secondColumnName.toLowerCase() !== this.defaultSelection.toLowerCase() &&
              this.thirdColumnName.toLowerCase() !== this.defaultSelection.toLowerCase());
    }

    updateFirstColumn(event: any){
      if (this.duplicatePresent(event, this.secondColumnName, this.thirdColumnName)){
        this.columnMatchWarning = true;
        return;
      }
      else this.columnMatchWarning = false;
      this.firstColumnName = event;
      if (this.columnSelectionsReady()) this.graphicalPart();
    }
    updateSecondColumn(event: any){
      if (this.duplicatePresent(event, this.firstColumnName, this.thirdColumnName)){
        this.columnMatchWarning = true;
        return;
      }
      else this.columnMatchWarning = false;
      this.secondColumnName = event;
      if (this.columnSelectionsReady()) this.graphicalPart();
    }
    updateThirdColumn(event: any){
      if (this.duplicatePresent(event, this.firstColumnName, this.secondColumnName)){
        this.columnMatchWarning = true;
        return;
      }
      else this.columnMatchWarning = false;
      this.thirdColumnName = event;
      if (this.columnSelectionsReady()) this.graphicalPart();
    }

    override graphicalPart(): void {
      d3.csv(`CVATables/${this.sourceTable}.csv`).then( (rowArray) => {
      let firstColHolder = "";
      let secondColHolder = "";
      let thirdColHolder = "";
      for (let row of rowArray){
        firstColHolder = (row as any)[this.firstColumnName];
        secondColHolder = (row as any)[this.secondColumnName];
        thirdColHolder = (row as any)[this.thirdColumnName];
        this.pivotTableData.push({[this.firstColumnName]: firstColHolder, [this.secondColumnName]: secondColHolder, [this.thirdColumnName]: thirdColHolder});
      }

      var options = {
        rows: [this.firstColumnName],
        cols: [this.secondColumnName],
        names: [this.thirdColumnName],
        aggregatorName: "Sum"
      };

      ($(this.pivotContainer.nativeElement) as any).pivotUI(
        this.pivotTableData,
        options
      );

    });
    }
  }