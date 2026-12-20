import { ChangeDetectionStrategy, Component, input } from "@angular/core";

const icons = {
  people: "M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M12.5 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 3.6a3.8 3.8 0 0 1 0 7.2 M18 14a5 5 0 0 1 4 5v2",
  pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  map: "M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15",
  graph: "M9 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0 M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M21 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M9 10l6-3 M9 14l6 3",
  capture: "M12 4H6Q3 4 3 7v11q0 3 3 3h11q3 0 3-3v-6 M10 11l8-8q1-1 2 0l1 1q1 1 0 2l-8 8-4 1z",
  plus: "M12 5v14M5 12h14",
  shuffle: "M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-7q1-2 3-2h3m-3-3 3 3-3 3",
  check: "M21 11v7q0 3-3 3H6q-3 0-3-3V6q0-3 3-3h9M8 11l4 4L22 4",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6",
  down: "M6 9l6 6 6-6",
  close: "M6 6l12 12M6 18 18 6",
  panel: "M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2 M9 4v16",
  sort: "M4 6h16M4 12h11M4 18h6",
  memory: "M3 7l9-4 9 4-9 4z M3 12l9 4 9-4M3 17l9 4 9-4",
  brief: "M6 3h8l5 5v12q0 1-1 1H6q-1 0-1-1V4q0-1 1-1zM14 3v6h5M9 13h6M9 17h4",
  monitor: "M4 4h16q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6q0-2 2-2 M12 17v4M8 21h8",
  lock: "M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3m-4 4v3",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  moon: "M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z",
  grid: "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z",
  list: "M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11",
  clip: "M21 11l-9 9a6 6 0 0 1-8-9l8-8a4 4 0 1 1 6 6l-9 9a2 2 0 0 1-3-3l9-9",
  spark: "M10 4Q9 12 2 13q7 1 8 9 1-8 8-9-7-1-8-9z M19 2v6m-3-3h6",
  trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",
  back: "M10 5l-7 7 7 7 M3 12h18",
  camera: "M3 7h4l2-3h6l2 3h4q1 0 1 1v11H2V8q0-1 1-1 M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  tag: "M3 3h9l10 10-9 9L3 12z M8 8h.1",
};

@Component({
  selector: "app-icon",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { "aria-hidden": "true" },
  styles: ":host { display: inline-flex; flex: none; vertical-align: middle; }",
  template: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="paths[name()]" /></svg>`,
})
export class IconComponent {
  readonly paths = icons;
  readonly name = input.required<keyof typeof icons>();
}
