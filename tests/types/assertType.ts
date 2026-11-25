/** Fails to compile unless `TActual` and `TExpected` are the same type */
export type TExact<TActual, TExpected> = [TActual] extends [TExpected]
    ? [TExpected] extends [TActual]
        ? true
        : false
    : false;

/** Compiles only when given `true`, i.e. when the checked condition holds */
export function assertType<TCheck extends true>(_value?: TCheck): void {}
