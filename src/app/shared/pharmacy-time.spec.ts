import { PharmacyTime } from './pharmacy-time';
import { pharmacyToday } from './forms';

describe('Fuso da farmácia', () => {
  const pipe = new PharmacyTime();
  afterEach(() => vi.useRealTimers());
  it('converte instante UTC para o dia anterior em São Paulo', () => {
    expect(pipe.transform('2026-11-08T01:30:00Z')).toBe('07/11/2026 22:30');
  });
  it('respeita o fuso configurado e a virada de dia', () => {
    expect(pipe.transform('2026-11-08T23:30:00Z', 'Asia/Tokyo')).toBe('09/11/2026 08:30');
  });
  it('não transforma ausência de data em data fictícia', () => {
    expect(pipe.transform(null)).toBe('');
  });
  it('hoje é calculado pelo fuso de negócio', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-08T01:30:00Z'));
    expect(pharmacyToday('America/Sao_Paulo')).toBe('2026-11-07');
    expect(pharmacyToday('Asia/Tokyo')).toBe('2026-11-08');
  });
});
