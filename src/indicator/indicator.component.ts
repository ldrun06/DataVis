import { Component, CUSTOM_ELEMENTS_SCHEMA, OnChanges, SimpleChanges } from '@angular/core';
import { Widget } from '../widget';
import * as d3 from 'd3';
import * as _ from 'lodash';
import '@uiux/cc-web/bundle.js';
import { DdlComponent } from '../ddl/ddl.component';

@Component({
  selector: 'cva-indicator',
  imports: [DdlComponent],
  schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
  templateUrl: './indicator.component.html',
  styleUrl: './indicator.component.css'
})
export class IndicatorComponent extends Widget implements OnChanges {
  private data: number[] = [];
  
  // "total", "totalUnique", "sum", "median", "min", "max", "avg"
  desiredMathOp = "Total";
  desiredColumn = "";
  indicator = 0;
  defaultColumn = "Please select a column";
  mathOperators = "Total,TotalUnique,Sum,Median,Min,Max,Avg";
  numericDataPointsList = this.defaultColumn;

  override ngOnChanges(changes: SimpleChanges): void {
    this.reset();
    this.getColumnNames();
  }

  reset(){
    this.numericDataPointsList = this.defaultColumn;
    this.indicator = 0;
    this.desiredColumn = "";
  }

  override getColumnNames(){
    d3.csv(`CVATables/${this.sourceTable}.csv`).then( (rowArray) => {
      if (rowArray.length > 0){
        let row1 = rowArray[0];
          for (let n of _.sortBy(Object.getOwnPropertyNames(row1))){
            let checkThisProperty = row1[n] as string;
            if (!Number.isNaN(Number(checkThisProperty))){
              this.numericDataPointsList += `,${n}`;
            }
        }
      }
    });
  }

  private processData(col = ""){
    if (col.startsWith("Please")){
      this.desiredColumn = "";
    }
    else{
      d3.csv(`CVATables/${this.sourceTable}.csv`).then( (rowArray) => {
        if (col.toLowerCase() !== this.desiredColumn.toLowerCase()){
          this.desiredColumn = col;
          this.data = [];
          for (let row of rowArray){
            this.data.push(Number(row[col]));
          }
          this.data = _.sortBy(this.data);
        }
        if (this.data.length > 0){
          var l = this.data.length;
          switch (this.desiredMathOp.toLowerCase()){
            case "total":
              this.indicator = this.data.length;
            break;
            case "totalunique":
              this.indicator = _.uniq(this.data).length;
            break;
            case "sum":
              this.indicator = this.getSum(this.data);
            break;
            case "median":
              var median = 0;
              if (l % 2 == 0){
                let h = l/2;
                median = (this.data[h] + this.data[h-1]) / 2;
              }
              else{
                let index = Math.trunc(l/2);
                median = this.data[index];
              }
              this.indicator = median;
            break;
            case "min":
              this.indicator = this.data[0];
            break;
            case "max":
              this.indicator = this.data[l-1];
            break;
            case "avg":
              this.indicator = this.getSum(this.data) / l;
            break;
          }
        }
      });
    }
  }

  getSum(vals: number[]): number{
    var res = 0;
    for (let v of vals){
      res += v;
    }
    return res;
  }

  updateMathFunction(event: any){
    this.indicator = 0;
    this.desiredMathOp = event;
    this.processData(this.desiredColumn);
  }

  updateSelectedNumericalColumn(event: any){
    this.indicator = 0;
    let col = event;
    this.processData(col);
  }

  logSeparateEvent(datat: any){
  }

  override graphicalPart(): void {
    // needed to inherit other things from Widget.ts but not this method.
  }
}
