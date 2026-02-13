import type { Doc, Id } from "../../../convex/_generated/dataModel";

export type AssetCategory =
	| "crypto"
	| "forex"
	| "metal"
	| "commodity"
	| "fund"
	| "cash"
	| "bond"
	| "stock"
	| "realEstate"
	| "collectible"
	| "other";

export type TransactionType = "buy" | "sell";

export type BucketFormState = {
	name: string;
	notes: string;
};

export type AssetFormState = {
	name: string;
	category: AssetCategory;
	unit: string;
};

export type TransactionFormState = {
	bucketId: string;
	assetId: string;
	type: TransactionType;
	quantity: string;
	price: string;
	fees: string;
	occurredAt: Date;
	notes: string;
};

export type Bucket = Doc<"buckets">;
export type Asset = Doc<"assets">;
export type Transaction = Doc<"transactions">;
export type BucketId = Id<"buckets">;
export type AssetId = Id<"assets">;

export type SelectOption<TValue extends string> = {
	label: string;
	value: TValue;
};

export type AssetPerformance = {
	assetId: AssetId;
	assetName: string;
	assetCategory: AssetCategory;
	assetUnit?: string;
	holdingQuantity: number;
	avgCostPrice: number;
	costBasis: number;
	latestPrice: number | null;
	latestPriceRecordedAt: number | null;
	currentValue: number | null;
	unrealizedPnl: number | null;
	unrealizedPnlPercent: number | null;
};
