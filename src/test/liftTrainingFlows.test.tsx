import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import WiringExercise from '@/components/panel-lab/WiringExercise';
import ElevatorJourneyAnimation from '@/components/simulator/ElevatorJourneyAnimation';
import Learn from '@/pages/Learn';

vi.mock('@/lib/soundEngine', () => ({
  soundEngine: {
    multimeterClick: vi.fn(),
    multimeterProbeTouch: vi.fn(),
    multimeterBeep: vi.fn(),
    doorClose: vi.fn(),
    doorOpen: vi.fn(),
    floorArrival: vi.fn(),
  },
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('lift training flows', () => {
  it('can undo the last simulated panel connection', () => {
    render(<WiringExercise />);
    fireEvent.click(screen.getByRole('button', { name: 'KABLOLAMA' }));
    fireEvent.click(screen.getByRole('button', { name: /Motor Güç Bağlantısı/ }));
    const undo = screen.getByRole('button', { name: 'Son bağlantıyı geri al' });
    expect(undo).toBeDisabled();

    fireEvent.mouseDown(screen.getByText('Q1 - L1'));
    fireEvent.mouseUp(screen.getByText('VFD - R'));
    expect(undo).toBeEnabled();
    fireEvent.click(undo);
    expect(undo).toBeDisabled();
  });

  it('completes the simulated door and travel sequence after a floor call', () => {
    vi.useFakeTimers();
    render(<ElevatorJourneyAnimation />);
    const floor = screen.getByRole('button', { name: /^1\. Kat$/ });
    fireEvent.click(floor);
    expect(screen.getByRole('status')).toHaveTextContent('Kapı Kapanıyor');

    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole('status')).toHaveTextContent('Beklemede');
    expect(screen.getByRole('button', { name: /1\. Kat BURADA/ })).toBeDisabled();
    expect(screen.getByText(/Varış tamamlandı/)).toBeInTheDocument();
  });

  it('exposes the buffer lesson from the advanced track', async () => {
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Learn />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: /İleri Seviye/ }));
    const lesson = await screen.findByRole('button', { name: /Tampon: Hareketten Enerjiye/ });
    expect(lesson).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(lesson);
    expect(screen.getByRole('link', { name: /Modülü Başlat/ })).toHaveAttribute('href', '/learn/buffer');
  });
});
