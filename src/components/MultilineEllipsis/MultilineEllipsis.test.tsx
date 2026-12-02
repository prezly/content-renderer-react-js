import { render } from '@testing-library/react';

import { MultilineEllipsis } from './MultilineEllipsis';

const TEXT =
    '14109940 ROUSIMONE LS OVERSIZED LEATHER JACKET CHICORY COFFEE 14121180 ROUMARLEY LS ANKLE DRESS 001';
const LINE_HEIGHT = 22;
const CHARACTERS_PER_LINE = 20;

describe('MultilineEllipsis', () => {
    let offsetHeight: PropertyDescriptor | undefined;

    beforeAll(() => {
        // jsdom has no layout. Pretend that each 20 characters take one line of text.
        offsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');
        Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
            configurable: true,
            get(this: HTMLElement) {
                const length = this.textContent?.length ?? 0;
                return Math.ceil(length / CHARACTERS_PER_LINE) * LINE_HEIGHT;
            },
        });
    });

    afterAll(() => {
        if (offsetHeight) {
            Object.defineProperty(HTMLElement.prototype, 'offsetHeight', offsetHeight);
        }
    });

    it('keeps the full text in the page and shows it as a tooltip', () => {
        const { container } = render(<MultilineEllipsis maxLines={3}>{TEXT}</MultilineEllipsis>);
        const element = container.firstElementChild as HTMLElement;

        expect(element.textContent).toBe(TEXT);
        expect(element.getAttribute('title')).toBe(TEXT);
        expect(element.children).toHaveLength(0);
    });

    it('asks the browser to cut the text after the given number of lines', () => {
        const { container } = render(<MultilineEllipsis maxLines={2}>{TEXT}</MultilineEllipsis>);
        const element = container.firstElementChild as HTMLElement;

        expect(element.classList.contains('prezly-slate-multiline-ellipsis')).toBe(true);
        expect(element.style.getPropertyValue('-webkit-line-clamp')).toBe('2');
    });

    it('does not fail on window resize after a browser translator changes the markup', () => {
        const errors: unknown[] = [];
        function onError(event: ErrorEvent) {
            errors.push(event.error);
            event.preventDefault();
        }
        window.addEventListener('error', onError);

        const { container } = render(<MultilineEllipsis maxLines={3}>{TEXT}</MultilineEllipsis>);
        const element = container.firstElementChild as HTMLElement;

        // Edge's translator moves the text of the caption into a <font> tag.
        const font = document.createElement('font');
        font.append(...element.childNodes);
        element.append(font);

        window.dispatchEvent(new Event('resize'));
        window.removeEventListener('error', onError);

        expect(errors).toEqual([]);
    });
});
