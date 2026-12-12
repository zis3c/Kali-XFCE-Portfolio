import { logConsoleBanner } from './consoleBanner';

describe('logConsoleBanner', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    delete (window as Window & { __zis3cBannerLogged?: boolean })
      .__zis3cBannerLogged;
  });

  it('logs the devtools banner once per page load', () => {
    const logSpy = jest.spyOn(console, 'log').mockImplementation();

    logConsoleBanner();
    logConsoleBanner();

    expect(logSpy).toHaveBeenCalledTimes(1);
    expect(logSpy.mock.calls[0][0]).toContain('Kali XFCE Portfolio');
    expect(logSpy.mock.calls[0][0]).toContain(
      'github.com/zis3c/Kali-XFCE-Portfolio'
    );
    expect(logSpy.mock.calls[0][0]).toContain('commit:');
  });
});
