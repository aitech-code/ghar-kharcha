import { useEffect, useReducer, useState } from 'react';

type PageLogic = {
  refresh?: () => void;
  renderVals: () => any;
  componentDidMount: () => void;
  componentWillUnmount: () => void;
};

/** Runs a page's logic, and redraws when the house or the page changes. */
export function usePage(Logic: new () => PageLogic): any {
  const [page] = useState(() => new Logic());
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  page.refresh = redraw;
  useEffect(() => {
    page.componentDidMount();
    return () => page.componentWillUnmount();
  }, [page]);
  return page.renderVals();
}
