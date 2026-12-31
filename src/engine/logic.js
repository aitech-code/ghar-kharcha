// Small base for page logic. usePage.ts connects setState to React.
export class Logic {
  setState(change) {
    this.state = { ...this.state, ...change };
    this.refresh?.();
  }
}
