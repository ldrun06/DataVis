import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import '@uiux/cc-web/bundle.js';
import { DdlComponent } from '../ddl/ddl.component';
import { TableComponent } from '../table/table.component';
import { IndicatorComponent } from '../indicator/indicator.component';
import { PieChartComponent } from '../pie-chart/pie-chart.component';
import { BarChartComponent } from '../bar-chart/bar-chart.component';
import { TableAggComponent } from '../cva-table-agg/cva-table-agg.component';
import { HorizontalBarChartComponent } from '../horiz-bar-chart/horiz-bar-chart.component';
import { LineChartComponent } from '../line-chart/line-chart.component';
import { PivotTableComponent } from '../cva-pivot-table/cva-pivot-table.component';

@Component({
  selector: 'cva-dashboard',
  standalone: true,
  imports: [DdlComponent, IndicatorComponent, TableComponent, TableAggComponent, PieChartComponent,
    BarChartComponent, HorizontalBarChartComponent, LineChartComponent, PivotTableComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  selectedSourceTable = "";
  updateSourceTable(event: any){
    console.log(`diags: dashboard comp is updating source table with event: ${event}`);
    this.selectedSourceTable = event;
  }
}
