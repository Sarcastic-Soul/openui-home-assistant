/**
 * Styles for the rendered panel. Only Home Assistant theme variables (with fallbacks for tests),
 * so every user theme, light or dark, applies.
 */
import { css } from "lit";

export const surfaceStyles = css`
  :host {
    display: block;
    container-type: inline-size;
    color: var(--primary-text-color);
    font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, inherit));
    --gap: var(--ha-space-3, 12px);
    --radius: var(--ha-card-border-radius, 12px);
    --surface: var(--ha-card-background, var(--card-background-color, #fff));
    --line: var(--divider-color, rgba(127, 127, 127, 0.25));
    --muted: var(--secondary-text-color, #6b6b6b);
    --sunk: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
    --oui-track: color-mix(in srgb, var(--primary-text-color, #000) 16%, transparent);
    /* Chart series: a fixed order, checked for colour-blind separation (light and dark steps) */
    --oui-series-1: #257de0;
    --oui-series-2: #f47230;
    --oui-series-3: #00b894;
    --oui-series-4: #f2a600;
    --oui-series-5: #ee7fac;
    --oui-series-6: #008a17;
    --oui-series-7: #6a4ce2;
    --oui-series-8: #ec4647;
  }
  :host([dark]) {
    --oui-series-1: #338ced;
    --oui-series-2: #e76624;
    --oui-series-3: #00a888;
    --oui-series-4: #d28e05;
    --oui-series-5: #e24d8b;
    --oui-series-6: #0aac23;
    --oui-series-7: #9887ef;
    --oui-series-8: #eb6263;
  }

  .oui {
    min-width: 0;
    animation: oui-in 260ms ease-out both;
  }
  /* Fade only: a slide would move things on screen while the panel fills */
  @keyframes oui-in {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .oui {
      animation: none;
    }
  }

  /* Layout */
  .panel-head h2 {
    margin: 0;
    font-size: var(--ha-font-size-2xl, 24px);
    font-weight: var(--ha-font-weight-bold, 600);
    line-height: 1.25;
  }
  .panel-head p {
    margin: 2px 0 0;
    color: var(--muted);
  }
  .panel-grid {
    margin-top: var(--gap);
    display: grid;
    gap: calc(var(--gap) * 1.5) var(--gap);
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
    align-items: start;
  }
  .panel-grid > .wide,
  .grid > .wide,
  .stack > .wide {
    grid-column: 1 / -1;
  }
  .section {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .section-grid {
    display: grid;
    gap: 8px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .section-grid > .wide,
  .section-grid > .section {
    grid-column: 1 / -1;
  }
  @container (max-width: 380px) {
    .section-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  .grid {
    display: grid;
    gap: 8px;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr));
  }
  /* At most --cols columns, but never narrower than a readable tile */
  .grid.fixed {
    grid-template-columns: repeat(
      auto-fill,
      minmax(max(150px, calc((100% - (var(--cols) - 1) * 8px) / var(--cols))), 1fr)
    );
  }
  .grid > .wide {
    grid-column: auto;
  }
  .stack {
    display: flex;
    min-width: 0;
  }
  .stack > * {
    min-width: 0;
  }
  .muted {
    color: var(--muted);
  }

  /* Text */
  .callout {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 12px 16px;
    border-radius: var(--radius);
    border-left: 4px solid var(--info-color, #039be5);
    background: color-mix(in srgb, var(--info-color, #039be5) 12%, transparent);
  }
  .callout.success {
    border-color: var(--success-color, #43a047);
    background: color-mix(in srgb, var(--success-color, #43a047) 12%, transparent);
  }
  .callout.warning {
    border-color: var(--warning-color, #ffa600);
    background: color-mix(in srgb, var(--warning-color, #ffa600) 14%, transparent);
  }
  .callout.error {
    border-color: var(--error-color, #db4437);
    background: color-mix(in srgb, var(--error-color, #db4437) 12%, transparent);
  }
  .badges {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  /* Controls */
  .buttons,
  .form-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .btn {
    font: inherit;
    font-weight: 500;
    font-size: 14px;
    min-height: 40px;
    padding: 0 18px;
    border-radius: 20px;
    border: 1px solid transparent;
    cursor: pointer;
    transition:
      filter 120ms,
      transform 80ms;
  }
  .btn.primary {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
  .btn.secondary {
    background: transparent;
    color: var(--primary-color);
    border-color: var(--line);
  }
  .btn.tertiary {
    background: transparent;
    color: var(--primary-color);
    padding: 0 10px;
  }
  .btn.destructive.primary {
    background: var(--error-color, #db4437);
    color: #fff;
  }
  .btn.destructive:not(.primary) {
    color: var(--error-color, #db4437);
  }
  .btn.xs {
    min-height: 28px;
    padding: 0 10px;
    font-size: 12px;
  }
  .btn.small {
    min-height: 32px;
    padding: 0 14px;
    font-size: 13px;
  }
  .btn.large {
    min-height: 48px;
    padding: 0 24px;
    font-size: 16px;
  }
  .btn.icon-only {
    min-width: 40px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
  }
  .btn.icon-only.circle {
    border-radius: 50%;
  }
  .buttons.column {
    flex-direction: column;
    align-items: stretch;
  }
  .btn:hover:not(:disabled) {
    filter: brightness(1.08);
  }
  .btn:active:not(:disabled) {
    transform: scale(0.98);
  }
  .btn:focus-visible,
  input:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .btn:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .btn.busy {
    cursor: progress;
  }
  .toggle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 40px;
  }
  .toggle input {
    appearance: none;
    width: 36px;
    height: 20px;
    border-radius: 10px;
    background: var(--switch-unchecked-track-color, color-mix(in srgb, var(--primary-text-color) 25%, transparent));
    position: relative;
    cursor: pointer;
    flex: none;
    transition: background 150ms;
  }
  .toggle input::after {
    content: "";
    position: absolute;
    top: 2px;
    left: 2px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--switch-unchecked-button-color, #fafafa);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    transition: transform 150ms;
  }
  .toggle input:checked {
    background: var(--switch-checked-track-color, var(--primary-color));
  }
  .toggle input:checked::after {
    transform: translateX(16px);
    background: var(--switch-checked-button-color, #fff);
  }
  .slider {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .slider-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  .slider-head output {
    font-variant-numeric: tabular-nums;
    font-weight: 500;
  }
  .slider-head small {
    margin-left: 2px;
    color: var(--muted);
  }
  /* Track and fill drawn from theme variables (light and dark), thumbs on top */
  .slider-track {
    position: relative;
    height: 28px;
    --thumb: 18px;
  }
  .slider-track::before,
  .slider-track::after {
    content: "";
    position: absolute;
    top: 50%;
    height: 4px;
    border-radius: 2px;
    transform: translateY(-50%);
  }
  .slider-track::before {
    left: 0;
    right: 0;
    background: var(--oui-track);
  }
  .slider-track::after {
    left: calc(var(--thumb) / 2 + (100% - var(--thumb)) * var(--from, 0));
    width: calc((100% - var(--thumb)) * (var(--to, 0) - var(--from, 0)));
    background: var(--primary-color);
  }
  .slider-track input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    appearance: none;
    -webkit-appearance: none;
    background: transparent;
    pointer-events: none;
    z-index: 1;
  }
  .slider-track input::-webkit-slider-runnable-track {
    background: transparent;
    height: 100%;
  }
  .slider-track input::-moz-range-track {
    background: transparent;
  }
  .slider-track input::-webkit-slider-thumb {
    -webkit-appearance: none;
    pointer-events: auto;
    width: var(--thumb);
    height: var(--thumb);
    margin-top: 5px;
    border-radius: 50%;
    background: var(--primary-color);
    border: 2px solid var(--surface);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    cursor: pointer;
  }
  .slider-track input::-moz-range-thumb {
    pointer-events: auto;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--primary-color);
    border: 2px solid var(--surface);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    cursor: pointer;
  }
  .slider-track input:focus-visible {
    outline: none;
  }
  .slider-track input:focus-visible::-webkit-slider-thumb {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .slider-track input:disabled::-webkit-slider-thumb {
    cursor: default;
    background: var(--disabled-text-color, #bdbdbd);
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .field input,
  .field select,
  .field textarea,
  .editable input,
  .editable select {
    font: inherit;
    color: var(--primary-text-color);
    background: var(--input-fill-color, color-mix(in srgb, var(--primary-text-color) 5%, transparent));
    border: 0;
    border-bottom: 1px solid var(--input-idle-line-color, var(--line));
    border-radius: 4px 4px 0 0;
    padding: 12px;
    min-height: 44px;
  }
  .field .invalid {
    border-bottom-color: var(--error-color, #db4437);
  }
  .error-text {
    color: var(--error-color, #db4437);
    font-size: 12px;
  }
  .form {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .form-control {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .form-control .label {
    font-size: 14px;
    font-weight: 500;
  }
  .form-control .hint {
    font-size: 12px;
    color: var(--muted);
  }

  /* Data */
  .stat {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 12px 16px;
    border-radius: var(--radius);
    background: color-mix(in srgb, var(--primary-text-color) 4%, var(--surface));
  }
  .stat-label {
    font-size: 13px;
    color: var(--muted);
  }
  .stat-value {
    font-size: 26px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    line-height: 1.2;
  }
  .stat-value small {
    font-size: 14px;
    font-weight: 400;
    margin-left: 4px;
    color: var(--muted);
  }
  .stat.good .stat-value {
    color: var(--success-color, #43a047);
  }
  .stat.warn .stat-value {
    color: var(--warning-color, #ffa600);
  }
  .stat.bad .stat-value {
    color: var(--error-color, #db4437);
  }
  .chart-wrap,
  .table-wrap {
    border-radius: var(--radius);
    background: var(--surface);
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--line));
    padding: 12px;
    overflow-x: auto;
  }
  .chart {
    margin: 0;
  }
  /* Drawn at the measured width of its box (viewBox 1:1), so text keeps its pixel size */
  .chart svg {
    width: 100%;
    height: auto;
    display: block;
    overflow: visible;
  }
  .chart .axis {
    stroke: var(--muted);
    stroke-opacity: 0.5;
  }
  .chart .grid {
    stroke: var(--line);
    fill: none;
  }
  .chart .axis-title {
    fill: var(--muted);
    font-size: 12px;
  }
  .chart .area {
    fill-opacity: 0.14;
    stroke: none;
  }
  .chart .dot {
    stroke: var(--surface);
    stroke-width: 2;
  }
  .chart .hit {
    fill: transparent;
  }
  .chart .hit:hover {
    fill: color-mix(in srgb, var(--primary-text-color) 5%, transparent);
  }
  .chart .radar {
    fill-opacity: 0.14;
    stroke-width: 2;
  }
  .chart .slice.solid {
    stroke: var(--surface);
    stroke-width: 2;
  }
  .chart .track {
    fill: none;
    stroke: var(--oui-track);
  }
  .stacked-bar {
    display: flex;
    gap: 2px;
    height: 20px;
    border-radius: 4px;
    overflow: hidden;
  }
  .chart .tick {
    fill: var(--muted);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  .chart .bar {
    transition:
      y 300ms ease,
      height 300ms ease;
  }
  .chart .line {
    fill: none;
    stroke-width: 2;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    font-size: 12px;
    color: var(--muted);
    margin-top: 6px;
  }
  .legend i {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 2px;
    margin-right: 4px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
  }
  th {
    text-align: left;
    font-weight: 500;
    color: var(--muted);
    border-bottom: 1px solid var(--line);
    padding: 6px 8px;
  }
  td {
    padding: 8px;
    border-bottom: 1px solid var(--line);
  }
  tr:last-child td {
    border-bottom: 0;
  }
  th.num,
  td.num {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .legend b {
    font-weight: 500;
    color: var(--primary-text-color);
  }

  /* Data placeholders: shown while a Query the component reads has no result yet */
  .data-pending {
    min-height: 22px;
    display: flex;
    align-items: center;
  }
  .data-pending span {
    display: block;
    width: 60%;
    height: 14px;
    border-radius: 7px;
    background: var(--sunk);
    animation: oui-pulse 1.2s ease-in-out infinite;
  }
  /* Skeletons take the height the real thing will have (measured with the default theme), so
     nothing below moves when a Query resolves */
  .data-pending[data-type="Stat"] span,
  .data-pending[data-type="OverviewCardBlock"] span {
    width: 100%;
    height: 78px;
    border-radius: var(--radius);
  }
  .data-pending[data-type$="Chart"] span,
  .data-pending[data-type="Grid"] span,
  .data-pending[data-type="EntityList"] span,
  .data-pending[data-type="ListBlock"] span {
    width: 100%;
    height: 244px;
    border-radius: var(--radius);
  }
  .data-pending[data-type="PieChart"] span,
  .data-pending[data-type="RadialChart"] span,
  .data-pending[data-type="ScatterChart"] span {
    height: 264px;
  }
  .data-pending[data-type="RadarChart"] span {
    height: 304px;
  }
  .data-pending[data-type="SingleStackedBarChart"] span {
    height: 72px;
  }
  /* A table of three rows, the most common size */
  .data-pending[data-type="Table"] span {
    width: 100%;
    height: 154px;
    border-radius: var(--radius);
  }
  .data-pending[data-type="Callout"] span,
  .data-pending[data-type="TextCallout"] span {
    width: 100%;
    height: 48px;
    border-radius: var(--radius);
  }
  .data-failed {
    font-size: 13px;
    color: var(--muted);
    padding: 8px 12px;
    border: 1px dashed var(--line);
    border-radius: var(--radius);
  }
  @keyframes oui-pulse {
    50% {
      opacity: 0.45;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .data-pending span {
      animation: none;
    }
  }

  /* Standard layout */
  .std-card {
    display: flex;
    min-width: 0;
    padding: 16px;
    border-radius: var(--radius);
    background: var(--surface);
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--line));
    box-shadow: var(--ha-card-box-shadow, none);
  }
  .std-card.sunk {
    background: var(--sunk);
    border-color: transparent;
    box-shadow: none;
  }
  .std-card.clear {
    background: transparent;
    border-color: transparent;
    box-shadow: none;
    padding: 0;
  }
  .std-card > *,
  .stack > .std-card {
    min-width: 0;
  }
  .stack[style*="row"] > .std-card {
    flex: 1 1 220px;
  }
  .card-header h3 {
    margin: 0;
    font-size: var(--ha-font-size-l, 18px);
    font-weight: 500;
    line-height: 1.3;
  }
  .card-header p {
    margin: 2px 0 0;
    color: var(--muted);
    font-size: 14px;
  }
  .tab-list {
    display: flex;
    gap: 4px;
    border-bottom: 1px solid var(--line);
    overflow-x: auto;
  }
  .tab {
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    color: var(--muted);
    background: none;
    border: 0;
    border-bottom: 2px solid transparent;
    padding: 8px 12px;
    cursor: pointer;
    white-space: nowrap;
  }
  .tab.selected {
    color: var(--primary-color);
    border-bottom-color: var(--primary-color);
  }
  .tab:focus-visible,
  .accordion-item summary:focus-visible,
  .card-item:focus-visible,
  .chip-option:focus-visible,
  .option-card:focus-visible,
  .icon-btn:focus-visible,
  .link-btn:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .tab-panel {
    padding-top: 12px;
  }
  .tab-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .accordion {
    border: 1px solid var(--line);
    border-radius: var(--radius);
    overflow: hidden;
  }
  .accordion-item + .accordion-item {
    border-top: 1px solid var(--line);
  }
  .accordion-item summary {
    cursor: pointer;
    padding: 12px 16px;
    font-weight: 500;
    list-style-position: inside;
  }
  .accordion-body {
    padding: 0 16px 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .steps {
    margin: 0;
    padding: 0;
    list-style: none;
    counter-reset: step;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .step {
    counter-increment: step;
    display: grid;
    grid-template-columns: 28px 1fr;
    column-gap: 12px;
  }
  .step::before {
    content: counter(step);
    grid-row: span 2;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 13px;
    font-weight: 600;
    color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
  }
  .step span {
    color: var(--muted);
    font-size: 14px;
  }
  .carousel {
    position: relative;
  }
  .carousel-track {
    display: flex;
    gap: 12px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: thin;
  }
  .carousel-slide {
    flex: 0 0 min(85%, 320px);
    scroll-snap-align: start;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    border-radius: var(--radius);
    border: 1px solid var(--line);
  }
  .carousel-nav {
    display: flex;
    justify-content: flex-end;
    gap: 4px;
    margin-top: 6px;
  }
  .icon-btn {
    font: inherit;
    font-size: 20px;
    line-height: 1;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 1px solid var(--line);
    background: transparent;
    color: var(--primary-text-color);
    cursor: pointer;
  }
  .separator {
    height: 1px;
    width: 100%;
    background: var(--line);
  }
  .separator.vertical {
    width: 1px;
    height: auto;
    min-height: 24px;
    align-self: stretch;
  }
  dialog.modal {
    border: 0;
    padding: 0;
    border-radius: var(--ha-dialog-border-radius, 24px);
    background: var(--mdc-theme-surface, var(--surface));
    color: var(--primary-text-color);
    width: min(92vw, 520px);
    max-height: 85vh;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.35);
  }
  dialog.modal.sm {
    width: min(92vw, 380px);
  }
  dialog.modal.lg {
    width: min(94vw, 760px);
  }
  dialog.modal::backdrop {
    background: rgba(0, 0, 0, 0.45);
  }
  dialog.modal header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 16px 16px 8px 24px;
  }
  dialog.modal h3 {
    margin: 0;
    font-size: 20px;
    font-weight: 500;
  }
  .modal-body {
    padding: 8px 24px 24px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  /* Standard content */
  .text-content {
    margin: 0;
    line-height: 1.5;
  }
  .text-content.small,
  .text-content.small-heavy {
    font-size: 13px;
    color: var(--muted);
  }
  .text-content.small-heavy {
    font-weight: 600;
  }
  .text-content.large,
  .text-content.large-heavy {
    font-size: var(--ha-font-size-xl, 20px);
    line-height: 1.3;
  }
  .text-content.large-heavy {
    font-size: 28px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .markdown.card {
    border-radius: var(--radius);
  }
  .markdown.sunk {
    border-radius: var(--radius);
    background: var(--sunk);
  }
  .callout.neutral {
    border-color: var(--muted);
    background: var(--sunk);
  }
  .callout > span {
    font-size: 14px;
  }
  .image {
    margin: 0;
  }
  .image img,
  .gallery img {
    display: block;
    max-width: 100%;
    height: auto;
    border-radius: var(--radius);
    object-fit: cover;
  }
  .image img {
    max-height: 320px;
  }
  .carousel-slide img {
    max-height: 180px;
    object-fit: contain;
  }
  .img-missing {
    display: grid;
    place-items: center;
    min-height: 120px;
    padding: 12px;
    border-radius: var(--radius);
    background: var(--sunk);
    color: var(--muted);
    font-size: 13px;
    text-align: center;
  }
  .gallery {
    display: grid;
    gap: 8px;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  }
  .gallery figure {
    margin: 0;
  }
  .gallery img {
    width: 100%;
    aspect-ratio: 4 / 3;
  }
  .gallery figcaption {
    font-size: 12px;
    color: var(--muted);
    margin-top: 4px;
  }
  .code-block {
    border-radius: var(--radius);
    background: var(--sunk);
    overflow: hidden;
  }
  .code-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 6px 12px;
    font-size: 12px;
    color: var(--muted);
    border-bottom: 1px solid var(--line);
  }
  .code-block pre {
    margin: 0;
    padding: 12px;
    overflow-x: auto;
    font-size: 13px;
    line-height: 1.5;
    font-family: var(--ha-font-family-code, ui-monospace, monospace);
  }
  .link-btn {
    font: inherit;
    font-size: 12px;
    color: var(--primary-color);
    background: none;
    border: 0;
    cursor: pointer;
    padding: 2px 4px;
  }
  .inline-header {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .inline-header span {
    color: var(--muted);
    font-size: 14px;
  }
  .label {
    font-size: 14px;
    font-weight: 500;
  }
  ha-icon.icon {
    --mdc-icon-size: 20px;
    color: inherit;
    flex: none;
  }
  ha-icon.icon.big {
    --mdc-icon-size: 28px;
    color: var(--primary-color);
  }
  .tag-block {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    width: fit-content;
    padding: 2px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 500;
    line-height: 20px;
    color: var(--primary-text-color);
    background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
  }
  .tag.sm {
    padding: 0 8px;
    font-size: 11px;
  }
  .tag.lg {
    padding: 4px 12px;
    font-size: 14px;
  }
  .tag ha-icon.icon {
    --mdc-icon-size: 14px;
  }
  .tag.info {
    color: var(--info-color, #039be5);
    background: color-mix(in srgb, var(--info-color, #039be5) 14%, transparent);
  }
  .tag.success {
    color: var(--success-color, #43a047);
    background: color-mix(in srgb, var(--success-color, #43a047) 14%, transparent);
  }
  .tag.warning {
    color: var(--warning-color, #ffa600);
    background: color-mix(in srgb, var(--warning-color, #ffa600) 16%, transparent);
  }
  .tag.danger {
    color: var(--error-color, #db4437);
    background: color-mix(in srgb, var(--error-color, #db4437) 14%, transparent);
  }
  .entity-list {
    display: flex;
    flex-direction: column;
  }
  .entity-row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid var(--line);
    font-size: 14px;
  }
  .entity-row:last-child {
    border-bottom: 0;
  }
  .entity-row.head {
    font-weight: 600;
  }
  .entity-row .num {
    font-variant-numeric: tabular-nums;
  }
  .entity-list.small .entity-row {
    padding: 4px 0;
    font-size: 13px;
  }
  .list-block {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
  }
  .list-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid var(--line);
  }
  .list-item:last-child {
    border-bottom: 0;
  }
  .list-item .index {
    flex: none;
    width: 24px;
    height: 24px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    font-size: 12px;
    font-weight: 600;
    background: var(--sunk);
  }
  .list-item .thumb,
  .icon-text .thumb {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    object-fit: cover;
    flex: none;
  }
  .list-text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .list-text span {
    color: var(--muted);
    font-size: 13px;
  }
  .list-block.small .list-item {
    padding: 6px 0;
  }
  .table-wrap.editable td {
    padding: 4px;
  }
  .editable input,
  .editable select {
    width: 100%;
    box-sizing: border-box;
    min-height: 36px;
    padding: 6px 8px;
  }
  .changes-bar {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 8px;
    font-size: 13px;
    color: var(--muted);
  }
  .changes-bar span {
    margin-right: auto;
  }

  /* Standard form controls */
  .field textarea {
    resize: vertical;
    min-height: 0;
  }
  .field.small select {
    min-height: 36px;
    padding: 6px 10px;
  }
  .date-range {
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
  }
  .date-range input {
    flex: 1 1 140px;
  }
  .check-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .check-group.card .check-item,
  .check-group.sunk .check-item {
    padding: 10px 12px;
    border-radius: var(--radius);
    border: 1px solid var(--line);
  }
  .check-group.sunk .check-item {
    background: var(--sunk);
    border-color: transparent;
  }
  .check-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 6px 0;
    cursor: pointer;
  }
  .check-item input[type="checkbox"]:not([role="switch"]),
  .check-item input[type="radio"] {
    width: 18px;
    height: 18px;
    margin: 2px 0 0;
    accent-color: var(--primary-color);
    flex: none;
  }
  .check-group.switch .check-item {
    flex-direction: row-reverse;
    justify-content: space-between;
    align-items: center;
  }
  .check-group.switch input[role="switch"] {
    appearance: none;
    width: 36px;
    height: 20px;
    border-radius: 10px;
    background: var(--switch-unchecked-track-color, var(--oui-track));
    position: relative;
    cursor: pointer;
    flex: none;
    margin: 0;
    transition: background 150ms;
  }
  .check-group.switch input[role="switch"]::after {
    content: "";
    position: absolute;
    top: 2px;
    left: 2px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--switch-unchecked-button-color, #fafafa);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    transition: transform 150ms;
  }
  .check-group.switch input[role="switch"]:checked {
    background: var(--switch-checked-track-color, var(--primary-color));
  }
  .check-group.switch input[role="switch"]:checked::after {
    transform: translateX(16px);
    background: var(--switch-checked-button-color, #fff);
  }
  .check-text {
    display: flex;
    flex-direction: column;
  }
  .check-text strong {
    font-weight: 500;
    font-size: 14px;
  }
  .check-text span {
    font-size: 13px;
    color: var(--muted);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chip-option {
    font: inherit;
    font-size: 13px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: 32px;
    padding: 0 12px;
    border-radius: 16px;
    border: 1px solid var(--line);
    background: transparent;
    color: var(--primary-text-color);
    cursor: pointer;
  }
  .chip-option.on {
    border-color: var(--primary-color);
    color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 12%, transparent);
  }
  .chip-option:disabled,
  .option-card:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .option-cards {
    display: grid;
    gap: 8px;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  }
  .option-card {
    font: inherit;
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: transparent;
    color: var(--primary-text-color);
    cursor: pointer;
  }
  .option-card span {
    font-size: 13px;
    color: var(--muted);
  }
  .option-card.on {
    border-color: var(--primary-color);
    box-shadow: inset 0 0 0 1px var(--primary-color);
  }

  /* Card building blocks */
  .cb-text {
    display: inline-flex;
    flex-direction: column;
    min-width: 0;
  }
  .cb-text.bold .value {
    font-weight: 600;
  }
  .cb-text.num .value {
    font-variant-numeric: tabular-nums;
  }
  .cb-text.xs {
    font-size: 12px;
  }
  .cb-text.sm {
    font-size: 13px;
  }
  .cb-text.lg {
    font-size: 18px;
  }
  .cb-text .subtext {
    font-size: 12px;
    color: var(--muted);
  }
  .cb-text .subtext.metric {
    color: var(--success-color, #43a047);
  }
  .icon-text {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .icon-text.vertical {
    flex-direction: column;
    align-items: flex-start;
  }
  .icon-text.bold .title {
    font-weight: 600;
  }
  .it-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .it-text .subtitle,
  .image-text-large .subtitle {
    font-size: 12px;
    color: var(--muted);
  }
  .icon-badge {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    flex: none;
    color: var(--primary-text-color);
    background: var(--sunk);
  }
  .icon-badge.xs,
  .icon-badge.s,
  .icon-badge.sm {
    width: 28px;
    height: 28px;
  }
  .icon-badge.l,
  .icon-badge.lg,
  .icon-badge.xl {
    width: 44px;
    height: 44px;
  }
  .icon-badge.info,
  .icon-badge.soft {
    color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
  }
  .icon-badge.success {
    color: var(--success-color, #43a047);
    background: color-mix(in srgb, var(--success-color, #43a047) 14%, transparent);
  }
  .icon-badge.warning {
    color: var(--warning-color, #ffa600);
    background: color-mix(in srgb, var(--warning-color, #ffa600) 16%, transparent);
  }
  .icon-badge.danger {
    color: var(--error-color, #db4437);
    background: color-mix(in srgb, var(--error-color, #db4437) 14%, transparent);
  }
  .icon-badge.filled,
  .icon-badge.inverted {
    color: var(--text-primary-color, #fff);
    background: var(--primary-color);
  }
  .image-text-large {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  /* Contain, not cover: a model can point at any image, and a square icon must not be cropped */
  .image-text-large img {
    width: 100%;
    max-height: 160px;
    aspect-ratio: 16 / 9;
    object-fit: contain;
    background: var(--sunk);
    border-radius: 8px;
  }
  .image-text-large .title.bold {
    font-weight: 600;
  }
  .metric {
    display: inline-flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 6px;
  }
  .metric .value {
    font-size: 20px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .metric .subtext {
    font-size: 12px;
    color: var(--muted);
  }
  .metric .previous {
    color: var(--muted);
    font-size: 13px;
  }
  .trend {
    font-size: 12px;
    font-weight: 600;
  }
  .trend.up {
    color: var(--success-color, #43a047);
  }
  .trend.down {
    color: var(--error-color, #db4437);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
  .card-block.grid-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  }
  .card-block.carousel-row {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
  }
  .card-block.carousel-row > .card-item {
    flex: 0 0 min(80%, 240px);
    scroll-snap-align: start;
  }
  .card-item {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
    padding: 12px;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: var(--surface);
    cursor: pointer;
    transition: border-color 120ms;
  }
  .card-item:hover {
    border-color: var(--primary-color);
  }
  .card-item[aria-disabled="true"] {
    cursor: default;
  }
  .snippet {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .context-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-height: 100px;
    background-size: cover;
    background-position: center;
  }
  .context-card.gray {
    background-color: var(--sunk);
  }
  .context-card.has-bg {
    color: #fff;
    padding: 12px;
    margin: -12px;
    border-radius: var(--radius);
    justify-content: flex-end;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.7);
  }
  .context-card .title {
    font-weight: 600;
  }
  .context-card .body {
    font-size: 14px;
  }
  .composite,
  .composite-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .composite-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: auto;
  }
  .visual-card {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    min-height: 140px;
    margin: -12px;
    padding: 12px;
    border-radius: var(--radius);
    background-color: var(--sunk);
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
  }
  .visual-card[role="img"] .visual-body {
    align-self: flex-start;
    padding: 2px 8px;
    border-radius: 6px;
    color: #fff;
    background: rgba(0, 0, 0, 0.55);
  }
  .visual-tag {
    position: absolute;
    top: 10px;
    left: 10px;
  }
  .render-error {
    color: var(--error-color, #db4437);
    font-size: 13px;
  }
`;
