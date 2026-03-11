import { Component, OnInit, OnChanges, SimpleChanges, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import * as d3 from 'd3';
import * as _ from 'lodash';
import { DdlComponent } from '../ddl/ddl.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Widget } from '../widget';

// A proposed replacement for Sisense's bar chart.
@Component({
  standalone: true,
  selector: 'cva-horizBarChart',
  imports: [DdlComponent],
  schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
  templateUrl: './horiz-bar-chart.component.html',
  styleUrl: './horiz-bar-chart.component.css'
})
export class HorizontalBarChartComponent extends Widget implements OnChanges, OnInit, AfterViewInit{
  private barHeight = 15;
  private yAxisRightOffset = 45;
  @ViewChild('horizBarChartValueDisplay', { static: false }) horizBarChartValueDisplay!: ElementRef;

  ngOnInit(): void {
    this.svgID = "figure#horizBars";
    this.margin = 50;
    this.width = 750 - (this.margin * 2);
    this.height = 400 - (this.margin * 2);
  }

  ngAfterViewInit(): void {
    super.setTooltipDiv(this.horizBarChartValueDisplay.nativeElement);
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
        .text(`Y: ${this.selectedCat}, X: ${this.selectedValue} unique count.`);

      // Create the Y-axis band scale
      const y = d3.scaleBand()
      .range([0, this.height])
      .domain(this.categoryData.map(d => (d as any)[this.selectedCat].toString()))
      .padding(.5);

      // Draw the Y-axis on the DOM
      this.svg.append("g")
      //.attr("transform", "translate(0," + this.graphHeight/2 + ")")
      .call(d3.axisLeft(y))
      .attr("transform", "translate(" + this.yAxisRightOffset + ",0)")
      //.attr("transform", "scale(2)")
      .selectAll("text")
      .attr("transform", "translate(0,0)")
      .style("text-anchor", "end");

      // Create the X-axis band scale
      const x = d3.scaleLinear()
      .domain([0, this.maxAssociatedValue])
      .range([0, this.width]);

      // Draw the X-axis on the DOM
      this.svg.append("g")
      .call(d3.axisTop(x))
      .attr("transform", "translate(" + this.yAxisRightOffset + ",0)");

      // Create and fill the bars
      this.svg.selectAll("bars")
      .data(this.categoryData)
      .enter()
      .append("rect")
      .attr("x", 50)
      .attr("y", (d: any) => y(d[this.selectedCat]))
      .attr("width", (d: any) => x(d.valueUniqueCount))
      .attr("height", this.barHeight)
      .on("mouseover", this.mouseover)
      .on("mouseleave", this.mouseleave)
      .attr("fill", "#dd00ee");

  }
}
