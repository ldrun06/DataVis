import { Component, Output, Input, EventEmitter, CUSTOM_ELEMENTS_SCHEMA, ViewChild, ElementRef, AfterViewInit, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'cva-ddl',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [],
  templateUrl: './ddl.component.html',
  styleUrl: './ddl.component.css'
})
export class DdlComponent implements AfterViewInit, OnChanges {
  @ViewChild('selectElement') selectElement!: ElementRef;
  @Output() cvaDDLOptionChange: EventEmitter<string> = new EventEmitter();
  @Input() cvaDDLOptions: any;
  @Input() labelFromParent = "";
  constructor(){}
  ngAfterViewInit(): void {
    this.setOptions();
  }

  ngOnChanges(changes: SimpleChanges): void{
    for (let prop of Object.getOwnPropertyNames(changes)){
      if (changes[prop].firstChange)
        return;
    }
    this.setOptions();
  }

  setOptions() {
    ((this.selectElement as any).nativeElement as any).innerHTML = "";
    //ASSUMES that the author of the DDL's parent component knows the convention and used a comma-delimited string list
    for (let option of (this.cvaDDLOptions as string).split(',')){
      let selectOption = document.createElement("option");
      selectOption.value = selectOption.text = option;

      // the selectElement ViewChild property is undefined during the "ngOnInit" lifecycle hook.
      // odd, since in the indicator component, its ViewChild property is accessible during the same lifecycle hook.
      (this.selectElement.nativeElement as any).appendChild(selectOption);
    }
  }
  
  ddlSelectionChange(event: Event): void{
    const targ = event.target as HTMLSelectElement;
    this.cvaDDLOptionChange.emit(targ.value);
  }
}
