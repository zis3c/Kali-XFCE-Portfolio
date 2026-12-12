import type { NextPageContext } from 'next';
import React from 'react';
import { render } from '@testing-library/react';
import ErrorPage from '../../pages/_error';

describe('ErrorPage', () => {
  it('uses the 404 copy', () => {
    const { container } = render(<ErrorPage statusCode={404} />);

    expect(container.textContent).toContain('404');
    expect(container.textContent).toContain('secret door');
  });

  it('uses the 500 copy', () => {
    const { container } = render(<ErrorPage statusCode={500} />);

    expect(container.textContent).toContain('500');
    expect(container.textContent).toContain('mamak');
  });

  it('falls back to generic copy for other status codes', () => {
    const { container } = render(<ErrorPage statusCode={418} />);

    expect(container.textContent).toContain('418');
    expect(container.textContent).toContain('parkour');
  });

  it('derives the status code from the response', () => {
    const result = ErrorPage.getInitialProps({
      res: { statusCode: 503 },
    } as unknown as NextPageContext);
    expect(result).toEqual({ statusCode: 503 });
  });

  it('derives the status code from the error', () => {
    const result = ErrorPage.getInitialProps({
      err: { statusCode: 500 },
    } as unknown as NextPageContext);
    expect(result).toEqual({ statusCode: 500 });
  });
});
