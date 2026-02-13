export const stripUndefined = <T extends Record<string, unknown>>(obj: T) =>
	Object.fromEntries(
		Object.entries(obj).filter(([, value]) => value !== undefined),
	) as Partial<T>;

export const assertPositive = (field: string, value: number) => {
	if (!(value > 0)) throw new Error(`${field} must be greater than 0`);
};

export const assertNonNegative = (field: string, value: number) => {
	if (value < 0) throw new Error(`${field} must be non-negative`);
};

export const assertTimestamp = (field: string, value: number) => {
	if (!Number.isFinite(value) || value <= 0) {
		throw new Error(`${field} must be a valid positive timestamp`);
	}
};
