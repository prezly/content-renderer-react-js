import './MultilineEllipsis.scss';

interface Props {
    children: string;
    className?: string;
    maxLines: number;
}

/**
 * Shows the text on at most `maxLines` lines and ends it with "…" when it is longer.
 *
 * The browser cuts the text with CSS. We do not change the text in the page, so browser
 * translators (Edge, Safari) can change the markup without breaking the component (DEV-25157).
 *
 * The line limit is on the inner element. Themes style the outer element, for example as a
 * white box with `display: inline-block` and padding. A line limit needs `display: -webkit-box`,
 * so it must not be on the element that themes change.
 */
export function MultilineEllipsis({ children: text, className, maxLines }: Props) {
    return (
        <span className={className} title={text}>
            <span className="prezly-slate-multiline-ellipsis" style={{ WebkitLineClamp: maxLines }}>
                {text}
            </span>
        </span>
    );
}
