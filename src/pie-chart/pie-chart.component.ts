import { Component, OnChanges, CUSTOM_ELEMENTS_SCHEMA, SimpleChanges, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { Widget } from '../widget';
import * as d3 from 'd3';
import * as _ from 'lodash';
import { DdlComponent } from '../ddl/ddl.component';

@Component({
  selector: 'cva-pieChart',
  imports: [DdlComponent],
  schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
  templateUrl: './pie-chart.component.html',
  styleUrl: './pie-chart.component.css'
})
export class PieChartComponent extends Widget implements OnChanges, OnInit, AfterViewInit {
  private radius!: number;
  @ViewChild('pieChartValueDisplay', { static: false }) pieChartValueDisplay!: ElementRef;

  ngOnInit(): void {
    this.svgID = "figure#pie";
    this.margin = 150;
    this.width = 750;
    this.height = 600;
    this.radius = Math.min(this.width, this.height) / 2 - this.margin;
  }

  ngAfterViewInit(): void {
    super.setTooltipDiv(this.pieChartValueDisplay.nativeElement);
  }
  
  override mouseover = (event: any, d: any) => {
    console.log(`diags: ${event} mouseover event in bar chart.`);
    this.Tooltip
      .html(`${this.selectedValue} unique count for '${d.data[this.selectedCat]}': ${d.data.valueUniqueCount}`)
      .style("opacity", 1);
    d3.select(event.currentTarget as any)
      .style("stroke", "black")
      .style("opacity", 1);
  };

  // For 'Categories': the user selects a column from the table. Each unique value becomes a 'category' for the pie chart.
  // For 'Values': here's an example that may make sense:
  // That category of the chart will show you the number of unique values in the second column that was picked, which correspond 

  // For example, 'age' is the first column, # unique addresses is 2nd column. Each category will show the number of unqiue addresses that have 
  // that age (category). For example, if there are 4 addresses with 21-year-olds associated with them, the category will be '21' and the value will be 4.

  override graphicalPart(): void {
    this.svg = d3.select(this.svgID)
        .append("svg")
        .attr("width", this.width)
        .attr("height", this.height)
        .append("g")
        .attr("transform", "translate(" + this.width/2 + "," + this.height/2 + ")");
    // Compute the position of each group on the pie:
    const pie = d3.pie<any>().value((d: any) => Number(d.valueUniqueCount));

    // title
    const titleObj = this.svg.append("text")
      // coords count from the center. Positive 'x' goes to the right, positive 'y' goes down.
      .attr("x", 0)
      .attr("y", (this.margin/2 - this.height/2))
      .attr("text-anchor", "middle")
      .style("font-size", "16px")
      .style("text-decoration", "underline");

      titleObj.append("tspan")
        .attr("x", 0)
        .attr("dy", "1em")
        .text(`Table: ${this.sourceTable}`);

      titleObj.append("tspan")
        .attr("x", 0)
        .attr("dy", "1.2em")
        .text(`Category: ${this.selectedCat}, Value: ${this.selectedValue}`);

    // Build the pie chart
    this.svg
    .selectAll('pieces')
    .data(pie(this.categoryData))
    .enter()
    .append('path')
    .attr('d', d3.arc()
      .innerRadius(0)
      .outerRadius(this.radius)
    )
    .attr('fill', (d: any, i: any) => (this.colors(i)))
    .attr("stroke", "#121926")
    .style("stroke-width", "1px")
    .on("mouseover", this.mouseover)
    .on("mouseleave", this.mouseleave)

    // Add labels
    const labelLocation = d3.arc()
    .innerRadius(100)
    .outerRadius(this.radius);
    this.svg
    .selectAll('pieces')
    .data(pie(this.categoryData))
    .enter()
    .append('text')
    .text((d: any)=> d.data[this.selectedCat])
    .attr("transform", (d: any) => "translate(" + labelLocation.centroid(d) + ")")
    .style("text-anchor", "middle")
    .style("font-size", 15);
  }

}