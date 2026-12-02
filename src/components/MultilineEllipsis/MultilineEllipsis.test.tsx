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

    function renderCaption(maxLines: number) {
        const { container } = render(
            <MultilineEllipsis maxLines={maxLines}>{TEXT}</MultilineEllipsis>,
        );
        // Themes style the outer element. The inner element holds the text and the line limit.
        const outer = container.firstElementChild as HTMLElement;
        const inner = outer.querySelector('.prezly-slate-multiline-ellipsis') as HTMLElement;
        return { outer, inner };
    }

    it('keeps the full text in the page and shows it as a tooltip', () => {
        const { outer, inner } = renderCaption(3);

        expect(outer.getAttribute('title')).toBe(TEXT);
        expect(inner.textContent).toBe(TEXT);
        expect(inner.children).toHaveLength(0);
    });

    it('asks the browser to cut the text after the given number of lines', () => {
        const { inner } = renderCaption(2);

        expect(inner.style.getPropertyValue('-webkit-line-clamp')).toBe('2');
    });

    it('keeps the line limit off the element that themes style', () => {
        const { outer, inner } = renderCaption(3);

        // Themes set `display: inline-block` on the direct child of the caption box.
        // A line limit only works with `display: -webkit-box`, so it is on the inner element.
        expect(outer.classList.contains('prezly-slate-multiline-ellipsis')).toBe(false);
        expect(outer.style.getPropertyValue('-webkit-line-clamp')).toBe('');
        expect(inner.parentElement).toBe(outer);
    });

    it('does not fail on window resize after a browser translator changes the markup', () => {
        const errors: unknown[] = [];
        function onError(event: ErrorEvent) {
            errors.push(event.error);
            event.preventDefault();
        }
        window.addEventListener('error', onError);

        const { inner } = renderCaption(3);

        // Edge's translator moves the text of the caption into a <font> tag.
        const font = document.createElement('font');
        font.append(...inner.childNodes);
        inner.append(font);

        window.dispatchEvent(new Event('resize'));
        window.removeEventListener('error', onError);

        expect(errors).toEqual([]);
    });
});
