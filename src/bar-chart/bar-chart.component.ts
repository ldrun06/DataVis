import { Component, OnChanges, OnInit, CUSTOM_ELEMENTS_SCHEMA, SimpleChanges, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { Widget } from '../widget';
import { DdlComponent } from '../ddl/ddl.component';
import * as d3 from 'd3';
import * as _ from 'lodash';

// The replacement for Sisense's column chart.
@Component({
  standalone: true,
  selector: 'cva-barChart',
  imports: [DdlComponent],
  schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
  templateUrl: './bar-chart.component.html',
  styleUrl: './bar-chart.component.css'
})
export class BarChartComponent extends Widget implements OnChanges, OnInit, AfterViewInit {
  @ViewChild('barChartValueDisplay', { static: false }) barChartValueDisplay!: ElementRef;
  ngOnInit(): void {
    this.svgID = "figure#bars";
    this.margin = 75;
    this.width = 750 - (this.margin * 2);
    this.height = 300 - (this.margin * 2);
  }

  ngAfterViewInit(): void {
    super.setTooltipDiv(this.barChartValueDisplay.nativeElement);
  }

  override graphicalPart(): void {
    this.createSvg(this.svgID);

    // title
    this.svg.append("text")
      // coords count from the center. Positive 'x' goes to the right, positive 'y' goes down.
      .attr("x", (this.width / 2))             
      .attr("y", 0 - (this.margin / 2))
      .attr("text-anchor", "middle")
      .style("font-size", "16px")
      .text(`X: ${this.selectedCat}, Y: unique value count for ${this.selectedValue}`);

    // Create the X-axis band scale
    const x = d3.scaleBand()
    .range([0, this.width])
    .domain(this.categoryData.map(d => (d as any)[this.selectedCat].toString()))
    .padding(0.2);

    // Draw the X-axis on the DOM
    this.svg.append("g")
    .attr("transform", "translate(0," + this.height + ")")
    .call(d3.axisBottom(x))
    .selectAll("text")
    .attr("transform", "translate(-10,0)rotate(-45)")
    .style("text-anchor", "end");

    // Create the Y-axis band scale
    const y = d3.scaleLinear()
    .domain([0, this.maxAssociatedValue as number])
    .range([this.height, 0]);

    // Draw the Y-axis on the DOM
    this.svg.append("g")
    .call(d3.axisLeft(y));
    // axis label
    this.svg.append("text")
      .attr("class", "y label")
      .attr("text-anchor", "end")
      .attr("x", -100)
      .attr("y", -50)
      .attr("dy", ".75em")
      .attr("transform", "rotate(-90)")// 90 degree rotation causes y-attribute to act like x-attribute, and vice versa

    // Create and fill the bars
    this.svg.selectAll("bars")
    .data(this.categoryData)
    .enter()
    .append("rect")
    //.attr("x", (d: any) => x(d.FullName))
    .attr("x", (d: any) => x(d[this.selectedCat]))
    //.attr("y", (d: any) => y(d.Age))
    .attr("y", (d: any) => y(d.associatedValue))
    .attr("width", x.bandwidth())
    .attr("height", (d: any) => this.height - y(d.associatedValue))
    .on("mouseover", this.mouseover)
    .on("mouseleave", this.mouseleave)
    .attr("fill", "#dd0000");

  }


}
