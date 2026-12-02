import classNames from 'classnames';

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
 */
export function MultilineEllipsis({ children: text, className, maxLines }: Props) {
    return (
        <span
            className={classNames('prezly-slate-multiline-ellipsis', className)}
            style={{ WebkitLineClamp: maxLines }}
            title={text}
        >
            {text}
        </span>
    );
}
