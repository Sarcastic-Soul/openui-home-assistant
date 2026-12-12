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
  }

  .oui {
    min-width: 0;
    animation: oui-in 260ms ease-out both;
  }
  @keyframes oui-in {
    from {
      opacity: 0;
      transform: translateY(6px);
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
    flex-direction: column;
    gap: 8px;
  }
  .stack.row {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
  }

  /* Text */
  .text {
    margin: 0;
    line-height: 1.5;
  }
  .text.secondary,
  .muted {
    color: var(--muted);
  }
  .text.title {
    font-size: var(--ha-font-size-l, 18px);
    font-weight: 500;
  }
  .text.caption {
    font-size: 12px;
    color: var(--muted);
  }
  .divider {
    border: 0;
    border-top: 1px solid var(--line);
    margin: 4px 0;
    width: 100%;
  }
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
  .chip {
    display: inline-flex;
    align-items: center;
    width: fit-content;
    padding: 2px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 500;
    background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
  }
  .chip.good {
    color: var(--success-color, #43a047);
    background: color-mix(in srgb, var(--success-color, #43a047) 14%, transparent);
  }
  .chip.warn {
    color: var(--warning-color, #ffa600);
    background: color-mix(in srgb, var(--warning-color, #ffa600) 16%, transparent);
  }
  .chip.bad {
    color: var(--error-color, #db4437);
    background: color-mix(in srgb, var(--error-color, #db4437) 14%, transparent);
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
  .btn.danger {
    background: var(--error-color, #db4437);
    color: #fff;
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
  .slider input {
    width: 100%;
    accent-color: var(--primary-color);
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .field input,
  .field select {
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
  .chart svg {
    width: 100%;
    height: auto;
    display: block;
  }
  .chart .axis {
    stroke: var(--line);
  }
  .chart .tick {
    fill: var(--muted);
    font-size: 11px;
  }
  .chart .bar {
    transition:
      y 300ms ease,
      height 300ms ease;
  }
  .chart .line {
    fill: none;
    stroke-width: 2.5;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .legend {
    display: flex;
    gap: 12px;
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
  .render-error {
    color: var(--error-color, #db4437);
    font-size: 13px;
  }
`;
