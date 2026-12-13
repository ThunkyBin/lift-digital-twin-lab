import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BufferLab from '@/components/stel/BufferLab';
import { bufferTeachingModel } from '@/lib/bufferTeachingModel';

afterEach(() => { cleanup(); vi.useRealTimers(); });
const mount = () => render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><BufferLab /></MemoryRouter>);
describe('Tampon öğretim laboratuvarı', () => {
  it('models squared speed and linear mass without changing capacity', () => {
    const base = bufferTeachingModel(1, 1, 'hydraulic', 'healthy');
    expect(bufferTeachingModel(1, 2, 'hydraulic', 'healthy').energy).toBe(base.energy * 4);
    expect(bufferTeachingModel(2, 1, 'hydraulic', 'healthy').energy).toBe(base.energy * 2);
    expect(bufferTeachingModel(1, 2, 'hydraulic', 'healthy').capacity).toBe(base.capacity);
  });
  it('distinguishes insufficient stroke, lost damping and missing return confirmation', () => {
    expect(bufferTeachingModel(1, 1, 'hydraulic', 'healthy').outcome).toBe('nominal');
    expect(bufferTeachingModel(1, 1, 'hydraulic', 'stroke').outcome).toBe('capacity');
    expect(bufferTeachingModel(1, 1, 'hydraulic', 'damping').residual).toBeCloseTo(.3);
    expect(bufferTeachingModel(1, 1, 'hydraulic', 'sensor')).toMatchObject({ outcome: 'sensor', energy: .5, residual: 0 });
  });
  it('shows the chosen fault outcome, supports pause and resets parameters and quiz', () => {
    vi.useFakeTimers(); mount();
    fireEvent.change(screen.getByLabelText('Arıza senaryosu'), { target: { value: 'sensor' } });
    fireEvent.click(screen.getByRole('button', { name: 'Modeli çalıştır' }));
    act(() => { vi.advanceTimersByTime(1000); });
    fireEvent.click(screen.getByRole('button', { name: 'Duraklat' }));
    const paused = screen.getByRole('progressbar').getAttribute('value');
    act(() => { vi.advanceTimersByTime(1000); });
    expect(screen.getByRole('progressbar')).toHaveAttribute('value', paused);
    fireEvent.click(screen.getByRole('button', { name: 'Devam et' }));
    act(() => { vi.advanceTimersByTime(6500); });
    expect(screen.getByRole('status')).toHaveTextContent('geri dönüş teyidi yok');
    fireEvent.change(screen.getByLabelText('Normalize yaklaşma hızı'), { target: { value: '2' } });
    expect(screen.getByTestId('buffer-energy')).toHaveTextContent('2,00');
    fireEvent.click(screen.getByRole('radio', { name: /Dört katına çıkar/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Yanıtı değerlendir' }));
    expect(screen.getAllByRole('status')[1]).toHaveTextContent('Doğru.');
    fireEvent.click(screen.getByRole('button', { name: 'Sıfırla' }));
    expect(screen.getByTestId('buffer-stage')).toHaveTextContent('Hazır');
    expect(screen.getByTestId('buffer-energy')).toHaveTextContent('0,50');
    expect(screen.getByLabelText('Arıza senaryosu')).toHaveValue('healthy');
    expect(screen.getByRole('button', { name: 'Yanıtı değerlendir' })).toBeDisabled();
  });
  it('does not offer hydraulic damping loss for the ideal spring model', () => {
    mount();
    fireEvent.change(screen.getByLabelText('Arıza senaryosu'), { target: { value: 'damping' } });
    fireEvent.change(screen.getByLabelText('Tampon modeli'), { target: { value: 'spring' } });
    expect(screen.getByLabelText('Arıza senaryosu')).toHaveValue('healthy');
    expect(screen.getByRole('option', { name: 'Hidrolik sönümleme kaybı' })).toBeDisabled();
  });
});
