import { ASSET_CATEGORY_OPTIONS } from "./constants";
import type { AssetCategory } from "./types";

export function parseOptionalNumber(value: string): number | undefined {
	const trimmedValue = value.trim();
	if (!trimmedValue) {
		return undefined;
	}

	const parsedValue = Number(trimmedValue);
	if (!Number.isFinite(parsedValue)) {
		return undefined;
	}

	return parsedValue;
}

export function formatTimestamp(timestamp: number): string {
	return new Intl.DateTimeFormat("fa-IR", {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
	}).format(timestamp);
}

export function formatNumber(value: number): string {
	return new Intl.NumberFormat("fa-IR", {
		maximumFractionDigits: 8,
	}).format(value);
}

export function formatCurrency(value: number): string {
	return `${new Intl.NumberFormat("fa-IR", {
		maximumFractionDigits: 0,
	}).format(value)} تومان`;
}

export function formatPercent(value: number): string {
	return `${new Intl.NumberFormat("fa-IR", {
		maximumFractionDigits: 2,
	}).format(value)}٪`;
}

export function getAssetCategoryLabel(category: AssetCategory): string {
	const option = ASSET_CATEGORY_OPTIONS.find((item) => item.value === category);
	return option?.label ?? category;
}
