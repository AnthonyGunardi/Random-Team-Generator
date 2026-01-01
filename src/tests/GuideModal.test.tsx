import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GuideModal } from '../components/GuideModal';
import { Header } from '../components/Header';

describe('GuideModal', () => {
  it('renders nothing when closed', () => {
    const { container } = render(<GuideModal isOpen={false} onClose={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders content when open', () => {
    render(<GuideModal isOpen={true} onClose={vi.fn()} />);
    expect(screen.getByText('User Guide')).toBeInTheDocument();
    expect(screen.getByText('Got it, thanks!')).toBeInTheDocument();
  });

  it('calls onClose when close button clicked', () => {
    const onClose = vi.fn();
    render(<GuideModal isOpen={true} onClose={onClose} />);


    const closeBtn = screen.getByText('close').closest('button');
    fireEvent.click(closeBtn!);
    expect(onClose).toHaveBeenCalledTimes(1);


    fireEvent.click(screen.getByText('Got it, thanks!'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('calls onClose on ESC key', () => {
    const onClose = vi.fn();
    render(<GuideModal isOpen={true} onClose={onClose} />);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose when clicking outside (backdrop)', () => {
    const onClose = vi.fn();
    render(<GuideModal isOpen={true} onClose={onClose} />);

    fireEvent.click(screen.getByTestId('modal-backdrop'));
    expect(onClose).toHaveBeenCalled();
  });

  it('does not call onClose when clicking inside modal content', () => {
    const onClose = vi.fn();
    render(<GuideModal isOpen={true} onClose={onClose} />);

    fireEvent.click(screen.getByText('User Guide'));
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe('Header Integration', () => {
  it('opens guide modal when button clicked', () => {
    render(<Header />);


    expect(screen.queryByText('User Guide')).not.toBeInTheDocument();


    fireEvent.click(screen.getByText('Guide'));

    expect(screen.getByText('User Guide')).toBeInTheDocument();


    fireEvent.click(screen.getByText('Got it, thanks!'));
    expect(screen.queryByText('User Guide')).not.toBeInTheDocument();
  });
});
