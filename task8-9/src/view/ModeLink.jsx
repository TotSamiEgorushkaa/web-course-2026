import { memo } from 'react';

/**
 * @typedef {Object} ModeLinkProps
 * @property {string} href                    адрес (меняется параметр ?source=...)
 * @property {import('react').ReactNode} children  подпись ссылки
 */

/**
 * Ссылка переключения между локальным режимом и режимом json-server.
 *
 * @param {ModeLinkProps} props
 */
function ModeLink({ href, children }) {
    return (
        <nav className="mode-link">
            <a href={href}>{children}</a>
        </nav>
    );
}

export default memo(ModeLink);
