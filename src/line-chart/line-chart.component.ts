import { Component, OnChanges, OnInit, CUSTOM_ELEMENTS_SCHEMA, SimpleChanges } from '@angular/core';
import { Widget } from '../widget';
import { DdlComponent } from '../ddl/ddl.component';
import * as d3 from 'd3';
import * as _ from 'lodash';

@Component({
  standalone: true,
  selector: 'cva-lineChart',
  imports: [DdlComponent],
  schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
  templateUrl: './line-chart.component.html',
  styleUrl: './line-chart.component.css'
})
export class LineChartComponent extends Widget implements OnChanges, OnInit {
  ngOnInit(): void {
    this.svgID = "figure#line";
    this.margin = 50;
    this.width = 750 - (this.margin * 2);
    this.height = 400 - (this.margin * 2);
  }

  override graphicalPart(){
    this.svg = d3.select("#line")
        .append("svg")
        .attr("width", this.width + (this.margin * 2))
        .attr("height", this.height + (this.margin * 2))
        .append("g")
        .attr("transform", "translate(" + this.margin + "," + this.margin + ")");
      
      // title
      this.svg.append("text")
        .attr("x", this.width/2)
        .attr("y", -20)
        .attr("text-anchor", "start")
        .style("text-decoration", "underline")  
        .style("font-size", "16px")
        .text(`X: ${this.selectedCat}, Y: ${this.selectedValue} unique value count.`);
        
      // Create the X-axis scale
      const xScale = d3.scaleBand()
        .domain(this.categoryData.map(d => (d as any)[this.selectedCat]))
        .range([0, this.width])
        .padding(0.1);

      // Create the Y-axis band scale
      const yScale = d3.scaleLinear()
        .domain([this.maxAssociatedValue as number + 1, 1])
        .range([0, this.height]);
  
      // Draw the X-axis on the DOM
      this.svg.append("g")
      .attr("transform", "translate(0," + this.height + ")")
      .call(d3.axisBottom(xScale))
      .selectAll("text")
      .attr("transform", "translate(20,0)")
      .style("text-anchor", "end");

      // axis label
      this.svg.append("text")
        .attr("class", "x label")
        .attr("text-anchor", "start")
        .attr("x", this.width/2)
        .attr("y", this.height + 45)// positive y values count downward
        .text(this.selectedCat);

      // Draw the Y-axis on the DOM
      this.svg.append("g")
        .call(d3.axisLeft(yScale));

      this.svg.append("path")
      .datum(this.categoryData)
      .attr("fill", "none")
      .attr("stroke", "steelblue")
      .attr("stroke-width", 1.5)
      .attr("d", d3.line()
    //.attr("x", (d: any) => x(d[this.selectedCat]))
        .x((d: any) => { return xScale((d as any)[this.selectedCat])! + xScale.bandwidth()/2 })// + bandwidth/2 to center the point in the band
        .y((d: any) => { return yScale((d as any).valueUniqueCount) }) )
  }
}
