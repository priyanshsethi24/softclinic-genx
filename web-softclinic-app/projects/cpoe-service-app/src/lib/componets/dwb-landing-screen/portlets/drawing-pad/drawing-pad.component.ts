import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  ViewEncapsulation,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import {
  CanvasWhiteboardComponent,
  CanvasWhiteboardOptions,
  CanvasWhiteboardService,
  CanvasWhiteboardShapeService,
  CanvasWhiteboardUpdate,
} from "ng2-canvas-whiteboard";
import { PatientConsultationSoapNotesEntryComponent } from "../../patient-consultation-soap-notes-entry/patient-consultation-soap-notes-entry.component";
import { MaximizeDirective } from "../../../../services/maximize.directive";

@Component({
  selector: "cpoe-drawing-pad",
  templateUrl: "./drawing-pad.component.html",
  styleUrls: ["./drawing-pad.component.css"],
  encapsulation: ViewEncapsulation.None,
})
export class DrawingPadComponent implements OnInit, AfterViewInit {
  canvasOptions: CanvasWhiteboardOptions = {};
  canvasDetails = "";
  status = "";
  setSmall = true;
  setMed = false;
  heightVal: any;
  widthVal: any;
  @ViewChild(PatientConsultationSoapNotesEntryComponent)
  pat: PatientConsultationSoapNotesEntryComponent;
  @ViewChild(CanvasWhiteboardComponent)
  canvasWhiteboardComponent: CanvasWhiteboardComponent;
  @ViewChild("cpoeMaximize") cpoeMax: MaximizeDirective;
  @Output() onCancelClick = new EventEmitter();
  @Input() item: any;
  @ViewChild("canvasWhiteboard") board: CanvasWhiteboardComponent;
  @ViewChild("canvasWhiteboard") boardEle: ElementRef;
  data: Number;
  id: string;
  formGroup = new FormGroup({
    thickness: new FormControl(""),
  });

  durationData = [
    {
      id: "1",
      displayName: "1",
      name: "1",
    },
    {
      id: "2",
      displayName: "2",
      name: "2",
    },
    {
      id: "3",
      displayName: "3",
      name: "3",
    },
    {
      id: "4",
      displayName: "4",
      name: "4",
    },
    {
      id: "5",
      displayName: "5",
      name: "5",
    },
  ];
  imgdata: any;

  constructor(
    private canvasWhiteboardService: CanvasWhiteboardService,
    private canvasWhiteboardShapeService: CanvasWhiteboardShapeService
  ) {}

  ngOnInit(): void {
    this.canvasOptions = {
      drawButtonEnabled: true,
      drawButtonClass: "drawButtonClass",
      drawButtonText: "Draw",
      clearButtonEnabled: true,
      clearButtonClass: "clearButtonClass",
      clearButtonText: "Clear",
      undoButtonText: "Undo",
      undoButtonEnabled: true,
      redoButtonText: "Redo",
      redoButtonEnabled: true,
      colorPickerEnabled: true,
      fillColorPickerText: "Fill",
      strokeColorPickerText: "Stroke",
      saveDataButtonEnabled: true,
      saveDataButtonText: "Download",
      strokeColor: "rgb(0,0,0)",
      shouldDownloadDrawing: true,
    };

    if (this.item.answer != undefined && this.item.answer.length > 0) {
      this.canvasOptions = {
        ...this.canvasOptions,
        imageUrl: this.item.answer,
        fillColorPickerEnabled: true,
        colorPickerEnabled: true,
      };
    }

    this.data = 2;
    this.setDesign();
  }

  ngAfterViewInit() {
    if (this.item.notesQuestionnaire[0].responseType == "DRAWINGPADLARGE") {
      this.cpoeMax.maximize();
    }
  }

  setDesign() {
    if (this.item.notesQuestionnaire[0].responseType == "DRAWINGPADSMALL") {
      this.status = "small";
      this.heightVal = this.item.notesQuestionnaire[0].drawingPadHeight + "px";
      this.widthVal = this.item.notesQuestionnaire[0].drawingPadWidth + "px";
    } else if (
      this.item.notesQuestionnaire[0].responseType == "DRAWINGPADMEDIUM"
    ) {
      this.status = "medium";
      this.heightVal = this.item.notesQuestionnaire[0].drawingPadHeight + "px";
      this.widthVal = this.item.notesQuestionnaire[0].drawingPadWidth + "px";
    } else if (
      this.item.notesQuestionnaire[0].responseType == "DRAWINGPADLARGE"
    ) {
      this.heightVal = this.item.notesQuestionnaire[0].drawingPadHeight + "px";
      this.widthVal = this.item.notesQuestionnaire[0].drawingPadWidth + "px";
    }
  }

  onCanvasDraw(event) {}

  removeDesign() {
    document.getElementById("canvas").removeAttribute("style");
  }

  public changeOptions(data): void {
    this.canvasOptions = {
      ...this.canvasOptions,
      imageUrl: data,
      fillColorPickerEnabled: true,
      colorPickerEnabled: false,
    };
  }

  saveData(event) {
    this.item.answer = event;
  }

  save(event, isSaveNext?: boolean) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
  }

  public photographPicked(event, imgtype) {
    const file = event.target.files[0];
    const reader = new FileReader();

    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      this.imgdata = reader.result;
    };
    reader.readAsDataURL(file);
  }

  _handleReaderLoaded(e) {
    let reader = e.target;
    var base64result = reader.result;
    this.imgdata = base64result;
  }

  clear() {}

  onUndo(event) {
    this.id = event;
  }

  onTextValueChange(event) {
    this.data = Number(event);
  }

  onClick() {}

  onCancel(isCancel, isSaveNext?: boolean) {
    // if(isCancel) {
    //   if(this.canvasDetails != this.item) {
    //     this.item = this.canvasDetails;
    //     // this.canvasWhiteboardService.drawCanvas(this.item)
    //   }
    // }
    if (!isSaveNext) {
      this.onCancelClick.emit("drawingpad");
    } else {
      this.onCancelClick.emit({ portletName: "drawingpad", saveAndNext: true });
    }
  }
}
