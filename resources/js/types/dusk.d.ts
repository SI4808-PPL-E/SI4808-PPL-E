import 'react';

declare module 'react' {
    interface HTMLAttributes<T> {
        dusk?: T extends Element ? string : never;
    }
}
