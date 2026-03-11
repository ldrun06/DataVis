import { Component, Input, SimpleChanges } from "@angular/core";
import * as _ from 'lodash';
import * as d3 from 'd3';
import 'jquery';
import 'jquery-ui';

@Component({
  template: ''
})
export abstract class Widget{
  protected maxCount = 0;
  protected maxAssociatedValue: Number = 0;
  protected numericValueColumnSelected = false;
  protected valueFunction: ChartValueFunctions = ChartValueFunctions.CountUnique;
  protected columnMatchWarning = false;
  protected svg: any;
  protected margin!: number;
  protected width!: number;
  protected height!: number;
  protected svgID!: string;
  protected Tooltip!: any;

  protected categoryData: any[] = [];
  protected valueData: any[] = [];
  protected defaultSelection = "Select source table first";
  categories = this.defaultSelection;
  selectedCat = "";
  values = this.defaultSelection;
  selectedValue = "";
  
  protected colors: any;
  protected colorRange = [ "#F54927", "#F5A327", "#F5DA27", "#5EF527", "#27F5A6", "#27F5D3", "#27E0F5", "#27A3F5", "#2750F5", "#3827F5",
    "#7327F5", "#A927F5", "#D627F5", "#F527E0", "#F527AD", "#F52773", "#990000", "#009900", "#000099" ];
  
  @Input() sourceTable: any;
  protected checkFirstChange(changes: SimpleChanges): boolean {
    for (let prop of Object.getOwnPropertyNames(changes)){
      if (changes[prop].firstChange)
        return true;
    }
    return false;
  }
  
  public ngOnChanges(changes: SimpleChanges): void {
    if (this.checkFirstChange(changes)) return;
    this.cleanSvgCanvas(this.svgID);
    this.newSourceTable();
  }

  protected newSourceTable(): void{
    console.log(`diags: widget parent class attempting to reset category selection.`);
    this.selectedCat = "";
    this.categories = this.values = this.defaultSelection;

    this.clearValueDisplay();
    this.getColumnNames();
  }

  private getMaxAssociatedValue(): Number {
    let max = _.maxBy(this.categoryData, (cd) => (cd as any).associatedValue).associatedValue;
    return max;
  }

  private calculateAssociatedValue(mappingFunction: (group: any[]) => any){
    const result = _.chain(this.valueData)
    .groupBy(this.selectedCat)
    .mapValues(group => mappingFunction(group))
    .value();

    _.forEach(result, (mappedValue, key1Value) => {
      let cat = _.find(this.categoryData, {[this.selectedCat]: key1Value});
      cat.associatedValue = mappedValue;
    });
  }
  
  private calculateCountUnique(){
    const result = _.chain(this.valueData)
    .groupBy(this.selectedCat)
    .mapValues(group => _.uniqBy(group, this.selectedValue).length)
    .value();

    _.forEach(result, (uniqueKey2Count, key1Value) => {
      //console.log(`diags: key1: ${key1Value}, unique key2 count: ${uniqueKey2Count}`);
      let cat = _.find(this.categoryData, {[this.selectedCat]: key1Value});
      cat.associatedValue = uniqueKey2Count;
    });
  }

  private calculateSum(){
    const result = _.chain(this.valueData)
    .groupBy(this.selectedCat)
    .mapValues(group => _.sumBy(group, this.selectedValue))
    .value();

    _.forEach(result, (sumKey2Value, key1Value) => {
      let cat = _.find(this.categoryData, {[this.selectedCat]: key1Value});
      cat.associatedValue = sumKey2Value;
    });
  }

  private calculateCountAll(){
    const result = _.chain(this.valueData)
    .groupBy(this.selectedCat)
    .mapValues(group => _.filter(group, (item) => !isNaN(Number((item as any)[this.selectedValue])) ).length)
    .value();

    _.forEach(result, (countKey2Value, key1Value) => {
      let cat = _.find(this.categoryData, {[this.selectedCat]: key1Value});
      cat.associatedValue = countKey2Value;
    });
  }

  private calculateMin(){
    const result = _.chain(this.valueData)
    .groupBy(this.selectedCat)
    .mapValues(group => _.minBy(group, this.selectedValue))
    .value();

    _.forEach(result, (minKey2Value, key1Value) => {
      let cat = _.find(this.categoryData, {[this.selectedCat]: key1Value});
      cat.associatedValue = minKey2Value;
    });
  }

  private calculateMax(){
    // obtains the minimum of the entries in the second column that are associated with each entry in the first column.
    const result = _.chain(this.valueData)
    .groupBy(this.selectedCat)
    .mapValues(group => _.maxBy(group, this.selectedValue))
    .value();

    _.forEach(result, (minKey2Value, key1Value) => {
      let cat = _.find(this.categoryData, {[this.selectedCat]: key1Value});
      cat.associatedValue = minKey2Value;
    });
  }
  
  protected applyColorsToCategory(categoryProperty: any): void {
    this.colors = d3.scaleOrdinal()
    .domain(this.categoryData.map(d => (d as any)[categoryProperty].toString()))
    .range(this.colorRange);
  }
  
  protected cleanSvgCanvas(figureID: string): void {
    d3.select(figureID).selectChildren("*").remove();
    d3.select(figureID).html("");
  }

  protected createSvg(figureID: string): void {
    this.svg = d3.select(figureID)
    .append("svg")
    .attr("width", this.width + (this.margin * 2))
    .attr("height", this.height + (this.margin * 2))
    .append("g")
    .attr("transform", "translate(" + this.margin + "," + this.margin + ")");
  }
  
  protected getColumnNames(){
    d3.csv(`CVATables/${this.sourceTable}.csv`).then( (rowArray) => {
      if (rowArray.length > 0){
        let row1 = rowArray[0];
        for (let colName of _.sortBy(Object.getOwnPropertyNames(row1))){
          this.categories += `,${colName}`;
          this.values += `,${colName}`;
        }
      }
    });
  }
  
  protected updateCategory(event: any){
    if (event.toLowerCase() === this.selectedValue.toLowerCase()){
      this.columnMatchWarning = true;
      return;
    }
    this.columnMatchWarning = false;
    this.selectedCat = event;

    this.clearValueDisplay();

    if (this.selectedValue.length > 0)
      this.dataRetrieval();
  }

  protected updateValue(event: any){
    if (event.toLowerCase() === this.selectedCat.toLowerCase()){
      this.columnMatchWarning = true;
      return;
    }
    this.columnMatchWarning = false;
    this.selectedValue = event;

    this.clearValueDisplay();
    
    if (this.selectedCat.length > 0)
      this.dataRetrieval();
  }

  protected updateFunction(event: any){
    this.valueFunction = event as ChartValueFunctions;

    //TODO- call dataRetrieval() again to refresh the chart with the new function.
    // probably clear the value display too.
  }
  
  protected clearValueDisplay(){
    d3.select("#valueDisplay").selectChildren("*").remove();
    d3.select("#valueDisplay").html("");
  }

  protected setTooltipDiv(container: HTMLElement){
    this.Tooltip = d3.select(container)
    .append("div")
    .attr("id", "uniqueValueCountDisplay")
    .style("opacity", 0)
    .attr("class", "tooltip")
    .style("background-color", "white")
    .style("border", "solid")
    .style("border-width", "2px")
    .style("border-radius", "5px")
    .style("padding", "5px");
  }

  // Tooltip event handlers for Angular and TypeScript
  protected mouseover = (event: any, d: any) => {
    console.log(`diags: ${event} mouseover event in bar chart.`);
    this.Tooltip
      .html(`${this.selectedValue} unique count for '${d[this.selectedCat]}': ${d.associatedValue}`)
      .style("opacity", 1);
    d3.select(event.currentTarget as any)
      .style("stroke", "black")
      .style("opacity", 1);
  };

  protected mouseleave = (event: any, d: any) => {
    console.log(`diags: ${event} mouseleave event in bar chart.`);
    this.Tooltip
      .style("opacity", 0);
    d3.select(event.currentTarget as any)
      .style("stroke", "none")
      .style("opacity", 0.8);
  };
    
  protected dataRetrieval() {
    var a = "";
    let b: Number = 0;
    this.categoryData = [];
    this.valueData = [];
    
    d3.csv(`CVATables/${this.sourceTable}.csv`).then( (dsvRowArray) => {
      if (dsvRowArray.length === 0){
        console.error(`diags: dataRetrieval found zero-length data array.`);
        return;
      }

      var categoryProperty: keyof d3.DSVRowString<string> = "";
      var valueProperty: keyof d3.DSVRowString<string> = "";

      this.numericValueColumnSelected = dsvRowArray.some(row => {
        const value = (row as any)[this.selectedValue];
        return !isNaN(Number(value)) && value !== null && value !== '';
      });

      for (let row of dsvRowArray){
        categoryProperty = this.selectedCat;
        valueProperty = this.selectedValue;
        a = (row as any)[categoryProperty];
        b = (row as any)[valueProperty];

        let cat = _.find(this.categoryData, {[`${categoryProperty}`]: a});
        if (cat !== undefined){// we found it so we're not pushing a new entry to the dataset. We're updating its count.
          cat.count += 1;
          if (cat.count > this.maxCount){
            this.maxCount = cat.count;
          }
        }
        else{
          this.categoryData.push({[`${categoryProperty}`]: a, count: 1, associatedValue: 0});
        }
        this.valueData.push({[`${categoryProperty}`]: a, [`${valueProperty}`]: b});
      }

      if (!this.numericValueColumnSelected || this.valueFunction === ChartValueFunctions.CountUnique){
        //number of unique entries in the second column that are associated with each entry in the first column.
        // Group by key1, then count unique key2 values for each key1
        this.calculateAssociatedValue(group => _.uniqBy(group, this.selectedValue).length);
      }
      else{
        switch (this.valueFunction){
          case ChartValueFunctions.Sum:
            // The sum of the entries in the second column that are associated with each entry in the first column.
            this.calculateAssociatedValue(group => _.sumBy(group, this.selectedValue));
            break;
          case ChartValueFunctions.CountAll:
          // obtains the count of all entries in the second column that are convertible to Number.
          // grouped by unique entries in the first column.
            this.calculateAssociatedValue(group => _.filter(group, (item) => !isNaN(Number((item as any)[this.selectedValue])) ).length);
            break;
          case ChartValueFunctions.Min:
            // obtains the minimum of the entries in the second column that are associated with each entry in the first column.
            this.calculateAssociatedValue(group => _.minBy(group, this.selectedValue));
            break;
          case ChartValueFunctions.Max:
            this.calculateAssociatedValue(group => _.maxBy(group, this.selectedValue));
            break;
          case ChartValueFunctions.Avg:
            this.calculateAssociatedValue(group => _.meanBy(group, this.selectedValue));
            break;
          case ChartValueFunctions.Median:
            this.calculateAssociatedValue(group => medianBy(group, obj => Number((obj as any)[this.selectedValue])));
            break;
        }
      }
      this.maxAssociatedValue = this.getMaxAssociatedValue();
      this.applyColorsToCategory(categoryProperty);
      this.cleanSvgCanvas(this.svgID);
      this.graphicalPart();
    });
  }

  abstract graphicalPart(): void;
  
}
function medianBy<T>(array: T[], iteratee: (item: T) => number): number | undefined {
  if (!array.length) {
    console.log(`widget.ts: medianBy() called with empty array.`);
    return undefined;
  }
  const sorted = _.sortBy(array, iteratee);
  const midIndex = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {// even length, so get the average of the two middle values
    return (iteratee(sorted[midIndex - 1]) + iteratee(sorted[midIndex])) / 2;
  } else {
    return iteratee(sorted[midIndex]);
  }
}
enum ChartValueFunctions{
  Sum,
  CountAll,
  CountUnique,
  Min,
  Max,
  Avg,
  Median
}